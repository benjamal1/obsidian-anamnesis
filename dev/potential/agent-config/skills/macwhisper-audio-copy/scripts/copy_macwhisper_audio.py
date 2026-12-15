#!/usr/bin/env python3
"""Copy one session's unique MacWhisper merged audio beside its transcript note."""

import argparse
import hashlib
import json
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

AUDIO_EXTENSIONS = {".m4a", ".mp3", ".wav", ".aac", ".mp4", ".mov"}
MEMO_FOLDER = Path("03 RESOURCES/AutoNotes/01-Memos")


def normalize_name(value: str, prefix_rules: list[dict[str, str]]) -> str:
    value = value.strip()
    if Path(value).suffix.casefold() in AUDIO_EXTENSIONS | {".md"}:
        value = Path(value).stem
    for rule in prefix_rules:
        value = re.sub(rule["pattern"], rule["replacement"], value, count=1)
    return value.casefold()


def locate_merged_audio(
    db: sqlite3.Connection, media_root: Path, basename: str, prefix_rules: list[dict[str, str]]
) -> tuple[sqlite3.Row, sqlite3.Row, Path, str]:
    key = normalize_name(basename, prefix_rules)
    sessions: dict[bytes, tuple[sqlite3.Row, str]] = {}
    for row in db.execute(
        "SELECT id,userChosenTitle,aiTitle,originalFilename,dateCreated,dateDeleted,isMergedFromMultipleTracks "
        "FROM session WHERE dateDeleted IS NULL"
    ):
        matched_title = next(
            (value for value in (row["userChosenTitle"], row["aiTitle"], row["originalFilename"])
             if value and normalize_name(value, prefix_rules) == key),
            None,
        )
        if matched_title:
            sessions[bytes(row["id"])] = (row, matched_title)
    if not sessions:
        raise RuntimeError(f"No exact active session matches {basename!r}")

    merged_matches = []
    for session, matched_title in sessions.values():
        if not session["isMergedFromMultipleTracks"]:
            continue
        media = db.execute(
            "SELECT filename,fileExtension,type FROM mediafile WHERE sessionID=? AND type='mergedMultitrack'",
            (session["id"],),
        ).fetchall()
        if len(media) > 1:
            raise RuntimeError("A matching merged session has multiple mergedMultitrack media records")
        if not media:
            continue
        item = media[0]
        if (item["fileExtension"] or "").lstrip(".").casefold() != "m4a":
            raise RuntimeError(f"Expected merged M4A; database reports {item['fileExtension']!r}")
        source = (media_root / item["filename"]).resolve()
        if not source.is_relative_to(media_root.resolve()):
            raise RuntimeError("Resolved media path is outside MacWhisper's ExternalMedia directory")
        if not source.is_file() or source.is_symlink():
            raise RuntimeError(f"Merged audio file is missing or not a regular file: {source}")
        merged_matches.append((session, item, source, matched_title))
    if len(merged_matches) != 1:
        raise RuntimeError(f"Expected one merged audio match for {basename!r}; found {len(merged_matches)}")
    return merged_matches[0]


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def resolve_note(note_arg: str, vault_root: Path) -> tuple[Path, str, str]:
    path = Path(note_arg).expanduser()
    if path.suffix.casefold() != ".md":
        path = Path(f"{path}.md")
    if not path.is_absolute():
        path = vault_root / path
    path = path.resolve()
    root = vault_root.resolve()
    try:
        relative = path.relative_to(root).as_posix()
    except ValueError as exc:
        raise RuntimeError("Transcript note must be inside the configured Obsidian vault") from exc
    if not path.is_file():
        raise RuntimeError(f"Transcript note not found: {relative}")
    return path, relative, path.stem


def call_obsidian(cli: Path, vault_name: str, *args: str) -> str:
    result = subprocess.run(
        [str(cli), f"vault={vault_name}", *args], capture_output=True, text=True, timeout=45
    )
    if result.returncode:
        raise RuntimeError(f"Obsidian CLI {args[0]} failed: {result.stderr.strip() or result.stdout.strip()}")
    return result.stdout.strip()


