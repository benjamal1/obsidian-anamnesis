#!/usr/bin/env python3
"""Read MacWhisper metadata for one existing Obsidian transcript; never writes."""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sqlite3
import subprocess
import sys
import tempfile
import unicodedata
import uuid
from pathlib import Path
from typing import Any

PARENT_TITLES = {
    "recordedMeetingID": ("recordedmeeting", "library_folder_meeting"),
    "voiceMemoID": ("voicememos", "library_folder_voiceMemo"),
    "systemAudioRecordingID": ("systemaudiorecording", "library_folder_systemAudioRecording"),
    "podcastID": ("podcast", "library_folder_podcast"),
}
ID_PROPERTIES = {"macwhisper-id", "macwhisper-session-id", "session-id", "recording-id"}

class ExtractionError(RuntimeError):
    pass


def load_config(path: str | None) -> dict[str, Any]:
    if path:
        config_path = Path(os.path.expandvars(os.path.expanduser(path)))
    else:
        root = os.environ.get("PI_CODING_AGENT_DIR")
        if not root:
            raise ExtractionError("Set PI_CODING_AGENT_DIR or pass --config; refusing to guess local paths")
        config_path = Path(root) / "macwhisper-note-properties.local.json"
    if not config_path.is_file():
        raise ExtractionError(f"Private config not found: {config_path}")
    config = json.loads(config_path.read_text(encoding="utf-8"))
    for key in ("database", "vaultRoot"):
        config[key] = str(Path(os.path.expandvars(os.path.expanduser(config[key]))).resolve())
    return config


def run_obsidian(config: dict[str, Any], *args: str) -> str:
    cli = config["obsidianCli"]
    if not Path(cli).is_file():
        raise ExtractionError(f"Obsidian CLI not found: {cli}")
    result = subprocess.run(
        [cli, f"vault={config['vaultName']}", *args],
        capture_output=True, text=True, timeout=45,
    )
    if result.returncode:
        detail = (result.stderr or result.stdout).strip()
        raise ExtractionError(f"Obsidian CLI failed: {detail[-1000:]}")
    return result.stdout.strip()


def parse_json_object(output: str, label: str) -> dict[str, Any]:
    start, end = output.find("{"), output.rfind("}")
    if start < 0 or end < start:
        raise ExtractionError(f"Could not parse {label} JSON from Obsidian CLI")
    value = json.loads(output[start:end + 1])
    if not isinstance(value, dict):
        raise ExtractionError(f"Expected {label} to be a JSON object")
    return value


def note_context(note_arg: str | None, config: dict[str, Any]) -> tuple[Path | None, str | None, dict[str, Any]]:
    if not note_arg:
        return None, None, {}
    candidate = Path(os.path.expandvars(os.path.expanduser(note_arg)))
    note = candidate.resolve() if candidate.is_absolute() else (Path(config["vaultRoot"]) / candidate).resolve()
    root = Path(config["vaultRoot"]).resolve()
    try:
        rel = note.relative_to(root).as_posix()
    except ValueError as exc:
        raise ExtractionError("Transcript file must be inside the configured Obsidian vault") from exc
    if not note.is_file() or note.suffix.casefold() != ".md":
        raise ExtractionError(f"Existing Markdown transcript not found: {note}")
    output = run_obsidian(config, "properties", f"path={rel}", "format=json")
    return note, note.stem, parse_json_object(output, "note properties")


def normalize_title(value: str, config: dict[str, Any]) -> str:
    value = unicodedata.normalize("NFKC", Path(value).stem).strip().casefold()
    for rule in config.get("titlePrefixRules", []):
        value = re.sub(rule["pattern"], rule.get("replacement", ""), value, count=1, flags=re.IGNORECASE)
    value = re.sub(r"[\s_]+", "-", value)
    value = re.sub(r"-+", "-", value)
    return value.strip("-")


def canonical_id(value: Any) -> str:
    raw = re.sub(r"[^0-9a-f]", "", str(value).casefold())
    return raw if len(raw) == 32 else ""


