import { normalizePath, Notice, stringifyYaml, TFile, type Editor } from "obsidian";
import { figureContextPrompt, kindGuessPrompt, noteDraftPrompt, titlePartsPrompt } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { pushCards } from "../anki/push";
import { figureNoteBody, formulaBlocksAfter, imageEmbedForDiagram } from "../core/figure";
import { atomicFrontmatter, fileClassesOf } from "../core/frontmatter";
import { normalizeKind } from "../core/kinds";
import { headingAbove, knownMarks, lineStarts, markKey, markOffset, markupRanges, parseMarks, sentenceAround, takeNew, visibleLines, type KnownMark } from "../core/marks";
import { filenameFromTitle } from "../core/slug";
import { assembleTitle, checkTitlePattern } from "../core/titles";
import type { Kind, LinkMark, Mark } from "../types";
import { showAgentCursor } from "../ui/editor-ext";
import { showKindMenu } from "../ui/kindmenu";
import { undoNotice } from "../ui/undo";
import { todayIso, type Ctx, type PendingPush } from "./ctx";
import { classFolder, fileclassApi, sourceInfo, type SourceInfo } from "./source";

/** A document the editor reports: CodeMirror's `Text`. */
export interface Doc {
  eq(other: Doc): boolean;
  toString(): string;
}

/** A document offset that follows the reader's edits; null once the text at it is deleted. */
export interface Anchor {
  pos: number | null;
}

interface NoteState {
  known: KnownMark[];
  anchors: Set<Anchor>;
  doc: Doc | null;
  text: () => string;
}

const notes = new Map<string, NoteState>();

export function snapshotMarks(path: string, content: string) {
  notes.set(path, { known: knownMarks(content), anchors: notes.get(path)?.anchors ?? new Set(), doc: null, text: () => content });
}

export function openNote(path: string, content: string) {
  const st = notes.get(path);
  if (!st || st.text() !== content) snapshotMarks(path, content);
}

export function noteChanged(path: string, from: Doc, to: Doc, map: (pos: number) => number | null) {
  // A note first seen in an edit (it was not a source when it opened, before its frontmatter was indexed or filled):
  // the marks it had before this edit are the handled ones, so the marks the edit adds count as new.
  if (!notes.has(path)) snapshotMarks(path, from.toString());
  const st = notes.get(path)!;
  if (st.doc && st.doc !== from && !st.doc.eq(from)) return;
  st.known = st.known.flatMap((k) => {
    const pos = map(k.pos);
    return pos === null ? [] : [{ key: k.key, pos }];
  });
  for (const a of st.anchors) if (a.pos !== null) a.pos = map(a.pos);
  st.doc = to;
  st.text = () => to.toString();
}

export function takeNewMarks(path: string, content: string, marks: Mark[], under: Mark | null): Mark[] {
  if (!notes.has(path)) snapshotMarks(path, content);
  return takeNew(notes.get(path)!.known, marks, lineStarts(content), under);
}

function markSeen(path: string, key: string, pos: number) {
  notes.get(path)?.known.push({ key, pos });
}

function track(path: string, content: string, pos: number): Anchor {
  if (!notes.has(path)) snapshotMarks(path, content);
  const a: Anchor = { pos };
  notes.get(path)!.anchors.add(a);
  return a;
}

const release = (path: string, a: Anchor) => notes.get(path)?.anchors.delete(a);

export function liveEditor(ctx: Ctx, path: string): Editor | null {
  const leaf = ctx.app.workspace.getLeavesOfType("markdown").find((l) => (l.view as { file?: TFile }).file?.path === path);
  return (leaf?.view as { editor?: Editor } | undefined)?.editor ?? null;
}

export function isAtomicNote(ctx: Ctx, file: TFile | null): boolean {
  if (!file || file.extension !== "md") return false;
  const fm = ctx.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
  const classes = fileClassesOf(fm);
  return classes.includes("atomic") || fm.subtype === "atomic";
}

