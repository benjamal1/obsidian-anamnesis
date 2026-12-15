#!/usr/bin/env python3
"""Snapshot the Anki notes matching a search, so the agent can see existing cards and your edits.

    anki_pull.py 'tag:#Biochemistry::*'
    anki_pull.py 'deck:Notes' --out pulled.json

Output: {"query", "notes": [{"note_id", "anki_id", "model", "deck", "mod", "tags", "fields",
         "cards": [{"card_id", "interval", "lapses", "reps", "suspended", "new"}]}]}
`mod` is the note's last-modified time; anki_push.py refuses to update a note whose `mod` changed
since this pull. Read-only. Exit 2 means Anki/AnkiConnect is not reachable.
"""
import argparse
import json
import sys
from pathlib import Path

import anki_connect

ID_TAG_PREFIX = "anki-id::"
SUSPENDED_QUEUE = -1
NEW_TYPE = 0


def pull(query, call=anki_connect.invoke):
    note_ids = call("findNotes", query=query)
    notes = anki_connect.chunked(call, "notesInfo", "notes", note_ids)
    card_ids = [card_id for note in notes for card_id in note["cards"]]
    cards = {card["cardId"]: card for card in anki_connect.chunked(call, "cardsInfo", "cards", card_ids)}
    return {"query": query, "notes": [snapshot(note, cards) for note in notes if note]}


def snapshot(note, cards):
    own = [cards[card_id] for card_id in note["cards"] if card_id in cards]
    anki_ids = [tag[len(ID_TAG_PREFIX):] for tag in note["tags"] if tag.startswith(ID_TAG_PREFIX)]
    return {
        "note_id": note["noteId"],
        "anki_id": anki_ids[0] if anki_ids else None,
        "model": note["modelName"],
        "deck": own[0]["deckName"] if own else None,
        "mod": note["mod"],
        "tags": note["tags"],
        "fields": {name: field["value"] for name, field in note["fields"].items()},
        "cards": [{"card_id": card["cardId"], "interval": card["interval"], "lapses": card["lapses"],
                   "reps": card["reps"], "suspended": card["queue"] == SUSPENDED_QUEUE,
                   "new": card["type"] == NEW_TYPE} for card in own],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("query", help="Anki search, e.g. 'deck:Notes' or 'tag:#Bio::*'")
    parser.add_argument("--out", type=Path, help="write the snapshot here instead of stdout")
    args = parser.parse_args()
    if not anki_connect.reachable():
        print(json.dumps({"pulled": 0, "reason": "anki-not-running"}))
        sys.exit(anki_connect.EXIT_ANKI_UNREACHABLE)
    result = json.dumps(pull(args.query), indent=2, ensure_ascii=False)
    if args.out:
        args.out.write_text(result, encoding="utf-8")
        print(json.dumps({"pulled": len(json.loads(result)["notes"]), "out": str(args.out)}))
    else:
        print(result)


if __name__ == "__main__":
    main()