def title_fields(db: sqlite3.Connection, row: sqlite3.Row) -> list[tuple[str, str]]:
    fields = [("userChosenTitle", row["userChosenTitle"]), ("aiTitle", row["aiTitle"]),
              ("originalFilename", row["originalFilename"])]
    parents = [(key, row[key]) for key in PARENT_TITLES if key in row.keys() and row[key] is not None]
    if len(parents) > 1:
        raise ExtractionError(f"MacWhisper session {row['id'].hex()} links to multiple library records")
    for foreign_key, parent_id in parents:
        table, _ = PARENT_TITLES[foreign_key]
        columns = {item[1] for item in db.execute(f'PRAGMA table_info("{table}")')}
        if "title" in columns:
            parent = db.execute(f'SELECT title FROM "{table}" WHERE id=?', (parent_id,)).fetchone()
            if parent and parent[0]:
                fields.append((f"{table}.title", parent[0]))
    return [(key, str(value)) for key, value in fields if value]


def session_rows(db: sqlite3.Connection) -> list[sqlite3.Row]:
    required = {"id", "userChosenTitle", "aiTitle", "originalFilename", "dateCreated", "dateDeleted",
                "modelIdentifer", "modelEngine", "playbackDuration", "speakerRecognitionModel",
                "timeTakenToTranscribe"}
    columns = {row[1] for row in db.execute('PRAGMA table_info("session")')}
    if not required.issubset(columns):
        raise ExtractionError("MacWhisper session schema differs; refusing to guess field mappings")
    return db.execute("SELECT * FROM session WHERE dateDeleted IS NULL").fetchall()


def note_id_values(properties: dict[str, Any]) -> set[str]:
    values = set()
    for key, value in properties.items():
        if key.casefold().replace("_", "-") in ID_PROPERTIES:
            for item in value if isinstance(value, list) else [value]:
                if item is not None and canonical_id(item):
                    values.add(canonical_id(item))
    return values


def filename_dates(title: str) -> set[str]:
    m = re.match(r"^(\d{6})-", Path(title).stem)
    if not m:
        return set()
    try:
        return {dt.datetime.strptime(m.group(1), "%m%d%y").date().isoformat()}
    except ValueError:
        return set()


def match_session(db: sqlite3.Connection, title: str, properties: dict[str, Any], config: dict[str, Any]) -> tuple[sqlite3.Row, str, str]:
    rows = session_rows(db)
    ids = note_id_values(properties)
    if ids:
        matches = [row for row in rows if row["id"].hex().casefold() in ids]
        if len(matches) != 1:
            raise ExtractionError(f"Explicit MacWhisper ID matched {len(matches)} records; refusing title fallback")
        return matches[0], "explicit session ID", "id"

    wanted = normalize_title(title, config)
    candidates: list[tuple[sqlite3.Row, str, str]] = []
    for row in rows:
        for field, value in title_fields(db, row):
            if normalize_title(value, config) == wanted:
                candidates.append((row, field, value))
                break
    if not candidates:
        raise ExtractionError(f"No exact normalized MacWhisper title match for {title!r}")
    if len(candidates) == 1:
        row, field, value = candidates[0]
        return row, f"exact normalized title in {field}", value

    # A filename date and note date may disambiguate duplicate exact titles; otherwise stop.
    dates = filename_dates(title)
    note_date = str(properties.get("date") or "")[:10]
    if note_date:
        dates.add(note_date)
    dated = [item for item in candidates if str(item[0]["dateCreated"] or "")[:10] in dates]
    if len(dated) == 1:
        row, field, value = dated[0]
        return row, f"exact title in {field} plus matching date", value
    raise ExtractionError(
        f"{len(candidates)} exact-title records match {title!r}; date did not disambiguate. "
        "Stop and confirm the MacWhisper record instead of guessing."
    )


