#!/usr/bin/env python3
"""Validate a cloze draft and publish its CSV plus SQLite draft ledger (stdlib only)."""
import argparse
import csv
import json
import os
import re
import sqlite3
import tempfile
from datetime import datetime, timezone
from pathlib import Path

SLUG = re.compile(r"^[a-z0-9][a-z0-9_-]*$")
# Card IDs from atomic notes: <note-slug>.<prompt-slug>. Exported as the Anki
# note GUID so a re-import updates the card in place and keeps its schedule.
ANKI_ID = re.compile(r"^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$")
CLOZE = re.compile(r"\{\{c(\d+)::([^{}\n]+?)\}\}")
# Portable fallback: copy of this vault's 00 Base Template frontmatter.
BASE_TEMPLATE = """---
date:
state:
para:
type:
subtype:
instance:
subinstance:
triage:
reviewed-on:
author:
source: []
wiki:
tags: []
---
"""
SCHEMA = """
CREATE TABLE IF NOT EXISTS batches (
 batch_id TEXT PRIMARY KEY, title TEXT NOT NULL, sources TEXT NOT NULL,
 csv_path TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cards (
 batch_id TEXT NOT NULL REFERENCES batches(batch_id), id TEXT NOT NULL,
 concept TEXT NOT NULL, priority TEXT NOT NULL, source TEXT NOT NULL,
 text TEXT NOT NULL, extra TEXT NOT NULL, tags TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'draft', revision INTEGER NOT NULL DEFAULT 1,
 updated_at TEXT NOT NULL, anki_id TEXT, PRIMARY KEY(batch_id,id)
);
"""


def validate(data):
    if not isinstance(data, dict) or not SLUG.fullmatch(data.get("batch_id", "")):
        raise ValueError("batch_id must be a lowercase slug")
    if not isinstance(data.get("title"), str) or not data["title"].strip():
        raise ValueError("title is required")
    if not isinstance(data.get("sources"), list) or not data["sources"] or not all(isinstance(s, str) and s.strip() for s in data["sources"]):
        raise ValueError("nonempty sources list is required")
    cards = data.get("cards")
    if not isinstance(cards, list) or not cards:
        raise ValueError("nonempty cards list is required")
    seen_ids, seen_text, seen_anki = set(), set(), set()
    has_anki = {"anki_id" in card for card in cards if isinstance(card, dict)}
    if len(has_anki) > 1:
        raise ValueError("anki_id must be set on every card in a batch or on none")
    for card in cards:
        if not isinstance(card, dict):
            raise ValueError("each card must be an object")
        identifier = card.get("id", "")
        if not isinstance(identifier, str) or not SLUG.fullmatch(identifier) or identifier in seen_ids:
            raise ValueError("card ids must be unique lowercase semantic slugs")
        seen_ids.add(identifier)
        if "anki_id" in card:
            anki_id = card["anki_id"]
            if not isinstance(anki_id, str) or not ANKI_ID.fullmatch(anki_id) or anki_id in seen_anki:
                raise ValueError(f"{identifier}: anki_id must be a unique <note-slug>.<prompt-slug>")
            seen_anki.add(anki_id)
        for field in ("concept", "source", "text"):
            if not isinstance(card.get(field), str) or not card[field].strip():
                raise ValueError(f"{identifier}: {field} is required")
        if card.get("priority") not in ("Core", "Supporting", "Detail"):
            raise ValueError(f"{identifier}: invalid priority")
        if not isinstance(card.get("extra", ""), str):
            raise ValueError(f"{identifier}: extra must be a string")
        tags = card.get("tags", [])
        if not isinstance(tags, list) or not all(isinstance(t, str) and SLUG.fullmatch(t) for t in tags):
            raise ValueError(f"{identifier}: tags must be lowercase slugs")
        text = card["text"]
        matches = list(CLOZE.finditer(text))
        # A note may contain several numbered deletions.  c1 names the central
        # concept; later numbers test independently useful relationships or lists.
        if not matches or "1" not in {m.group(1) for m in matches} or "{{" in CLOZE.sub("", text) or "}}" in CLOZE.sub("", text):
            raise ValueError(f"{identifier}: at least one simple c1 cloze is required; additional numbered clozes are allowed")
        extra = card.get("extra", "")
        if "\n" in text or "\r" in text or "\n" in extra or "\r" in extra:
            raise ValueError(f"{identifier}: use single-line fields")
        if any(ord(char) < 32 or ord(char) == 127 for char in text + extra):
            raise ValueError(f"{identifier}: non-printing control character; escape LaTeX backslashes in the JSON manifest")
        if text in seen_text:
            raise ValueError(f"{identifier}: duplicate cloze text")
        seen_text.add(text)


