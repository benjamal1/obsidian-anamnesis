import { normalizePath, stringifyYaml, TFile, type Editor } from "obsidian";
import { cardsPrompt, kindGuessPrompt, noteDraftPrompt } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { gateCards } from "../anki/gate";
import { pushCards, undoPush } from "../anki/push";
import { atomicFrontmatter } from "../core/frontmatter";
import { KINDS, normalizeKind } from "../core/kinds";
import { countKeys, headingAbove, markKey, parseMarks, sentenceAround, takeNew } from "../core/marks";
import { isConceptName } from "../core/slug";
import type { Kind, LinkMark, Mark, NoteDraft } from "../types";
import { undoNotice } from "../ui/undo";
import { showKindMenu } from "../ui/kindmenu";
import { todayIso, type Ctx, type PendingPush } from "./ctx";
import { fileclassApi, sourceInfo, type SourceInfo } from "./source";

/**
 * How many marks with each key the plugin already knows per note. A mark is new when the note holds
 * more marks with its key than were known (the same link can appear twice in one note).
 */
const known = new Map<string, Map<string, number>>();

export function snapshotMarks(path: string, content: string) {
  known.set(path, countKeys(parseMarks(content)));
}

/** The plugin wrote a mark itself (renamed or inserted a link): count it as known. */
export function markSeen(path: string, key: string) {
  const k = known.get(path) ?? new Map<string, number>();
  k.set(key, (k.get(key) ?? 0) + 1);
  known.set(path, k);
}

/** New, finished marks in a note since the last call; see `takeNew` in core. */
export function takeNewMarks(path: string, marks: Mark[], cursor: { line: number; ch: number }, under: Mark | null): Mark[] {
  const k = known.get(path) ?? new Map<string, number>();
  known.set(path, k);
  return takeNew(k, marks, cursor, under);
}

const pascal = (s: string) =>
  s
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && !/^(a|an|the|of|and|or|to|in|on|for|by|with)$/i.test(w))
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join("")
    .slice(0, 60);

/** Vault titles drop small words inside condensed PascalCase: TheoryOfMind -> TheoryMind. */
export const dropSmallWords = (name: string) => name.replace(/(?<=[a-z0-9])(?:Of|And|The|An|A|To|In|On|For|By|With)(?=[A-Z])/g, "");

/** Find the mark again after async work; positions may have moved. */
function refind(editor: Editor, key: string, nearLine: number): LinkMark | null {
  const marks = parseMarks(editor.getValue()).filter((m): m is LinkMark => m.type === "link" && markKey(m) === key);
  if (!marks.length) return null;
  return marks.reduce((a, b) => (Math.abs(b.line - nearLine) < Math.abs(a.line - nearLine) ? b : a));
}