def merge_intervals(intervals: list[tuple[float, float]]) -> float:
    if not intervals:
        return 0.0
    intervals.sort()
    total = 0.0
    start, end = intervals[0]
    for next_start, next_end in intervals[1:]:
        if next_start <= end:
            end = max(end, next_end)
        else:
            total += end - start
            start, end = next_start, next_end
    return total + end - start


def timed_words(value: Any) -> list[dict[str, Any]] | None:
    if value is None:
        return None
    if isinstance(value, bytes):
        value = value.decode("utf-8", errors="replace")
    try:
        parsed = json.loads(value) if isinstance(value, str) else value
    except (json.JSONDecodeError, TypeError):
        return None
    return parsed if isinstance(parsed, list) else None


def speaker_rows(db: sqlite3.Connection, sid: bytes) -> list[tuple[bytes, str, float | None]]:
    rows = db.execute(
        "SELECT sp.id, sp.name, MIN(t.start) AS first_start "
        "FROM session_speaker ss JOIN speaker sp ON sp.id=ss.speakerID "
        "LEFT JOIN transcriptline t ON t.sessionId=ss.sessionID AND t.speakerID=ss.speakerID "
        "WHERE ss.sessionID=? GROUP BY sp.id,sp.name ORDER BY first_start,sp.name",
        (sid,),
    ).fetchall()
    if not rows:
        rows = db.execute(
            "SELECT sp.id, sp.name, MIN(t.start) AS first_start "
            "FROM transcriptline t JOIN speaker sp ON sp.id=t.speakerID "
            "WHERE t.sessionId=? GROUP BY sp.id,sp.name ORDER BY first_start,sp.name", (sid,)
        ).fetchall()
    return [(r[0], r[1] or f"Speaker {r[0].hex()[:8]}", r[2]) for r in rows]


def compact_number(value: float, precision: int) -> str:
    return f"{value:.{precision}f}".rstrip("0").rstrip(".") or "0"


def format_speaker_stat(name: str, time_share_percent: float | None, wpm: float | None,
                        precision: int = 1) -> str | None:
    if time_share_percent is None and wpm is None:
        return None
    share = "" if time_share_percent is None else compact_number(round(time_share_percent / 100, precision + 2), precision + 2)
    if share.startswith("0."):
        share = share[1:]
    pace = "" if wpm is None else compact_number(round(wpm, precision), precision)
    return f"{name}-{share}-{pace}"


def speaker_stats(db: sqlite3.Connection, sid: bytes, config: dict[str, Any]) -> tuple[list[dict[str, Any]], list[str], int]:
    speakers = speaker_rows(db, sid)
    lines = db.execute(
        "SELECT speakerID,start,end,text,wordsJson FROM transcriptline "
        "WHERE sessionId=? ORDER BY COALESCE(orderIndex,start),start", (sid,)
    ).fetchall()
    stats: dict[bytes, dict[str, Any]] = {
        speaker_id: {"name": name, "words": 0, "word_intervals": [], "segment_intervals": [],
                     "word_timing_complete": True}
        for speaker_id, name, _ in speakers
    }
    for line in lines:
        speaker_id = line["speakerID"]
        if speaker_id not in stats:
            continue
        item = stats[speaker_id]
        words = timed_words(line["wordsJson"])
        if words is None or not words:
            item["word_timing_complete"] = False
            item["words"] += len((line["text"] or "").split())
        else:
            item["words"] += len(words)
            for word in words:
                start, end = word.get("startTime"), word.get("endTime")
                if isinstance(start, (int, float)) and isinstance(end, (int, float)) and end >= start:
                    if end > start:
                        item["word_intervals"].append((float(start), float(end)))
                else:
                    item["word_timing_complete"] = False
        if isinstance(line["start"], (int, float)) and isinstance(line["end"], (int, float)) and line["end"] > line["start"]:
            item["segment_intervals"].append((float(line["start"]), float(line["end"])))

    decimals = int(config.get("speakerStatsPrecision", 1))
    unit_scale = 1000.0 if config.get("timestampUnit") == "milliseconds" else 1.0
    durations: dict[bytes, float] = {}
    bases: dict[bytes, str] = {}
    for speaker_id, item in stats.items():
        # Word timestamp spans measure voiced-word duration only and exclude
        # the natural gaps between words, inflating words per minute. Segment
        # timings cover each utterance, so use them whenever available.
        if item["segment_intervals"]:
            raw = merge_intervals(item["segment_intervals"])
            bases[speaker_id] = "segment-level"
        elif item["word_timing_complete"] and item["word_intervals"]:
            raw = merge_intervals(item["word_intervals"])
            bases[speaker_id] = "word-level fallback"
        else:
            raw = 0.0
            bases[speaker_id] = "unavailable"
        durations[speaker_id] = raw / unit_scale
    attributed_total = sum(durations.values())
    result = []
    display = []
    for speaker_id, name, _ in speakers:
        item = stats[speaker_id]
        seconds = durations[speaker_id]
        time_share = (seconds / attributed_total * 100) if attributed_total else None
        wpm = (item["words"] * 60 / seconds) if seconds > 0 else None
        record = {
            "name": name,
            "speaking_time_percent": round(time_share, decimals) if time_share is not None else None,
            "words_per_minute": round(wpm, decimals) if wpm is not None else None,
            "timing_basis": bases[speaker_id],
        }
        result.append(record)
        line = format_speaker_stat(name, record["speaking_time_percent"], record["words_per_minute"], decimals)
        if line is not None:
            display.append(line)
    return result, display, sum(item["words"] for item in stats.values())


