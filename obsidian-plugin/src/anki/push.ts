import type { CardDraft, PushContext, PushResult } from "../types";
import { AnkiError, type AnkiCall } from "./connect";
import { GuardError, hasAnamnesisTag, isAnamnesisDeck } from "./guard";

export const ID_TAG_PREFIX = "anki-id::";
export const RECALL_TAG = "anamnesis::recall";

interface NoteInfo {
  noteId?: number;
  tags: string[];
  cards: number[];
}
interface CardReps {
  cardId?: number;
  note: number;
  reps: number;
  queue?: number;
  deckName?: string;
}

const ALLOWED_TAG = /<\/?(?:br|b|i|code|ol|ul|li)\s*\/?>|<a\s[^<>]*>|<\/a>/gi;
const BARE_AMP = /&(?![a-z][a-z0-9]*;|#\d+;|#x[0-9a-f]+;)/gi;
const NEW_NOTE_OPTIONS = { allowDuplicate: false, duplicateScope: "deck" };

const escapeText = (s: string) => s.replace(BARE_AMP, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Card text as Anki HTML: bare `<`, `>`, `&` escaped, allowed tags kept, line breaks as `<br>`. Idempotent. */
export function ankiHtml(value: string): string {
  let out = "";
  let last = 0;
  for (const m of value.matchAll(ALLOWED_TAG)) {
    out += escapeText(value.slice(last, m.index)) + m[0];
    last = (m.index ?? 0) + m[0].length;
  }
  return (out + escapeText(value.slice(last))).replace(/\r?\n/g, "<br>");
}

export function obsidianLink(vault: string, notePath: string): string {
  return `<a href="obsidian://open?vault=${encodeURIComponent(vault)}&amp;file=${encodeURIComponent(notePath)}">note</a>`;
}

export function anamnesisTags(sourceSlug: string, kind: string, id: string): string[] {
  return ["anamnesis", `anamnesis::src::${sourceSlug}`, `anamnesis::kind::${kind}`, `${ID_TAG_PREFIX}${id}`];
}

/**
 * Anamnesis note ids carrying `anki-id::<id>`. `_` is a wildcard in Anki search, so it is escaped.
 * A note without the exact `anamnesis` tag is not ours, even with a matching id tag.
 */
export async function findById(call: AnkiCall, id: string): Promise<number[]> {
  const ids = await call<number[]>("findNotes", { query: `"tag:${ID_TAG_PREFIX}${id.replace(/_/g, "\\_")}"` });
  if (!ids.length) return ids;
  const notes = await call<NoteInfo[]>("notesInfo", { notes: ids });
  return notes.filter((n) => n.noteId !== undefined && hasAnamnesisTag(n.tags)).map((n) => n.noteId as number);
}

export async function pushCards(call: AnkiCall, cards: CardDraft[], ctx: PushContext, vault?: string): Promise<PushResult> {
  const result: PushResult = { added: [], exists: [], failed: [] };
  await call("createDeck", { deck: ctx.deck });
  const fresh: CardDraft[] = [];
  for (const card of cards) {
    if ((await findById(call, card.id)).length) result.exists.push(card.id);
    else fresh.push(card);
  }
  if (!fresh.length) return result;
  const link = ctx.notePath && vault ? obsidianLink(vault, ctx.notePath) : "";
  const notes = fresh.map((card) => ({
    deckName: ctx.deck,
    modelName: "Cloze",
    fields: { Text: ankiHtml(card.text), "Back Extra": [ankiHtml(card.extra), link].filter(Boolean).join("<br>") },
    tags: anamnesisTags(ctx.sourceSlug, ctx.kind, card.id),
    options: NEW_NOTE_OPTIONS,
  }));
  const checks = await call<{ canAdd: boolean; error?: string }[]>("canAddNotesWithErrorDetail", { notes });
  const addable = fresh.map((card, i) => ({ card, note: notes[i], check: checks[i] })).filter(({ card, check }) => {
    if (!check.canAdd) result.failed.push({ id: card.id, reason: check.error ?? "Anki cannot add this note." });
    return check.canAdd;
  });
  if (!addable.length) return result;
  const noteIds = await call<(number | null)[]>("addNotes", { notes: addable.map((a) => a.note) });
  addable.forEach(({ card }, i) => {
    const noteId = noteIds[i];
    if (noteId) result.added.push({ id: card.id, noteId });
    else result.failed.push({ id: card.id, reason: "Anki returned no note id." });
  });
  return result;
}

export interface RecallInput {
  deck: string;
  sourceSlug: string;
  sourceTitle: string;
  front: string; // "" asks the default "What do you remember from <title>?"
  back: string;
  id: string;
}

/**
 * Adds the source recall card (Basic) and makes it due tomorrow. An existing card keeps its text; if an
 * earlier try added it but could not schedule it, it is scheduled now while still new.
 */
export async function pushRecallCard(
  call: AnkiCall,
  input: RecallInput,
): Promise<{ noteId: number; cardIds: number[]; existed: boolean }> {
  const [existing] = await findById(call, input.id);
  if (existing) {
    const [note] = await call<NoteInfo[]>("notesInfo", { notes: [existing] });
    await scheduleTomorrow(call, note.cards);
    return { noteId: existing, cardIds: note.cards, existed: true };
  }
  await call("createDeck", { deck: input.deck });
  const [base, ...rest] = anamnesisTags(input.sourceSlug, "recall", input.id);
  const noteId = await call<number>("addNote", {
    note: {
      deckName: input.deck,
      modelName: "Basic",
      fields: {
        Front: ankiHtml(input.front || `What do you remember from ${input.sourceTitle.replace(/\?$/, "")}?`),
        Back: ankiHtml(input.back),
      },
      tags: [base, RECALL_TAG, ...rest],
      // Two sources may share a title; the anki-id tag, not the front text, keeps one card per source.
      options: { ...NEW_NOTE_OPTIONS, allowDuplicate: true },
    },
  });
  const cardIds = await call<number[]>("findCards", { query: `nid:${noteId}` });
  await scheduleTomorrow(call, cardIds);
  return { noteId, cardIds, existed: false };
}

/** Makes still-new cards due tomorrow. Throws when Anki does not confirm it, so the caller retries. */
async function scheduleTomorrow(call: AnkiCall, cardIds: number[]) {
  const cards = await call<CardReps[]>("cardsInfo", { cards: cardIds });
  const fresh = cards.filter((c) => c.reps === 0 && c.queue === 0 && c.cardId !== undefined).map((c) => c.cardId as number);
  if (!fresh.length) return;
  if ((await call<boolean>("setDueDate", { cards: fresh, days: "1!" })) !== true) throw new AnkiError("setDueDate", "Anki did not schedule the recall card.");
}

/** Anki kept refusing to delete, most often because its Browse window has the note open. */
export class AnkiBusyError extends Error {
  constructor() {
    super("Anki would not delete the card. Close Anki's Browse window, then press Undo again.");
    this.name = "AnkiBusyError";
  }
}

export interface RetryOptions {
  tries: number;
  waitMs: number;
}
const RETRY: RetryOptions = { tries: 5, waitMs: 2000 };

/** Notes with a studied card, or a card the reader moved out of the Anamnesis deck: never ours to change. */
async function studiedNotes(call: AnkiCall, notes: NoteInfo[]): Promise<Set<number>> {
  const cards = await call<CardReps[]>("cardsInfo", { cards: notes.flatMap((n) => n.cards) });
  return new Set(cards.filter((c) => c.reps > 0 || (c.deckName !== undefined && !isAnamnesisDeck(c.deckName))).map((c) => c.note));
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Deletes the pushed notes nobody has studied yet. Studied, moved, or foreign notes are kept; missing ones
 * are skipped. Each note is deleted alone right after the guard re-reads its cards, so a review that lands
 * between the check and the delete is caught unless it falls inside that one request (Anki has no
 * transactions). A delete Anki refuses (its Browse window holds the note) is retried, then AnkiBusyError.
 */
export async function undoPush(call: AnkiCall, noteIds: number[], retry: RetryOptions = RETRY): Promise<{ deleted: number[]; kept: number[] }> {
  if (!noteIds.length) return { deleted: [], kept: [] };
  const found = (await call<NoteInfo[]>("notesInfo", { notes: noteIds })).filter((n) => n.noteId !== undefined);
  const studied = await studiedNotes(call, found);
  const deleted: number[] = [];
  const kept: number[] = [];
  for (const note of found) {
    const id = note.noteId as number;
    if (studied.has(id) || !hasAnamnesisTag(note.tags)) {
      kept.push(id);
      continue;
    }
    for (let attempt = 1; ; attempt++) {
      try {
        await call("deleteNotes", { notes: [id] });
        deleted.push(id);
        break;
      } catch (e) {
        if (e instanceof GuardError) {
          kept.push(id); // studied or moved since the first check
          break;
        }
        if (!(e instanceof AnkiError)) throw e;
        if (attempt >= retry.tries) throw new AnkiBusyError();
        await wait(retry.waitMs);
      }
    }
  }
  return { deleted, kept };
}

/** Rewrites a note's fields only while none of its cards has been studied. */
export async function updateIfUnstudied(
  call: AnkiCall,
  noteId: number,
  fields: Record<string, string>,
): Promise<"updated" | "kept-studied" | "missing"> {
  const [note] = await call<NoteInfo[]>("notesInfo", { notes: [noteId] });
  if (note.noteId === undefined) return "missing";
  if ((await studiedNotes(call, [note])).size) return "kept-studied";
  const html = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, ankiHtml(v)]));
  await call("updateNoteFields", { note: { id: noteId, fields: html } });
  return "updated";
}
