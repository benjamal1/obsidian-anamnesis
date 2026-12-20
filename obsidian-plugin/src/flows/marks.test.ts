import { describe, expect, test } from "bun:test";
import { FakeAnki, lastNotice, makeCtx, pressUndo, settle } from "./testkit";
import type { LinkMark } from "../types";
// Loaded after the test kit's obsidian stub.
const { findTerm, flushPending, handleLink, insertAndProcess, openNote, snapshotMarks, takeNewMarks } = await import("./marks");
const { parseMarks } = await import("../core/marks");

const draft = (h1 = "Optical lens") => ({ h1, body: "> [!abstract] Definition\n> An optical lens bends light." });
const goodCards = { cards: [{ id: "optical-lens.term", text: "A device that bends light is a {{c1::lens}}.", extra: "" }], imageOcclusionHint: "" };
const firstLink = (s: string) => parseMarks(s).find((m): m is LinkMark => m.type === "link")!;
const atomic = (files: Map<string, string>) => [...files.keys()].filter((p) => p.startsWith("Atomic/"));

describe("handleLink: the link moves or changes while the agent works", () => {
  test("confirming a kind after editing earlier on the same line keeps the link (A5, B14)", async () => {
    const S = "Class/EDUC1485/Winner.md";
    const t = makeCtx({ files: { [S]: "# Winner\nThe planner [[Robert Moses]] built low bridges." }, reply: (k) => (k === "kind" ? { kind: "claim", reason: "guess" } : new Error("stop")) });
    const editor = t.open(S);
    snapshotMarks(S, editor.text);
    t.store.subscribe(() => {
      const item = t.store.items.find((i) => i.type === "kind-confirm");
      if (!item || item.type !== "kind-confirm") return;
      editor.edit(editor.posToOffset({ line: 1, ch: 0 }), editor.posToOffset({ line: 1, ch: 0 }), "In Winner's account, ");
      item.onPick("person");
    });
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.getLine(1)).toBe("In Winner's account, The planner [[Robert Moses]]%%person%% built low bridges.");
  });

  test("the confirmed kind and the renamed link land in one editor edit (B20)", async () => {
    const S = "Class/EDUC1485/One.md";
    const t = makeCtx({ files: { [S]: "X [[lens]]" }, reply: (k) => (k === "kind" ? { kind: "diagram", reason: "r" } : k === "draft" ? draft("Optical Lens Diagram") : goodCards) });
    const editor = t.open(S);
    t.store.subscribe(() => {
      const item = t.store.items.find((i) => i.type === "kind-confirm");
      if (item?.type === "kind-confirm") item.onPick("diagram");
    });
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.text).toBe("X [[OpticalLensDiagram|lens]]%%diagram%%");
    expect(editor.transactions).toBe(1);
  });

  test("a deleted annotation writes nothing, even when an older identical one remains (B15, B16)", async () => {
    const S = "Class/EDUC1485/Two.md";
    const text = "Existing [[lens]]%%diagram%%. New [[lens]]%%diagram%%.";
    let editor = null as unknown as ReturnType<ReturnType<typeof makeCtx>["open"]>;
    const t = makeCtx({
      files: { [S]: text },
      reply: (k) => {
        if (k === "draft") {
          const at = editor.text.indexOf("New ");
          editor.edit(at, editor.text.length, "Deleted new mark.");
          return draft();
        }
        return goodCards;
      },
    });
    editor = t.open(S);
    const newer = parseMarks(text).filter((m): m is LinkMark => m.type === "link")[1];
    await handleLink(t.ctx, t.tf(S), editor as never, newer);
    expect(editor.text).toBe("Existing [[lens]]%%diagram%%. Deleted new mark.");
    expect(atomic(t.files)).toEqual([]);
  });

  test("a passage rewritten while the note is drafted aborts instead of citing stale text (B22)", async () => {
    const S = "Class/EDUC1485/Three.md";
    let editor = null as unknown as ReturnType<ReturnType<typeof makeCtx>["open"]>;
    const t = makeCtx({
      files: { [S]: "# Original\nA [[lens]]%%diagram%% bends light." },
      reply: () => {
        const at = editor.text.indexOf("bends light");
        editor.edit(at, at + "bends light".length, "focuses light");
        return draft();
      },
    });
    editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.text).toBe("# Original\nA [[lens]]%%diagram%% focuses light.");
    expect(atomic(t.files)).toEqual([]);
  });

  test("a heading inside a comment is not the note's source section (B22)", async () => {
    const S = "Class/EDUC1485/Four.md";
    const t = makeCtx({ files: { [S]: "# Optics\n%%\n## Scratchpad\n%%\nA [[lens]]%%diagram%% bends light." }, reply: () => draft() });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(t.files.get("Atomic/OpticalLens.md")).toContain('source: ["[[Four#Optics]]"]');
  });

  test("a title with nothing usable falls back to the marked words for the filename (B23)", async () => {
    const S = "Class/EDUC1485/Five.md";
    const t = makeCtx({ files: { [S]: "Article [[the]]%%diagram%% here." }, reply: () => draft("?!") });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.text).toBe("Article [[The|the]]%%diagram%% here.");
    expect(atomic(t.files)).toEqual(["Atomic/The.md"]);
  });

  test("a formula note holds the $$ block exactly and the tutor's words around it", async () => {
    const S = "Class/EDUC1485/Six.md";
    const src = "The [[Gaussian lens law]]%%formula%% links o, i and f.\n\n$$\n\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}\n$$\n\nMore prose.";
    const figure = { abstract: "It links object and image distance.", lines: ["$f$: the focal length"], quote: "Lenses are magic.", boundaries: "" };
    const t = makeCtx({ files: { [S]: src }, reply: (k) => (k === "draft" ? draft("Gaussian Lens Law") : k === "figure" ? figure : goodCards) });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const note = t.files.get("Atomic/GaussianLensLaw.md") ?? "";
    expect(note).toContain("> It links object and image distance.\n\n$$\n\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}\n$$\n\n- $f$: the focal length");
    expect(note).not.toContain("magic");
    expect(note).toContain("> The Gaussian lens law links o, i and f.");
  });
});