def read_properties(cli: Path, vault_name: str, note_relative: str) -> dict[str, Any]:
    output = call_obsidian(cli, vault_name, "properties", f"path={note_relative}", "format=json")
    start = output.find("{")
    if start < 0:
        if "No frontmatter found" in output:
            return {}
        raise RuntimeError(f"Could not read note properties: {output}")
    try:
        value, _ = json.JSONDecoder().raw_decode(output[start:])
    except json.JSONDecodeError as exc:
        raise RuntimeError("Obsidian returned invalid property JSON") from exc
    if not isinstance(value, dict):
        raise RuntimeError("Obsidian properties response was not an object")
    return value


def source_matches(value: Any, expected: str) -> bool:
    return value == expected or value == [expected]


def source_is_blank(value: Any) -> bool:
    return value is None or value == "" or value == []


def copy_without_overwrite(source: Path, destination: Path, expected_hash: str) -> bool:
    if destination.is_symlink():
        raise RuntimeError(f"Destination is a symlink; refusing: {destination}")
    if destination.exists():
        if not destination.is_file() or sha256(destination) != expected_hash:
            raise RuntimeError(f"Destination exists with different content; refusing to overwrite: {destination}")
        return False
    if not destination.parent.is_dir():
        raise RuntimeError(f"Memo folder does not exist: {destination.parent}")

    try:
        fd = os.open(destination, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644)
    except FileExistsError as exc:
        if destination.is_file() and sha256(destination) == expected_hash:
            return False
        raise RuntimeError(f"Destination appeared during copy; refusing to overwrite: {destination}") from exc
    try:
        with source.open("rb") as incoming, os.fdopen(fd, "wb") as outgoing:
            shutil.copyfileobj(incoming, outgoing)
            outgoing.flush()
            os.fsync(outgoing.fileno())
        shutil.copystat(source, destination)
        if sha256(destination) != expected_hash:
            raise RuntimeError("Destination hash differs after copy")
        return True
    except Exception:
        if destination.exists() and destination.is_file() and sha256(destination) != expected_hash:
            destination.unlink()
        raise


def load_config(config_path: Path) -> dict[str, Any]:
    try:
        config = json.loads(config_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"Could not read local config: {config_path}") from exc
    for field in ("database", "vaultRoot", "vaultName", "obsidianCli"):
        if not config.get(field):
            raise RuntimeError(f"Local config is missing {field!r}")
    return config


