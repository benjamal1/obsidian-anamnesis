import { describe, expect, test } from "bun:test";
import { FakeAnki, makeCtx, pressUndo, settle } from "./testkit";
import type { Idea } from "../types";
import type { TFile } from "obsidian";
import type { PanelStore } from "../ui/store";
import type { Ctx } from "./ctx";
// Loaded after the test kit's obsidian stub.
const { checkStats, finishSource, recallId } = await import("./recall");
const { findConnections } = await import("./connections");
const { sourceInfo } = await import("./source");
const { Bm25Index } = await import("../connect/bm25");

const idea = (term: string): Idea => ({ term, idea: `Claim about ${term}`, kind: "definition", sentence: `${term} is central.`, linked: false });
const ideasReply = (...terms: string[]) => ({ ideas: terms.map(idea) });
const SRC = "Class/EDUC1485/Reading.md";
const fm = (extra = "") => `---\ntype: "reading"\n${extra}---\n`;

/** Press Finish reading and push the wrap-up list as shown: every card is kept by default (spec 1f). */
async function finishAndKeepAll(t: { ctx: Ctx; store: PanelStore; tf: (path: string) => TFile }, path: string) {
  await finishSource(t.ctx, t.tf(path));
  const review = t.store.items.find((i) => i.type === "wrapup-cards");
  if (review?.type === "wrapup-cards") review.onPush(review.cards);
  await settle();
}

/** The reader grades the recall card in Anki. */
function grade(anki: FakeAnki, path: string, ease: number, at: number) {
  const [note] = anki.byTag(`anki-id::${recallId(path)}`);
  const card = anki.cards.get(note.cards[0])!;
  card.reps++;
  anki.reviews[card.cardId] = [...(anki.reviews[card.cardId] ?? []), { id: at, ease, type: 1, ivl: 1 }];
}