function linkAt(content: string, pos: number | null, target: string): LinkMark | null {
  if (pos === null) return null;
  const starts = lineStarts(content);
  return parseMarks(content).find((m): m is LinkMark => m.type === "link" && m.target === target && markOffset(starts, m) === pos) ?? null;
}

async function writeLink(
  ctx: Ctx,
  file: TFile,
  pos: number,
  target: string,
  expect: (m: LinkMark) => boolean,
  text: (m: LinkMark, line: string) => string,
): Promise<boolean> {
  const editor = liveEditor(ctx, file.path);
  if (editor) {
    const m = linkAt(editor.getValue(), pos, target);
    if (!m || !expect(m)) return false;
    editor.transaction({ changes: [{ from: { line: m.line, ch: m.from }, to: { line: m.line, ch: m.to }, text: text(m, editor.getLine(m.line)) }] });
    return true;
  }
  let ok = false;
  await ctx.app.vault.process(file, (c) => {
    const m = linkAt(c, pos, target);
    if (!m || !expect(m)) return c;
    ok = true;
    const lines = c.split("\n");
    lines[m.line] = lines[m.line].slice(0, m.from) + text(m, lines[m.line]) + lines[m.line].slice(m.to);
    return lines.join("\n");
  });
  return ok;
}

/**
 * Spec 1c: Plain `[[term]]` stays a plain link (no action). Deferred `[[term]]^{null}` waits (no note).
 * A labelled `[[term]]^{kind}` (or legacy `[[term]]%%kind%%`) names the note and creates it (empty by default;
 * formula and diagram notes populate immediately). Cards wait until Finish reading (1f).
 */
export async function handleLink(ctx: Ctx, file: TFile, editor: Editor, mark: LinkMark, anchor?: Anchor): Promise<void> {
  const at = anchor ?? trackMark(file.path, editor.getValue(), mark);
  try {
    if (mark.deferred) return;
    if (mark.label === null) return; // Plain [[term]] stays a plain link (spec 1c).
    if (existingTarget(ctx, file, mark)) return;
    if (mark.alias) return; // Already named.
    await processLabelled(ctx, file, mark, sourceInfo(ctx, file), [], at);
  } finally {
    release(file.path, at);
  }
}

/**
 * Follow a mark's position from the moment it is seen. Marks wait in a queue; naming an earlier mark on the
 * same line moves the later ones, so the line and column read at scan time are stale by the time they run.
 */
export function trackMark(path: string, content: string, mark: Mark): Anchor {
  return track(path, content, markOffset(lineStarts(content), mark));
}

/**
 * Hotkey flow (spec 1c): after wrapping selection as `[[term]]^{null}`, open the kind picker at the link
 * with the agent's guess surfaced on top once ready. Picking a kind updates the marker and creates the note;
 * choosing Later keeps `[[term]]^{null}` and writes no note.
 */
export async function promptKindForLink(ctx: Ctx, file: TFile, editor: Editor, mark: LinkMark): Promise<void> {
  if (existingTarget(ctx, file, mark)) return;
  const content = editor.getValue();
  const pos = markOffset(lineStarts(content), mark);
  const anchor = track(file.path, content, pos);
  const s = sourceInfo(ctx, file);
  const sentence = sentenceAround(editor.getLine(mark.line), mark.from);
  const clearCursor = showAgentCursor(editor, `kind:${mark.target}:${pos}`, pos, pos + (mark.to - mark.from));
  const work = ctx.busy(`Guessing kind for “${mark.target}”…`);
  let guess: { kind: Kind; reason: string } | null = null;
  try {
    guess = await runCall(ctx.agent("fast", work.signal), kindGuessPrompt({ term: mark.target, sentence, sourceTitle: s.title }));
  } catch {
    guess = null;
  } finally {
    work.done();
    clearCursor();
  }

  const picked = await new Promise<Kind | null>((resolve) => {
    showKindMenu(
      editor,
      { line: mark.line, ch: mark.linkTo },
      guess?.kind ?? null,
      guess?.reason ?? "",
      (k) => resolve(k),
      () => resolve(null),
    );
  });

  if (!picked) {
    release(file.path, anchor);
    return;
  }
  try {
    await processLabelled(ctx, file, { ...mark, label: picked, deferred: false }, s, [], anchor);
  } finally {
    release(file.path, anchor);
  }
}

