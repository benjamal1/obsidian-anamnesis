import { describe, expect, test } from "bun:test";
import type { CardDraft, PushContext } from "../types";
import type { AnkiCall } from "./connect";
import { GuardError, guarded } from "./guard";
import { ankiHtml, pushCards, pushRecallCard, undoPush, updateIfUnstudied } from "./push";

interface FakeNote {
  noteId: number;
  deckName: string;
  modelName: string;
  fields: Record<string, string>;
  tags: string[];
  cards: number[];
}
interface FakeCard {
  cardId: number;
  note: number;
  reps: number;
  queue: number;
  interval: number;
}

/** A tiny AnkiConnect: enough actions for push, with a log of every call. */
class FakeAnki {
  notes = new Map<number, FakeNote>();
  cards = new Map<number, FakeCard>();
  decks = new Set<string>(["Default"]);
  log: string[] = [];
  next = 1000;

  seed(tags: string[], reps = 0): number {
    const noteId = this.next++;
    const cardId = this.next++;
    this.notes.set(noteId, { noteId, deckName: "Default", modelName: "Basic", fields: {}, tags, cards: [cardId] });
    this.cards.set(cardId, { cardId, note: noteId, reps, queue: reps ? 2 : 0, interval: 0 });
    return noteId;
  }

  private add(n: Omit<FakeNote, "noteId" | "cards">): number | null {
    const first = Object.values(n.fields)[0];
    if (![...this.notes.values()].every((o) => o.deckName !== n.deckName || Object.values(o.fields)[0] !== first)) return null;
    const noteId = this.next++;
    const cardId = this.next++;
    this.notes.set(noteId, { noteId, deckName: n.deckName, modelName: n.modelName, fields: n.fields, tags: n.tags, cards: [cardId] });
    this.cards.set(cardId, { cardId, note: noteId, reps: 0, queue: 0, interval: 0 });
    return noteId;
  }

  call: AnkiCall = (async (action: string, p: Record<string, unknown> = {}) => {
    this.log.push(action);
    const notes = p.notes as Omit<FakeNote, "noteId" | "cards">[];
    switch (action) {
      case "createDeck":
        this.decks.add(p.deck as string);
        return 1;
      case "findNotes": {
        const tag = (p.query as string).match(/^"tag:(.*)"$/)?.[1].replace(/\\_/g, "_");
        return [...this.notes.values()].filter((n) => n.tags.includes(tag as string)).map((n) => n.noteId);
      }
      case "findCards":
        return this.notes.get(Number((p.query as string).replace("nid:", "")))?.cards ?? [];
      case "notesInfo":
        return (p.notes as number[]).map((id) => this.notes.get(id) ?? {});
      case "cardsInfo":
        return (p.cards as number[]).map((id) => this.cards.get(id) ?? {});
      case "canAddNotesWithErrorDetail":
        return notes.map((n) =>
          [...this.notes.values()].some((o) => o.deckName === n.deckName && o.fields.Text === n.fields.Text)
            ? { canAdd: false, error: "cannot create note because it is a duplicate" }
            : { canAdd: true },
        );
      case "addNotes":
        return notes.map((n) => this.add(n));
      case "addNote":
        return this.add(p.note as Omit<FakeNote, "noteId" | "cards">);
      case "setDueDate":
        for (const id of p.cards as number[]) Object.assign(this.cards.get(id) as FakeCard, { queue: 2, interval: 1 });
        return true;
      case "deleteNotes":
        for (const id of p.notes as number[]) {
          for (const c of this.notes.get(id)?.cards ?? []) this.cards.delete(c);
          this.notes.delete(id);
        }
        return null;
      case "updateNoteFields":
        Object.assign((this.notes.get((p.note as { id: number }).id) as FakeNote).fields, (p.note as FakeNote).fields);
        return null;
      default:
        throw new Error(`fake does not know ${action}`);
    }
  }) as AnkiCall;
}

const ctx: PushContext = { deck: "Co-reader::EDUC1485", sourceSlug: "winner-1980", kind: "definition", notePath: "Atomic Notes/Lens.md" };
const cards: CardDraft[] = [
  { id: "lens.term", text: "A tool that shapes what you see is a {{c1::lens}}.\nSecond line", extra: "Common error: x < y & z" },
  { id: "lens_old.contrast", text: "Unlike a window, a lens {{c1::bends}} light.", extra: "" },
];

describe("ankiHtml", () => {
  test("escapes bare characters and keeps allowed tags and entities", () => {
    expect(ankiHtml("a < b & c > d <b>x</b> <code>v</code> &amp; <br/> <script>")).toBe(
      "a &lt; b &amp; c &gt; d <b>x</b> <code>v</code> &amp; <br/> &lt;script&gt;",
    );
  });
  test("turns line breaks into <br> and is idempotent", () => {
    const once = ankiHtml("std::vector<int>\r\nnext");
    expect(once).toBe("std::vector&lt;int&gt;<br>next");
    expect(ankiHtml(once)).toBe(once);
  });
});