describe("Finish reading", () => {
  test("two sources with the same file name in two courses get a card and a record each (A8, B29)", async () => {
    const a = "Class/EDUC1485/Week 3.md";
    const b = "Class/CS50/Week 3.md";
    const t = makeCtx({ files: { [a]: `${fm("course: EDUC1485\n")}Bridges.`, [b]: `${fm("course: CS50\n")}Loops.` }, reply: () => ideasReply("x") });
    await finishAndKeepAll(t, a);
    await finishAndKeepAll(t, b);
    expect(t.anki.byTag("anamnesis::recall").map((n) => n.deckName).sort()).toEqual(["Anamnesis::CS50::Revisit", "Anamnesis::EDUC1485::Revisit"]);
    expect(Object.keys(t.ctx.data.recall).sort()).toEqual([b, a]);
  });

  test("spec 1f wrap-up: skips empty Atomic notes, runs judge + single rewrite, shows keep-by-default list, routes Memorize & Revisit, sets valid status on note-role source", async () => {
    const src = "ImageProcessingCV/FPCV03.md";
    const emptyAtom = "Atomic/EmptyNote.md";
    const defAtom = "Atomic/Aperture.md";
    const thoughtAtom = "Atomic/ThoughtsOnLenses.md";
    let cardCalls = 0;
    const t = makeCtx({
      files: {
        [src]: "---\nfileClass: [note, youtube, class]\ncourse: ImageProcessingCV\nstatus: [needs-anki]\n---\n# Lenses\nSee [[EmptyNote|empty]]^{definition}, [[Aperture|aperture]]^{definition}, [[ThoughtsOnLenses|lenses]]^{thoughts}.",
        [emptyAtom]: "---\nfileClass: [atomic, Anki]\nkind: definition\nsource: ['[[FPCV03]]']\n---\n# Empty Note\n",
        [defAtom]: "---\nfileClass: [atomic, Anki]\nkind: definition\nsource: ['[[FPCV03]]']\n---\n# Aperture\n\nAn aperture controls light rays entering a camera.",
        [thoughtAtom]: "---\nfileClass: [atomic, Anki]\nkind: thoughts\nsource: ['[[FPCV03]]']\n---\n# Thoughts on Lenses\n\nInteresting tradeoff between brightness and sharpness.",
      },
      reply: (k) => {
        if (k === "cards") {
          cardCalls++;
          if (cardCalls === 1) {
            return {
              cards: [
                { id: "aperture.mech", text: "What controls incoming ray cone size? {{c1::Aperture}}", extra: "" },
                { id: "aperture.weak", text: "Name the opening: {{c1::Aperture}}", extra: "" },
              ],
              imageOcclusionHint: "",
            };
          }
          if (cardCalls === 2) {
            // Rewrite pass for aperture.weak
            return {
              cards: [{ id: "aperture.weak", text: "Why does shrinking an aperture sharpen depth of field? {{c1::Smaller ray cones shrink blur circles}}", extra: "Must mention: ray cones, blur circles" }],
              imageOcclusionHint: "",
            };
          }
          return {
            cards: [{ id: "thoughts-on-lenses.react", text: "What tradeoff struck you in Lenses? {{c1::Brightness vs sharpness}}", extra: "" }],
            imageOcclusionHint: "",
          };
        }
        if (k === "judge") {
          return {
            verdicts: [
              { id: "aperture.mech", tier: "T3", pass: true, reason: "ok" },
              { id: "aperture.weak", tier: "T1", pass: false, reason: "name-only trap" },
              { id: "thoughts-on-lenses.react", tier: "T3", pass: true, reason: "ok" },
            ],
          };
        }
        return ideasReply("aperture");
      },
    });

    await finishSource(t.ctx, t.tf(src));
    const review = t.store.items.find((i) => i.type === "wrapup-cards");
    if (!review || review.type !== "wrapup-cards") throw new Error("expected wrapup-cards item");
    // Empty note skipped; 2 Aperture cards (after rewrite) + 1 Thoughts Revisit card + the reading's Revisit card = 4 cards
    expect(review.cards).toHaveLength(4);
    expect(review.cards[review.cards.length - 1]?.deck).toBe("Anamnesis::ImageProcessingCV::Revisit");
    // Keep 2 (skip aperture.weak) and push
    review.onPush(review.cards.filter((c) => c.id !== "aperture.weak"));
    await settle();

    const mem = t.anki.byTag("anki-id::aperture.mech");
    const rev = t.anki.byTag("anki-id::thoughts-on-lenses.react");
    expect(mem[0]?.deckName).toBe("Anamnesis::ImageProcessingCV");
    expect(rev[0]?.deckName).toBe("Anamnesis::ImageProcessingCV::Revisit");
    expect(rev[0]?.tags).toContain("anamnesis::revisit");
    // note-role source gets valid "reviewed" status instead of invalid "read"
    expect(t.files.get(src)).toContain('status: ["reviewed"]');
  });

  test("pressing Finish again keeps the card's ideas and the handled weak recall (A8, B30)", async () => {
    const t = makeCtx({ files: { [SRC]: `${fm()}Text about low bridges.` }, reply: () => ideasReply("low bridges") });
    await finishAndKeepAll(t, SRC);
    grade(t.anki, SRC, 2, 1000);
    await checkStats(t.ctx, true);
    const offer = t.store.items.find((i) => i.type === "misses");
    if (offer?.type !== "misses") throw new Error("no misses offer");
    offer.onSkip(offer.ideas[0]);
    const calls = t.agentCalls.length;
    await finishAndKeepAll(t, SRC);
    await checkStats(t.ctx, true);
    expect(t.agentCalls.length).toBe(calls);
    expect(t.ctx.data.recall[SRC].ideas.map((i) => i.term)).toEqual(["low bridges"]);
    expect(t.store.items.some((i) => i.type === "misses")).toBe(false);
  });

  test("with Anki closed the recall card waits and pushes on the next stats read (B26)", async () => {
    const anki = new FakeAnki();
    anki.closed = true;
    const t = makeCtx({ files: { [SRC]: `${fm()}Text.` }, reply: () => ideasReply("A"), anki });
    await finishAndKeepAll(t, SRC);
    expect(t.ctx.data.pendingRecall.length).toBe(1);
    anki.closed = false;
    await checkStats(t.ctx, true);
    expect(anki.byTag("anamnesis::recall").length).toBe(1);
    expect(t.ctx.data.pendingRecall).toEqual([]);
    expect(t.ctx.data.recall[SRC]).toBeDefined();
  });

  test("Finish sets status read; Undo restores the source's properties (B31)", async () => {
    const t = makeCtx({ files: { [SRC]: `${fm('status: "reading"\nanki-status: ["annotations-inprogress"]\n')}Text.` }, reply: () => ideasReply("A") });
    await finishAndKeepAll(t, SRC);
    expect(t.files.get(SRC)).toContain('status: "read"');
    expect(t.files.get(SRC)).toContain('anki-status: ["annotations-done"]');
    await pressUndo();
    expect(t.files.get(SRC)).toContain('status: "reading"');
    expect(t.files.get(SRC)).toContain('anki-status: ["annotations-inprogress"]');
    expect(t.anki.byTag("anamnesis::recall")).toEqual([]);
  });

  test("finishing one source does not mark the source now in the panel as finished (B32)", async () => {
    const t = makeCtx({ files: { [SRC]: `${fm()}Text.`, "Class/EDUC1485/Second.md": `${fm()}More.` }, reply: () => ideasReply("A") });
    t.store.setHeader({ sourcePath: "Class/EDUC1485/Second.md", finished: false });
    await finishAndKeepAll(t, SRC);
    expect(t.store.header.finished).toBe(false);
  });
});