/**
 * Hotkey on an image embed (Open Question 3, settled decision #5):
 * inserts `[[<image basename>]]^{diagram}` on the line directly below the embed.
 */
export function insertDiagramMark(editor: Editor): boolean {
  const cur = editor.getCursor();
  const lineText = editor.getLine(cur.line);
  const embed = imageEmbedForDiagram([lineText], 0);
  if (!embed) return false;
  const stem = embed.target.split("/").pop()!.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Diagram";
  const inserted = `[[${stem}]]^{diagram}`;
  editor.transaction({
    changes: [{ from: { line: cur.line, ch: lineText.length }, to: { line: cur.line, ch: lineText.length }, text: `\n${inserted}` }],
  });
  editor.setCursor({ line: cur.line + 1, ch: inserted.length });
  return true;
}

function existingTarget(ctx: Ctx, file: TFile, mark: LinkMark): boolean {
  const existing = ctx.app.metadataCache.getFirstLinkpathDest(mark.target.split("#")[0], file.path);
  if (existing && mark.label) {
    ctx.store.upsert({ id: `exists:${markKey(mark)}`, type: "info", text: `Linked to existing note ${existing.basename}. No new note created.` });
  }
  return !!existing;
}

/** Resolve an image embed's absolute path on disk so omp can inspect it via `@image`. */
function resolveImageAbsPath(ctx: Ctx, target: string, sourcePath: string): string | null {
  const img = ctx.app.metadataCache.getFirstLinkpathDest(target, sourcePath);
  if (!img) return null;
  const adapter = ctx.app.vault.adapter as { getBasePath?: () => string };
  if (typeof adapter.getBasePath !== "function") return null;
  return `${adapter.getBasePath()}/${img.path}`;
}

/**
 * `[[term]]^{kind}`: assemble deterministic title from librarian parts, rename link to `[[Filename|term]]^{kind}`,
 * and create the Atomic note (empty by default per 1c; formula/diagram notes start with their artifact + Tutor explanation).
 * Cards are NOT drafted here; they wait until Finish reading (1f).
 */