describe("kinds the atomic Fileclass does not list", () => {
  test("a known kind missing from atomic.md stays blank, is offered for approval, and pushes no cards yet (B21)", async () => {
    const S = "Class/EDUC1485/Six.md";
    const t = makeCtx({ files: { [S]: "A [[lens]]%%definition%% bends light." }, reply: (k) => (k === "draft" ? draft() : goodCards), plugins: { fileclass: { api: { allowedValues: () => ["claim"] } } } });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(t.files.get("Atomic/OpticalLens.md")).not.toContain("kind:");
    expect(t.store.items.some((i) => i.type === "add-kind")).toBe(true);
    expect(t.anki.notes.size).toBe(0);
  });

  test("approving an unknown kind adds it to atomic.md and pushes cards (B21, spec 'Kind with no fileClass yet')", async () => {
    const S = "Class/EDUC1485/Seven.md";
    const cls = "Templates/Fileclasses/atomic.md";
    const t = makeCtx({
      files: { [S]: "A [[lens]]%%fact%% bends light.", [cls]: `---\nfields: ${JSON.stringify([{ name: "kind", options: { valuesList: { "1": "definition" } } }])}\n---\n` },
      reply: (k) => (k === "draft" ? draft() : goodCards),
    });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const offer = t.store.items.find((i) => i.type === "add-kind");
    if (offer?.type !== "add-kind") throw new Error("no add-kind offer");
    offer.onYes();
    await settle();
    expect(t.files.get(cls)).toContain('"2":"fact"');
    expect(t.anki.byTag("anamnesis::kind::fact").length).toBe(1);
  });
});

describe("Undo of a saved note", () => {
  test("Undo restores the source text when the source was closed meanwhile (B19)", async () => {
    const S = "Class/EDUC1485/Eight.md";
    const t = makeCtx({ files: { [S]: "Intro\nA lens bends light." }, reply: (k) => (k === "draft" ? draft() : goodCards) });
    await insertAndProcess(t.ctx, t.tf(S), "lens", "diagram", "A lens bends light.", []);
    expect(t.files.get(S)).toBe("Intro\nA [[OpticalLens|lens]]%%diagram%% bends light.");
    await pressUndo();
    expect(t.files.get(S)).toBe("Intro\nA [[lens]]%%diagram%% bends light.");
    expect(t.files.has("Atomic/OpticalLens.md")).toBe(false);
  });

  test("Undo leaves a link the reader edited after the push and says so (B19)", async () => {
    const S = "Class/EDUC1485/Nine.md";
    const t = makeCtx({ files: { [S]: "A [[lens]]%%diagram%% bends light." }, reply: (k) => (k === "draft" ? draft() : goodCards) });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const at = editor.text.indexOf("|lens");
    editor.edit(at, at + "|lens".length, "|reader wording");
    await pressUndo();
    expect(editor.text).toBe("A [[OpticalLens|reader wording]]%%diagram%% bends light.");
    expect(lastNotice()).toContain("left as you wrote it");
  });

  test("Undo while Anki is closed drops the waiting cards so they never push (A9, B25)", async () => {
    const S = "Class/EDUC1485/Ten.md";
    const anki = new FakeAnki();
    anki.closed = true;
    const t = makeCtx({ files: { [S]: "A [[lens]]%%definition%% bends light." }, reply: (k) => (k === "draft" ? draft() : goodCards), anki });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(t.ctx.data.pending.length).toBe(1);
    await pressUndo();
    expect(t.ctx.data.pending.length).toBe(0);
  });
});

