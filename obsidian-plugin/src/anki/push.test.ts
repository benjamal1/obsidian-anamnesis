import { describe, expect, test } from "bun:test";
import type { CardDraft, PushContext } from "../types";
import type { AnkiCall } from "./connect";
import { GuardError, guarded } from "./guard";
import { AnkiBusyError, ankiHtml, ensureDeckPreset, pushCards, pushRecallCard, undoPush, updateIfUnstudied } from "./push";
import { AnkiError } from "./connect";

interface FakeNote {
  noteId: number;
  deckName: string;
  modelName: string;
  fields: Record<string, string>;
  tags: string[];
  cards: number[];
  options?: { allowDuplicate?: boolean };
}
interface FakeCard {
  cardId: number;
  note: number;
  reps: number;
  queue: number;
  interval: number;
  deckName?: string;
}

/** A tiny AnkiConnect: enough actions for push, with a log of every call. */
class FakeAnki {
  notes = new Map<number, FakeNote>();
  cards = new Map<number, FakeCard>();
  decks = new Set<string>(["Default"]);
  log: string[] = [];
  next = 1000;
  /** Runs after each cardsInfo read (the reader acting in Anki meanwhile). */
  afterCardsInfo: (read: number) => void = () => {};
  private cardsInfoReads = 0;
  /** deleteNotes fails this many times, as when Anki's Browse window holds the note. */
  refuseDeletes = 0;
  /** setDueDate answers this. */
  dueResult = true;

  seed(tags: string[], reps = 0): number {
    const noteId = this.next++;
    const cardId = this.next++;
    this.notes.set(noteId, { noteId, deckName: "Default", modelName: "Basic", fields: {}, tags, cards: [cardId] });
    this.cards.set(cardId, { cardId, note: noteId, reps, queue: reps ? 2 : 0, interval: 0 });
    return noteId;
  }

