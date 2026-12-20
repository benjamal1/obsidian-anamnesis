import type { CardDraft, CardPurpose, PushContext, PushResult } from "../types";
import { AnkiError, type AnkiCall } from "./connect";
import { ANAMNESIS_DECK, GuardError, hasAnamnesisTag, isAnamnesisDeck } from "./guard";

export const ID_TAG_PREFIX = "anki-id::";
export const RECALL_TAG = "anamnesis::recall";
export const REVISIT_TAG = "anamnesis::revisit";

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

export function anamnesisTags(sourceSlug: string, kind: string, id: string, purpose?: CardPurpose): string[] {
  const tags = ["anamnesis", `anamnesis::src::${sourceSlug}`, `anamnesis::kind::${kind}`, `${ID_TAG_PREFIX}${id}`];
  if (purpose === "revisit") tags.push(REVISIT_TAG);
  return tags;
}

interface DeckConfig {
  id?: number;
  name?: string;
  desiredRetention?: number;
}

/** The preset named `name` that a deck under the root already uses, so every course shares one preset per purpose. */
async function findPreset(call: AnkiCall, root: string, name: string): Promise<DeckConfig | null> {
  const decks = (await call<string[]>("deckNames")).filter((d) => d === root || d.startsWith(`${root}::`));
  for (const deck of decks) {
    const cfg = await call<DeckConfig | null>("getDeckConfig", { deck });
    if (cfg?.name === name) return cfg;
  }
  return null;
}

/**
 * Ensure an Anamnesis deck uses the shared preset for its purpose (spec 1f), creating it once:
 * - Memorize: `<root> Memorize`, desiredRetention 0.90
 * - Revisit:  `<root> Revisit`,  desiredRetention 0.75
 * Never touches non-Anamnesis presets or decks (enforced by guard.ts).
 */
export async function ensureDeckPreset(
  call: AnkiCall,
  deck: string,
  purpose: CardPurpose,
  deckRoot = ANAMNESIS_DECK,
): Promise<void> {
  await call("createDeck", { deck });
  const root = deckRoot.replace(/:+$/, "") || ANAMNESIS_DECK;
  const presetName = `${root} ${purpose === "revisit" ? "Revisit" : "Memorize"}`;
  const targetRetention = purpose === "revisit" ? 0.75 : 0.9;
  try {
    const current = await call<DeckConfig | null>("getDeckConfig", { deck });
    if (!current || typeof current !== "object") return;
    let preset = current.name === presetName ? current : await findPreset(call, root, presetName);
    if (preset?.id !== undefined && preset.id !== current.id) {
      await call("setDeckConfigId", { decks: [deck], configId: preset.id });
    } else if (!preset) {
      const clonedId = await call<number | false>("cloneDeckConfigId", { name: presetName, cloneFrom: current.id ?? 1 });
      if (!clonedId) return;
      await call("setDeckConfigId", { decks: [deck], configId: clonedId });
      preset = await call<DeckConfig | null>("getDeckConfig", { deck });
    }
    if (preset && preset.desiredRetention !== targetRetention) {
      await call("saveDeckConfig", { config: { ...preset, name: presetName, desiredRetention: targetRetention } });
    }
  } catch {
    // Gracefully skip preset configuration if Anki version or test fake lacks deck-config actions.
  }
}

export async function findById(call: AnkiCall, id: string): Promise<number[]> {
  const ids = await call<number[]>("findNotes", { query: `"tag:${ID_TAG_PREFIX}${id.replace(/_/g, "\\_")}"` });
  if (!ids.length) return ids;
  const notes = await call<NoteInfo[]>("notesInfo", { notes: ids });
  return notes.filter((n) => n.noteId !== undefined && hasAnamnesisTag(n.tags)).map((n) => n.noteId as number);
}

export async function pushCards(
  call: AnkiCall,
  cards: CardDraft[],
  ctx: PushContext,
  vault?: string,
  deckRoot = ANAMNESIS_DECK,
): Promise<PushResult> {
  const result: PushResult = { added: [], exists: [], failed: [] };
  const purpose: CardPurpose = ctx.purpose ?? "memorize";
  await ensureDeckPreset(call, ctx.deck, purpose, deckRoot);
  const fresh: CardDraft[] = [];
  for (const card of cards) {
    if ((await findById(call, card.id)).length) result.exists.push(card.id);
    else fresh.push(card);
  }
  if (!fresh.length) return result;
  const link = ctx.notePath && vault ? obsidianLink(vault, ctx.notePath) : "";
  const notes = fresh.map((card) => {
    const cardLink = card.notePath && vault ? obsidianLink(vault, card.notePath) : link;
    return {
      deckName: ctx.deck,
      modelName: "Cloze",
      fields: { Text: ankiHtml(card.text), "Back Extra": [ankiHtml(card.extra), cardLink].filter(Boolean).join("<br>") },
      tags: anamnesisTags(ctx.sourceSlug, ctx.kind, card.id, card.purpose ?? purpose),
      options: NEW_NOTE_OPTIONS,
    };
  });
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
  notePath?: string;
  vault?: string;
}

