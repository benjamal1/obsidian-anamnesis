import { TFile } from "obsidian";
import { cardJudgePrompt, cardRewritePrompt, cardsPrompt, ideaListPrompt, newAnglePrompt, recallBack } from "../agent/prompts";
import { runCall } from "../agent/run";
import { AnkiClosedError } from "../anki/connect";
import { gateCards } from "../anki/gate";
import { isAnamnesisDeck } from "../anki/guard";
import { findById, pushCards, pushRecallCard, undoPush, type RecallInput } from "../anki/push";
import { readStats, statusLine } from "../anki/stats";
import { fileClassesOf } from "../core/frontmatter";
import { normalizeKind, purposeFor, specFor } from "../core/kinds";
import { parseMarks, sentenceAround } from "../core/marks";
import { cardId, tagSlug } from "../core/slug";
import type { CardDraft, CardPurpose, Idea, StatsSnapshot, WeakCard } from "../types";
import { isEmptyAtomicBody } from "../ui/atomic-banner";
import { undoNotice } from "../ui/undo";
import { ankiDay, type Ctx, type PendingPush, type RecallRecord } from "./ctx";
import { flushPending, insertAndProcess, pushJob } from "./marks";
import { sourceInfo, type SourceInfo } from "./source";

/** The recall card id of a source, from its vault path: two sources with one file name stay apart. */
export const recallId = (path: string) => `${tagSlug(path.replace(/\.md$/, ""))}.source-recall`;

const asList = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

/**
 * Collect every non-empty Atomic note belonging to this source (spec 1f, settled decisions #12 & #13).
 * Empty notes get none. Notes that already carry `anki-ids` are skipped so re-running Finish never duplicates.
 */