  private add(n: Omit<FakeNote, "noteId" | "cards">): number | null {
    const first = Object.values(n.fields)[0];
    if (!n.options?.allowDuplicate && ![...this.notes.values()].every((o) => o.deckName !== n.deckName || Object.values(o.fields)[0] !== first)) return null;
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
      case "cardsInfo": {
        const out = (p.cards as number[]).map((id) => ({ ...(this.cards.get(id) ?? {}) }));
        this.afterCardsInfo(++this.cardsInfoReads);
        return out;
      }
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
        if (!this.dueResult) return false;
        for (const id of p.cards as number[]) Object.assign(this.cards.get(id) as FakeCard, { queue: 2, interval: 1 });
        return true;
      case "deleteNotes":
        if (this.refuseDeletes-- > 0) throw new AnkiError("deleteNotes", "note is being edited");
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

const ctx: PushContext = { deck: "Anamnesis::EDUC1485", sourceSlug: "winner-1980", kind: "definition", notePath: "Atomic Notes/Lens.md" };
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
  test("adds Cloze notes with Anamnesis tags, HTML fields and the note link", async () => {
    const anki = new FakeAnki();
    const result = await pushCards(guarded(anki.call), cards, ctx, "BJ Vault");
    expect(result.exists).toEqual([]);
    expect(result.failed).toEqual([]);
    expect(result.added.map((a) => a.id)).toEqual(["lens.term", "lens_old.contrast"]);
    const note = anki.notes.get(result.added[0].noteId) as FakeNote;
    expect(note.deckName).toBe("Anamnesis::EDUC1485");
    expect(note.modelName).toBe("Cloze");
    expect(note.tags).toEqual(["anamnesis", "anamnesis::src::winner-1980", "anamnesis::kind::definition", "anki-id::lens.term"]);
    expect(note.fields.Text).toBe("A tool that shapes what you see is a {{c1::lens}}.<br>Second line");
    expect(note.fields["Back Extra"]).toBe(
      'Common error: x &lt; y &amp; z<br><a href="obsidian://open?vault=BJ%20Vault&amp;file=Atomic%20Notes%2FLens.md">note</a>',
    );
    expect(anki.decks.has("Anamnesis::EDUC1485")).toBe(true);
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

  test("a deck outside Anamnesis never reaches Anki", async () => {
    const anki = new FakeAnki();
    await expect(pushCards(guarded(anki.call), cards, { ...ctx, deck: "Default" })).rejects.toBeInstanceOf(GuardError);
    expect(anki.notes.size).toBe(0);
  });
});

describe("pushRecallCard", () => {
  const input = {
    deck: "Anamnesis::EDUC1485::Revisit",
    sourceSlug: "winner-1980",
    sourceTitle: "Do Artifacts Have Politics?",
    front: "",
    back: "Bridges\nNuclear power",
    id: "winner-1980.recall",
    notePath: "EDUC1485/Winner.md",
    vault: "testvault",
  };

  test("adds a Cloze Revisit card due tomorrow with recall+revisit tags and obsidian:// link", async () => {
    const anki = new FakeAnki();
    const r = await pushRecallCard(guarded(anki.call), input);
    expect(r.existed).toBe(false);
    const note = anki.notes.get(r.noteId) as FakeNote;
    expect(note.modelName).toBe("Cloze");
    expect(note.fields.Text).toBe("What do you remember from Do Artifacts Have Politics?<br><br>{{c1::Bridges<br>Nuclear power}}");
    expect(note.fields["Back Extra"]).toContain("obsidian://open?vault=testvault");
    expect(note.tags).toEqual([
      "anamnesis",
      "anamnesis::recall",
      "anamnesis::src::winner-1980",
      "anamnesis::kind::recall",
      "anki-id::winner-1980.recall",
      "anamnesis::revisit",
    ]);
    expect(anki.cards.get(r.cardIds[0])).toMatchObject({ queue: 2, interval: 1 });
  });

  test("an existing recall card is returned untouched", async () => {
    const anki = new FakeAnki();
    const first = await pushRecallCard(guarded(anki.call), input);
    anki.log = [];
    const second = await pushRecallCard(guarded(anki.call), { ...input, back: "changed" });
    expect(second).toEqual({ ...first, existed: true });
    expect(anki.log.filter((a) => !["findNotes", "notesInfo", "cardsInfo"].includes(a))).toEqual([]);
  });

  test("a foreign note with the same anki-id is not ours: an Anamnesis card is still added (B4)", async () => {
    const anki = new FakeAnki();
    const foreign = anki.seed(["anki-id::winner-1980.recall"]);
    const r = await pushRecallCard(guarded(anki.call), input);
    expect(r.existed).toBe(false);
    expect(r.noteId).not.toBe(foreign);
    const term = await pushCards(guarded(anki.call), [cards[1]], ctx);
    anki.seed(["anki-id::lens.term"]);
    expect((await pushCards(guarded(anki.call), [cards[0]], ctx)).added.map((a) => a.id)).toEqual(["lens.term"]);
    expect(term.added.length).toBe(1);
  });

  test("Anki not confirming the due date is an error, and a retry schedules the card without a duplicate (B27)", async () => {
    const anki = new FakeAnki();
    anki.dueResult = false;
    await expect(pushRecallCard(guarded(anki.call), input)).rejects.toThrow("did not schedule");
    anki.dueResult = true;
    const r = await pushRecallCard(guarded(anki.call), input);
    expect(r.existed).toBe(true);
    expect(anki.notes.size).toBe(1);
    expect(anki.cards.get(r.cardIds[0])).toMatchObject({ queue: 2, interval: 1 });
  });

  test("two sources with the same title each get a recall card (B29)", async () => {
    const anki = new FakeAnki();
    await pushRecallCard(guarded(anki.call), input);
    const other = await pushRecallCard(guarded(anki.call), { ...input, sourceSlug: "other", id: "other.source-recall", back: "Institutional power" });
    expect(other.existed).toBe(false);
    expect(anki.notes.size).toBe(2);
  });
});

describe("undoPush", () => {
  test("deletes unstudied anamnesis notes and keeps studied, foreign and missing ones", async () => {
    const anki = new FakeAnki();
    const fresh = anki.seed(["anamnesis"]);
    const studied = anki.seed(["anamnesis"], 2);
    const foreign = anki.seed(["biology"]);
    const result = await undoPush(guarded(anki.call), [fresh, studied, foreign, 424242]);
    expect(result).toEqual({ deleted: [fresh], kept: [studied, foreign] });
    expect([...anki.notes.keys()]).toEqual([studied, foreign]);
  });

  test("nothing to delete makes no write", async () => {
    const anki = new FakeAnki();
    const studied = anki.seed(["anamnesis"], 1);
    expect(await undoPush(guarded(anki.call), [studied])).toEqual({ deleted: [], kept: [studied] });
    expect(anki.log).not.toContain("deleteNotes");
  });

  test("a review that lands after Undo's first check keeps the card: the guard re-checks right before the delete (B1)", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["anamnesis"]);
    const [cardId] = anki.notes.get(id)!.cards;
    anki.afterCardsInfo = (read) => read === 1 && (anki.cards.get(cardId)!.reps = 1);
    expect(await undoPush(guarded(anki.call), [id])).toEqual({ deleted: [], kept: [id] });
    expect(anki.notes.has(id)).toBe(true);
  });

  test("a card the reader moved out of the Anamnesis deck is kept (B3)", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["anamnesis"]);
    anki.cards.get(anki.notes.get(id)!.cards[0])!.deckName = "Exam";
    expect(await undoPush(guarded(anki.call), [id])).toEqual({ deleted: [], kept: [id] });
    expect(anki.notes.has(id)).toBe(true);
  });

  test("a delete Anki refuses (Browse holds the note) is retried, then the reader is told to close Browse", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["anamnesis"]);
    anki.refuseDeletes = 2;
    expect(await undoPush(guarded(anki.call), [id], { tries: 3, waitMs: 0 })).toEqual({ deleted: [id], kept: [] });
    const held = anki.seed(["anamnesis"]);
    anki.refuseDeletes = 5;
    await expect(undoPush(guarded(anki.call), [held], { tries: 3, waitMs: 0 })).rejects.toThrow(AnkiBusyError);
    expect(anki.notes.has(held)).toBe(true);
  });
});

