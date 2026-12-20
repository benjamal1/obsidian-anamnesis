import { describe, expect, test } from "bun:test";
import { FakeAnki, lastNotice, makeCtx, pressUndo, settle } from "./testkit";
import type { LinkMark, TitleParts } from "../types";
// Loaded after the test kit's obsidian stub.
const { fillAtomicNote, findTerm, flushPending, handleLink, insertAndProcess, openNote, snapshotMarks, takeNewMarks, trackMark } = await import("./marks");
const { parseMarks } = await import("../core/marks");

const parts = (subject = "Optical Lens", extra: Partial<TitleParts> = {}): TitleParts => ({
  subject,
  secondSubject: "",
  concept: "",
  person: "",
  context: "",
  ...extra,
});
const draft = (h1 = "Optical Lens") => ({ h1, body: "> [!abstract] Definition\n> An optical lens bends light." });
const goodCards = { cards: [{ id: "optical-lens.term", text: "A device that bends light is a {{c1::lens}}.", extra: "" }], imageOcclusionHint: "" };
const firstLink = (s: string) => parseMarks(s).find((m): m is LinkMark => m.type === "link")!;
const atomic = (files: Map<string, string>) => [...files.keys()].filter((p) => p.startsWith("Atomic/"));

describe("handleLink: spec 1c caret markers, empty Atomic notes, and race safety", () => {
  test("plain [[term]] and deferred [[term]]^{null} write no note", async () => {
    const S = "Class/EDUC1485/Plain.md";
    const t = makeCtx({ files: { [S]: "Plain [[lens]] and deferred [[bridge]]^{null}." } });
    const editor = t.open(S);
    const links = parseMarks(editor.text).filter((m): m is LinkMark => m.type === "link");
    await handleLink(t.ctx, t.tf(S), editor as never, links[0]);
    await handleLink(t.ctx, t.tf(S), editor as never, links[1]);
    expect(atomic(t.files)).toEqual([]);
    expect(t.agentCalls).toEqual([]);
  });

  test("[[term]]^{kind} assembles deterministic title, renames link to ^{kind}, creates an EMPTY Atomic note, and pushes no cards yet", async () => {
    const S = "Class/EDUC1485/One.md";
    const t = makeCtx({
      files: { [S]: "---\nfileClass: [reading, article, class]\ncourse: EDUC1485\nterm: Fall 2026\n---\nX [[lens]]^{definition}" },
      reply: (k) => (k === "title" ? parts("Optical Lens") : new Error(`unexpected ${k}`)),
    });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.getLine(5)).toBe("X [[OpticalLens|lens]]^{definition}");
    expect(editor.transactions).toBe(1);
    const note = t.files.get("Atomic/OpticalLens.md") ?? "";
    expect(note).toContain("# Optical Lens");
    expect(note).toContain('course: "EDUC1485"');
    expect(note).not.toContain("[!abstract]"); // empty until user opens and fills/writes
    expect(t.anki.notes.size).toBe(0); // cards wait until Finish reading (1f)
  });

  test("fillAtomicNote populates an empty Atomic note from its linked source passage", async () => {
    const S = "Class/EDUC1485/FillSrc.md";
    const A = "Atomic/OpticalLens.md";
    const t = makeCtx({
      files: {
        [S]: "# Optics\nAn [[OpticalLens|optical lens]]^{definition} bends light rays.",
        [A]: '---\nfileClass: ["atomic", "Anki"]\nkind: "definition"\nsource: ["[[FillSrc#Optics]]"]\n---\n# Optical Lens\n',
      },
      reply: (k) => (k === "draft" ? draft("Optical Lens") : new Error(`unexpected ${k}`)),
    });
    const ok = await fillAtomicNote(t.ctx, t.tf(A));
    expect(ok).toBe(true);
    expect(t.files.get(A)).toContain("> [!abstract] Definition");
  });

  test("two new marks on one line both get notes when the first is named before the second runs", async () => {
    const S = "Class/EDUC1485/SameLine.md";
    const text = "At [[Cyrus McCormick]]^{person}'s plant, [[pneumatic molding machines]]^{example} were added.";
    const t = makeCtx({
      files: { [S]: text },
      reply: (_k, prompt) => (prompt.includes('"Cyrus McCormick"') ? parts("Reaper Maker", { person: "Cyrus McCormick" }) : parts("Molding Machines", { concept: "Deskilling" })),
    });
    const editor = t.open(S);
    // Both marks are seen in one scan; the second waits in the queue while the first renames its link.
    const [first, second] = parseMarks(text).filter((m): m is LinkMark => m.type === "link");
    const anchors = [trackMark(S, text, first), trackMark(S, text, second)];
    await handleLink(t.ctx, t.tf(S), editor as never, first, anchors[0]);
    await handleLink(t.ctx, t.tf(S), editor as never, second, anchors[1]);
    expect(atomic(t.files).sort()).toEqual(["Atomic/CyrusMcCormick-ReaperMaker.md", "Atomic/MoldingMachinesasDeskilling.md"]);
    expect(editor.text).toContain("[[MoldingMachinesasDeskilling|pneumatic molding machines]]^{example}");
  });

  test("a deleted annotation writes nothing, even when an older identical one remains (B15, B16)", async () => {
    const S = "Class/EDUC1485/Two.md";
    const text = "Existing [[lens]]^{definition}. New [[lens]]^{definition}.";
    let editor = null as unknown as ReturnType<ReturnType<typeof makeCtx>["open"]>;
    const t = makeCtx({
      files: { [S]: text },
      reply: () => {
        const at = editor.text.indexOf("New ");
        editor.edit(at, editor.text.length, "Deleted new mark.");
        return parts();
      },
    });
    editor = t.open(S);
    const newer = parseMarks(text).filter((m): m is LinkMark => m.type === "link")[1];
    await handleLink(t.ctx, t.tf(S), editor as never, newer);
    expect(editor.text).toBe("Existing [[lens]]^{definition}. Deleted new mark.");
    expect(atomic(t.files)).toEqual([]);
  });

  test("a passage rewritten while the note is named aborts instead of citing stale text (B22)", async () => {
    const S = "Class/EDUC1485/Three.md";
    let editor = null as unknown as ReturnType<ReturnType<typeof makeCtx>["open"]>;
    const t = makeCtx({
      files: { [S]: "# Original\nA [[lens]]^{definition} bends light." },
      reply: () => {
        const at = editor.text.indexOf("bends light");
        editor.edit(at, at + "bends light".length, "focuses light");
        return parts();
      },
    });
    editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.text).toBe("# Original\nA [[lens]]^{definition} focuses light.");
    expect(atomic(t.files)).toEqual([]);
  });

  test("a heading inside a comment is not the note's source section (B22)", async () => {
    const S = "Class/EDUC1485/Four.md";
    const t = makeCtx({ files: { [S]: "# Optics\n%%\n## Scratchpad\n%%\nA [[lens]]^{definition} bends light." }, reply: () => parts() });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(t.files.get("Atomic/OpticalLens.md")).toContain('source: ["[[Four#Optics]]"]');
  });

  test("a title with nothing usable falls back to the marked words for the filename (B23)", async () => {
    const S = "Class/EDUC1485/Five.md";
    const t = makeCtx({ files: { [S]: "Article [[the]]^{definition} here." }, reply: () => parts("?!") });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(editor.text).toBe("Article [[The|the]]^{definition} here.");
    expect(atomic(t.files)).toEqual(["Atomic/The.md"]);
  });

  test("a formula note populates immediately with the $$ block and tutor context", async () => {
    const S = "Class/EDUC1485/Six.md";
    const src = "The [[Gaussian lens law]]^{formula} links o, i and f.\n\n$$\n\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}\n$$\n\nMore prose.";
    const figure = { abstract: "It links object and image distance.", lines: ["$f$: the focal length"], quote: "Lenses are magic.", boundaries: "" };
    const t = makeCtx({ files: { [S]: src }, reply: (k) => (k === "title" ? parts("Gaussian Lens Law") : figure) });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const note = t.files.get("Atomic/GaussianLensLaw.md") ?? "";
    expect(note).toContain("> It links object and image distance.\n\n$$\n\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}\n$$\n\n- $f$: the focal length");
    expect(note).not.toContain("magic");
    expect(note).toContain("> The Gaussian lens law links o, i and f.");
  });

  test("a diagram note populates immediately with the image embed above the mark", async () => {
    const S = "Class/ImageProcessingCV/FPCV.md";
    const src = "![[FPCV-1-1-slide023.png]]\n[[Pinhole camera]]^{diagram}";
    const figure = { abstract: "Shows light rays crossing through a small aperture.", lines: ["$d$: pinhole diameter"], quote: "", boundaries: "" };
    const t = makeCtx({ files: { [S]: src }, reply: (k) => (k === "title" ? parts("Pinhole Camera") : figure) });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const note = t.files.get("Atomic/PinholeCameraDiagram.md") ?? "";
    expect(note).toContain("![[FPCV-1-1-slide023.png]]");
    expect(note).toContain("> [!abstract] Diagram");
    expect(note).toContain("- $d$: pinhole diameter");
  });
});

