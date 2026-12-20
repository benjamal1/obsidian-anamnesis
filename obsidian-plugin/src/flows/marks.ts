import { normalizePath, stringifyYaml, TFile, type Editor } from "obsidian";
import { cardsPrompt, figureContextPrompt, kindGuessPrompt, noteDraftPrompt } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { gateCards } from "../anki/gate";
import { pushCards, undoPush } from "../anki/push";
import { figureNoteBody, formulaBlocksAfter } from "../core/figure";
import { atomicFrontmatter } from "../core/frontmatter";
import { normalizeKind, specFor } from "../core/kinds";
import { headingAbove, knownMarks, lineStarts, markKey, markOffset, markupRanges, parseMarks, sentenceAround, takeNew, visibleLines, type KnownMark } from "../core/marks";
import { filenameFromTitle } from "../core/slug";
import type { Kind, LinkMark, Mark, NoteDraft } from "../types";
import { undoNotice } from "../ui/undo";
import { showKindMenu } from "../ui/kindmenu";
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
  /** The editor document the offsets belong to; null until the first edit. */
  doc: Doc | null;
  text: () => string;
}

/** Per note: the marks already handled and the positions flows are waiting on, kept in step with edits. */
const notes = new Map<string, NoteState>();

/** Count every mark in the note as handled (first open, or the file changed outside the editor). */
export function snapshotMarks(path: string, content: string) {
  notes.set(path, { known: knownMarks(content), anchors: notes.get(path)?.anchors ?? new Set(), doc: null, text: () => content });
}

/**
 * The note was opened. Marks typed before a quick switch to another note stay new: the handled marks
 * are kept as long as the note still holds the text they were tracked in.
 */
export function openNote(path: string, content: string) {
  const st = notes.get(path);
  if (!st || st.text() !== content) snapshotMarks(path, content);
}

/**
 * The editor changed the note. `map` moves an offset through the change (null when the text after it
 * was deleted). Edits from a second pane on the same note replay the same change; they are skipped.
 */
export function noteChanged(path: string, from: Doc, to: Doc, map: (pos: number) => number | null) {
  const st = notes.get(path);
  if (!st) return;
  if (st.doc && st.doc !== from && !st.doc.eq(from)) return;
  st.known = st.known.flatMap((k) => {
    const pos = map(k.pos);
    return pos === null ? [] : [{ key: k.key, pos }];
  });
  for (const a of st.anchors) if (a.pos !== null) a.pos = map(a.pos);
  st.doc = to;
  st.text = () => to.toString();
}

/** New, finished marks in a note since the last call; see `takeNew` in core. */
export function takeNewMarks(path: string, content: string, marks: Mark[], under: Mark | null): Mark[] {
  if (!notes.has(path)) snapshotMarks(path, content);
  return takeNew(notes.get(path)!.known, marks, lineStarts(content), under);
}

/** The plugin wrote a mark itself (renamed or inserted a link): count it as handled. */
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

/** The editor showing this note now, or null when it is not open. */
export function liveEditor(ctx: Ctx, path: string): Editor | null {
  const leaf = ctx.app.workspace.getLeavesOfType("markdown").find((l) => (l.view as { file?: TFile }).file?.path === path);
  return (leaf?.view as { editor?: Editor } | undefined)?.editor ?? null;
}

/** The link to `target` that starts at `pos`, if it is still there. */
function linkAt(content: string, pos: number | null, target: string): LinkMark | null {
  if (pos === null) return null;
  const starts = lineStarts(content);
  return parseMarks(content).find((m): m is LinkMark => m.type === "link" && m.target === target && markOffset(starts, m) === pos) ?? null;
}