/**
 * Adds the source's next-day Revisit recall card as a Cloze note (spec 1f: every card is a Cloze note
 * linking back to its Obsidian note) in the Revisit subdeck with the Revisit preset, due tomorrow.
 */
export async function pushRecallCard(
  call: AnkiCall,
  input: RecallInput,
  deckRoot = ANAMNESIS_DECK,
): Promise<{ noteId: number; cardIds: number[]; existed: boolean }> {
  const [existing] = await findById(call, input.id);
  if (existing) {
    const [note] = await call<NoteInfo[]>("notesInfo", { notes: [existing] });
    await scheduleTomorrow(call, note.cards);
    return { noteId: existing, cardIds: note.cards, existed: true };
  }
  await ensureDeckPreset(call, input.deck, "revisit", deckRoot);
  const [base, ...rest] = anamnesisTags(input.sourceSlug, "recall", input.id, "revisit");
  const frontHtml = ankiHtml(input.front || `What do you remember from ${input.sourceTitle.replace(/\?$/, "")}?`);
  const backHtml = ankiHtml(input.back).replace(/\{\{|\}\}/g, (m) => (m === "{{" ? "&#123;&#123;" : "&#125;&#125;"));
  const link = input.notePath && input.vault ? obsidianLink(input.vault, input.notePath) : "";
  const noteId = await call<number>("addNote", {
    note: {
      deckName: input.deck,
      modelName: "Cloze",
      fields: {
        Text: `${frontHtml}<br><br>{{c1::${backHtml}}}`,
        "Back Extra": link,
      },
      tags: [base, RECALL_TAG, ...rest],
      options: { ...NEW_NOTE_OPTIONS, allowDuplicate: true },
    },
  });
  const cardIds = await call<number[]>("findCards", { query: `nid:${noteId}` });
  await scheduleTomorrow(call, cardIds);
  return { noteId, cardIds, existed: false };
}

async function scheduleTomorrow(call: AnkiCall, cardIds: number[]) {
  const cards = await call<CardReps[]>("cardsInfo", { cards: cardIds });
  const fresh = cards.filter((c) => c.reps === 0 && c.queue === 0 && c.cardId !== undefined).map((c) => c.cardId as number);
  if (!fresh.length) return;
  if ((await call<boolean>("setDueDate", { cards: fresh, days: "1!" })) !== true)
    throw new AnkiError("setDueDate", "Anki did not schedule the recall card.");
}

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

async function studiedNotes(call: AnkiCall, notes: NoteInfo[], deckRoot = ANAMNESIS_DECK): Promise<Set<number>> {
  const cards = await call<CardReps[]>("cardsInfo", { cards: notes.flatMap((n) => n.cards) });
  return new Set(
    cards.filter((c) => c.reps > 0 || (c.deckName !== undefined && !isAnamnesisDeck(c.deckName, deckRoot))).map((c) => c.note),
  );
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function undoPush(
  call: AnkiCall,
  noteIds: number[],
  retry: RetryOptions = RETRY,
  deckRoot = ANAMNESIS_DECK,
): Promise<{ deleted: number[]; kept: number[] }> {
  if (!noteIds.length) return { deleted: [], kept: [] };
  const found = (await call<NoteInfo[]>("notesInfo", { notes: noteIds })).filter((n) => n.noteId !== undefined);
  const studied = await studiedNotes(call, found, deckRoot);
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
          kept.push(id);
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

export async function updateIfUnstudied(
  call: AnkiCall,
  noteId: number,
  fields: Record<string, string>,
  deckRoot = ANAMNESIS_DECK,
): Promise<"updated" | "kept-studied" | "missing"> {
  const [note] = await call<NoteInfo[]>("notesInfo", { notes: [noteId] });
  if (note.noteId === undefined) return "missing";
  if ((await studiedNotes(call, [note], deckRoot)).size) return "kept-studied";
  const html = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, ankiHtml(v)]));
  await call("updateNoteFields", { note: { id: noteId, fields: html } });
  return "updated";
}
