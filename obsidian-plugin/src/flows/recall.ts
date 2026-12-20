import { TFile } from "obsidian";
import { ideaListPrompt, newAnglePrompt, recallBack } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { gateCards } from "../anki/gate";
import { isAnamnesisDeck } from "../anki/guard";
import { findById, pushCards, pushRecallCard, undoPush, type RecallInput } from "../anki/push";
import { readStats, statusLine } from "../anki/stats";
import { KINDS, normalizeKind } from "../core/kinds";
import { parseMarks } from "../core/marks";
import { cardId, tagSlug } from "../core/slug";
import type { Idea, StatsSnapshot, WeakCard } from "../types";
import { undoNotice } from "../ui/undo";
import { ankiDay, type Ctx, type RecallRecord } from "./ctx";
import { flushPending, insertAndProcess } from "./marks";
import { sourceInfo } from "./source";

/** The recall card id of a source, from its vault path: two sources with one file name stay apart. */
export const recallId = (path: string) => `${tagSlug(path.replace(/\.md$/, ""))}.source-recall`;

const asList = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

/** 4.3a start: the reader finishes the source; push one recall card due tomorrow. */
export async function finishSource(ctx: Ctx, file: TFile) {
  const s = sourceInfo(ctx, file);
  const id = recallId(file.path);
  const old = ctx.data.recall[file.path];
  if (old) {
    // Finished before: keep the card, its idea list and what the reader already handled.
    try {
      if ((await findById(ctx.anki, id)).length) {
        ctx.store.upsert({ id: "recall-exists", type: "info", text: "This source already has a recall card in Anki." });
        return;
      }
    } catch (e) {
      ctx.store.upsert({ id: "finish-err", type: "info", text: e instanceof AnkiClosedError ? "Anki is closed. Open Anki, then press Finish reading again." : `Recall card not made: ${(e as Error).message}` });
      return;
    }
  }
  const content = await ctx.app.vault.read(file);
  const linked = parseMarks(content).flatMap((m) => (m.type === "link" && m.label ? [m.alias ?? m.target] : []));
  const work = ctx.busy(`Listing the ideas in ${s.title}…`);
  let ideas: Idea[];
  try {
    const body = content.replace(/^---\n[\s\S]*?\n---\n/, "").slice(0, 60000);
    const p = ideaListPrompt({ sourceTitle: s.title, text: body, linkedTerms: linked });
    ideas = await runCall(ctx.agent("strong", work.signal), p);
  } catch (e) {
    if (!work.signal.aborted) ctx.store.upsert({ id: "finish-err", type: "info", text: `Recall card not made: ${(e as Error).message}` });
    return;
  } finally {
    work.done();
  }
  const input: RecallInput = {
    deck: s.deck,
    sourceSlug: s.slug,
    sourceTitle: s.title,
    front: `What do you remember from <i>${escapeHtml(s.title)}</i>?<br><br>Recall in your head or on paper, then flip.`,
    back: recallBack(ideas),
    id,
  };
  const record: RecallRecord = { sourcePath: file.path, sourceTitle: s.title, noteId: 0, ideas, handledReviewAt: null, done: [] };
  await pushRecall(ctx, file, input, record);
}

/** Push the recall card and mark the source read; with Anki closed, keep it waiting for the next mark or stats read. */
async function pushRecall(ctx: Ctx, file: TFile, input: RecallInput, record: RecallRecord): Promise<boolean> {
  let r;
  try {
    r = await pushRecallCard(ctx.anki, input);
  } catch (e) {
    if (e instanceof AnkiClosedError) {
      ctx.data.pendingRecall = [...ctx.data.pendingRecall.filter((p) => p.sourcePath !== file.path), { sourcePath: file.path, input, record }];
      await ctx.save();
      ctx.store.upsert({ id: "finish-err", type: "info", text: "Anki is closed. The recall card will push when it is open." });
      return false;
    }
    ctx.store.upsert({ id: "finish-err", type: "info", text: `Recall card not made: ${(e as Error).message}` });
    return true;
  }
  const cache = ctx.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
  const before = { status: cache.status, ankiStatus: cache["anki-status"] };
  ctx.data.recall[file.path] = { ...record, noteId: r.noteId, before };
  await ctx.save();
  await ctx.app.fileManager.processFrontMatter(file, (fm) => {
    const st = asList(fm["anki-status"]);
    fm["anki-status"] = [...new Set([...st.filter((x) => x !== "annotations-inprogress"), "annotations-done"])];
    fm.status = Array.isArray(fm.status) ? ["read"] : "read";
  });
  // The panel may show another source by now.
  if (ctx.store.header.sourcePath === file.path) ctx.store.setHeader({ finished: true });
  if (r.existed) {
    ctx.store.upsert({ id: "recall-exists", type: "info", text: "This source already has a recall card in Anki." });
    return true;
  }
  undoNotice(`Recall card for ${input.sourceTitle} is in Anki, due tomorrow.`, async () => {
    const { kept } = await undoPush(ctx.anki, [r.noteId]);
    if (kept.length) return "The recall card was already studied or moved in Anki, so it was kept.";
    delete ctx.data.recall[file.path];
    await ctx.app.fileManager.processFrontMatter(file, (fm) => {
      for (const [k, v] of [["status", before.status], ["anki-status", before.ankiStatus]] as const) {
        if (v === undefined) delete fm[k];
        else fm[k] = v;
      }
    });
    if (ctx.store.header.sourcePath === file.path) ctx.store.setHeader({ finished: false });
    await ctx.save();
  });
  return true;
}

