#!/usr/bin/env python3
"""Validate a card manifest and push it straight into Anki through AnkiConnect (stdlib only).

    anki_push.py validate --manifest cards.json
    anki_push.py push --manifest cards.json

Manifest: {"deck": "ENGN2912B", "cards": [{"id": "<note-slug>.<prompt-slug>", "text": "... {{c1::x}} ...",
           "extra": "", "tags": ["engn2912b"], "source": "<path to atomic note>"}]}

Each card's id is stored as the tag `anki-id::<id>`. A card whose id already exists in Anki is
updated in place (review history kept); new ids are added; notes are never deleted. After a push,
each card's id is added to its atomic note's `anki-ids` frontmatter.
Exit 2 means Anki/AnkiConnect is not reachable.
"""
import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ANKI_CONNECT_URL = "http://127.0.0.1:8765"
ANKI_CONNECT_VERSION = 6
REQUEST_TIMEOUT_SECONDS = 10
EXIT_ANKI_UNREACHABLE = 2
CLOZE_MODEL = "Cloze"
CLOZE_EXTRA_FIELD = "Back Extra"
ID_TAG_PREFIX = "anki-id::"

SLUG = re.compile(r"^[a-z0-9][a-z0-9_-]*$")
CARD_ID = re.compile(r"^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$")
CLOZE = re.compile(r"\{\{c(\d+)::(.*?)\}\}")


class ManifestError(ValueError):
    pass


def validate(manifest):
    if not isinstance(manifest, dict) or not isinstance(manifest.get("deck"), str) or not manifest["deck"].strip():
        raise ManifestError("manifest needs a non-empty 'deck'")
    cards = manifest.get("cards")
    if not isinstance(cards, list) or not cards:
        raise ManifestError("manifest needs a non-empty 'cards' list")
    seen_ids, seen_text = set(), set()
    for card in cards:
        card_id = card.get("id", "") if isinstance(card, dict) else ""
        if not CARD_ID.fullmatch(card_id) or card_id in seen_ids:
            raise ManifestError(f"card id {card_id!r} must be a unique <note-slug>.<prompt-slug>")
        seen_ids.add(card_id)
        text, extra = card.get("text", ""), card.get("extra", "")
        if not isinstance(text, str) or not isinstance(extra, str):
            raise ManifestError(f"{card_id}: text and extra must be strings")
        deletions = CLOZE.findall(text)
        if "1" not in {number for number, _ in deletions}:
            raise ManifestError(f"{card_id}: needs a {{{{c1::...}}}} deletion")
        for _, answer in deletions:
            if not answer.strip() or "{" in answer or "}" in answer:
                raise ManifestError(f"{card_id}: braces are not allowed inside a deletion: {answer!r}")
            if "::" in answer:
                raise ManifestError(f"{card_id}: '::' inside a deletion becomes an Anki hint; hide only the part after it: {answer!r}")
        if "\n" in text or "\n" in extra:
            raise ManifestError(f"{card_id}: text and extra must be single-line")
        if text in seen_text:
            raise ManifestError(f"{card_id}: duplicate card text")
        seen_text.add(text)
        tags = card.get("tags", [])
        if not isinstance(tags, list) or not all(isinstance(tag, str) and SLUG.fullmatch(tag) for tag in tags):
            raise ManifestError(f"{card_id}: tags must be lowercase slugs")
        source = card.get("source")
        if source is not None and not Path(source).expanduser().is_file():
            raise ManifestError(f"{card_id}: source note not found: {source}")


def invoke(action, **params):
    payload = json.dumps({"action": action, "version": ANKI_CONNECT_VERSION, "params": params}).encode()
    request = urllib.request.Request(ANKI_CONNECT_URL, payload, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
        reply = json.load(response)
    if reply.get("error"):
        raise RuntimeError(f"AnkiConnect {action}: {reply['error']}")
    return reply["result"]


def note_for(card, deck):
    return {
        "deckName": deck,
        "modelName": CLOZE_MODEL,
        "fields": {"Text": card["text"], CLOZE_EXTRA_FIELD: card.get("extra", "")},
        "tags": [*card.get("tags", []), ID_TAG_PREFIX + card["id"]],
        "options": {"allowDuplicate": False, "duplicateScope": "deck"},
    }


def push(manifest):
    deck = manifest["deck"]
    invoke("createDeck", deck=deck)
    updated, new_cards = [], []
    for card in manifest["cards"]:
        found = invoke("findNotes", query=f'"tag:{ID_TAG_PREFIX}{card["id"]}"')
        if found:
            invoke("updateNoteFields", note={"id": found[0], "fields": note_for(card, deck)["fields"]})
            updated.append(card["id"])
        else:
            new_cards.append(card)
    notes = [note_for(card, deck) for card in new_cards]
    addable = invoke("canAddNotes", notes=notes) if notes else []
    to_add = [(card, note) for card, note, ok in zip(new_cards, notes, addable) if ok]
    results = invoke("addNotes", notes=[note for _, note in to_add]) if to_add else []
    added = [card["id"] for (card, _), note_id in zip(to_add, results) if note_id]
    duplicates = [card["id"] for card, ok in zip(new_cards, addable) if not ok]
    return added, updated, duplicates


def add_ids_to_frontmatter(text, ids):
    """Add ids to the note's `anki-ids` frontmatter list, creating it if needed."""
    if not text.startswith("---\n") or "\n---" not in text[4:]:
        raise ManifestError("source note has no YAML frontmatter")
    end = text.index("\n---", 4)
    front, rest = text[4:end].split("\n"), text[end:]
    if "anki-ids:" in front:
        start = front.index("anki-ids:") + 1
        stop = start
        while stop < len(front) and front[stop].startswith("  - "):
            stop += 1
        existing = [line[4:].strip() for line in front[start:stop]]
        front = front[:stop] + [f"  - {card_id}" for card_id in ids if card_id not in existing] + front[stop:]
    else:
        front = front + ["anki-ids:", *(f"  - {card_id}" for card_id in ids)]
    return "---\n" + "\n".join(front) + rest


def write_back_ids(manifest, pushed_ids):
    by_source = {}
    for card in manifest["cards"]:
        if card.get("source") and card["id"] in pushed_ids:
            by_source.setdefault(card["source"], []).append(card["id"])
    for source, ids in by_source.items():
        path = Path(source).expanduser()
        path.write_text(add_ids_to_frontmatter(path.read_text(encoding="utf-8"), ids), encoding="utf-8")
    return sorted(by_source)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=["validate", "push"])
    parser.add_argument("--manifest", required=True)
    args = parser.parse_args()
    try:
        manifest = json.loads(Path(args.manifest).expanduser().read_text(encoding="utf-8"))
        validate(manifest)
    except (OSError, json.JSONDecodeError, ManifestError) as error:
        sys.exit(f"error: {error}")
    if args.command == "validate":
        print(json.dumps({"valid": True, "cards": len(manifest["cards"])}))
        return
    try:
        invoke("version")
    except (urllib.error.URLError, OSError):
        print(json.dumps({"pushed": 0, "reason": "anki-not-running"}))
        sys.exit(EXIT_ANKI_UNREACHABLE)
    added, updated, duplicates = push(manifest)
    notes = write_back_ids(manifest, set(added + updated))
    print(json.dumps({"deck": manifest["deck"], "added": added, "updated": updated,
                      "skipped_duplicates": duplicates, "notes_updated": notes}, indent=2))


if __name__ == "__main__":
    main()