describe("after a weak recall", () => {
  async function weakRecall(source: string, terms: string[]) {
    const t = makeCtx({ files: { [SRC]: `${fm()}${source}` }, reply: (k) => (k === "ideas" ? ideasReply(...terms) : new Error("no draft")) });
    await finishAndKeepAll(t, SRC);
    grade(t.anki, SRC, 1, 1000);
    await checkStats(t.ctx, true);
    return t;
  }

  test("an idea linked after Finish is not offered again (A7)", async () => {
    const t = await weakRecall("Moses built low bridges.", ["low bridges", "parkways"]);
    const before = t.store.items.find((i) => i.type === "misses");
    expect(before?.type === "misses" && before.ideas.map((i) => i.term)).toEqual(["low bridges", "parkways"]);
    t.files.set(SRC, `${fm()}Moses built [[LowBridges|low bridges]]%%claim%%.`);
    t.ctx.data.recall[SRC].handledReviewAt = null;
    grade(t.anki, SRC, 1, 2000);
    await checkStats(t.ctx, true);
    const after = t.store.items.find((i) => i.type === "misses");
    expect(after?.type === "misses" && after.ideas.map((i) => i.term)).toEqual(["parkways"]);
  });

  test("an idea that could not be linked stays to retry or skip (B34)", async () => {
    const t = await weakRecall("A current paragraph.", ["Removed text"]);
    const offer = t.store.items.find((i) => i.type === "misses");
    if (offer?.type !== "misses") throw new Error("no misses offer");
    offer.onConfirm(offer.ideas);
    await settle();
    expect(t.ctx.data.recall[SRC].done).toEqual([]);
    expect(t.store.items.some((i) => i.type === "misses")).toBe(true);
  });

  test("a later Good grade withdraws the old misses list (B35)", async () => {
    const t = await weakRecall("Text.", ["Unlinked"]);
    expect(t.store.items.some((i) => i.type === "misses")).toBe(true);
    grade(t.anki, SRC, 3, 2000);
    await checkStats(t.ctx, true);
    expect(t.store.items.some((i) => i.type === "misses")).toBe(false);
  });
});

describe("stats reads", () => {
  test("two overlapping source opens read Anki once (B36)", async () => {
    const t = makeCtx({ files: {} });
    t.anki.add({ deckName: "Anamnesis::X", modelName: "Basic", fields: {}, tags: ["anamnesis"] });
    await Promise.all([checkStats(t.ctx), checkStats(t.ctx)]);
    expect(t.anki.log.filter((a) => a === "getReviewsOfCards").length).toBe(1);
  });
});