export async function processLabelled(
  ctx: Ctx,
  file: TFile,
  mark: LinkMark,
  s: SourceInfo,
  missed: string[] = [],
  anchor?: Anchor,
): Promise<void> {
  if (existingTarget(ctx, file, mark)) return;
  const label = mark.label ?? "";
  const kind = normalizeKind(label);
  const read = async () => liveEditor(ctx, file.path)?.getValue() ?? (await ctx.app.vault.read(file));
  const content = await read();
  const pos = () => anchor?.pos ?? markOffset(lineStarts(content), mark);
  const ours = (m: LinkMark) => m.alias === null && (m.label === null || m.label === label || !!m.deferred);
  const start = linkAt(content, pos(), mark.target);
  if (!start || !ours(start)) return;

  const lines = content.split("\n");
  const sentence = sentenceAround(lines[start.line], start.from);
  const heading = headingAbove(lines, start.line);
  const paragraph = lines[start.line];

  const formula = kind === "formula" ? formulaBlocksAfter(lines, start.line) : "";
  const diagram = kind === "diagram" ? imageEmbedForDiagram(lines, start.line) : null;
  const diagramAbs = diagram ? resolveImageAbsPath(ctx, diagram.target, file.path) : null;

  const editor = liveEditor(ctx, file.path);
  const startOffset = pos();
  const clearCursor = showAgentCursor(editor, `mark:${mark.target}:${startOffset}`, startOffset, startOffset + (start.to - start.from));
  const work = ctx.busy(`Naming “${mark.target}”…`);
  let h1 = "";
  let initialBody = "";
  try {
    // A diagram mark's words are the image's file name: the namer has to see the image to say what it shows.
    const namer = { ...ctx.agent("fast", work.signal), images: diagramAbs ? [diagramAbs] : undefined };
    const titleAsk = {
      term: mark.target,
      kind: kind ?? "definition",
      sentence,
      paragraph: diagram ? `${diagram.embed}\n${paragraph}` : paragraph,
      sourceTitle: s.title,
      sourceAuthor: s.author,
      imageAttached: !!diagramAbs,
    };
    const titleCall = runCall(namer, titlePartsPrompt(titleAsk));

    const figureCall =
      kind === "formula" && formula
        ? runCall(
            ctx.agent("fast", work.signal),
            figureContextPrompt({ kind: "formula", term: mark.target, paragraph, artifact: formula, sourceTitle: s.title, sourceAuthor: s.author }),
          )
        : kind === "diagram" && diagram
          ? runCall(
              { ...ctx.agent("strong", work.signal), images: diagramAbs ? [diagramAbs] : undefined },
              figureContextPrompt({ kind: "diagram", term: mark.target, paragraph, artifact: diagram.embed, sourceTitle: s.title, sourceAuthor: s.author }),
            )
          : null;

    const [parts, figure] = await Promise.all([titleCall, figureCall]);
    h1 = assembleTitle(titleAsk.kind, parts, s.author);
    // The model writes the words, code checks the pattern; a title that breaks a rule gets one more try with the reason.
    const check = checkTitlePattern(titleAsk.kind, h1, s.author);
    if (!check.ok) h1 = assembleTitle(titleAsk.kind, await runCall(namer, titlePartsPrompt({ ...titleAsk, rejected: { title: h1, reason: check.reason ?? "" } })), s.author);
    if (figure) {
      const artifact = kind === "formula" ? formula : diagram!.embed;
      initialBody = figureNoteBody({
        kind: kind as "formula" | "diagram",
        context: figure,
        artifact,
        paragraph,
        sourceLink: `[[${s.file.basename}${heading ? `#${heading}` : ""}]]`,
      });
    }
  } catch (e) {
    work.done();
    clearCursor();
    if (!work.signal.aborted) {
      ctx.store.upsert({ id: `note-err:${mark.target}`, type: "info", text: `No note created for “${mark.target}”: ${(e as Error).message}` });
    }
    if (start.label === null || start.deferred) {
      await writeLink(ctx, file, pos(), mark.target, (m) => m.alias === null, (m, line) => `${line.slice(m.from, m.linkTo)}^{${label}}`);
    }
    return;
  }
  work.done();
  clearCursor();

  const key = markKey(mark);
  const name = filenameFromTitle(h1) || filenameFromTitle(mark.target);
  if (!name) {
    ctx.store.upsert({ id: `note-err:${mark.target}`, type: "info", text: `No usable note name for “${mark.target}”; nothing written.` });
    return;
  }

  // Re-find the mark before writing; abort cleanly if the passage changed or the link vanished.
  const now = await read();
  const current = linkAt(now, pos(), mark.target);
  const nowLines = now.split("\n");
  if (!current || !ours(current) || sentenceAround(nowLines[current.line], current.from) !== sentence) {
    ctx.store.upsert({
      id: `gone:${key}`,
      type: "info",
      text: current ? `The passage around [[${mark.target}]] changed while it was named; nothing written.` : `The link [[${mark.target}]] is gone; nothing written.`,
    });
    return;
  }

  const at = pos();
  const already = ctx.app.metadataCache.getFirstLinkpathDest(name, file.path);
  const newLink = `[[${name}|${mark.target}]]^{${label}}`;
  const oldText = nowLines[current.line].slice(current.from, current.to);
  if (!(await writeLink(ctx, file, at, mark.target, ours, () => newLink))) return;
  if (anchor) anchor.pos = at;
  markSeen(file.path, markKey({ ...current, target: name, alias: mark.target, label, deferred: false }), at);
  if (already) {
    ctx.store.upsert({ id: `exists:${key}`, type: "info", text: `${name} already exists, so the link points to it.` });
    return;
  }

  const folder = normalizePath(ctx.data.settings.atomicFolder);
  if (!ctx.app.vault.getAbstractFileByPath(folder)) await ctx.app.vault.createFolder(folder);
  const notePath = `${folder}/${name}.md`;
  const allowed = await allowedKinds(ctx);
  const classKind = kind && (!allowed || allowed.includes(kind)) ? kind : null;
  const fm = atomicFrontmatter({
    h1,
    kind: classKind,
    sourceBasename: s.file.basename,
    heading: headingAbove(nowLines, current.line),
    today: todayIso(),
    tags: s.tags,
    sourceFm: s.fm,
    noteAuthor: initialBody ? ["agent"] : ["me"],
  });
  const bodyBlock = initialBody ? `\n\n${initialBody.trim()}\n` : "\n";
  const note = await ctx.app.vault.create(notePath, `---\n${stringifyYaml(fm)}---\n# ${h1}${bodyBlock}`);

  const undoAnchor = anchor ? track(file.path, now, at) : null;
  window.setTimeout(() => undoAnchor && release(file.path, undoAnchor), 60_000);
  const revert = async (): Promise<string | void> => {
    ctx.data.pending = ctx.data.pending.filter((j) => j.notePath !== notePath);
    await ctx.save();
    await ctx.app.fileManager.trashFile(note);
    const restored = await writeLink(ctx, file, undoAnchor?.pos ?? at, name, (m) => m.alias === mark.target && m.label === label, () => oldText);
    if (undoAnchor) release(file.path, undoAnchor);
    if (!restored) return `Undone. The link to ${name} was changed after it was made, so it was left as you wrote it.`;
  };

  if (!classKind) {
    const id = `add-kind:${label}:${name}`;
    ctx.store.upsert({
      id,
      type: "add-kind",
      kind: label,
      noteName: name,
      onYes: () => {
        ctx.store.remove(id);
        void addKindToClass(ctx, note, label);
      },
      onNo: () => ctx.store.remove(id),
    });
    return;
  }
  await validateNote(ctx, note);
  undoNotice(
    initialBody ? `Created ${name} with ${kind} context.` : `Created empty note ${name}. Open it to write or fill.`,
    () => revert(),
  );
  // Keep `missed` unused warning away for backward-compatible signature.
  void missed;
}