/** Retry recall cards that waited for a closed Anki. */
async function flushRecalls(ctx: Ctx) {
  for (const p of [...ctx.data.pendingRecall]) {
    const file = ctx.app.vault.getAbstractFileByPath(p.sourcePath);
    ctx.data.pendingRecall = ctx.data.pendingRecall.filter((x) => x !== p);
    if (!(file instanceof TFile)) continue;
    if (!(await pushRecall(ctx, file, p.input, p.record))) return; // still closed; re-queued
  }
  await ctx.save();
}

/** Push everything that waited for a closed Anki: cards and recall cards. */
export async function flushWaiting(ctx: Ctx) {
  await flushPending(ctx);
  await flushRecalls(ctx);
}

let reading: Promise<StatsSnapshot | null> | null = null;

/** Read Anki stats at most once per Anki day (force for the command). Silent when Anki is closed. */
export async function checkStats(ctx: Ctx, force = false): Promise<StatsSnapshot | null> {
  const day = ankiDay();
  if (!force && ctx.data.statsDay === day && ctx.stats) return ctx.stats;
  // Two source opens at once share one read.
  if (reading) return reading;
  reading = readOnce(ctx, day).finally(() => (reading = null));
  return reading;
}

async function readOnce(ctx: Ctx, day: string): Promise<StatsSnapshot | null> {
  let snap: StatsSnapshot;
  try {
    snap = await readStats(ctx.anki);
  } catch {
    return null;
  }
  ctx.stats = snap;
  ctx.data.statsDay = day;
  await ctx.save();
  await flushWaiting(ctx);
  offerMisses(ctx, snap);
  await offerNewAngles(ctx, snap.weak);
  return snap;
}

/** At most this many unlinked ideas come back after a weak recall, in the agent's order of importance. */
const MAX_MISSES = 5;

const missCandidates = (r: RecallRecord) => r.ideas.filter((i) => !i.linked).slice(0, MAX_MISSES).filter((i) => !r.done.includes(i.term));

export function ideasLeft(ctx: Ctx, path: string): number {
  const r = ctx.data.recall[path];
  return r ? missCandidates(r).length : 0;
}

export function statusFor(ctx: Ctx, file: TFile | null): string {
  if (!file || !ctx.stats) return "";
  const src = ctx.stats.sources.find((x) => x.sourceSlug === sourceInfo(ctx, file).slug);
  const rec = ctx.data.recall[file.path];
  const rc = rec && ctx.stats.recalls.find((x) => x.noteId === rec.noteId);
  const merged = src && { ...src, recallGrade: rc?.grade ?? null, recallReviewedAt: rc?.reviewedAt ?? null, recallDueOverdue: !!rc?.dueOverdue };
  // Ideas to check show only after a weak recall, so the list never gives away the recall.
  const weak = !!rc?.grade && rc.grade <= 2;
  return statusLine(merged, weak ? ideasLeft(ctx, file.path) : 0);
}

/** Recall graded Again or Hard: list the source's unlinked ideas to confirm or skip. A later better grade withdraws it. */
function offerMisses(ctx: Ctx, snap: StatsSnapshot) {
  for (const [path, rec] of Object.entries(ctx.data.recall)) {
    const id = `misses:${path}`;
    const rc = snap.recalls.find((x) => x.noteId === rec.noteId);
    if (!rc || rc.grade === null || rc.grade > 2 || !rc.reviewedAt) {
      ctx.store.remove(id);
      continue;
    }
    const reviewedAt = rc.reviewedAt;
    if (rec.handledReviewAt && rec.handledReviewAt >= reviewedAt) continue;
    // Ideas the reader linked after finishing count as linked now.
    const file = ctx.app.vault.getAbstractFileByPath(path);
    const text = file instanceof TFile ? (ctx.app.metadataCache.getFileCache(file)?.links ?? []).map((l) => (l.displayText ?? l.link).toLowerCase()) : [];
    const ideas = missCandidates(rec).filter((i) => !text.includes(i.term.toLowerCase()));
    if (!ideas.length) continue;
    const finish = (terms: string[]) => {
      rec.done.push(...terms);
      if (ideas.every((i) => rec.done.includes(i.term))) {
        rec.handledReviewAt = reviewedAt;
        ctx.store.remove(id);
      }
      void ctx.save();
      ctx.refreshStatus();
    };
    ctx.store.upsert({
      id,
      type: "misses",
      sourceTitle: rec.sourceTitle,
      grade: rc.grade,
      ideas,
      // Only ideas that were linked count as done; a failed one stays to retry or skip.
      onConfirm: (chosen) => void confirmIdeas(ctx, path, chosen).then(finish),
      onSkip: (idea) => finish([idea.term]),
    });
  }
}