describe("kinds the atomic Fileclass does not list", () => {
  test("a known kind missing from atomic.md stays blank and is offered for approval (B21)", async () => {
    const S = "Class/EDUC1485/Six.md";
    const t = makeCtx({ files: { [S]: "A [[lens]]^{definition} bends light." }, reply: () => parts(), plugins: { fileclass: { api: { getSchema: async () => ({ fields: [{ name: "kind", options: { valuesList: { "1": "claim" } } }] }) } } } });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    expect(t.files.get("Atomic/OpticalLens.md")).not.toContain("kind:");
    expect(t.store.items.some((i) => i.type === "add-kind")).toBe(true);
  });

  test("approving an unknown kind adds it to Templates/atomic.md (B21)", async () => {
    const S = "Class/EDUC1485/Seven.md";
    const cls = "Templates/atomic.md";
    const t = makeCtx({
      files: { [S]: "A [[lens]]^{fact} bends light.", [cls]: `---\nfields: ${JSON.stringify([{ name: "kind", options: { valuesList: { "1": "definition" } } }])}\n---\n` },
      reply: () => parts(),
    });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const offer = t.store.items.find((i) => i.type === "add-kind");
    if (offer?.type !== "add-kind") throw new Error("no add-kind offer");
    offer.onYes();
    await settle();
    expect(t.files.get(cls)).toContain('"2":"fact"');
  });
});

