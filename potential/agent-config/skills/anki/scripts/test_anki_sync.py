import pytest

import anki_connect
import anki_pull
import anki_push


class FakeAnki:
    """In-memory stand-in for the AnkiConnect actions the scripts use."""

    def __init__(self):
        self.notes = {}
        self.cards = {}
        self.next_id = 1000
        self.reject = set()

    def add_note(self, text, tags=(), model="Cloze", mod=1, deck="Notes"):
        note_id, card_id = self.next_id, self.next_id + 1
        self.next_id += 2
        self.notes[note_id] = {"noteId": note_id, "modelName": model, "mod": mod, "tags": list(tags),
                               "fields": {"Text": {"value": text, "order": 0},
                                          "Back Extra": {"value": "", "order": 1}}, "cards": [card_id]}
        self.cards[card_id] = {"cardId": card_id, "deckName": deck, "interval": 30, "lapses": 2,
                               "reps": 9, "queue": 2, "type": 2}
        return note_id

    def __call__(self, action, **params):
        return getattr(self, action)(**params)

    def findNotes(self, query):
        tag = query.strip('"').removeprefix("tag:")
        return [n for n, note in self.notes.items() if tag in note["tags"] or query == "deck:Notes"]

    def notesInfo(self, notes):
        return [self.notes.get(n, {}) for n in notes]

    def cardsInfo(self, cards):
        return [self.cards[c] for c in cards]

    def createDeck(self, deck):
        return 1

    def canAddNotesWithErrorDetail(self, notes):
        return [{"canAdd": n["fields"]["Text"] not in self.reject, "error": "duplicate"} for n in notes]

    def addNotes(self, notes):
        return [self.add_note(n["fields"]["Text"], n["tags"]) for n in notes]

    def updateNoteFields(self, note):
        stored = self.notes[note["id"]]
        for name, value in note["fields"].items():
            stored["fields"][name] = {"value": value, "order": 0}
        stored["mod"] += 1

    def addTags(self, notes, tags):
        for n in notes:
            self.notes[n]["tags"] += [t for t in tags.split() if t not in self.notes[n]["tags"]]


def new_card(card_id="note.prompt", text="What makes ATP? {{c1::glycolysis}}", tags=("#Bio::Metab",)):
    return {"id": card_id, "text": text, "extra": "", "tags": list(tags)}


def test_pull_snapshots_fields_mod_and_card_status():
    anki = FakeAnki()
    anki.add_note("Q? {{c1::A}}", ["anki-id::n.p", "#Bio"], mod=77)
    [note] = anki_pull.pull("deck:Notes", call=anki)["notes"]
    assert note["anki_id"] == "n.p" and note["mod"] == 77 and note["deck"] == "Notes"
    assert note["fields"]["Text"] == "Q? {{c1::A}}"
    assert note["cards"][0] == {"card_id": note["cards"][0]["card_id"], "interval": 30, "lapses": 2,
                                "reps": 9, "suspended": False, "new": False}


def test_new_card_is_added_with_topic_tag_and_id_tag():
    anki = FakeAnki()
    result = anki_push.push({"deck": "Notes", "cards": [new_card()]}, call=anki)
    assert result["added"] == ["note.prompt"]
    assert next(iter(anki.notes.values()))["tags"] == ["#Bio::Metab", "anki-id::note.prompt"]


def test_existing_id_is_not_added_twice():
    anki = FakeAnki()
    anki.add_note("old", ["anki-id::note.prompt"])
    result = anki_push.push({"deck": "Notes", "cards": [new_card()]}, call=anki)
    assert result["exists"] == ["note.prompt"] and len(anki.notes) == 1


def test_rejected_add_is_reported_not_dropped():
    anki = FakeAnki()
    anki.reject.add("What makes ATP? {{c1::glycolysis}}")
    result = anki_push.push({"deck": "Notes", "cards": [new_card()]}, call=anki)
    assert result["failed"] == [{"id": "note.prompt", "reason": "duplicate"}]


def test_update_applies_when_note_unchanged_since_pull():
    anki = FakeAnki()
    note_id = anki.add_note("Q? {{c1::A}}", ["mine"], mod=5)
    card = {"note_id": note_id, "mod": 5, "text": "Better Q?\n{{c1::A}}", "tags": ["#Bio"]}
    result = anki_push.push({"cards": [card]}, call=anki)
    assert result["updated"] == [note_id]
    assert anki.notes[note_id]["fields"]["Text"]["value"] == "Better Q?<br>{{c1::A}}"
    assert anki.notes[note_id]["tags"] == ["mine", "#Bio"]


def test_user_edit_after_pull_is_a_conflict_and_kept():
    anki = FakeAnki()
    note_id = anki.add_note("My edit {{c1::A}}", mod=9)
    result = anki_push.push({"cards": [{"note_id": note_id, "mod": 5, "text": "Agent {{c1::A}}"}]}, call=anki)
    assert result["conflicts"] == [note_id]
    assert anki.notes[note_id]["fields"]["Text"]["value"] == "My edit {{c1::A}}"


def test_update_refuses_non_cloze_note():
    anki = FakeAnki()
    note_id = anki.add_note("x", model="Basic", mod=1)
    result = anki_push.push({"cards": [{"note_id": note_id, "mod": 1, "text": "Q {{c1::A}}"}]}, call=anki)
    assert result["failed"] == [{"note_id": note_id, "reason": "not a Cloze note"}]


@pytest.mark.parametrize("card, message", [
    (new_card(text="no deletion"), "c1"),
    (new_card(tags=["has space"]), "tags"),
    (new_card(card_id="Bad"), "card id"),
    ({"note_id": 1, "text": "Q {{c1::A}}"}, "mod"),
])
def test_validate_rejects_bad_cards(card, message):
    with pytest.raises(anki_push.ManifestError, match=message):
        anki_push.validate({"deck": "Notes", "cards": [card]})


def test_validate_accepts_hierarchical_tags_and_hints():
    anki_push.validate({"deck": "Notes", "cards": [
        new_card(text="Product? {{c1::angiotensin II::the product}}", tags=["#Biochemistry::Metabolism"])]})


def test_unreachable_anki_is_detected(monkeypatch):
    monkeypatch.setattr(anki_connect, "URL", "http://127.0.0.1:9")
    assert anki_connect.reachable() is False