async function collectEligibleAtomicNotes(ctx: Ctx, sourceFile: TFile, content: string): Promise<{
  file: TFile;
  kind: string;
  purpose: CardPurpose | "none";
  h1: string;
  body: string;
  sentence: string;
}[]> {
  const folder = ctx.data.settings.atomicFolder.replace(/\/$/, "") + "/";
  const linkedTargets = new Set(
    parseMarks(content)
      .filter((m) => m.type === "link")
      .map((m) => (m.type === "link" ? m.target.split("#")[0] : "")),
  );
  const lines = content.split("\n");
  const out: { file: TFile; kind: string; purpose: CardPurpose | "none"; h1: string; body: string; sentence: string }[] = [];

  for (const f of ctx.app.vault.getMarkdownFiles()) {
    if (!f.path.startsWith(folder)) continue;
    const fm = ctx.app.metadataCache.getFileCache(f)?.frontmatter ?? {};
    const srcRaw = asList(fm.source).map(String).join(" ");
    const belongs = srcRaw.includes(`[[${sourceFile.basename}`) || linkedTargets.has(f.basename);
    if (!belongs) continue;
    if (Array.isArray(fm["anki-ids"]) && fm["anki-ids"].length > 0) continue;

    const noteText = await ctx.app.vault.read(f);
    if (isEmptyAtomicBody(noteText)) continue; // Untouched empty Atomic notes get no cards (1f).

    const kind = String(fm.kind ?? "definition");
    const tags = asList(fm.tags).map(String);
    const purpose = purposeFor(kind, tags);
    const body = noteText.replace(/^---\n[\s\S]*?\n---\n?/, "");
    const h1 = body.match(/^# (.+)$/m)?.[1]?.trim() ?? f.basename;
    const linkLine = lines.find((l) => l.includes(`[[${f.basename}|`) || l.includes(`[[${f.basename}]]`)) ?? "";
    const sentence = linkLine ? sentenceAround(linkLine, Math.max(0, linkLine.indexOf(`[[${f.basename}`))) : h1;
    out.push({ file: f, kind, purpose, h1, body, sentence });
  }
  return out;
}

/**
 * Draft, code-gate, LLM-judge, and rewrite-once cards for one non-empty Atomic note (spec 1f).
 * Failing cards after the single rewrite are dropped and logged unseen.
 */
async function draftAndCheckCardsForNote(
  ctx: Ctx,
  s: SourceInfo,
  item: { file: TFile; kind: string; purpose: CardPurpose | "none"; h1: string; body: string; sentence: string },
  signal: AbortSignal,
): Promise<{ cards: CardDraft[]; hint: string | null; dropped: number }> {
  const spec = specFor(item.kind);
  if (item.purpose === "none") {
    return { cards: [], hint: `Image Occlusion recommended: occlude the labels in ${item.h1}`, dropped: 0 };
  }
  const purpose = item.purpose;
  const reply = await runCall(
    ctx.agent("strong", signal),
    cardsPrompt({
      noteName: item.file.basename,
      kind: item.kind,
      purpose,
      shapes: spec.shapes,
      h1: item.h1,
      body: item.body,
      sentence: item.sentence,
      sourceTitle: s.title,
      sourceAuthor: s.author,
      contextBrief: ctx.data.briefs[s.file.path],
      missedPicks: (ctx.data.picks[s.file.path] ?? []).slice(-5),
    }),
  );

  const decorate = (c: CardDraft): CardDraft => ({
    ...c,
    purpose,
    notePath: item.file.path,
    noteTitle: item.h1,
    kind: item.kind,
    deck: purpose === "revisit" ? s.revisitDeck : s.deck,
  });

  const gate1 = gateCards(reply.cards.map(decorate), { purpose, notePath: item.file.path, sourceSlug: s.slug, kind: item.kind });
  const failed: { card: CardDraft; reason: string }[] = [...gate1.blocked];
  let passing: CardDraft[] = [];

  // One LLM judge pass (Memory Machines T0-T3 + angle checks) on code-passing cards.
  if (gate1.ok.length) {
    try {
      const verdicts = await runCall(
        ctx.agent("strong", signal),
        cardJudgePrompt({
          cards: gate1.ok,
          noteTitle: item.h1,
          noteBody: item.body,
          kind: item.kind,
          purpose,
          angles: spec.shapes,
          sourceTitle: s.title,
        }),
      );
      const byId = new Map(verdicts.map((v) => [v.id, v]));
      for (const c of gate1.ok) {
        const v = byId.get(c.id);
        if (v && !v.pass) failed.push({ card: c, reason: `${v.tier}: ${v.reason}` });
        else passing.push(c);
      }
    } catch {
      // If judge fails to return valid JSON, fall back to code-gated cards rather than losing all cards.
      passing = [...gate1.ok];
    }
  }

  let dropped = 0;
  // Single rewrite pass for failed cards; still-failing cards are dropped and logged unseen.
  if (failed.length) {
    try {
      const rewritten = await runCall(
        ctx.agent("strong", signal),
        cardRewritePrompt({
          failures: failed,
          noteName: item.file.basename,
          kind: item.kind,
          purpose,
          noteBody: item.body,
          sourceTitle: s.title,
        }),
      );
      const gate2 = gateCards(rewritten.cards.map(decorate), { purpose, notePath: item.file.path, sourceSlug: s.slug, kind: item.kind });
      passing.push(...gate2.ok);
      dropped += gate2.blocked.length + Math.max(0, failed.length - rewritten.cards.length);
      logDropped(item.file.path, gate2.blocked);
    } catch (e) {
      dropped += failed.length;
      logDropped(item.file.path, failed.map((f) => ({ ...f, reason: `${f.reason} (rewrite failed: ${(e as Error).message})` })));
    }
  }
  return { cards: passing, hint: reply.imageOcclusionHint, dropped };
}

/** Spec 1f: a card that still fails after its rewrite is dropped and logged; the reader never sees it. */
function logDropped(notePath: string, cards: { card: CardDraft; reason: string }[]) {
  for (const { card, reason } of cards) console.warn(`anamnesis: dropped card from ${notePath}: ${reason} | ${card.text}${card.extra ? ` | extra: ${card.extra}` : ""}`);
}

/** Choose a valid post-Finish `status` value for the source's Fileclass role. */
function finishedStatusValue(fm: Record<string, unknown>): unknown {
  const classes = fileClassesOf(fm);
  if (classes.includes("reading") || fm.type === "reading") return Array.isArray(fm.status) ? ["read"] : "read";
  if (classes.includes("transcript") || fm.type === "transcript") return Array.isArray(fm.status) ? ["processed"] : "processed";
  // `note` role (e.g. FPCV03) allows: draft, needs-review, done, in-progress, blank, needs-anki, reviewed.
  return Array.isArray(fm.status) ? ["reviewed"] : ["reviewed"];
}

/**
 * Spec 1f Wrap-up:
 * 1) Draft + gate + judge cards for every non-empty Atomic note from this source (empty notes get none).
 * 2) Draft the reading's Revisit recall card (Cloze, due tomorrow, in Revisit subdeck).
 * 3) Show one keep-by-default list for Atomic cards; pushing sends kept cards + the reading's Revisit card.
 */
export async function finishSource(ctx: Ctx, file: TFile) {
  const s = sourceInfo(ctx, file);
  const id = recallId(file.path);
  const old = ctx.data.recall[file.path];
  const content = await ctx.app.vault.read(file);
  const eligibleNotes = await collectEligibleAtomicNotes(ctx, file, content);

  let recallAlreadyExists = false;
  if (old) {
    try {
      recallAlreadyExists = (await findById(ctx.anki, id)).length > 0;
    } catch (e) {
      if (!eligibleNotes.length) {
        ctx.store.upsert({
          id: "finish-err",
          type: "info",
          text: e instanceof AnkiClosedError ? "Anki is closed. Open Anki, then press Finish reading again." : `Recall card not made: ${(e as Error).message}`,
        });
        return;
      }
    }
    if (recallAlreadyExists && !eligibleNotes.length) {
      ctx.store.upsert({ id: "recall-exists", type: "info", text: "This source already has a recall card in Anki." });
      return;
    }
  }

  const work = ctx.busy(`Wrapping up ${s.title}…`);
  let allCards: CardDraft[] = [];
  const hints: { noteTitle: string; hint: string }[] = [];
  let droppedCount = 0;
  let recallInput: RecallInput | null = null;
  let recallRecord: RecallRecord | null = null;
  let recallCard: CardDraft | null = null;

  try {
    for (const item of eligibleNotes) {
      const res = await draftAndCheckCardsForNote(ctx, s, item, work.signal);
      allCards.push(...res.cards);
      if (res.hint) hints.push({ noteTitle: item.h1, hint: res.hint });
      droppedCount += res.dropped;
    }

    if (!recallAlreadyExists) {
      const linked = parseMarks(content).flatMap((m) => (m.type === "link" && m.label ? [m.alias ?? m.target] : []));
      const body = content.replace(/^---\n[\s\S]*?\n---\n/, "").slice(0, 60000);
      const ideas = await runCall(ctx.agent("strong", work.signal), ideaListPrompt({ sourceTitle: s.title, text: body, linkedTerms: linked }));
      recallInput = {
        deck: s.revisitDeck,
        sourceSlug: s.slug,
        sourceTitle: s.title,
        front: `What do you remember from <i>${escapeHtml(s.title)}</i>?<br><br>Recall in your head or on paper, then flip.`,
        back: recallBack(ideas),
        id,
        notePath: file.path,
        vault: ctx.vaultName,
      };
      recallRecord = { sourcePath: file.path, sourceTitle: s.title, noteId: 0, ideas, handledReviewAt: null, done: [] };
      // The reading's Revisit card sits in the same list as the Atomic cards (spec 1f), shown as plain text.
      recallCard = {
        id,
        text: `What do you remember from ${s.title}? {{c1::${ideas.map((i) => i.idea).join(" · ")}}}`,
        extra: "The reading's Revisit card, due tomorrow.",
        purpose: "revisit",
        notePath: file.path,
        noteTitle: s.title,
        kind: "recall",
        deck: s.revisitDeck,
      };
    }
  } catch (e) {
    if (!work.signal.aborted) {
      ctx.store.upsert({ id: "finish-err", type: "info", text: `Wrap-up failed: ${(e as Error).message}` });
    }
    return;
  } finally {
    work.done();
  }

  if (recallCard) allCards = [...allCards, recallCard];
  if (!allCards.length) {
    for (const h of hints) {
      ctx.store.upsert({ id: `hint:${h.noteTitle}`, type: "info", text: `${h.noteTitle}: ${h.hint}` });
    }
    return;
  }

  // Spec 1f: one keep-by-default list, the reading's Revisit card included; a skipped card is gone.
  const reviewId = `wrapup:${file.path}`;
  ctx.store.upsert({
    id: reviewId,
    type: "wrapup-cards",
    sourceTitle: s.title,
    cards: allCards,
    hints,
    droppedCount,
    onPush: (kept) => {
      ctx.store.remove(reviewId);
      const keptRecall = kept.some((c) => c.id === id);
      void pushWrapupSelection(
        ctx,
        file,
        s,
        kept.filter((c) => c.id !== id),
        keptRecall ? recallInput : null,
        keptRecall ? recallRecord : null,
      );
    },
    onCancel: () => ctx.store.remove(reviewId),
  });
}

async function pushWrapupSelection(
  ctx: Ctx,
  file: TFile,
  s: SourceInfo,
  kept: CardDraft[],
  recallInput: RecallInput | null,
  recallRecord: RecallRecord | null,
): Promise<void> {
  // Group kept cards by notePath + deck + purpose + kind so each Atomic note updates its `anki-ids`.
  const byNote = new Map<string, PendingPush>();
  for (const c of kept) {
    const notePath = c.notePath ?? file.path;
    const purpose: CardPurpose = c.purpose ?? "memorize";
    const deck = c.deck ?? (purpose === "revisit" ? s.revisitDeck : s.deck);
    const kind = c.kind ?? "definition";
    const key = `${notePath}|${deck}|${purpose}|${kind}`;
    const existing = byNote.get(key);
    if (existing) existing.cards.push(c);
    else byNote.set(key, { notePath, deck, sourceSlug: s.slug, kind, purpose, cards: [c] });
  }

  const pushedIds: number[] = [];
  const pushing = ctx.busy(`Pushing ${kept.length} card${kept.length === 1 ? "" : "s"} to Anki…`);
  try {
    for (const job of byNote.values()) {
      const ids = await pushJob(ctx, job);
      if (ids) pushedIds.push(...ids);
    }
  } finally {
    pushing.done();
  }

  if (recallInput && recallRecord) {
    await pushRecall(ctx, file, recallInput, recallRecord);
  } else if (pushedIds.length) {
    undoNotice(`Pushed ${pushedIds.length} card${pushedIds.length === 1 ? "" : "s"} to Anki.`, () =>
      undoPush(ctx.anki, pushedIds, undefined, ctx.data.settings.deckRoot).then(() => undefined),
    );
  }
}

/** Push the recall card and mark the source finished with a valid Fileclass status; with Anki closed, queue it. */
async function pushRecall(ctx: Ctx, file: TFile, input: RecallInput, record: RecallRecord): Promise<boolean> {
  let r;
  try {
    r = await pushRecallCard(ctx.anki, input, ctx.data.settings.deckRoot);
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
    fm.status = finishedStatusValue(fm);
  });
  if (ctx.store.header.sourcePath === file.path) ctx.store.setHeader({ finished: true });
  if (r.existed) {
    ctx.store.upsert({ id: "recall-exists", type: "info", text: "This source already has a recall card in Anki." });
    return true;
  }
  undoNotice(`Recall card for ${input.sourceTitle} is in Anki, due tomorrow.`, async () => {
    const { kept } = await undoPush(ctx.anki, [r.noteId], undefined, ctx.data.settings.deckRoot);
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

async function flushRecalls(ctx: Ctx) {
  for (const p of [...ctx.data.pendingRecall]) {
    const file = ctx.app.vault.getAbstractFileByPath(p.sourcePath);
    ctx.data.pendingRecall = ctx.data.pendingRecall.filter((x) => x !== p);
    if (!(file instanceof TFile)) continue;
    if (!(await pushRecall(ctx, file, p.input, p.record))) return;
  }
  await ctx.save();
}

export async function flushWaiting(ctx: Ctx) {
  await flushPending(ctx);
  await flushRecalls(ctx);
}

let reading: Promise<StatsSnapshot | null> | null = null;

export async function checkStats(ctx: Ctx, force = false): Promise<StatsSnapshot | null> {
  const day = ankiDay();
  if (!force && ctx.data.statsDay === day && ctx.stats) return ctx.stats;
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
  const weak = !!rc?.grade && rc.grade <= 2;
  return statusLine(merged, weak ? ideasLeft(ctx, file.path) : 0);
}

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
      onConfirm: (chosen) => void confirmIdeas(ctx, path, chosen).then(finish),
      onSkip: (idea) => finish([idea.term]),
    });
  }
}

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