describe("Undo of a saved note", () => {
  test("Undo restores the source text when the source was closed meanwhile (B19)", async () => {
    const S = "Class/EDUC1485/Eight.md";
    const t = makeCtx({ files: { [S]: "Intro\nA lens bends light." }, reply: () => parts() });
    await insertAndProcess(t.ctx, t.tf(S), "lens", "definition", "A lens bends light.", []);
    expect(t.files.get(S)).toBe("Intro\nA [[OpticalLens|lens]]^{definition} bends light.");
    await pressUndo();
    expect(t.files.get(S)).toBe("Intro\nA [[lens]]^{definition} bends light.");
    expect(t.files.has("Atomic/OpticalLens.md")).toBe(false);
  });

  test("Undo leaves a link the reader edited after creation and says so (B19)", async () => {
    const S = "Class/EDUC1485/Nine.md";
    const t = makeCtx({ files: { [S]: "A [[lens]]^{definition} bends light." }, reply: () => parts() });
    const editor = t.open(S);
    await handleLink(t.ctx, t.tf(S), editor as never, firstLink(editor.text));
    const at = editor.text.indexOf("|lens");
    editor.edit(at, at + "|lens".length, "|reader wording");
    await pressUndo();
    expect(editor.text).toBe("A [[OpticalLens|reader wording]]^{definition} bends light.");
    expect(lastNotice()).toContain("left as you wrote it");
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
    const text = '---\ntitle: "artifacts politics"\n---\nMoses built [[LowBridges|low bridges]]^{claim} here.\nUse `low bridges` %% low bridges %% then low bridges.';
    expect(findTerm(text, "low bridges", "Moses built low bridges here.")).toEqual({ line: 4, ch: text.split("\n")[4].lastIndexOf("low bridges") });
    expect(findTerm(text, "politics", "")).toBeNull();
  });

  test("a sentence over two lines still links the passage, not the YAML title (B17)", () => {
    expect(findTerm("---\ntitle: lens\n---\nThe lens bends\nlight near its focal point.", "lens", "The lens bends light near its focal point.")).toEqual({ line: 3, ch: 4 });
  });

  test("an idea whose note already exists links to it with ^{kind} without a second note (B18)", async () => {
    const S = "Class/EDUC1485/Eleven.md";
    const t = makeCtx({ files: { [S]: "Intro\nA lens bends light.", "Atomic/lens.md": "# Lens" }, reply: () => parts() });
    expect(await insertAndProcess(t.ctx, t.tf(S), "lens", "definition", "A lens bends light.", [])).toBe(true);
    expect(t.files.get(S)).toBe("Intro\nA [[lens]]^{definition} bends light.");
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
    editor.edit(4, 8, "[[idea]]^{definition}");
    t.close(S);
    openNote(S, t.files.get(S)!);
    const later = t.open(S);
    later.edit(later.text.length, later.text.length, "\nLater edit.");
    expect(takeNewMarks(S, later.text, parseMarks(later.text), null).map((m) => m.type)).toEqual(["link"]);
  });

  test("a note first registered by an edit treats the marks that edit added as new", () => {
    const S = "Class/EDUC1485/Fifteen.md";
    const t = makeCtx({ files: { [S]: "One idea and [[old]]^{claim}." } });
    const editor = t.open(S);
    editor.edit(4, 8, "[[idea]]^{definition}");
    expect(takeNewMarks(S, editor.text, parseMarks(editor.text), null).map((m) => (m.type === "link" ? m.target : m.type))).toEqual(["idea"]);
  });

  test("a note changed outside the editor counts all its marks as handled on reopen", () => {
    const S = "Class/EDUC1485/Thirteen.md";
    snapshotMarks(S, "plain");
    const outside = "[[a]]^{claim} added elsewhere";
    openNote(S, outside);
    expect(takeNewMarks(S, outside, parseMarks(outside), null)).toEqual([]);
  });

  test("a second pane replaying the same edit does not shift the handled marks twice", () => {
    const S = "Class/EDUC1485/Fourteen.md";
    const text = "x [[a]]^{claim}";
    const t = makeCtx({ files: { [S]: text } });
    const a = t.open(S);
    snapshotMarks(S, text);
    a.edit(0, 0, "intro ");
    const b = new (a.constructor as new (p: string, t: string) => typeof a)(S, text);
    b.edit(0, 0, "intro ");
    expect(takeNewMarks(S, a.text, parseMarks(a.text), null)).toEqual([]);
  });
});
