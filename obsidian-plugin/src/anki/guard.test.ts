import { describe, expect, test } from "bun:test";
import type { AnkiCall } from "./connect";
import { GuardError, guarded } from "./guard";

/** Note 1: anamnesis, unstudied. Note 2: anamnesis, studied. Note 3: someone else's. */
function collection() {
  const notes: Record<number, { noteId: number; tags: string[]; cards: number[] }> = {
    1: { noteId: 1, tags: ["anamnesis", "anamnesis::src::winner"], cards: [11] },
    2: { noteId: 2, tags: ["Anamnesis"], cards: [21] },
    3: { noteId: 3, tags: ["biology"], cards: [31] },
    4: { noteId: 4, tags: ["anamnesis"], cards: [41] },
  };
  const cards: Record<number, { cardId: number; note: number; reps: number; deckName?: string }> = {
    11: { cardId: 11, note: 1, reps: 0 },
    21: { cardId: 21, note: 2, reps: 3 },
    31: { cardId: 31, note: 3, reps: 0 },
    41: { cardId: 41, note: 4, reps: 0, deckName: "Exam" },
  };
  const reached: string[] = [];
  const raw = (async (action: string, params: Record<string, unknown> = {}) => {
    reached.push(action);
    if (action === "notesInfo") return (params.notes as number[]).map((id) => notes[id] ?? {});
    if (action === "cardsInfo") return (params.cards as number[]).map((id) => cards[id] ?? {});
    return null;
  }) as AnkiCall;
  return { call: guarded(raw), reached };
}

const good = { deckName: "Anamnesis::EDUC1485", modelName: "Cloze", fields: {}, tags: ["anamnesis", "anki-id::a.b"] };

async function refused(run: (call: AnkiCall) => Promise<unknown>, write: string) {
  const { call, reached } = collection();
  await expect(run(call)).rejects.toBeInstanceOf(GuardError);
  expect(reached).not.toContain(write);
}

async function allowed(run: (call: AnkiCall) => Promise<unknown>, write: string) {
  const { call, reached } = collection();
  await run(call);
  expect(reached).toContain(write);
}

describe("guarded: reads and reviews", () => {
  test("reads pass through", () => allowed((c) => c("findNotes", { query: "deck:Default" }), "findNotes"));
  test("answering cards through the plugin is refused (reviews happen in Anki)", () => refused((c) => c("answerCards", { answers: [{ cardId: 31, ease: 3 }] }), "answerCards"));
});

describe("guarded: adding notes", () => {
  test("an Anamnesis note passes", () => allowed((c) => c("addNotes", { notes: [good] }), "addNotes"));
  test("deck Anamnesis itself passes", () =>
    allowed((c) => c("addNote", { note: { ...good, deckName: "Anamnesis" } }), "addNote"));
  test("a deck outside Anamnesis is refused", () =>
    refused((c) => c("addNotes", { notes: [good, { ...good, deckName: "Anamnesiss" }] }), "addNotes"));
  test("a note without the anamnesis tag is refused", () =>
    refused((c) => c("addNote", { note: { ...good, tags: ["anamnesis::src::x"] } }), "addNote"));
  test("the canAdd checks are held to the same rule", () =>
    refused((c) => c("canAddNotesWithErrorDetail", { notes: [{ ...good, deckName: "Default" }] }), "canAddNotesWithErrorDetail"));
  test("createDeck outside Anamnesis is refused", () => refused((c) => c("createDeck", { deck: "Default::x" }), "createDeck"));
  test("createDeck inside Anamnesis passes", () => allowed((c) => c("createDeck", { deck: "Anamnesis::_test" }), "createDeck"));
});