/** A labelled or unlabelled new link the reader just typed. Returns when the whole flow is done. */
export async function handleLink(ctx: Ctx, file: TFile, editor: Editor, mark: LinkMark): Promise<void> {
  const key = markKey(mark);
  const existing = ctx.app.metadataCache.getFirstLinkpathDest(mark.target.split("#")[0], file.path);
  if (existing) {
    if (mark.label) ctx.store.upsert({ id: `exists:${key}`, type: "info", text: `Linked to existing note ${existing.basename}. No new note or cards.` });
    return;
  }
  if (mark.alias) return; // the reader named it already
  const s = sourceInfo(ctx, file);
  const line = editor.getLine(mark.line);
  const sentence = sentenceAround(line, mark.from);
  if (mark.label === null) {
    const kind = await confirmKind(ctx, editor, mark, sentence, s);
    if (!kind) return;
    const now = refind(editor, key, mark.line);
    if (!now) return;
    const labelled = `${line.slice(now.from, now.linkTo)}%%${kind}%%`;
    editor.transaction({ changes: [{ from: { line: now.line, ch: now.from }, to: { line: now.line, ch: now.to }, text: labelled }] });
    const relabelled = refind(editor, `${markKey({ ...now, label: kind })}`, now.line);
    if (!relabelled) return;
    markSeen(file.path, markKey(relabelled));
    return processLabelled(ctx, file, editor, relabelled, s);
  }
  return processLabelled(ctx, file, editor, mark, s);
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

/** `[[term]]%%label%%`: name it, write the Atomic note, push cards. */
export async function processLabelled(ctx: Ctx, file: TFile, editor: Editor | null, mark: LinkMark, s: SourceInfo, missed: string[] = []): Promise<void> {
  const kind = normalizeKind(mark.label ?? "");
  const content = editor ? editor.getValue() : await ctx.app.vault.read(file);
  const lines = content.split("\n");
  const sentence = sentenceAround(lines[mark.line], mark.from);
  const heading = headingAbove(lines, mark.line);
  const paragraph = lines[mark.line];
  const fmt = KINDS[kind ?? "definition"];
  const work = ctx.busy(`Writing a note for “${mark.target}”…`);
  let draft: NoteDraft;
  try {
    const p = noteDraftPrompt({
      term: mark.target,
      kind: kind ?? (mark.label as Kind),
      sentence,
      paragraph,
      sourceTitle: s.title,
      sourceBasename: s.file.basename,
      sourceAuthor: s.author,
      heading,
      missedPicks: [...missed, ...(ctx.data.picks[file.path] ?? [])].slice(-5),
      titleFormat: fmt.titleFormat,
      titleExample: fmt.titleExample,
    });
    draft = await runCall(ctx.agent("fast", work.signal), p);
  } catch (e) {
    work.done();
    if (!work.signal.aborted) ctx.store.upsert({ id: `note-err:${mark.target}`, type: "info", text: `No note written for “${mark.target}”: ${(e as Error).message}` });
    return;
  }
  work.done();
  const name = dropSmallWords(isConceptName(draft.name) ? draft.name : pascal(mark.target));
  const key = markKey(mark);

  // Re-find the mark before the first side effect; if it is gone, change nothing.
  const current = editor ? refind(editor, key, mark.line) : mark;
  if (!current) {
    ctx.store.upsert({ id: `gone:${key}`, type: "info", text: `The link [[${mark.target}]] is gone; nothing written.` });
    return;
  }
  const already = ctx.app.metadataCache.getFirstLinkpathDest(name, file.path);
  const newLink = `[[${name}|${mark.target}]]${mark.label ? `%%${mark.label}%%` : ""}`;
  const oldText = (editor ? editor.getLine(current.line) : lines[current.line]).slice(current.from, current.to);
  await replaceMark(ctx, file, editor, current, newLink);
  markSeen(file.path, markKey({ ...current, target: name, alias: mark.target }));
  if (already) {
    ctx.store.upsert({ id: `exists:${key}`, type: "info", text: `${name} already exists, so the link points to it. No new cards.` });
    return;
  }

  const folder = normalizePath(ctx.data.settings.atomicFolder);
  if (!ctx.app.vault.getAbstractFileByPath(folder)) await ctx.app.vault.createFolder(folder);
  const fm = { ...atomicFrontmatter({ h1: draft.h1, kind, sourceBasename: s.file.basename, heading, today: todayIso(), tags: s.tags }), "anki-ids": [] };
  const notePath = `${folder}/${name}.md`;
  const note = await ctx.app.vault.create(notePath, `---\n${stringifyYaml(fm)}---\n# ${draft.h1}\n\n${draft.body.trim()}\n`);
  const revert = async (cardNoteIds: number[]) => {
    // Cards still waiting for a closed Anki are dropped too, so they never push for a deleted note.
    ctx.data.pending = ctx.data.pending.filter((j) => j.notePath !== notePath);
    await ctx.save();
    if (cardNoteIds.length) await undoPush(ctx.anki, cardNoteIds);
    await ctx.app.fileManager.trashFile(note);
    const back = editor ? refind(editor, markKey({ ...current, target: name, alias: mark.target }), current.line) : null;
    if (back && editor) editor.transaction({ changes: [{ from: { line: back.line, ch: back.from }, to: { line: back.line, ch: back.to }, text: oldText } ] });
  };

  if (!kind) {
    await ctx.app.fileManager.processFrontMatter(note, (f) => {
      f.status = ["needs-review"];
    });
    const id = `add-kind:${mark.label}:${name}`;
    ctx.store.upsert({
      id,
      type: "add-kind",
      kind: mark.label ?? "",
      noteName: name,
      onYes: () => {
        ctx.store.remove(id);
        void addKindAndPush(ctx, note, mark.label ?? "", s, sentence);
      },
      onNo: () => ctx.store.remove(id),
    });
    return;
  }
  await validateNote(ctx, note);
  const pushed = await makeAndPushCards(ctx, note, kind, s, sentence, [...missed, ...(ctx.data.picks[file.path] ?? [])]);
  undoNotice(`Saved ${name}${pushed === null ? "" : pushed.length ? ` and pushed ${pushed.length} card${pushed.length === 1 ? "" : "s"}` : ", no cards"}.`, () => revert(pushed ?? []));
}

async function replaceMark(ctx: Ctx, file: TFile, editor: Editor | null, m: LinkMark, text: string) {
  if (editor) {
    editor.transaction({ changes: [{ from: { line: m.line, ch: m.from }, to: { line: m.line, ch: m.to }, text }] });
    return;
  }
  await ctx.app.vault.process(file, (c) => {
    const lines = c.split("\n");
    lines[m.line] = lines[m.line].slice(0, m.from) + text + lines[m.line].slice(m.to);
    return lines.join("\n");
  });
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
export async function makeAndPushCards(ctx: Ctx, note: TFile, kind: Kind, s: SourceInfo, sentence: string, missed: string[]): Promise<number[] | null> {
  const spec = KINDS[kind];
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
  for (const job of jobs) {
    const r = await pushJob(ctx, job);
    if (r === null) return; // still closed; pushJob re-queued it
    pushed += r.length;
  }
  ctx.store.remove("anki-closed");
  if (pushed) ctx.store.upsert({ id: "pending-done", type: "info", text: `Anki is open again. Pushed ${pushed} waiting card(s).` });
}

async function addKindAndPush(ctx: Ctx, note: TFile, kind: string, s: SourceInfo, sentence: string) {
  const classFile = ctx.app.vault.getFiles().find((f) => f.path.endsWith("Fileclasses/atomic.md"));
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
  const known = normalizeKind(kind);
  if (!known) {
    ctx.store.upsert({ id: `kind-added:${kind}`, type: "info", text: `Added “${kind}” to atomic.md. Co-reader has no card rules for it yet, so ${note.basename} has no cards.` });
    return;
  }
  const ids = await makeAndPushCards(ctx, note, known, s, sentence, []);
  if (ids) undoNotice(`Added ${kind} and pushed ${ids.length} card(s).`, () => undoPush(ctx.anki, ids).then(() => undefined));
}

/** Write `[[term]]%%kind%%` into a note (open or not) at the term's first match in `sentence`, then process it. */
export async function insertAndProcess(ctx: Ctx, file: TFile, editor: Editor | null, term: string, kind: Kind, sentence: string, missed: string[]): Promise<boolean> {
  const content = editor ? editor.getValue() : await ctx.app.vault.read(file);
  const lines = content.split("\n");
  const probe = sentence.slice(0, 40);
  let line = lines.findIndex((l) => l.includes(probe) && l.includes(term));
  if (line < 0) line = lines.findIndex((l) => l.includes(term) && !l.startsWith("---"));
  if (line < 0) return false;
  const ch = lines[line].indexOf(term);
  const text = `[[${term}]]%%${kind}%%`;
  const mark: LinkMark = { type: "link", line, from: ch, to: ch + text.length, linkTo: ch + term.length + 4, target: term, alias: null, label: kind };
  markSeen(file.path, markKey(mark));
  if (editor) editor.transaction({ changes: [{ from: { line, ch }, to: { line, ch: ch + term.length }, text }] });
  else
    await ctx.app.vault.process(file, (c) => {
      const ls = c.split("\n");
      ls[line] = ls[line].slice(0, ch) + text + ls[line].slice(ch + term.length);
      return ls.join("\n");
    });
  await processLabelled(ctx, file, editor, mark, sourceInfo(ctx, file), missed);
  return true;
}