def format_duration(seconds: float | None) -> str | None:
    if seconds is None or seconds < 0:
        return None
    total = int(round(seconds))
    hours, rem = divmod(total, 3600)
    minutes, sec = divmod(rem, 60)
    return f"{hours:02d}:{minutes:02d}:{sec:02d}" if hours else f"{minutes:02d}:{sec:02d}"


def validate_timing_scale(db: sqlite3.Connection, sid: bytes, duration: float | None,
                           config: dict[str, Any]) -> None:
    if duration is None or duration <= 0:
        return
    row = db.execute("SELECT MAX(end) FROM transcriptline WHERE sessionId=?", (sid,)).fetchone()
    max_end = row[0] if row else None
    if max_end is None or max_end <= 0:
        return
    scale = 1000.0 if config.get("timestampUnit") == "milliseconds" else 1.0
    ratio = float(max_end) / duration
    if not (scale / 10 <= ratio <= scale * 10):
        raise ExtractionError(
            f"Transcript timing scale does not match private config: max segment end / "
            f"playback duration = {ratio:.3g}; refusing to compute speaker times"
        )


def recording_duration(row: sqlite3.Row, db: sqlite3.Connection) -> tuple[float | None, str | None]:
    if row["playbackDuration"] is not None:
        return float(row["playbackDuration"]), "session.playbackDuration"
    for foreign_key, (table, _) in PARENT_TITLES.items():
        parent_id = row[foreign_key]
        if parent_id is None:
            continue
        columns = {item[1] for item in db.execute(f'PRAGMA table_info("{table}")')}
        if "duration" not in columns:
            continue
        parent = db.execute(f'SELECT duration FROM "{table}" WHERE id=?', (parent_id,)).fetchone()
        if parent and parent[0] is not None:
            return float(parent[0]), f"{table}.duration"
    return None, None


def checkpoint_identifier(notice_text: str) -> str | None:
    match = re.search(r"^Original checkpoint:\s*(https?://[^\s)]+)", notice_text, flags=re.IGNORECASE | re.MULTILINE)
    return match.group(1).rstrip(".,)").rsplit("/", 1)[-1].split("?", 1)[0] if match else None


def checkpoint_property_label(checkpoint_id: str) -> str:
    return re.sub(r"[-_]diarization$", "", checkpoint_id, flags=re.IGNORECASE)