/** Replace a link's text in an open editor, or in the file when it is closed; false when the link moved or changed. */
async function writeLink(ctx: Ctx, file: TFile, pos: number, target: string, expect: (m: LinkMark) => boolean, text: (m: LinkMark, line: string) => string): Promise<boolean> {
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

/** A labelled or unlabelled new link the reader just typed. Returns when the whole flow is done. */
export async function handleLink(ctx: Ctx, file: TFile, editor: Editor, mark: LinkMark): Promise<void> {
  if (!mark.label && existingTarget(ctx, file, mark)) return;
  if (mark.alias) return; // the reader named it already
  const content = editor.getValue();
  const anchor = track(file.path, content, markOffset(lineStarts(content), mark));
  try {
    const s = sourceInfo(ctx, file);
    if (mark.label !== null) return await processLabelled(ctx, file, mark, s, [], anchor);
    const kind = await confirmKind(ctx, editor, mark, sentenceAround(editor.getLine(mark.line), mark.from), s);
    if (!kind) return;
    // The label is written with the renamed link in one edit; see processLabelled.
    return await processLabelled(ctx, file, { ...mark, label: kind }, s, [], anchor);
  } finally {
    release(file.path, anchor);
  }
}

/** The link points at a note that already exists: say so; no new note or cards. */
function existingTarget(ctx: Ctx, file: TFile, mark: LinkMark): boolean {
  const existing = ctx.app.metadataCache.getFirstLinkpathDest(mark.target.split("#")[0], file.path);
  if (existing && mark.label) ctx.store.upsert({ id: `exists:${markKey(mark)}`, type: "info", text: `Linked to existing note ${existing.basename}. No new note or cards.` });
  return !!existing;
}

async function confirmKind(ctx: Ctx, editor: Editor, mark: LinkMark, sentence: string, s: SourceInfo): Promise<Kind | null> {
  const work = ctx.busy(`Guessing the kind of “${mark.target}”…`);
  let guess;
  try {
    const p = kindGuessPrompt({ term: mark.target, sentence, sourceTitle: s.title });
    guess = await runCall(ctx.agent("fast", work.signal), p);
  } catch (e) {
    if (!work.signal.aborted) ctx.store.upsert({ id: `kind-err:${mark.target}`, type: "info", text: `Could not guess a kind for “${mark.target}”: ${(e as Error).message}` });
    return null;
  } finally {
    work.done();
  }
  const { promise, resolve } = Promise.withResolvers<Kind | null>();
  const id = `kind:${mark.target}`;
  if (ctx.data.settings.versions.kindConfirm === "menu") {
    showKindMenu(editor, { line: mark.line, ch: mark.linkTo }, guess.kind, guess.reason, resolve, () => {
      // Esc: park it in the panel so the reader can answer later.
      ctx.store.upsert({ id, type: "kind-confirm", term: mark.target, guess: guess.kind, reason: guess.reason, onPick: (k) => (ctx.store.remove(id), resolve(k)), onDismiss: () => (ctx.store.remove(id), resolve(null)) });
    });
  } else {
    ctx.store.upsert({ id, type: "kind-confirm", term: mark.target, guess: guess.kind, reason: guess.reason, onPick: (k) => (ctx.store.remove(id), resolve(k)), onDismiss: () => (ctx.store.remove(id), resolve(null)) });
  }
  return promise;
}

/**
 * `[[term]]%%label%%`: name it, write the Atomic note, push cards. `mark.label` may be a kind the reader
 * just confirmed and that is not in the text yet; it is written with the renamed link in one edit.
 * `anchor` follows the link through edits made while the agent works; without one the note was closed.
 */
export async function processLabelled(ctx: Ctx, file: TFile, mark: LinkMark, s: SourceInfo, missed: string[] = [], anchor?: Anchor): Promise<void> {
  if (existingTarget(ctx, file, mark)) return;
  const label = mark.label ?? "";
  const kind = normalizeKind(label);
  const read = async () => liveEditor(ctx, file.path)?.getValue() ?? (await ctx.app.vault.read(file));
  const content = await read();
  const pos = () => anchor?.pos ?? markOffset(lineStarts(content), mark);
  // Labelled already, or not labelled yet (the confirmed kind is still to be written).
  const ours = (m: LinkMark) => m.alias === null && (m.label === null || m.label === label);
  const start = linkAt(content, pos(), mark.target);
  if (!start || !ours(start)) return;
  const lines = content.split("\n");
  const sentence = sentenceAround(lines[start.line], start.from);
  const heading = headingAbove(lines, start.line);
  const paragraph = lines[start.line];
  // A formula note is written at once around the $$ blocks after the mark: the tutor explains, code lays out.
  const formula = kind === "formula" ? formulaBlocksAfter(lines, start.line) : "";
  const work = ctx.busy(`Writing a note for “${mark.target}”…`);
  let draft: NoteDraft;
  try {
    const context = formula
      ? runCall(
          ctx.agent("fast", work.signal),
          figureContextPrompt({ kind: "formula", term: mark.target, paragraph, artifact: formula, sourceTitle: s.title, sourceAuthor: s.author }),
        )
      : null;
    const p = noteDraftPrompt({
      term: mark.target,
      kind: kind ?? (label as Kind),
      sentence,
      paragraph,
      sourceTitle: s.title,
      sourceBasename: s.file.basename,
      sourceAuthor: s.author,
      heading,
      missedPicks: [...missed, ...(ctx.data.picks[file.path] ?? [])].slice(-5),
    });
    const [title, figure] = await Promise.all([runCall(ctx.agent("fast", work.signal), p), context]);
    draft = figure
      ? { ...title, body: figureNoteBody({ kind: "formula", context: figure, artifact: formula, paragraph, sourceLink: `[[${s.file.basename}${heading ? `#${heading}` : ""}]]` }) }
      : title;
  } catch (e) {
    work.done();
    if (!work.signal.aborted) ctx.store.upsert({ id: `note-err:${mark.target}`, type: "info", text: `No note written for “${mark.target}”: ${(e as Error).message}` });
    // Keep the kind the reader confirmed even though no note was written.
    if (start.label === null) await writeLink(ctx, file, pos(), mark.target, (m) => m.label === null && m.alias === null, (m, line) => `${line.slice(m.from, m.linkTo)}%%${label}%%`);
    return;
  }
  work.done();
  const key = markKey(mark);
  const name = filenameFromTitle(draft.h1) || filenameFromTitle(mark.target);
  if (!name) {
    ctx.store.upsert({ id: `note-err:${mark.target}`, type: "info", text: `No usable note name for “${mark.target}”; nothing written.` });
    return;
  }

  // Re-find the mark before the first side effect; if it is gone, or its passage changed while the note was drafted, change nothing.
  const now = await read();
  const current = linkAt(now, pos(), mark.target);
  const nowLines = now.split("\n");
  if (!current || !ours(current) || sentenceAround(nowLines[current.line], current.from) !== sentence) {
    ctx.store.upsert({ id: `gone:${key}`, type: "info", text: current ? `The passage around [[${mark.target}]] changed while its note was written; nothing written.` : `The link [[${mark.target}]] is gone; nothing written.` });
    return;
  }
  const at = pos();
  const already = ctx.app.metadataCache.getFirstLinkpathDest(name, file.path);
  const newLink = `[[${name}|${mark.target}]]%%${label}%%`;
  const oldText = `[[${mark.target}]]${current.label === null ? "" : `%%${label}%%`}`;
  if (!(await writeLink(ctx, file, at, mark.target, ours, () => newLink))) return;
  if (anchor) anchor.pos = at; // the rewrite replaced the text the anchor sat on
  markSeen(file.path, markKey({ ...current, target: name, alias: mark.target, label }), at);
  if (already) {
    ctx.store.upsert({ id: `exists:${key}`, type: "info", text: `${name} already exists, so the link points to it. No new cards.` });
    return;
  }

  const folder = normalizePath(ctx.data.settings.atomicFolder);
  if (!ctx.app.vault.getAbstractFileByPath(folder)) await ctx.app.vault.createFolder(folder);
  const notePath = `${folder}/${name}.md`;
  const allowed = await allowedKinds(ctx, notePath);
  // A kind the atomic class does not list yet stays blank until the reader approves adding it.
  const classKind = kind && (!allowed || allowed.includes(kind)) ? kind : null;
  const fm = { ...atomicFrontmatter({ h1: draft.h1, kind: classKind, sourceBasename: s.file.basename, heading: headingAbove(nowLines, current.line), today: todayIso(), tags: s.tags }), "anki-ids": [] };
  const note = await ctx.app.vault.create(notePath, `---\n${stringifyYaml(fm)}---\n# ${draft.h1}\n\n${draft.body.trim()}\n`);
  const undoAnchor = anchor ? track(file.path, now, at) : null;
  window.setTimeout(() => undoAnchor && release(file.path, undoAnchor), 60_000);
  const revert = async (cardNoteIds: number[]): Promise<string | void> => {
    // Cards still waiting for a closed Anki are dropped too, so they never push for a deleted note.
    ctx.data.pending = ctx.data.pending.filter((j) => j.notePath !== notePath);
    await ctx.save();
    const { kept } = await undoPush(ctx.anki, cardNoteIds);
    if (kept.length) return `${kept.length} card(s) were already studied or moved in Anki, so they and ${name} were kept.`;
    await ctx.app.fileManager.trashFile(note);
    const restored = await writeLink(ctx, file, undoAnchor?.pos ?? at, name, (m) => m.alias === mark.target && m.label === label, () => oldText);
    if (undoAnchor) release(file.path, undoAnchor);
    if (!restored) return `Undone. The link to ${name} was changed after it was made, so it was left as you wrote it.`;
  };

  if (!classKind) {
    await ctx.app.fileManager.processFrontMatter(note, (f) => {
      f.status = ["needs-review"];
    });
    const id = `add-kind:${label}:${name}`;
    ctx.store.upsert({
      id,
      type: "add-kind",
      kind: label,
      noteName: name,
      onYes: () => {
        ctx.store.remove(id);
        void addKindAndPush(ctx, note, label, s, sentence);
      },
      onNo: () => ctx.store.remove(id),
    });
    return;
  }
  await validateNote(ctx, note);
  const pushed = await makeAndPushCards(ctx, note, classKind, s, sentence, [...missed, ...(ctx.data.picks[file.path] ?? [])]);
  undoNotice(`Saved ${name}${pushed === null ? "" : pushed.length ? ` and pushed ${pushed.length} card${pushed.length === 1 ? "" : "s"}` : ", no cards"}.`, () => revert(pushed ?? []));
}

/** Kind values the atomic Fileclass allows, or null when Fileclass cannot say. */
async function allowedKinds(ctx: Ctx, notePath: string): Promise<string[] | null> {
  const values = await fileclassApi(ctx)?.allowedValues?.(notePath, "kind");
  return Array.isArray(values) && values.length ? values.map(String) : null;
}

async function validateNote(ctx: Ctx, note: TFile) {
  const api = fileclassApi(ctx);
  if (!api?.validate) return;
  await sleep(400); // Fileclass reads classes from the metadata cache, which updates just after the write.
  const errors = await api.validate({ path: note.path });
  if (Array.isArray(errors) && errors.length) {
    ctx.store.upsert({ id: `validate:${note.path}`, type: "info", text: `${note.basename}: ${errors.length} property issue(s): ${JSON.stringify(errors).slice(0, 160)}` });
  }
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** Draft cards with the strong model, gate them in code, push. Returns the Anki note ids, or null when Anki was closed. */
export async function makeAndPushCards(ctx: Ctx, note: TFile, kind: string, s: SourceInfo, sentence: string, missed: string[]): Promise<number[] | null> {
  const spec = specFor(kind);
  if (spec.maxCards === 0) {
    ctx.store.upsert({ id: `blocked:${note.path}`, type: "blocked-cards", noteName: note.basename, blocked: [], hint: `occlude the labels in ${note.basename}` });
    return [];
  }
  const body = (await ctx.app.vault.read(note)).replace(/^---\n[\s\S]*?\n---\n/, "");
  const work = ctx.busy(`Writing cards for ${note.basename}…`);
  let cards;
  try {
    const p = cardsPrompt({
      noteName: note.basename,
      kind,
      minCards: spec.minCards,
      maxCards: spec.maxCards,
      shapes: spec.shapes,
      h1: body.match(/^# (.+)$/m)?.[1] ?? note.basename,
      body,
      sentence,
      sourceTitle: s.title,
      sourceAuthor: s.author,
      missedPicks: missed.slice(-5),
    });
    const reply = await runCall(ctx.agent("strong", work.signal), p);
    cards = reply;
  } catch (e) {
    if (!work.signal.aborted) ctx.store.upsert({ id: `cards-err:${note.path}`, type: "info", text: `No cards for ${note.basename}: ${(e as Error).message}` });
    return [];
  } finally {
    work.done();
  }
  const gate = gateCards(cards.cards, { maxCards: spec.maxCards, sourceSlug: s.slug, kind });
  if (gate.blocked.length || cards.imageOcclusionHint) {
    ctx.store.upsert({ id: `blocked:${note.path}`, type: "blocked-cards", noteName: note.basename, blocked: gate.blocked, hint: cards.imageOcclusionHint });
  }
  if (!gate.ok.length) return [];
  const job: PendingPush = { notePath: note.path, deck: s.deck, sourceSlug: s.slug, kind, cards: gate.ok };
  const pushing = ctx.busy(`Pushing ${gate.ok.length} card${gate.ok.length === 1 ? "" : "s"} to Anki…`);
  try {
    return await pushJob(ctx, job);
  } finally {
    pushing.done();
  }
}

/** Push one job; on a closed Anki keep it pending. */
export async function pushJob(ctx: Ctx, job: PendingPush): Promise<number[] | null> {
  try {
    const res = await pushCards(ctx.anki, job.cards, { deck: job.deck, sourceSlug: job.sourceSlug, kind: job.kind, notePath: job.notePath }, ctx.vaultName);
    const note = ctx.app.vault.getAbstractFileByPath(job.notePath);
    if (note instanceof TFile && res.added.length) {
      await ctx.app.fileManager.processFrontMatter(note, (f) => {
        f["anki-ids"] = [...new Set([...(Array.isArray(f["anki-ids"]) ? f["anki-ids"] : []), ...res.added.map((a) => a.id)])];
        f["anki-status"] = ["anki-made"];
      });
    }
    if (res.failed.length) ctx.store.upsert({ id: `push-fail:${job.notePath}`, type: "info", text: `Anki refused ${res.failed.length} card(s): ${res.failed.map((f) => f.reason).join("; ")}` });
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
      // Still closed: pushJob re-queued this job; keep the ones after it too.
      ctx.data.pending.push(...jobs.slice(i + 1));
      await ctx.save();
      return;
    }
    pushed += r.length;
  }
  ctx.store.remove("anki-closed");
  if (pushed) ctx.store.upsert({ id: "pending-done", type: "info", text: `Anki is open again. Pushed ${pushed} waiting card(s).` });
}

async function addKindAndPush(ctx: Ctx, note: TFile, kind: string, s: SourceInfo, sentence: string) {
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
  // A kind Anamnesis has no card rules for gets the definition card plan.
  const ids = await makeAndPushCards(ctx, note, kind, s, sentence, []);
  if (ids) undoNotice(`Added ${kind} and pushed ${ids.length} card(s).`, () => undoPush(ctx.anki, ids).then(() => undefined));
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

/** Write `[[term]]%%kind%%` into a note (open or not) where the term appears in plain text, then process it. */
export async function insertAndProcess(ctx: Ctx, file: TFile, term: string, kind: Kind, sentence: string, missed: string[]): Promise<boolean> {
  const editor = liveEditor(ctx, file.path);
  const content = editor ? editor.getValue() : await ctx.app.vault.read(file);
  const at = findTerm(content, term, sentence);
  if (!at) return false;
  const { line, ch } = at;
  const text = `[[${term}]]%%${kind}%%`;
  const mark: LinkMark = { type: "link", line, from: ch, to: ch + text.length, linkTo: ch + term.length + 4, target: term, alias: null, label: kind };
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