describe("new angles for weak cards", () => {
  const weakTags = (id: string) => ["anamnesis", "anamnesis::src::reading", "anamnesis::kind::definition", `anki-id::${id}`];
  const angle = { lens: "contrast", card: { id: "concept.stub", text: "A typical case illustrates {{c1::classification}}.", extra: "See the source." } };
  const setup = (reply: NonNullable<Parameters<typeof makeCtx>[0]["reply"]>, ...ids: string[]) => {
    const t = makeCtx({ files: { "Atomic/Concept.md": `---\nanki-ids: ${JSON.stringify(ids)}\n---\n# Concept` }, reply });
    for (const id of ids) t.anki.add({ deckName: "Anamnesis::EDUC1485", modelName: "Cloze", fields: { Text: id }, tags: weakTags(id) }, { lapses: 2, reps: 5, queue: 2 });
    return t;
  };

  test("sibling weak cards get one offer; the new card lands in the weak card's deck and keeps every id (B37, B38)", async () => {
    const t = setup(() => angle, "concept.old-1", "concept.old-2");
    await checkStats(t.ctx, true);
    const offers = t.store.items.filter((i) => i.type === "new-angle");
    expect(offers.length).toBe(1);
    if (offers[0].type !== "new-angle") throw new Error("no offer");
    offers[0].onConfirm();
    await settle();
    const added = t.anki.byTag("anki-id::concept.contrast-n");
    expect(added.map((n) => n.deckName)).toEqual(["Anamnesis::EDUC1485"]);
    expect(t.files.get("Atomic/Concept.md")).toContain('anki-ids: ["concept.old-1","concept.old-2","concept.contrast-n"]');
  });

  test("a new-angle card that fails the code gate is rewritten once, then offered", async () => {
    const noCloze = { lens: "contrast", card: { id: "concept.stub", text: "How does a lens differ from a window?", extra: "" } };
    const fixed = { cards: [{ id: "concept.stub", text: "A frame that bends what you see is a {{c1::lens}}.", extra: "" }], imageOcclusionHint: "" };
    const t = setup((kind) => (kind === "cards" ? fixed : noCloze), "concept.old-1");
    await checkStats(t.ctx, true);
    const offers = t.store.items.filter((i) => i.type === "new-angle");
    expect(offers.map((o) => (o.type === "new-angle" ? o.card.text : ""))).toEqual(["A frame that bends what you see is a {{c1::lens}}."]);
  });

  test("a failed draft is retried on a later stats read (B39)", async () => {
    let fail = true;
    const t = setup(() => (fail ? new Error("temporary failure") : angle), "concept.old-1");
    await checkStats(t.ctx, true);
    expect(t.ctx.data.offeredWeak).toEqual([]);
    fail = false;
    await checkStats(t.ctx, true);
    expect(t.store.items.filter((i) => i.type === "new-angle").length).toBe(1);
  });
});

