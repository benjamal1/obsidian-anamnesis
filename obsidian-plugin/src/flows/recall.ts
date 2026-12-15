import { TFile, type Editor } from "obsidian";
import { ideaListPrompt, newAnglePrompt, recallBack } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { gateCards } from "../anki/gate";
import { pushCards, pushRecallCard, undoPush } from "../anki/push";
import { readStats, statusLine } from "../anki/stats";
import { KINDS, normalizeKind } from "../core/kinds";
import { parseMarks } from "../core/marks";
import { cardId } from "../core/slug";
import type { Idea, StatsSnapshot, WeakCard } from "../types";
import { undoNotice } from "../ui/undo";
import { ankiDay, type Ctx, type RecallRecord } from "./ctx";
import { flushPending, insertAndProcess } from "./marks";
import { sourceInfo } from "./source";

/** 4.3a start: the reader finishes the source; push one recall card due tomorrow. */
export async function finishSource(ctx: Ctx, file: TFile) {
  const s = sourceInfo(ctx, file);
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
  try {
    const r = await pushRecallCard(ctx.anki, {
      deck: s.deck,
      sourceSlug: s.slug,
      sourceTitle: s.title,
      front: `What do you remember from <i>${escapeHtml(s.title)}</i>?<br><br>Recall in your head or on paper, then flip.`,
      back: recallBack(ideas),
      id: `${s.slug}.source-recall`,
    });
    ctx.data.recall[s.slug] = { sourcePath: file.path, sourceTitle: s.title, noteId: r.noteId, ideas, handledReviewAt: null, done: [] };
    await ctx.save();
    await ctx.app.fileManager.processFrontMatter(file, (fm) => {
      const st = Array.isArray(fm["anki-status"]) ? fm["anki-status"] : fm["anki-status"] ? [fm["anki-status"]] : [];
      fm["anki-status"] = [...new Set([...st.filter((x: string) => x !== "annotations-inprogress"), "annotations-done"])];
    });
    ctx.store.setHeader({ finished: true });
    if (r.existed) {
      ctx.store.upsert({ id: "recall-exists", type: "info", text: "This source already has a recall card in Anki." });
      return;
    }
    undoNotice(`Recall card for ${s.title} is in Anki, due tomorrow.`, async () => {
      await undoPush(ctx.anki, [r.noteId]);
      delete ctx.data.recall[s.slug];
      ctx.store.setHeader({ finished: false });
      await ctx.save();
    });
  } catch (e) {
    ctx.store.upsert({ id: "finish-err", type: "info", text: e instanceof AnkiClosedError ? "Anki is closed. Open Anki, then press Finish reading again." : `Recall card not made: ${(e as Error).message}` });
  }
}

/** Read Anki stats at most once per Anki day (force for the command). Silent when Anki is closed. */
export async function checkStats(ctx: Ctx, force = false): Promise<StatsSnapshot | null> {
  const day = ankiDay();
  if (!force && ctx.data.statsDay === day && ctx.stats) return ctx.stats;
  let snap: StatsSnapshot;
  try {
    snap = await readStats(ctx.anki);
  } catch {
    return null;
  }
  ctx.stats = snap;
  ctx.data.statsDay = day;
  await ctx.save();
  await flushPending(ctx);
  offerMisses(ctx, snap);
  await offerNewAngles(ctx, snap.weak);
  return snap;
}

/** At most this many unlinked ideas come back after a weak recall, in the agent's order of importance. */
const MAX_MISSES = 5;

const missCandidates = (r: RecallRecord) => r.ideas.filter((i) => !i.linked).slice(0, MAX_MISSES).filter((i) => !r.done.includes(i.term));

export function ideasLeft(ctx: Ctx, slug: string): number {
  const r = ctx.data.recall[slug];
  return r ? missCandidates(r).length : 0;
}

export function statusFor(ctx: Ctx, file: TFile | null): string {
  if (!file || !ctx.stats) return "";
  const slug = sourceInfo(ctx, file).slug;
  const src = ctx.stats.sources.find((x) => x.sourceSlug === slug);
  // Ideas to check show only after a weak recall, so the list never gives away the recall.
  const weak = !!src?.recallGrade && src.recallGrade <= 2;
  return statusLine(src, weak ? ideasLeft(ctx, slug) : 0);
}