describe("updateIfUnstudied", () => {
  test("rewrites an unstudied note's fields as Anki HTML", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["anamnesis"]);
    expect(await updateIfUnstudied(guarded(anki.call), id, { Text: "a < {{c1::b}}" })).toBe("updated");
    expect(anki.notes.get(id)?.fields.Text).toBe("a &lt; {{c1::b}}");
  });

  test("keeps a studied note as it is", async () => {
    const anki = new FakeAnki();
    const id = anki.seed(["anamnesis"], 1);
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

describe("ensureDeckPreset", () => {
  /** Anki's deck presets: every deck starts on Default (id 1); cloning makes a new preset with a fresh id. */
  function presetAnki() {
    const configs = new Map<number, { id: number; name: string; desiredRetention: number }>([[1, { id: 1, name: "Default", desiredRetention: 0.9 }]]);
    const deckConf = new Map<string, number>([["Default", 1]]);
    let nextId = 2;
    const call: AnkiCall = async <T>(action: string, p: Record<string, unknown> = {}) => {
      const r = (() => {
        switch (action) {
          case "createDeck":
            if (!deckConf.has(p.deck as string)) deckConf.set(p.deck as string, 1);
            return 1;
          case "deckNames":
            return [...deckConf.keys()];
          case "getDeckConfig":
            return { ...configs.get(deckConf.get(p.deck as string)!)! };
          case "cloneDeckConfigId": {
            const id = nextId++;
            configs.set(id, { ...configs.get(p.cloneFrom as number)!, id, name: p.name as string });
            return id;
          }
          case "setDeckConfigId":
            for (const d of p.decks as string[]) deckConf.set(d, p.configId as number);
            return true;
          case "saveDeckConfig": {
            const c = p.config as { id: number; name: string; desiredRetention: number };
            configs.set(c.id, { ...c });
            return true;
          }
        }
        throw new Error(`unexpected ${action}`);
      })();
      return r as T;
    };
    return { call, configs, deckConf };
  }

  test("Revisit decks of two courses share one Anamnesis Revisit preset at 0.75, and Default is untouched", async () => {
    const a = presetAnki();
    await ensureDeckPreset(a.call, "Anamnesis::EDUC1485::Revisit", "revisit");
    await ensureDeckPreset(a.call, "Anamnesis::ImageProcessingCV::Revisit", "revisit");
    await ensureDeckPreset(a.call, "Anamnesis::EDUC1485", "memorize");
    const revisit = [...a.configs.values()].filter((c) => c.name === "Anamnesis Revisit");
    expect(revisit).toHaveLength(1);
    expect(revisit[0].desiredRetention).toBe(0.75);
    expect(a.deckConf.get("Anamnesis::EDUC1485::Revisit")).toBe(revisit[0].id);
    expect(a.deckConf.get("Anamnesis::ImageProcessingCV::Revisit")).toBe(revisit[0].id);
    expect(a.configs.get(a.deckConf.get("Anamnesis::EDUC1485")!)?.name).toBe("Anamnesis Memorize");
    expect(a.configs.get(1)).toEqual({ id: 1, name: "Default", desiredRetention: 0.9 });
  });
});