describe("pushCards", () => {
  test("adds Cloze notes with Co-reader tags, HTML fields and the note link", async () => {
    const anki = new FakeAnki();
    const result = await pushCards(guarded(anki.call), cards, ctx, "BJ Vault");
    expect(result.exists).toEqual([]);
    expect(result.failed).toEqual([]);
    expect(result.added.map((a) => a.id)).toEqual(["lens.term", "lens_old.contrast"]);
    const note = anki.notes.get(result.added[0].noteId) as FakeNote;
    expect(note.deckName).toBe("Co-reader::EDUC1485");
    expect(note.modelName).toBe("Cloze");
    expect(note.tags).toEqual(["coreader", "coreader::src::winner-1980", "coreader::kind::definition", "anki-id::lens.term"]);
    expect(note.fields.Text).toBe("A tool that shapes what you see is a {{c1::lens}}.<br>Second line");
    expect(note.fields["Back Extra"]).toBe(
      'Common error: x &lt; y &amp; z<br><a href="obsidian://open?vault=BJ%20Vault&amp;file=Atomic%20Notes%2FLens.md">note</a>',
    );
    expect(anki.decks.has("Co-reader::EDUC1485")).toBe(true);
  });

  test("skips ids already in Anki and touches nothing of theirs", async () => {
    const anki = new FakeAnki();
    await pushCards(guarded(anki.call), cards, ctx);
    const again = await pushCards(guarded(anki.call), cards, ctx);
    expect(again).toEqual({ added: [], exists: ["lens.term", "lens_old.contrast"], failed: [] });
    expect(anki.notes.size).toBe(2);
  });

  test("a duplicate Anki refuses is reported as failed", async () => {
    const anki = new FakeAnki();
    await pushCards(guarded(anki.call), [cards[0]], ctx);
    const result = await pushCards(guarded(anki.call), [{ ...cards[0], id: "lens.term-copy" }], ctx);
    expect(result.failed).toEqual([{ id: "lens.term-copy", reason: "cannot create note because it is a duplicate" }]);
  });

  test("a deck outside Co-reader never reaches Anki", async () => {
    const anki = new FakeAnki();
    await expect(pushCards(guarded(anki.call), cards, { ...ctx, deck: "Default" })).rejects.toBeInstanceOf(GuardError);
    expect(anki.notes.size).toBe(0);
  });
});

describe("pushRecallCard", () => {
  const input = { deck: "Co-reader::EDUC1485", sourceSlug: "winner-1980", sourceTitle: "Do Artifacts Have Politics?", front: "", back: "Bridges\nNuclear power", id: "winner-1980.recall" };

  test("adds a Basic card due tomorrow with the recall tags", async () => {
    const anki = new FakeAnki();
    const r = await pushRecallCard(guarded(anki.call), input);
    expect(r.existed).toBe(false);
    const note = anki.notes.get(r.noteId) as FakeNote;
    expect(note.modelName).toBe("Basic");
    expect(note.fields).toEqual({ Front: "What do you remember from Do Artifacts Have Politics?", Back: "Bridges<br>Nuclear power" });
    expect(note.tags).toEqual([
      "coreader",
      "coreader::recall",
      "coreader::src::winner-1980",
      "coreader::kind::recall",
      "anki-id::winner-1980.recall",
    ]);
    expect(anki.cards.get(r.cardIds[0])).toMatchObject({ queue: 2, interval: 1 });
  });

  test("an existing recall card is returned untouched", async () => {
    const anki = new FakeAnki();
    const first = await pushRecallCard(guarded(anki.call), input);
    anki.log = [];
    const second = await pushRecallCard(guarded(anki.call), { ...input, back: "changed" });
    expect(second).toEqual({ ...first, existed: true });
    expect(anki.log).toEqual(["findNotes", "notesInfo"]);
  });
});

describe("undoPush", () => {
  test("deletes unstudied coreader notes and keeps studied, foreign and missing ones", async () => {
    const anki = new FakeAnki();
    const fresh = anki.seed(["coreader"]);
    const studied = anki.seed(["coreader"], 2);
    const foreign = anki.seed(["biology"]);
    const result = await undoPush(guarded(anki.call), [fresh, studied, foreign, 424242]);
    expect(result).toEqual({ deleted: [fresh], kept: [studied, foreign] });
    expect([...anki.notes.keys()]).toEqual([studied, foreign]);
  });

  test("nothing to delete makes no write", async () => {
    const anki = new FakeAnki();
    const studied = anki.seed(["coreader"], 1);
    expect(await undoPush(guarded(anki.call), [studied])).toEqual({ deleted: [], kept: [studied] });
    expect(anki.log).not.toContain("deleteNotes");
  });
});

describe("updateIfUnstudied", () => {
  test("rewrites an unstudied note's fields as Anki HTML", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["coreader"]);
    expect(await updateIfUnstudied(guarded(anki.call), id, { Text: "a < {{c1::b}}" })).toBe("updated");
    expect(anki.notes.get(id)?.fields.Text).toBe("a &lt; {{c1::b}}");
  });

  test("keeps a studied note as it is", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["coreader"], 1);
    expect(await updateIfUnstudied(guarded(anki.call), id, { Text: "new" })).toBe("kept-studied");
    expect(anki.log).not.toContain("updateNoteFields");
  });

  test("a missing note is reported", async () => {
    expect(await updateIfUnstudied(guarded(new FakeAnki().call), 7, { Text: "new" })).toBe("missing");
  });
});

test("ankiHtml keeps list tags, so the recall card back renders as a list", () => {
  expect(ankiHtml("<ol><li>a &lt;b</li></ol>")).toBe("<ol><li>a &lt;b</li></ol>");
});