def publish(data, output_dir, template=None, csv_name=None):
    validate(data)
    output_dir = Path(output_dir).expanduser().resolve()
    if not output_dir.is_dir():
        raise ValueError("output directory must already exist")
    if template is not None:
        template = Path(template)
        if not template.is_file():
            raise ValueError("base template not found")
    batch_id = data["batch_id"]
    db_path = output_dir / "anki-cards.sqlite3"
    now = datetime.now(timezone.utc).isoformat()
    conn = sqlite3.connect(str(db_path))
    temp_path = None
    try:
        conn.execute("PRAGMA foreign_keys=ON")
        conn.executescript(SCHEMA)
        if "anki_id" not in {row[1] for row in conn.execute("PRAGMA table_info(cards)")}:
            conn.execute("ALTER TABLE cards ADD COLUMN anki_id TEXT")
        conn.execute("BEGIN IMMEDIATE")
        existing = conn.execute("SELECT csv_path FROM batches WHERE batch_id=?", (batch_id,)).fetchone()
        if csv_name is not None:
            if Path(csv_name).name != csv_name or not csv_name.endswith(".csv") or csv_name.startswith("."):
                raise ValueError("--csv-name must be a plain .csv filename")
            csv_path = output_dir / csv_name
        elif existing:
            csv_path = Path(existing[0])
            if csv_path.resolve().parent != output_dir or not csv_path.is_file():
                raise ValueError("existing CSV is missing; locate it and pass --csv-name to repair the batch")
        else:
            csv_path = output_dir / (batch_id + ".csv")
        if conn.execute("SELECT 1 FROM batches WHERE csv_path=? AND batch_id!=?", (str(csv_path), batch_id)).fetchone():
            raise ValueError("CSV path belongs to another batch")
        conn.execute("INSERT INTO batches VALUES (?,?,?,?,?) ON CONFLICT(batch_id) DO UPDATE SET title=excluded.title, sources=excluded.sources, csv_path=excluded.csv_path, updated_at=excluded.updated_at", (batch_id, data["title"], json.dumps(data["sources"]), str(csv_path), now))
        ids = []
        for card in data["cards"]:
            identifier = card["id"]
            ids.append(identifier)
            tags = " ".join(dict.fromkeys(card.get("tags", [])))
            values = (card["concept"], card["priority"], card["source"], card["text"], card.get("extra", ""), tags, card.get("anki_id"))
            previous = conn.execute("SELECT concept,priority,source,text,extra,tags,anki_id,state,revision FROM cards WHERE batch_id=? AND id=?", (batch_id, identifier)).fetchone()
            changed = previous is None or previous[:7] != values or previous[7] == "removed"
            if previous is None:
                conn.execute("INSERT INTO cards (batch_id,id,concept,priority,source,text,extra,tags,anki_id,state,revision,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", (batch_id, identifier, *values, "draft", 1, now))
            elif changed:
                conn.execute("UPDATE cards SET concept=?,priority=?,source=?,text=?,extra=?,tags=?,anki_id=?,state='draft',revision=?,updated_at=? WHERE batch_id=? AND id=?", (*values, previous[8] + 1, now, batch_id, identifier))
        placeholders = ",".join("?" for _ in ids)
        conn.execute(f"UPDATE cards SET state='removed',updated_at=? WHERE batch_id=? AND id NOT IN ({placeholders}) AND state!='removed'", (now, batch_id, *ids))
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", newline="", dir=output_dir, prefix=".anki-", suffix=".csv", delete=False) as tmp:
            temp_path = Path(tmp.name)
            with_guid = "anki_id" in data["cards"][0]
            tmp.write("#separator:Comma\n#html:true\n#notetype:Cloze\n")
            tmp.write("#columns:Text,Extra,Tags,GUID\n#tags column:3\n#guid column:4\n" if with_guid else "#columns:Text,Extra,Tags\n#tags column:3\n")
            writer = csv.writer(tmp, lineterminator="\n")
            for card in data["cards"]:
                row = (card["text"], card.get("extra", ""), " ".join(dict.fromkeys(card.get("tags", []))))
                writer.writerow(row + (card["anki_id"],) if with_guid else row)
            tmp.flush()
            os.fsync(tmp.fileno())
        # One folder-level note in every output folder; no YAML in an Anki CSV.
        index = output_dir / "Anki.md"
        if not index.exists():
            base = template.read_text(encoding="utf-8") if template else BASE_TEMPLATE
            if not base.startswith("---\n") or "\n---\n" not in base[4:]:
                raise ValueError("base template lacks YAML frontmatter")
            with index.open("x", encoding="utf-8") as f:
                f.write(base.rstrip() + "\n\n# Anki card batches\n\n## Concept map\n")
        content = index.read_text(encoding="utf-8")
        link = f"[[{csv_path.name}]]"
        if link not in content:
            with index.open("a", encoding="utf-8") as f:
                f.write(f"\n- {link} — {data['title']} ({len(data['cards'])} cloze notes; state in SQLite)\n")
        os.replace(str(temp_path), str(csv_path))
        temp_path = None
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
    return csv_path, db_path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["publish", "approve", "context"])
    parser.add_argument("--input")
    parser.add_argument("--batch-id")
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--template")
    parser.add_argument("--csv-name", help="existing CSV filename when repairing a batch path")
    args = parser.parse_args()
    if args.command == "context":
        db_path = Path(args.output_dir).expanduser().resolve() / "anki-cards.sqlite3"
        if not db_path.is_file():
            print(json.dumps({"cards": []}))
            return
        with sqlite3.connect(str(db_path)) as conn:
            conn.row_factory = sqlite3.Row
            cards = [dict(row) for row in conn.execute("SELECT batch_id,id,anki_id,concept,priority,source,text,extra,tags,state,revision FROM cards WHERE state!='removed' ORDER BY batch_id,id")]
        print(json.dumps({"cards": cards}, ensure_ascii=False))
    elif args.command == "approve":
        if not args.batch_id or not SLUG.fullmatch(args.batch_id):
            parser.error("approve requires --batch-id lowercase slug")
        db_path = Path(args.output_dir).expanduser().resolve() / "anki-cards.sqlite3"
        if not db_path.is_file():
            parser.error("no draft database exists")
        with sqlite3.connect(str(db_path)) as conn:
            count = conn.execute("SELECT COUNT(*) FROM cards WHERE batch_id=? AND state='draft'", (args.batch_id,)).fetchone()[0]
            if not count:
                parser.error("no draft cards in this batch")
            conn.execute("UPDATE cards SET state='approved',updated_at=? WHERE batch_id=? AND state='draft'", (datetime.now(timezone.utc).isoformat(), args.batch_id))
        print(json.dumps({"batch_id": args.batch_id, "approved": count, "database": str(db_path)}))
    else:
        if not args.input:
            parser.error("publish requires --input")
        data = json.loads(Path(args.input).read_text(encoding="utf-8"))
        csv_path, db_path = publish(data, args.output_dir, args.template, args.csv_name)
        print(json.dumps({"csv": str(csv_path), "database": str(db_path), "cards": len(data["cards"])}))


if __name__ == "__main__":
    main()