/** Link each idea in the source; returns the terms that were linked. */
async function confirmIdeas(ctx: Ctx, sourcePath: string, ideas: Idea[]): Promise<string[]> {
  const file = ctx.app.vault.getAbstractFileByPath(sourcePath);
  if (!(file instanceof TFile)) return [];
  const linked: string[] = [];
  for (const idea of ideas) {
    if (await insertAndProcess(ctx, file, idea.term, idea.kind, idea.sentence, [`Missed in recall: ${idea.idea}`])) linked.push(idea.term);
    else ctx.store.upsert({ id: `miss-missing:${idea.term}`, type: "info", text: `Could not find “${idea.term}” in the source to link it.` });
  }
  return linked;
}

/** A term card with 2+ lapses: offer one card from another angle, once per card; the old card is never touched. */
async function offerNewAngles(ctx: Ctx, weak: WeakCard[]) {
  const notesOffered = new Set<string>();
  for (const w of weak) {
    if (ctx.data.offeredWeak.includes(w.ankiId)) continue;
    const noteSlug = w.ankiId.split(".")[0];
    // Sibling cards of one note share a single offer.
    if (notesOffered.has(noteSlug)) continue;
    const note = ctx.app.vault.getMarkdownFiles().find((f) => f.path.startsWith(ctx.data.settings.atomicFolder + "/") && cardId(f.basename, "x").startsWith(noteSlug + "."));
    const kind = normalizeKind(w.kind);
    if (!note || !kind) continue;
    const fm = ctx.app.metadataCache.getFileCache(note)?.frontmatter ?? {};
    const existing: string[] = Array.isArray(fm["anki-ids"]) ? fm["anki-ids"] : [];
    if (existing.length >= KINDS[kind].maxCards + 1) continue;
    notesOffered.add(noteSlug);
    const body = (await ctx.app.vault.read(note)).replace(/^---\n[\s\S]*?\n---\n/, "");
    const work = ctx.busy(`New angle for ${note.basename}…`);
    try {
      const p = newAnglePrompt({ noteName: note.basename, kind, body, existingCards: existing, lensOrder: ["contrast", "new case", "cause", "significance"] });
      const reply = await runCall(ctx.agent("strong", work.signal), p);
      const card = { ...reply.card, id: `${noteSlug}.${reply.lens.replace(/\s+/g, "-")}-n` };
      const gate = gateCards([card], { maxCards: 1, sourceSlug: w.sourceSlug, kind });
      // Offered means shown (or judged unfit); a failed draft is retried on a later stats read.
      ctx.data.offeredWeak.push(w.ankiId);
      await ctx.save();
      if (!gate.ok.length) continue;
      const id = `angle:${w.ankiId}`;
      // The new card goes where the weak card lives now.
      const deck = w.deckName && isAnamnesisDeck(w.deckName) ? w.deckName : sourceInfo(ctx, note).deck;
      ctx.store.upsert({
        id,
        type: "new-angle",
        noteName: note.basename,
        card,
        onConfirm: () => {
          ctx.store.remove(id);
          void pushCards(ctx.anki, gate.ok, { deck, sourceSlug: w.sourceSlug, kind, notePath: note.path }, ctx.vaultName).then(async (r) => {
            if (!r.added.length) return;
            const ids = r.added.map((a) => a.noteId);
            await ctx.app.fileManager.processFrontMatter(note, (f) => {
              const now: unknown[] = Array.isArray(f["anki-ids"]) ? f["anki-ids"] : [];
              f["anki-ids"] = [...new Set([...now, ...r.added.map((a) => a.id)])];
            });
            undoNotice(`Added a new card for ${note.basename}.`, () => undoPush(ctx.anki, ids).then(() => undefined));
          });
        },
        onSkip: () => ctx.store.remove(id),
      });
    } catch {
      // Not worth interrupting the reader; the next stats read tries again.
      notesOffered.delete(noteSlug);
    } finally {
      work.done();
    }
  }
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