def resolve_diarization_model(raw_identifier: str | None, database_path: str) -> tuple[str | None, str | None, str | None, str]:
    if not raw_identifier:
        return None, None, None, "session identifier missing"
    model_root = Path(database_path).resolve().parent.parent / "models"
    if not model_root.is_dir():
        return None, None, None, "model asset directory missing"
    candidates: dict[str, tuple[str, Path]] = {}
    for notice in model_root.rglob("NOTICE.txt"):
        parts = notice.relative_to(model_root).parts[:-1]
        try:
            text = notice.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        checkpoint_id = checkpoint_identifier(text)
        if checkpoint_id and (
            raw_identifier.casefold() in {part.casefold() for part in parts}
            or checkpoint_id.casefold() == raw_identifier.casefold()
        ):
            candidates.setdefault(checkpoint_id.casefold(), (checkpoint_id, notice))
    if len(candidates) != 1:
        status = "no matching checkpoint metadata" if not candidates else "multiple matching checkpoints"
        return None, None, None, status
    checkpoint_id, notice = next(iter(candidates.values()))
    label = checkpoint_property_label(checkpoint_id)
    return label or None, checkpoint_id, str(notice), "resolved from model NOTICE.txt"


def extract(row: sqlite3.Row, db: sqlite3.Connection, config: dict[str, Any],
            match_method: str, matched_title: str) -> dict[str, Any]:
    sid = row["id"]
    duration, duration_source = recording_duration(row, db)
    validate_timing_scale(db, sid, duration, config)
    transcribe = float(row["timeTakenToTranscribe"]) if row["timeTakenToTranscribe"] is not None else None
    speed = duration / transcribe if duration is not None and transcribe and transcribe > 0 else None
    speakers = speaker_rows(db, sid)
    stats, stat_lines, word_count = speaker_stats(db, sid, config)
    model = row["modelIdentifer"]
    engine = row["modelEngine"]
    diarization = row["speakerRecognitionModel"]
    diarization_display, diarization_checkpoint, diarization_source, diarization_resolution = resolve_diarization_model(
        diarization, config["database"]
    )
    property_values = {
        "transcription-model": model,
        "engine": engine,
        "duration": format_duration(duration),
        "diarization-model": diarization_display,
        "speaker-count": len(speakers),
        "speakers": [name for _, name, _ in speakers],
        "speaker-stats": stat_lines,
        "word-count": word_count,
        "transcribe-time": format_duration(transcribe),
        "transcribe-speed-xrealtime": round(speed, 2) if speed is not None else None,
    }
    warnings = []
    if model is None: warnings.append("No transcription model stored on this session")
    if engine is None: warnings.append("No engine stored on this session")
    if diarization is None:
        warnings.append("No diarization model identifier stored on this session")
    elif diarization_display is None:
        warnings.append(f"Could not resolve an exact diarization checkpoint ({diarization_resolution}); property left blank")
    if transcribe is None or transcribe <= 0: warnings.append("No valid transcription time; real-time speed unavailable")
    if any(item["timing_basis"] == "word-level fallback" for item in stats):
        warnings.append("At least one speaker's speaking time/WPM uses word-level timing because segment timing is unavailable")
    if any(item["timing_basis"] == "unavailable" for item in stats):
        warnings.append("At least one speaker lacks usable timing; WPM/speaking time is unavailable")
    linked_speakers = db.execute(
        "SELECT COUNT(DISTINCT speakerID) FROM session_speaker WHERE sessionID=?", (sid,)
    ).fetchone()[0]
    timing_bases = {item["timing_basis"] for item in stats}
    speaker_source = "session_speaker -> speaker.name" if linked_speakers else "transcriptline.speakerID -> speaker.name"
    if timing_bases == {"segment-level"}:
        stats_source = "transcriptline.wordsJson + start/end (word count and segment timing)"
    elif "segment-level" in timing_bases:
        stats_source = "transcriptline.wordsJson + start/end (mixed segment timing)"
    elif "word-level fallback" in timing_bases:
        stats_source = "transcriptline.wordsJson (word-timing fallback)"
    elif stats:
        stats_source = "transcriptline; timing unavailable"
    else:
        stats_source = "no speaker transcript lines"
    field_sources = {
        "transcription-model": {"source": "session.modelIdentifer", "stored": model is not None},
        "engine": {"source": "session.modelEngine", "stored": engine is not None},
        "duration": {"source": duration_source, "stored": duration is not None},
        "diarization-model": {
            "raw_source": "session.speakerRecognitionModel",
            "raw_identifier": diarization,
            "checkpoint_source": diarization_source,
            "checkpoint_id": diarization_checkpoint,
            "property_value": diarization_display,
            "stored": diarization_display is not None,
            "resolution": diarization_resolution,
            "has_been_diarized": bool(row["hasBeenDiarized"]),
        },
        "speaker-count": {"source": speaker_source, "stored": bool(speakers)},
        "speakers": {"source": speaker_source, "stored": bool(speakers)},
        "speaker-stats": {"source": stats_source, "stored": bool(stats)},
        "word-count": {"source": "sum of transcriptline.wordsJson (text-token fallback)", "stored": bool(stats)},
        "transcribe-time": {
            "source": "session.timeTakenToTranscribe",
            "stored": transcribe is not None,
        },
        "transcribe-speed-xrealtime": {
            "source": "effective recording duration / session.timeTakenToTranscribe",
            "stored": speed is not None,
        },
    }
    try:
        session_uuid = str(uuid.UUID(bytes=sid))
    except (ValueError, AttributeError):
        session_uuid = sid.hex()
    return {
        "matched_record": {
            "session_id": session_uuid,
            "session_id_hex": sid.hex(),
            "title": row["userChosenTitle"],
            "matched_title_field": matched_title,
            "match_method": match_method,
            "date_created": row["dateCreated"],
        },
        "metadata": {
            "transcription_model": model,
            "engine": engine,
            "duration_seconds": round(duration, 3) if duration is not None else None,
            "duration_display": format_duration(duration),
            "duration_source": duration_source,
            "diarization_model": diarization,
            "diarization_model_display": diarization_display,
            "diarization_model_checkpoint_id": diarization_checkpoint,
            "diarization_model_source": diarization_source,
            "diarization_model_resolution": diarization_resolution,
            "diarization_performed": bool(row["hasBeenDiarized"]),
            "speaker_count": len(speakers),
            "speaker_names": [name for _, name, _ in speakers],
            "speaker_stats": stats,
            "word_count": word_count,
            "transcription_time_seconds": round(transcribe, 3) if transcribe is not None else None,
            "transcription_time_display": format_duration(transcribe),
            "transcription_speed_x_realtime": round(speed, 2) if speed is not None else None,
        },
        "obsidian_properties": property_values,
        "field_sources": field_sources,
        "speaker_stats_property_lines": stat_lines,
        "definitions": {
            "speaker_stats_property_format": "speaker-.45-100 means 45% of attributed speaking time and 100 WPM; the share is stored as a fraction and displayed without a leading zero",
            "speaking_time_percent": "speaker speaking time divided by the sum of speaker-attributed times; overlapping speakers can overlap",
            "words_per_minute": "speaker word count divided by that speaker's merged utterance duration in minutes",
            "word_count": "sum of speaker-attributed transcript words",
            "transcription_speed_x_realtime": "effective recording duration / timeTakenToTranscribe; both database durations are seconds",
        },
        "warnings": warnings,
    }