describe("pending pushes", () => {
  test("a still-closed Anki keeps every waiting job, not just the first (B25)", async () => {
    const anki = new FakeAnki();
    anki.closed = true;
    const t = makeCtx({ files: {}, anki });
    const job = (name: string) => ({ notePath: `Atomic/${name}.md`, deck: "Anamnesis::Test", sourceSlug: "source", kind: "definition", cards: goodCards.cards });
    t.ctx.data.pending.push(job("Lens"), job("Mirror"));
    await flushPending(t.ctx);
    expect(t.ctx.data.pending.map((j) => j.notePath)).toEqual(["Atomic/Lens.md", "Atomic/Mirror.md"]);
  });
});

describe("confirming a missed idea", () => {
  test("never writes inside an existing link, a comment, code or the frontmatter (A6, B17, B33)", () => {
    const text = '---\ntitle: "artifacts politics"\n---\nMoses built [[LowBridges|low bridges]]%%claim%% here.\nUse `low bridges` %% low bridges %% then low bridges.';
    expect(findTerm(text, "low bridges", "Moses built low bridges here.")).toEqual({ line: 4, ch: text.split("\n")[4].lastIndexOf("low bridges") });
    expect(findTerm(text, "politics", "")).toBeNull();
  });

  test("a sentence over two lines still links the passage, not the YAML title (B17)", () => {
    expect(findTerm("---\ntitle: lens\n---\nThe lens bends\nlight near its focal point.", "lens", "The lens bends light near its focal point.")).toEqual({ line: 3, ch: 4 });
  });

  test("an idea whose note already exists links to it without a second note or cards (B18)", async () => {
    const S = "Class/EDUC1485/Eleven.md";
    const t = makeCtx({ files: { [S]: "Intro\nA lens bends light.", "Atomic/lens.md": "# Lens" }, reply: (k) => (k === "draft" ? draft() : goodCards) });
    expect(await insertAndProcess(t.ctx, t.tf(S), "lens", "diagram", "A lens bends light.", [])).toBe(true);
    expect(t.files.get(S)).toBe("Intro\nA [[lens]]%%diagram%% bends light.");
    expect(atomic(t.files)).toEqual(["Atomic/lens.md"]);
    expect(t.agentCalls).toEqual([]);
  });
});

describe("which marks are new", () => {
  test("a mark typed just before switching notes is still new after reopening (B12)", () => {
    const S = "Class/EDUC1485/Twelve.md";
    const t = makeCtx({ files: { [S]: "One idea." } });
    const editor = t.open(S);
    snapshotMarks(S, editor.text);
    editor.edit(4, 8, "[[idea]]%%definition%%");
    t.close(S); // switched away before the scan
    openNote(S, t.files.get(S)!);
    const later = t.open(S);
    later.edit(later.text.length, later.text.length, "\nLater edit.");
    expect(takeNewMarks(S, later.text, parseMarks(later.text), null).map((m) => m.type)).toEqual(["link"]);
  });

  test("a note changed outside the editor counts all its marks as handled on reopen", () => {
    const S = "Class/EDUC1485/Thirteen.md";
    snapshotMarks(S, "plain");
    const outside = "[[a]]%%claim%% added elsewhere";
    openNote(S, outside);
    expect(takeNewMarks(S, outside, parseMarks(outside), null)).toEqual([]);
  });

  test("a second pane replaying the same edit does not shift the handled marks twice", () => {
    const S = "Class/EDUC1485/Fourteen.md";
    const text = "x [[a]]%%claim%%";
    const t = makeCtx({ files: { [S]: text } });
    const a = t.open(S);
    snapshotMarks(S, text);
    a.edit(0, 0, "intro ");
    const b = new (a.constructor as new (p: string, t: string) => typeof a)(S, text);
    b.edit(0, 0, "intro ");
    expect(takeNewMarks(S, a.text, parseMarks(a.text), null)).toEqual([]);
  });
});