/**
 * Fill an empty (or user-selected) Atomic note using the source sentence linked in its `source` frontmatter (spec 1c).
 */
export async function fillAtomicNote(ctx: Ctx, note: TFile): Promise<boolean> {
  const cache = ctx.app.metadataCache.getFileCache(note);
  const fm = cache?.frontmatter ?? {};
  const kind = normalizeKind(String(fm.kind ?? "")) ?? "definition";
  const content = await ctx.app.vault.read(note);
  const h1 = content.match(/^# (.+)$/m)?.[1]?.trim() ?? note.basename;
  const rawSrc = Array.isArray(fm.source) ? String(fm.source[0] ?? "") : String(fm.source ?? "");
  const srcMatch = rawSrc.match(/\[\[([^\]|#]+)(?:#([^\]|]+))?\]\]/);
  const srcFile = srcMatch ? ctx.app.metadataCache.getFirstLinkpathDest(srcMatch[1], note.path) : null;
  let sentence = h1;
  let paragraph = h1;
  let sourceTitle = srcMatch?.[1] ?? note.basename;
  let sourceAuthor = "";
  let sourceBasename = srcMatch?.[1] ?? "";
  let heading: string | null = srcMatch?.[2] ?? null;

  if (srcFile) {
    const s = sourceInfo(ctx, srcFile);
    sourceTitle = s.title;
    sourceAuthor = s.author;
    sourceBasename = s.file.basename;
    const srcText = await ctx.app.vault.read(srcFile);
    const srcLines = srcText.split("\n");
    const linkLineIdx = srcLines.findIndex((l) => l.includes(`[[${note.basename}|`) || l.includes(`[[${note.basename}]]`));
    if (linkLineIdx >= 0) {
      const m = parseMarks(srcText).find((x): x is LinkMark => x.type === "link" && x.line === linkLineIdx && x.target === note.basename);
      sentence = sentenceAround(srcLines[linkLineIdx], m?.from ?? 0);
      paragraph = srcLines[linkLineIdx];
      heading = heading ?? headingAbove(srcLines, linkLineIdx);
    }
  }

  const editor = liveEditor(ctx, note.path);
  const clearCursor = editor ? showAgentCursor(editor, `fill:${note.path}`, 0, editor.getValue().length) : () => {};
  const work = ctx.busy(`Filling ${note.basename}…`);
  try {
    const draft = await runCall(
      ctx.agent("fast", work.signal),
      noteDraftPrompt({
        term: h1,
        kind,
        sentence,
        paragraph,
        sourceTitle,
        sourceAuthor,
        sourceBasename: sourceBasename || note.basename,
        heading,
        missedPicks: [],
      }),
    );
    const nextContent = `${content.trimEnd()}\n\n${draft.body.trim()}\n`;
    if (editor) {
      editor.setValue(nextContent);
    } else {
      await ctx.app.vault.process(note, () => nextContent);
    }
    await ctx.app.fileManager.processFrontMatter(note, (f) => {
      const authors = Array.isArray(f["note-author"]) ? f["note-author"].map(String) : [];
      if (!authors.includes("agent")) f["note-author"] = [...authors, "agent"];
      f.status = ["needs-review"];
    });
    new Notice(`Filled ${note.basename}.`);
    return true;
  } catch (e) {
    if (!work.signal.aborted) {
      ctx.store.upsert({ id: `fill-err:${note.path}`, type: "info", text: `Could not fill ${note.basename}: ${(e as Error).message}` });
    }
    return false;
  } finally {
    work.done();
    clearCursor();
  }
}

/** The `kind` values the atomic Fileclass lists. Read from its schema: the note does not exist yet, and Fileclass's per-file API needs a file. */
async function allowedKinds(ctx: Ctx): Promise<string[] | null> {
  const schema = await fileclassApi(ctx)?.getSchema?.("atomic");
  const list = schema?.fields.find((f) => f.name === "kind")?.options?.valuesList;
  const values = list ? Object.values(list) : [];
  return values.length ? values : null;
}

async function validateNote(ctx: Ctx, note: TFile) {
  const api = fileclassApi(ctx);
  if (!api?.validate) return;
  await sleep(300);
  const errors = await api.validate({ path: note.path });
  if (Array.isArray(errors) && errors.length) {
    ctx.store.upsert({ id: `validate:${note.path}`, type: "info", text: `${note.basename}: ${errors.length} property issue(s): ${JSON.stringify(errors).slice(0, 160)}` });
  }
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** Push one job; on a closed Anki keep it pending. */
export async function pushJob(ctx: Ctx, job: PendingPush): Promise<number[] | null> {
  try {
    const res = await pushCards(
      ctx.anki,
      job.cards,
      { deck: job.deck, sourceSlug: job.sourceSlug, kind: job.kind, purpose: job.purpose, notePath: job.notePath },
      ctx.vaultName,
      ctx.data.settings.deckRoot,
    );
    const note = ctx.app.vault.getAbstractFileByPath(job.notePath);
    if (note instanceof TFile && res.added.length) {
      await ctx.app.fileManager.processFrontMatter(note, (f) => {
        f["anki-ids"] = [...new Set([...(Array.isArray(f["anki-ids"]) ? f["anki-ids"] : []), ...res.added.map((a) => a.id)])];
        f["anki-status"] = ["anki-made"];
      });
    }
    if (res.failed.length) {
      ctx.store.upsert({ id: `push-fail:${job.notePath}`, type: "info", text: `Anki refused ${res.failed.length} card(s): ${res.failed.map((f) => f.reason).join("; ")}` });
    }
    return res.added.map((a) => a.noteId);
  } catch (e) {
    if (e instanceof AnkiClosedError) {
      ctx.data.pending.push(job);
      await ctx.save();
      ctx.store.upsert({ id: "anki-closed", type: "info", text: "Anki is closed. Cards will push when it is open." });
      return null;
    }
    ctx.store.upsert({ id: `push-err:${job.notePath}`, type: "info", text: `Push failed: ${(e as Error).message}` });
    return [];
  }
}

export async function flushPending(ctx: Ctx) {
  if (!ctx.data.pending.length) return;
  const jobs = ctx.data.pending.splice(0);
  await ctx.save();
  let pushed = 0;
  for (const [i, job] of jobs.entries()) {
    const r = await pushJob(ctx, job);
    if (r === null) {
      ctx.data.pending.push(...jobs.slice(i + 1));
      await ctx.save();
      return;
    }
    pushed += r.length;
  }
  ctx.store.remove("anki-closed");
  if (pushed) ctx.store.upsert({ id: "pending-done", type: "info", text: `Anki is open again. Pushed ${pushed} waiting card(s).` });
}

async function addKindToClass(ctx: Ctx, note: TFile, kind: string) {
  const dir = classFolder(ctx);
  const classFile =
    ctx.app.vault.getFiles().find((f) => f.path === `${dir}atomic.md`) ??
    ctx.app.vault.getFiles().find((f) => f.path.endsWith("/atomic.md") || f.path === "atomic.md");
  if (!classFile) return;
  await ctx.app.fileManager.processFrontMatter(classFile, (f) => {
    const field = (f.fields as { name: string; options: { valuesList: Record<string, string> } }[]).find((x) => x.name === "kind");
    if (!field) return;
    const list = field.options.valuesList;
    if (!Object.values(list).includes(kind)) list[String(Object.keys(list).length + 1)] = kind;
  });
  await ctx.app.fileManager.processFrontMatter(note, (f) => {
    f.kind = kind;
  });
  new Notice(`Added kind "${kind}" to atomic.md.`);
}

/** Where `term` sits in note text a reader sees: not in frontmatter, code, comments, or an existing link. */
export function findTerm(content: string, term: string, sentence: string): { line: number; ch: number } | null {
  const lines = content.split("\n");
  const visible = visibleLines(lines);
  const hits: { line: number; ch: number }[] = [];
  lines.forEach((l, line) => {
    if (!visible[line]) return;
    const blocked = markupRanges(l);
    for (let ch = l.indexOf(term); ch >= 0; ch = l.indexOf(term, ch + 1)) {
      if (!blocked.some((r) => ch < r.to && ch + term.length > r.from)) hits.push({ line, ch });
    }
  });
  const probe = sentence.slice(0, 40);
  return hits.find((h) => lines[h.line].includes(probe)) ?? hits[0] ?? null;
}

/** Write `[[term]]^{kind}` into a note (open or not) where the term appears in plain text, then process it (1f misses list). */
export async function insertAndProcess(ctx: Ctx, file: TFile, term: string, kind: Kind, sentence: string, missed: string[]): Promise<boolean> {
  const editor = liveEditor(ctx, file.path);
  const content = editor ? editor.getValue() : await ctx.app.vault.read(file);
  const at = findTerm(content, term, sentence);
  if (!at) return false;
  const { line, ch } = at;
  const text = `[[${term}]]^{${kind}}`;
  const mark: LinkMark = {
    type: "link",
    line,
    from: ch,
    to: ch + text.length,
    linkTo: ch + term.length + 4,
    target: term,
    alias: null,
    label: kind,
    deferred: false,
    syntax: "caret",
  };
  if (editor) editor.transaction({ changes: [{ from: { line, ch }, to: { line, ch: ch + term.length }, text }] });
  else
    await ctx.app.vault.process(file, (c) => {
      const ls = c.split("\n");
      ls[line] = ls[line].slice(0, ch) + text + ls[line].slice(ch + term.length);
      return ls.join("\n");
    });
  const after = editor ? editor.getValue() : await ctx.app.vault.read(file);
  const pos = markOffset(lineStarts(after), mark);
  markSeen(file.path, markKey(mark), pos);
  const anchor = editor ? track(file.path, after, pos) : undefined;
  try {
    await processLabelled(ctx, file, mark, sourceInfo(ctx, file), missed, anchor);
  } finally {
    if (anchor) release(file.path, anchor);
  }
  return true;
}