def self_test() -> None:
    assert format_duration(93.766) == "01:34"
    assert format_duration(4375.882) == "01:12:56"
    assert merge_intervals([(0, 100), (50, 150), (200, 250)]) == 200
    assert format_speaker_stat("speaker", 45, 100) == "speaker-.45-100"
    assert format_speaker_stat("speaker", 42.2, 181.0) == "speaker-.422-181"
    assert format_speaker_stat("speaker", None, None) is None
    assert filename_dates("070126-example") == {"2026-07-01"}
    assert filename_dates("260701-example") == set()
    date_db = sqlite3.connect(":memory:")
    date_db.row_factory = sqlite3.Row
    date_db.execute(
        "CREATE TABLE session(id BLOB,userChosenTitle TEXT,aiTitle TEXT,originalFilename TEXT,"
        "dateCreated TEXT,dateDeleted TEXT,modelIdentifer TEXT,modelEngine TEXT,playbackDuration REAL,"
        "speakerRecognitionModel TEXT,timeTakenToTranscribe REAL)"
    )
    older_id = bytes.fromhex("00112233445566778899AABBCCDDEEFF")
    current_id = bytes.fromhex("10112233445566778899AABBCCDDEEFF")
    for session_id, created in ((older_id, "2007-01-26"), (current_id, "2026-07-01")):
        date_db.execute(
            "INSERT INTO session VALUES(?,?,?,?,?,?,?,?,?,?,?)",
            (session_id, "070126-example", None, None, created, None, None, None, None, None, None),
        )
    matched, method, _ = match_session(date_db, "070126-example", {}, {})
    assert bytes(matched["id"]) == current_id and "matching date" in method
    date_db.close()
    checkpoint = checkpoint_identifier("Original checkpoint: https://huggingface.co/nvidia/Nemotron-3-Diarization")
    assert checkpoint == "Nemotron-3-Diarization"
    assert checkpoint_property_label(checkpoint) == "Nemotron-3"
    with tempfile.TemporaryDirectory() as tmp:
        app_root = Path(tmp) / "MacWhisper"
        db_path = app_root / "Database" / "main.sqlite"
        model_dir = app_root / "models" / "speakerkit-pro" / "backend-x" / "nemotron-3-diarization" / "1"
        model_dir.mkdir(parents=True)
        (model_dir / "NOTICE.txt").write_text(
            "Original checkpoint: https://huggingface.co/nvidia/Nemotron-3-Diarization", encoding="utf-8"
        )
        resolved = resolve_diarization_model("backend-x", str(db_path))
        assert resolved[:2] == ("Nemotron-3", "Nemotron-3-Diarization")
        other_dir = app_root / "models" / "speakerkit-pro" / "backend-x" / "another-model" / "1"
        other_dir.mkdir(parents=True)
        (other_dir / "NOTICE.txt").write_text(
            "Original checkpoint: https://huggingface.co/nvidia/Another-2-Diarization", encoding="utf-8"
        )
        assert resolve_diarization_model("backend-x", str(db_path))[3] == "multiple matching checkpoints"
    assert normalize_title("d093026-coulombelab-meeting", {
        "titlePrefixRules": [{"pattern": "^d(?=\\d{6}-)", "replacement": ""}]
    }) == "093026-coulombelab-meeting"
    assert normalize_title("r-070126-silab-cv-meeting", {
        "titlePrefixRules": [{"pattern": "^r-", "replacement": ""}]
    }) == "070126-silab-cv-meeting"
    print("self-test passed")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("note", nargs="?", help="existing transcript note path inside the configured vault")
    parser.add_argument("--title", help="exact transcript title override; normally inferred from the note filename")
    parser.add_argument("--config", help="private config path; defaults to $PI_CODING_AGENT_DIR/macwhisper-note-properties.local.json")
    parser.add_argument("--self-test", action="store_true", help="run local checks without reading user data")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return 0
    if not args.note and not args.title:
        parser.error("provide an existing transcript note path or --title")
    config = load_config(args.config)
    note, stem, properties = note_context(args.note, config)
    title = args.title or stem
    db_uri = Path(config["database"]).as_uri() + "?mode=ro"
    db = sqlite3.connect(db_uri, uri=True, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA query_only=ON")
    try:
        match, method, matched_title = match_session(db, title, properties, config)
        result = extract(match, db, config, method, matched_title)
        if note:
            result["input_note"] = note.relative_to(Path(config["vaultRoot"])).as_posix()
        print(json.dumps(result, ensure_ascii=False, indent=2))
    finally:
        db.close()
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (ExtractionError, sqlite3.Error, OSError, subprocess.TimeoutExpired, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(2)
