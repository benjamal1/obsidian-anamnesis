#!/usr/bin/env python3
"""Validate a card manifest and push it into Anki as Cloze notes (stdlib only).

    anki_push.py validate --manifest cards.json
    anki_push.py push --manifest cards.json

Manifest: {"deck": "Notes", "cards": [
    {"id": "<note-slug>.<prompt-slug>", "text": "Question? {{c1::answer}}", "extra": "", "tags": ["#Bio::Metab"]},
    {"note_id": 123, "mod": 1793296134, "text": "...", "extra": "", "tags": []}]}

A card with `id` is new: it is added with the tag `anki-id::<id>`, or skipped if that id exists.
A card with `note_id` and `mod` updates a note from anki_pull.py. If the note's `mod` changed since
the pull, you edited it, so the update is skipped as a conflict. Your edits are never overwritten.
Tags are only added, never removed. Line breaks become <br>. Exit 2 means Anki is not reachable.
"""
import argparse
import json
import re
import sys
from pathlib import Path

import anki_connect

CLOZE_MODEL = "Cloze"
TEXT_FIELD = "Text"
EXTRA_FIELD = "Back Extra"
ID_TAG_PREFIX = "anki-id::"
CARD_ID = re.compile(r"^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$")
TAG = re.compile(r'^[^\s"]+$')
CLOZE = re.compile(r"\{\{c(\d+)::(.*?)\}\}")


class ManifestError(ValueError):
    pass


def is_update(card):
    return "note_id" in card


def validate(manifest):
    if not isinstance(manifest, dict) or not isinstance(manifest.get("cards"), list) or not manifest["cards"]:
        raise ManifestError("manifest needs a non-empty 'cards' list")
    cards = manifest["cards"]
    if any(not is_update(c) for c in cards if isinstance(c, dict)) and not str(manifest.get("deck", "")).strip():
        raise ManifestError("manifest needs a non-empty 'deck' for new cards")
    seen_ids, seen_text = set(), set()
    for card in cards:
        if not isinstance(card, dict):
            raise ManifestError("each card must be an object")
        label = validate_identity(card, seen_ids)
        text, extra = card.get("text"), card.get("extra", "")
        if not isinstance(text, str) or not isinstance(extra, str):
            raise ManifestError(f"{label}: text and extra must be strings")
        deletions = CLOZE.findall(text)
        if "1" not in {number for number, _ in deletions}:
            raise ManifestError(f"{label}: needs a {{{{c1::...}}}} deletion")
        if any(not answer.strip() or "{" in answer or "}" in answer for _, answer in deletions):
            raise ManifestError(f"{label}: empty deletion or braces inside a deletion")
        if text in seen_text:
            raise ManifestError(f"{label}: duplicate card text")
        seen_text.add(text)
        tags = card.get("tags", [])
        if not isinstance(tags, list) or not all(isinstance(t, str) and TAG.fullmatch(t) for t in tags):
            raise ManifestError(f"{label}: tags must be strings without spaces or quotes")


def validate_identity(card, seen_ids):
    if is_update(card):
        if not isinstance(card["note_id"], int) or not isinstance(card.get("mod"), int):
            raise ManifestError(f"update {card['note_id']!r}: needs integer note_id and mod from anki_pull.py")
        key = card["note_id"]
    else:
        key = card.get("id", "")
        if not isinstance(key, str) or not CARD_ID.fullmatch(key):
            raise ManifestError(f"card id {key!r} must be <note-slug>.<prompt-slug>")
    if key in seen_ids:
        raise ManifestError(f"{key}: appears twice")
    seen_ids.add(key)
    return str(key)


def html(value):
    return value.replace("\r\n", "\n").replace("\n", "<br>")


def fields(card):
    return {TEXT_FIELD: html(card["text"]), EXTRA_FIELD: html(card.get("extra", ""))}


def push(manifest, call=anki_connect.invoke):
    result = {"added": [], "updated": [], "conflicts": [], "exists": [], "failed": []}
    updates = [c for c in manifest["cards"] if is_update(c)]
    new_cards = [c for c in manifest["cards"] if not is_update(c)]
    if updates:
        push_updates(updates, call, result)
    if new_cards:
        push_new(new_cards, manifest["deck"], call, result)
    return result


def push_updates(updates, call, result):
    ids = [c["note_id"] for c in updates]
    current = {n["noteId"]: n for n in call("notesInfo", notes=ids) if n}
    for card in updates:
        note = current.get(card["note_id"])
        if note is None:
            result["failed"].append({"note_id": card["note_id"], "reason": "note not found"})
        elif note["modelName"] != CLOZE_MODEL:
            result["failed"].append({"note_id": card["note_id"], "reason": f"not a {CLOZE_MODEL} note"})
        elif note["mod"] != card["mod"]:
            result["conflicts"].append(card["note_id"])
        else:
            call("updateNoteFields", note={"id": card["note_id"], "fields": fields(card)})
            if card.get("tags"):
                call("addTags", notes=[card["note_id"]], tags=" ".join(card["tags"]))
            result["updated"].append(card["note_id"])


def push_new(new_cards, deck, call, result):
    call("createDeck", deck=deck)
    fresh = []
    for card in new_cards:
        if call("findNotes", query=f'"tag:{ID_TAG_PREFIX}{card["id"]}"'):
            result["exists"].append(card["id"])
        else:
            fresh.append(card)
    notes = [{"deckName": deck, "modelName": CLOZE_MODEL, "fields": fields(card),
              "tags": [*card.get("tags", []), ID_TAG_PREFIX + card["id"]],
              "options": {"allowDuplicate": False, "duplicateScope": "deck"}} for card in fresh]
    checks = call("canAddNotesWithErrorDetail", notes=notes) if notes else []
    addable = []
    for card, note, check in zip(fresh, notes, checks):
        if check["canAdd"]:
            addable.append((card, note))
        else:
            result["failed"].append({"id": card["id"], "reason": check.get("error", "cannot add")})
    note_ids = call("addNotes", notes=[note for _, note in addable]) if addable else []
    for (card, _), note_id in zip(addable, note_ids):
        if note_id:
            result["added"].append(card["id"])
        else:
            result["failed"].append({"id": card["id"], "reason": "addNotes returned no id"})


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=["validate", "push"])
    parser.add_argument("--manifest", required=True, type=Path)
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.expanduser().read_text(encoding="utf-8"))
        validate(manifest)
    except (OSError, json.JSONDecodeError, ManifestError) as error:
        sys.exit(f"error: {error}")
    if args.command == "validate":
        print(json.dumps({"valid": True, "cards": len(manifest["cards"])}))
        return
    if not anki_connect.reachable():
        print(json.dumps({"pushed": 0, "reason": "anki-not-running"}))
        sys.exit(anki_connect.EXIT_ANKI_UNREACHABLE)
    print(json.dumps(push(manifest), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