/** Recall graded Again or Hard: list the source's unlinked ideas to confirm or skip. */
function offerMisses(ctx: Ctx, snap: StatsSnapshot) {
  for (const src of snap.sources) {
    const rec = ctx.data.recall[src.sourceSlug];
    if (!rec || src.recallGrade === null || src.recallGrade > 2 || !src.recallReviewedAt) continue;
    if (rec.handledReviewAt && rec.handledReviewAt >= src.recallReviewedAt) continue;
    // Ideas the reader linked after finishing count as linked now.
    const file = ctx.app.vault.getAbstractFileByPath(rec.sourcePath);
    const text = file instanceof TFile ? (ctx.app.metadataCache.getFileCache(file)?.links ?? []).map((l) => (l.displayText ?? l.link).toLowerCase()) : [];
    const ideas = missCandidates(rec).filter((i) => !text.includes(i.term.toLowerCase()));
    if (!ideas.length) continue;
    const id = `misses:${src.sourceSlug}`;
    const finish = (terms: string[]) => {
      rec.done.push(...terms);
      if (ideas.every((i) => rec.done.includes(i.term))) {
        rec.handledReviewAt = src.recallReviewedAt;
        ctx.store.remove(id);
      }
      void ctx.save();
      ctx.refreshStatus();
    };
    ctx.store.upsert({
      id,
      type: "misses",
      sourceTitle: rec.sourceTitle,
      grade: src.recallGrade,
      ideas,
      onConfirm: (chosen) => {
        void confirmIdeas(ctx, rec.sourcePath, chosen).then(() => finish(chosen.map((i) => i.term)));
      },
      onSkip: (idea) => finish([idea.term]),
    });
  }
}

async function confirmIdeas(ctx: Ctx, sourcePath: string, ideas: Idea[]) {
  const file = ctx.app.vault.getAbstractFileByPath(sourcePath);
  if (!(file instanceof TFile)) return;
  const leaf = ctx.app.workspace.getLeavesOfType("markdown").find((l) => (l.view as { file?: TFile }).file?.path === sourcePath);
  const editor = (leaf?.view as { editor?: Editor } | undefined)?.editor ?? null;
  for (const idea of ideas) {
    const ok = await insertAndProcess(ctx, file, editor, idea.term, idea.kind, idea.sentence, [`Missed in recall: ${idea.idea}`]);
    if (!ok) ctx.store.upsert({ id: `miss-missing:${idea.term}`, type: "info", text: `Could not find “${idea.term}” in the source to link it.` });
  }
}

/** A term card with 2+ lapses or a last Again: offer one card from another angle; the old card is never touched. */
async function offerNewAngles(ctx: Ctx, weak: WeakCard[]) {
  for (const w of weak) {
    if (ctx.data.offeredWeak.includes(w.ankiId)) continue;
    const noteSlug = w.ankiId.split(".")[0];
    const note = ctx.app.vault.getMarkdownFiles().find((f) => f.path.startsWith(ctx.data.settings.atomicFolder + "/") && cardId(f.basename, "x").startsWith(noteSlug + "."));
    const kind = normalizeKind(w.kind);
    if (!note || !kind) continue;
    ctx.data.offeredWeak.push(w.ankiId);
    await ctx.save();
    const fm = ctx.app.metadataCache.getFileCache(note)?.frontmatter ?? {};
    const existing: string[] = Array.isArray(fm["anki-ids"]) ? fm["anki-ids"] : [];
    if (existing.length >= KINDS[kind].maxCards + 1) continue;
    const body = (await ctx.app.vault.read(note)).replace(/^---\n[\s\S]*?\n---\n/, "");
    const work = ctx.busy(`New angle for ${note.basename}…`);
    try {
      const p = newAnglePrompt({ noteName: note.basename, kind, body, existingCards: existing, lensOrder: ["contrast", "new case", "cause", "significance"] });
      const reply = await runCall(ctx.agent("strong", work.signal), p);
      const card = { ...reply.card, id: `${noteSlug}.${reply.lens.replace(/\s+/g, "-")}-n` };
      const gate = gateCards([card], { maxCards: 1, sourceSlug: w.sourceSlug, kind });
      if (!gate.ok.length) continue;
      const id = `angle:${w.ankiId}`;
      const deck = sourceDeck(ctx, w.sourceSlug);
      ctx.store.upsert({
        id,
        type: "new-angle",
        noteName: note.basename,
        card,
        onConfirm: () => {
          ctx.store.remove(id);
          void pushCards(ctx.anki, gate.ok, { deck, sourceSlug: w.sourceSlug, kind, notePath: note.path }, ctx.vaultName).then((r) => {
            const ids = r.added.map((a) => a.noteId);
            void ctx.app.fileManager.processFrontMatter(note, (f) => {
              f["anki-ids"] = [...existing, ...r.added.map((a) => a.id)];
            });
            undoNotice(`Added a new card for ${note.basename}.`, () => undoPush(ctx.anki, ids).then(() => undefined));
          });
        },
        onSkip: () => ctx.store.remove(id),
      });
    } catch {
      // A failed new-angle offer is not worth interrupting the reader; it is retried never, by design.
    } finally {
      work.done();
    }
  }
}

function sourceDeck(ctx: Ctx, slug: string): string {
  const rec = ctx.data.recall[slug];
  const file = rec && ctx.app.vault.getAbstractFileByPath(rec.sourcePath);
  return file instanceof TFile ? sourceInfo(ctx, file).deck : "Co-reader::General";
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