describe("connections", () => {
  const hits = (...paths: string[]) => paths.map((path) => ({ path, heading: null, text: "Candidate", score: 1 }));
  const options = (paths: string[], anchor: string) => ({ options: paths.map((path) => ({ path, title: path, relation: "example of", reason: "A useful case", anchor })) });

  test("the link lands on the selected copy of the words (A10, B44)", async () => {
    const S = "Notes/Sel.md";
    const t = makeCtx({ files: { [S]: "Repeated sentence\nBetween\nRepeated sentence", "Concept.md": "c" }, reply: () => options(["Concept.md"], "Repeated sentence") });
    t.ctx.index.search = () => hits("Concept.md");
    const editor = t.open(S);
    editor.selection = [{ line: 2, ch: 0 }, { line: 2, ch: 17 }];
    await findConnections(t.ctx, t.tf(S), editor as never, editor.getSelection(), editor.getSelection());
    const item = t.store.get("connections");
    if (item?.type !== "connections") throw new Error("no item");
    item.onLink(item.options[0]);
    expect(editor.text).toBe("Repeated sentence\nBetween\n[[Concept|Repeated sentence]]");
  });

  test("a chosen note that shares its name with another keeps its folder in the link (B45)", async () => {
    const S = "Notes/Target.md";
    const t = makeCtx({ files: { [S]: "Use this", "Folder-A/Concept.md": "a", "Folder-B/Concept.md": "b", "Other.md": "o" }, reply: () => options(["Folder-A/Concept.md", "Folder-B/Concept.md", "Other.md"], "Use this") });
    t.ctx.index.search = () => hits("Folder-A/Concept.md", "Folder-B/Concept.md", "Other.md");
    const editor = t.open(S);
    editor.selection = [{ line: 0, ch: 0 }, { line: 0, ch: 8 }];
    await findConnections(t.ctx, t.tf(S), editor as never, "Use this", "Use this");
    const item = t.store.get("connections");
    if (item?.type !== "connections") throw new Error("no item");
    item.onLink(item.options[1]);
    expect(editor.text).toBe("[[Folder-B/Concept|Use this]]");
  });

  test("an older reply arriving after the newer one was skipped does not reopen the panel (B46)", async () => {
    const S = "Notes/Race.md";
    const older = Promise.withResolvers<void>();
    const t = makeCtx({
      files: { [S]: "text", "A.md": "a", "B.md": "b", "C.md": "c" },
      reply: async (_k, prompt) => {
        if (prompt.includes("older")) await older.promise;
        return options(["A.md", "B.md", "C.md"], "");
      },
    });
    t.ctx.index.search = () => hits("A.md", "B.md", "C.md");
    const first = findConnections(t.ctx, t.tf(S), null, "older", "");
    await findConnections(t.ctx, t.tf(S), null, "newer", "");
    const item = t.store.get("connections");
    if (item?.type !== "connections") throw new Error("no item");
    item.onSkip();
    older.resolve();
    await first;
    expect(t.store.get("connections")).toBeUndefined();
  });

  test("a general question searches with the source passage (B47)", async () => {
    const S = "Notes/Photo.md";
    const passage = "Photosynthesis converts sunlight into carbohydrates in plants.";
    const t = makeCtx({ files: { [S]: passage }, reply: () => options(["Chloroplast.md", "CarbonFixation.md", "PlantEnergy.md"], "") });
    const index = new Bm25Index();
    index.upsertNote(S, passage);
    index.upsertNote("Chloroplast.md", "In plants chloroplasts capture sunlight for photosynthesis.");
    index.upsertNote("CarbonFixation.md", "Photosynthesis provides carbohydrates via carbon fixation.");
    index.upsertNote("PlantEnergy.md", "Plants use photosynthesis to transform sunlight into usable energy.");
    t.ctx.index = index;
    await findConnections(t.ctx, t.tf(S), null, "How is this related?", "");
    const item = t.store.get("connections");
    expect(item?.type === "connections" && item.options.length).toBe(3);
    expect(t.agentCalls).toEqual(["connections"]);
  });

  test("a reply with fewer than three real notes says so (B48)", async () => {
    const S = "Notes/Few.md";
    const t = makeCtx({ files: { [S]: "topic", "A.md": "a" }, reply: () => options(["A.md", "Unknown-1.md", "Unknown-2.md"], "") });
    t.ctx.index.search = () => hits("A.md", "B.md", "C.md");
    await findConnections(t.ctx, t.tf(S), null, "topic", "");
    const item = t.store.get("connections");
    if (item?.type !== "connections") throw new Error("no item");
    expect(item.options.length).toBe(1);
    expect(item.error).toContain("only 1 note");
  });
});

test("a wikilink fileClass binding names the same classes as a plain one (B24)", () => {
  const S = "Notes/Article.md";
  const t = makeCtx({ files: { [S]: '---\nfileClass: ["[[global]]", "[[article]]"]\n---\nText' } });
  expect(sourceInfo(t.ctx, t.tf(S)).fileClasses).toEqual(["global", "article"]);
});