describe("guarded: changing existing notes", () => {
  const fields = (id: number) => ({ note: { id, fields: { Text: "x" } } });
  test("updating an unstudied anamnesis note passes", () => allowed((c) => c("updateNoteFields", fields(1)), "updateNoteFields"));
  test("updating a studied anamnesis note is refused", () => refused((c) => c("updateNoteFields", fields(2)), "updateNoteFields"));
  test("updating someone else's note is refused", () => refused((c) => c("updateNoteFields", fields(3)), "updateNoteFields"));
  test("updating a missing note is refused", () => refused((c) => c("updateNote", fields(99)), "updateNote"));
  test("updateNote that drops the anamnesis tag is refused", () =>
    refused((c) => c("updateNote", { note: { id: 1, tags: ["other"] } }), "updateNote"));
  test("deleting an unstudied anamnesis note passes", () => allowed((c) => c("deleteNotes", { notes: [1] }), "deleteNotes"));
  test("deleting when any note is studied is refused", () => refused((c) => c("deleteNotes", { notes: [1, 2] }), "deleteNotes"));
  test("deleting someone else's note is refused", () => refused((c) => c("deleteNotes", { notes: [3] }), "deleteNotes"));
  test("deleting an anamnesis note whose card the reader moved to another deck is refused (B3)", () => refused((c) => c("deleteNotes", { notes: [4] }), "deleteNotes"));
  test("ids that are not numbers are refused", () => refused((c) => c("deleteNotes", { notes: "1" }), "deleteNotes"));
  test("tagging a studied anamnesis note passes", () =>
    allowed((c) => c("addTags", { notes: [2], tags: "anamnesis::test" }), "addTags"));
  test("tagging someone else's note is refused", () => refused((c) => c("addTags", { notes: [3], tags: "x" }), "addTags"));
  test("removing the anamnesis tag is refused", () =>
    refused((c) => c("removeTags", { notes: [1], tags: "anamnesis other" }), "removeTags"));
});

describe("guarded: card writes", () => {
  test("setDueDate on a studied anamnesis card is refused", () => refused((c) => c("setDueDate", { cards: [21], days: "1!" }), "setDueDate"));
  test("setDueDate on someone else's card is refused", () =>
    refused((c) => c("setDueDate", { cards: [11, 31], days: "1!" }), "setDueDate"));
  test("setDueDate on a missing card is refused", () => refused((c) => c("setDueDate", { cards: [999], days: "1" }), "setDueDate"));
  test("suspending someone else's card is refused", () => refused((c) => c("suspend", { cards: [31] }), "suspend"));
  test("moving a card out of Anamnesis is refused", () =>
    refused((c) => c("changeDeck", { cards: [11], deck: "Default" }), "changeDeck"));
});

describe("guarded: deck presets", () => {
  test("allows cloning/saving Anamnesis presets and assigning Anamnesis decks", async () => {
    await allowed((c) => c("cloneDeckConfigId", { name: "Anamnesis Revisit", cloneFrom: 1 }), "cloneDeckConfigId");
    await allowed((c) => c("saveDeckConfig", { config: { id: 2, name: "Anamnesis Revisit", desiredRetention: 0.75 } }), "saveDeckConfig");
    await allowed((c) => c("setDeckConfigId", { decks: ["Anamnesis::EDUC1485::Revisit"], configId: 2 }), "setDeckConfigId");
  });
  test("refuses non-Anamnesis presets and decks", async () => {
    await refused((c) => c("cloneDeckConfigId", { name: "Default", cloneFrom: 1 }), "cloneDeckConfigId");
    await refused((c) => c("saveDeckConfig", { config: { id: 1, name: "Default", desiredRetention: 0.75 } }), "saveDeckConfig");
    await refused((c) => c("setDeckConfigId", { decks: ["Anamnesis::EDUC1485", "Default"], configId: 2 }), "setDeckConfigId");
  });
});

describe("guarded: everything else", () => {
  for (const action of ["forgetCards", "deleteDecks", "multi", "replaceTagsInAllNotes", "sync", "importPackage", "toString"])
    test(`${action} is refused`, () => refused((c) => c(action, {}), action));
});