/** A Memorize card with 2+ lapses: offer one card from another angle, once per card; the old card is never touched. */
async function offerNewAngles(ctx: Ctx, weak: WeakCard[]) {
  const notesOffered = new Set<string>();
  const root = ctx.data.settings.deckRoot || "Anamnesis";
  for (const w of weak) {
    if (ctx.data.offeredWeak.includes(w.ankiId)) continue;
    const noteSlug = w.ankiId.split(".")[0];
    if (notesOffered.has(noteSlug)) continue;
    const note = ctx.app.vault
      .getMarkdownFiles()
      .find((f) => f.path.startsWith(ctx.data.settings.atomicFolder + "/") && cardId(f.basename, "x").startsWith(noteSlug + "."));
    const kind = normalizeKind(w.kind);
    if (!note || !kind) continue;
    const fm = ctx.app.metadataCache.getFileCache(note)?.frontmatter ?? {};
    const existing: string[] = Array.isArray(fm["anki-ids"]) ? fm["anki-ids"] : [];
    notesOffered.add(noteSlug);
    const body = (await ctx.app.vault.read(note)).replace(/^---\n[\s\S]*?\n---\n/, "");
    const work = ctx.busy(`New angle for ${note.basename}…`);
    try {
      const p = newAnglePrompt({ noteName: note.basename, kind, body, existingCards: existing, lensOrder: ["contrast", "new case", "cause", "significance"] });
      const reply = await runCall(ctx.agent("strong", work.signal), p);
      const id = `${noteSlug}.${reply.lens.replace(/\s+/g, "-")}-n`;
      const gateOpts = { maxCards: 1, purpose: "memorize" as const, sourceSlug: w.sourceSlug, kind };
      let gate = gateCards([{ ...reply.card, id }], gateOpts);
      if (!gate.ok.length) {
        // Spec 1f: a card that fails the code gate is rewritten once, then dropped and logged.
        const rewrite = await runCall(
          ctx.agent("strong", work.signal),
          cardRewritePrompt({ failures: gate.blocked, noteName: note.basename, kind, purpose: "memorize", noteBody: body, sourceTitle: w.sourceSlug }),
        );
        gate = gateCards(rewrite.cards.slice(0, 1).map((c) => ({ ...c, id })), gateOpts);
      }
      ctx.data.offeredWeak.push(w.ankiId);
      await ctx.save();
      if (!gate.ok.length) {
        logDropped(note.path, gate.blocked);
        continue;
      }
      const card = gate.ok[0];
      const itemId = `angle:${w.ankiId}`;
      const deck = w.deckName && isAnamnesisDeck(w.deckName, root) ? w.deckName : sourceInfo(ctx, note).deck;
      ctx.store.upsert({
        id: itemId,
        type: "new-angle",
        noteName: note.basename,
        card,
        onConfirm: () => {
          ctx.store.remove(itemId);
          void pushCards(ctx.anki, gate.ok, { deck, sourceSlug: w.sourceSlug, kind, purpose: "memorize", notePath: note.path }, ctx.vaultName, root).then(async (r) => {
            if (!r.added.length) return;
            const ids = r.added.map((a) => a.noteId);
            await ctx.app.fileManager.processFrontMatter(note, (f) => {
              const now: unknown[] = Array.isArray(f["anki-ids"]) ? f["anki-ids"] : [];
              f["anki-ids"] = [...new Set([...now, ...r.added.map((a) => a.id)])];
            });
            undoNotice(`Added a new card for ${note.basename}.`, () => undoPush(ctx.anki, ids, undefined, root).then(() => undefined));
          });
        },
        onSkip: () => ctx.store.remove(id),
      });
    } catch {
      notesOffered.delete(noteSlug);
    } finally {
      work.done();
    }
  }
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
