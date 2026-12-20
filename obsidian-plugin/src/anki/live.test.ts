// Runs against the real AnkiConnect only when ANKI_LIVE=1. Writes only to deck Anamnesis::_test and removes what it adds.
import { describe, expect, test } from "bun:test";
import type { AnkiCall } from "./connect";
import { fetchPost, makeAnki } from "./connect";
import { gateCards } from "./gate";
import { GuardError, guarded } from "./guard";
import { pushCards, pushRecallCard, undoPush } from "./push";
import { readStats } from "./stats";

const DECK = "Anamnesis::_test";
const TEST_TAG = "anamnesis::test";
const SOURCE = "live-test";

async function foreignFingerprint(call: AnkiCall) {
  const ids = (await call<number[]>("findNotes", { query: "-tag:anamnesis" })).sort((a, b) => a - b);
  const sample = await call<{ mod: number }[]>("notesInfo", { notes: ids.slice(0, 200) });
  return { count: ids.length, modSum: sample.reduce((s, n) => s + n.mod, 0), firstId: ids[0] };
}

describe.skipIf(process.env.ANKI_LIVE !== "1")("live AnkiConnect", () => {
  test(
    "push, recall, guard, stats and undo leave his collection unchanged",
    async () => {
      const raw = makeAnki(fetchPost());
      const call = guarded(raw);
      const before = await foreignFingerprint(raw);
      await undoPush(call, await call<number[]>("findNotes", { query: `tag:${TEST_TAG}` }));

      const created: number[] = [];
      try {
        const { ok, blocked } = gateCards(
          [
            { id: "live-test-lens.term", text: "A frame that shapes what a reader notices is a {{c1::lens}}.", extra: "" },
            { id: "live-test-lens.contrast", text: "Why is a lens not a window? {{c1::It bends what you see}}", extra: "Must mention: bends" },
            { id: "live-test-lens.bad", text: "Is a lens a window? {{c1::no}}", extra: "" },
          ],
          { maxCards: 3, sourceSlug: SOURCE, kind: "definition" },
        );
        expect(blocked.map((b) => b.card.id)).toEqual(["live-test-lens.bad"]);

        const pushed = await pushCards(call, ok, { deck: DECK, sourceSlug: SOURCE, kind: "definition", notePath: "Lens.md" }, "aieduc-testvault");
        created.push(...pushed.added.map((a) => a.noteId));
        expect(pushed.failed).toEqual([]);
        expect(pushed.added).toHaveLength(2);

        const recall = await pushRecallCard(call, {
          deck: DECK,
          sourceSlug: SOURCE,
          sourceTitle: "Live test source",
          front: "",
          back: "Lens\nWindow",
          id: `${SOURCE}.recall`,
        });
        created.push(recall.noteId);
        expect(recall.existed).toBe(false);
        await call("addTags", { notes: created, tags: TEST_TAG });

        const notes = await call<{ tags: string[]; cards: number[] }[]>("notesInfo", { notes: created });
        for (const n of notes) expect(n.tags).toEqual(expect.arrayContaining(["anamnesis", TEST_TAG, `anamnesis::src::${SOURCE}`]));
        const cards = await call<{ cardId: number; deckName: string; queue: number; reps: number }[]>("cardsInfo", {
          cards: notes.flatMap((n) => n.cards),
        });
        for (const c of cards) expect(c.deckName).toBe(DECK);
        expect(cards.find((c) => c.cardId === recall.cardIds[0])).toMatchObject({ queue: 2, reps: 0 });
        expect(await call("findCards", { query: `cid:${recall.cardIds[0]} prop:due=1` })).toEqual(recall.cardIds);

        const writes: string[] = [];
        const spy = (async (action: string, params?: Record<string, unknown>) => {
          if (action === "updateNoteFields") writes.push(action);
          return action === "updateNoteFields" ? null : raw(action, params);
        }) as AnkiCall;
        await expect(guarded(spy)("updateNoteFields", { note: { id: before.firstId, fields: { Front: "x" } } })).rejects.toBeInstanceOf(GuardError);
        expect(writes).toEqual([]);

        const stats = await readStats(call);
        expect(stats.sources.find((s) => s.sourceSlug === SOURCE)).toMatchObject({ recallGrade: null, reviews30d: 0 });
      } finally {
        const undone = await undoPush(call, created);
        expect(undone.kept).toEqual([]);
      }
      expect(await call<number[]>("findNotes", { query: `tag:${TEST_TAG}` })).toEqual([]);
      expect(await foreignFingerprint(raw)).toEqual(before);
    },
    60_000,
  );
});