def self_test() -> None:
    rules = [{"pattern": r"^r-", "replacement": ""}]
    assert normalize_name("r-example.md", rules) == normalize_name("example", rules)
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        media_root = root / "ExternalMedia"
        media_root.mkdir()
        audio = media_root / "merged.m4a"
        audio.write_bytes(b"merged test audio")
        db = sqlite3.connect(":memory:")
        db.row_factory = sqlite3.Row
        db.executescript(
            "CREATE TABLE session(id BLOB,userChosenTitle TEXT,aiTitle TEXT,originalFilename TEXT,"
            "dateCreated TEXT,dateDeleted TEXT,isMergedFromMultipleTracks INTEGER);"
            "CREATE TABLE mediafile(filename TEXT,fileExtension TEXT,type TEXT,sessionID BLOB);"
        )
        nonmerged_id = bytes.fromhex("00112233445566778899AABBCCDDEEFF")
        merged_id = bytes.fromhex("10112233445566778899AABBCCDDEEFF")
        db.execute(
            "INSERT INTO session VALUES(?,?,?,?,?,?,?)",
            (nonmerged_id, "r-example", None, None, "2026-01-01", None, 0),
        )
        db.execute(
            "INSERT INTO session VALUES(?,?,?,?,?,?,?)",
            (merged_id, "example", None, None, "2026-01-02", None, 1),
        )
        db.execute(
            "INSERT INTO mediafile VALUES(?,?,?,?)",
            ("merged.m4a", "m4a", "mergedMultitrack", merged_id),
        )
        rules = [{"pattern": r"^r-", "replacement": ""}]
        session, media, found, matched_title = locate_merged_audio(db, media_root, "example", rules)
        assert bytes(session["id"]) == merged_id
        assert session["userChosenTitle"] == "example" and matched_title == "example"
        assert media["type"] == "mergedMultitrack" and found.resolve() == audio.resolve()
        assert sha256(found) == sha256(audio)
        db.close()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("note_path", nargs="?", help="Existing transcript note path, absolute or vault-relative")
    parser.add_argument("--config", type=Path, help="Local MacWhisper/Obsidian config JSON")
    parser.add_argument("--dry-run", action="store_true", help="Report the unique match without copying or updating")
    parser.add_argument("--self-test", action="store_true", help="Run isolated tests without user data")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        print("self-test passed")
        return 0
    if not args.note_path:
        parser.error("note_path is required unless --self-test is used")

    agent_dir = os.environ.get("PI_CODING_AGENT_DIR")
    config_path = args.config or (Path(agent_dir) / "macwhisper-note-properties.local.json" if agent_dir else None)
    if config_path is None:
        raise RuntimeError("Set PI_CODING_AGENT_DIR or pass --config")
    config = load_config(config_path.expanduser())
    db_path = Path(config["database"]).expanduser().resolve()
    vault_root = Path(config["vaultRoot"]).expanduser().resolve()
    cli = Path(config["obsidianCli"]).expanduser()
    if not db_path.is_file() or not cli.is_file():
        raise RuntimeError("Configured database or Obsidian CLI does not exist")
    note, note_relative, basename = resolve_note(args.note_path, vault_root)
    memo_folder = vault_root / MEMO_FOLDER
    destination = memo_folder / f"{basename}.m4a"
    expected_link = f"[[{destination.name}]]"

    db = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    try:
        session, media, source, matched_title = locate_merged_audio(
            db, db_path.parent / "ExternalMedia", basename, config.get("titlePrefixRules", [])
        )
    finally:
        db.close()

    properties = read_properties(cli, config["vaultName"], note_relative)
    current_source = properties.get("source")
    if not source_is_blank(current_source) and not source_matches(current_source, expected_link):
        raise RuntimeError(f"Conflicting nonblank source property; refusing to overwrite: {current_source!r}")
    source_hash = sha256(source)
    destination_exists = destination.exists()
    if destination_exists and (destination.is_symlink() or not destination.is_file() or sha256(destination) != source_hash):
        raise RuntimeError(f"Destination exists with different content; refusing to overwrite: {destination}")

    report = {
        "note": note_relative,
        "basename": basename,
        "matched_title": matched_title,
        "session_id": bytes(session["id"]).hex().upper(),
        "media_type": media["type"],
        "source_audio": str(source),
        "destination_audio": str(destination),
        "sha256": source_hash,
        "source_property": expected_link,
    }
    if args.dry_run:
        report["status"] = "dry-run; no files or properties changed"
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0

    copied = copy_without_overwrite(source, destination, source_hash)
    if not source_matches(current_source, expected_link):
        call_obsidian(
            cli, config["vaultName"], "property:set", f"path={note_relative}", "name=source",
            f"value={expected_link}", "type=text",
        )
    verified_properties = read_properties(cli, config["vaultName"], note_relative)
    if not source_matches(verified_properties.get("source"), expected_link):
        raise RuntimeError(f"Audio copied but Obsidian source property did not verify on {note_relative}")
    if sha256(destination) != source_hash:
        raise RuntimeError(f"Audio copied and linked, but destination hash verification failed: {destination}")
    report["status"] = "copied and linked" if copied else "already copied; link verified"
    report["destination_sha256"] = sha256(destination)
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, sqlite3.Error, RuntimeError, ValueError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
