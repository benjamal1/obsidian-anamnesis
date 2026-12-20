import type { Kind, TitleParts } from "../types";

const CLEAN = (s: string) => s.replace(/\s+/g, " ").trim();

/** Extract candidate author tokens (full names and surnames) from a source's author string. */
export function authorTokens(sourceAuthor: string): string[] {
  if (!sourceAuthor.trim()) return [];
  const names = sourceAuthor
    .split(/[,;&]|\band\b/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  const tokens = new Set<string>();
  for (const name of names) {
    tokens.add(name.toLowerCase());
    const parts = name.split(/\s+/).filter((p) => p.length >= 3);
    const surname = parts[parts.length - 1];
    if (surname) tokens.add(surname.toLowerCase());
  }
  return [...tokens];
}

/** True when `context` is or names the source author (disallowed except for `argument` and `person`). */
export function isAuthorContext(context: string, sourceAuthor: string): boolean {
  const c = CLEAN(context).toLowerCase().replace(/^['"‘’]+|['"‘’]+$/g, "");
  if (!c) return false;
  const tokens = authorTokens(sourceAuthor);
  return tokens.some((tok) => {
    if (c === tok || c === `${tok}'s` || c === `${tok}’s`) return true;
    const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}(?:'s|’s)?\\b`, "i").test(c);
  });
}

function sanitizeContext(kind: Kind, context: string, sourceAuthor: string): string {
  const c = CLEAN(context).replace(/^[-–—:\s]+/, "").trim();
  if (!c) return "";
  if (kind !== "argument" && kind !== "person" && isAuthorContext(c, sourceAuthor)) return "";
  return c;
}

function stripAuthorSuffix(title: string, kind: Kind, sourceAuthor: string): string {
  if (kind === "argument" || kind === "person") return title;
  const idx = title.lastIndexOf(" - ");
  if (idx < 0) return title;
  const suffix = title.slice(idx + 3);
  if (isAuthorContext(suffix, sourceAuthor)) return title.slice(0, idx).trim();
  return title;
}

const FORMULA_KEYWORDS = /\b(law|formula|equation|theorem|rule|identity|principle|relation)\b/i;

/**
 * Deterministically assemble an Atomic note's H1 title from model-supplied parts (decided 2026-12-20).
 * Enforces every kind's pattern in code and rejects the author's name as work context except for `argument` and `person`.
 */
export function assembleTitle(kind: Kind, raw: TitleParts, sourceAuthor = ""): string {
  const subject = CLEAN(raw.subject).replace(/[.!]+$/, "");
  const second = CLEAN(raw.secondSubject).replace(/[.!?]+$/, "");
  const concept = CLEAN(raw.concept).replace(/[.!?]+$/, "");
  const person = CLEAN(raw.person).replace(/[.!?]+$/, "");
  const ctx = sanitizeContext(kind, raw.context, sourceAuthor);
  const withCtx = (base: string) => (ctx && !base.toLowerCase().includes(ctx.toLowerCase()) ? `${base} - ${ctx}` : base);

  let title = "";
  switch (kind) {
    case "definition":
      title = withCtx(subject);
      break;
    case "claim":
      title = withCtx(subject);
      break;
    case "argument": {
      const who = person || CLEAN(raw.context) || sourceAuthor.split(",")[0]?.trim().split(/\s+/).pop() || "";
      const base = subject.replace(/\s*-\s*[^-]+$/, "").trim() || subject;
      title = who ? `${base} - ${who}` : base;
      break;
    }
    case "procedure": {
      const stripped = subject.replace(/^how to\s+/i, "");
      title = withCtx(`How to ${stripped}`);
      break;
    }
    case "comparison": {
      let base = subject;
      if (!/\bvs\.?\b/i.test(base)) {
        base = second ? `${subject} vs ${second}` : `${subject} vs Alternative`;
      } else {
        base = base.replace(/\bvs\.?\b/gi, "vs");
      }
      title = withCtx(base);
      break;
    }
    case "example": {
      let base = subject;
      if (!/\bas\b/i.test(base)) {
        base = concept ? `${subject} as ${concept}` : `${subject} as Example`;
      }
      title = withCtx(base);
      break;
    }
    case "formula": {
      const base = FORMULA_KEYWORDS.test(subject) ? subject : `${subject} Formula`;
      title = withCtx(base);
      break;
    }
    case "diagram": {
      const base = /\bdiagram$/i.test(subject) ? subject : `${subject} Diagram`;
      title = withCtx(base);
      break;
    }
    case "question": {
      const stem = subject.replace(/\?+$/, "").trim();
      title = `${stem}?`;
      break;
    }
    case "person": {
      const who = person || subject.split(" - ")[0].trim();
      const role = subject.includes(" - ") ? subject.split(" - ").slice(1).join(" - ").trim() : (ctx || (person ? subject : ""));
      title = role && role.toLowerCase() !== who.toLowerCase() ? `${who} - ${role}` : `${who} - Key Figure`;
      break;
    }
    case "thoughts": {
      const stripped = subject.replace(/^thoughts on\s+/i, "");
      title = withCtx(`Thoughts on ${stripped}`);
      break;
    }
  }

  return stripAuthorSuffix(CLEAN(title), kind, sourceAuthor);
}

/** Deterministic pattern check across all 11 kinds (Success Criterion 2). */
export function checkTitlePattern(kind: Kind, title: string, sourceAuthor = ""): { ok: boolean; reason?: string } {
  const t = CLEAN(title);
  if (!t) return { ok: false, reason: "title is empty" };
  const words = t.split(/\s+/).filter((w) => w !== "-");
  if (words.length < 2 && kind !== "definition") return { ok: false, reason: "title is too short" };

  if (kind !== "argument" && kind !== "person") {
    const idx = t.lastIndexOf(" - ");
    if (idx >= 0 && isAuthorContext(t.slice(idx + 3), sourceAuthor)) {
      return { ok: false, reason: `author name "${t.slice(idx + 3)}" is not allowed as context for ${kind}` };
    }
  }

  switch (kind) {
    case "question":
      return t.endsWith("?") ? { ok: true } : { ok: false, reason: "question title must end with ?" };
    case "procedure":
      return /^How to\s+\S/.test(t) ? { ok: true } : { ok: false, reason: 'procedure title must start with "How to"' };
    case "example":
      return /\S+\s+as\s+\S+/i.test(t) ? { ok: true } : { ok: false, reason: 'example title must match "<case> as <concept>"' };
    case "comparison":
      return /\S+\s+vs\s+\S+/i.test(t) ? { ok: true } : { ok: false, reason: 'comparison title must match "A vs B"' };
    case "argument":
      return /\S+\s+-\s+\S+/.test(t) ? { ok: true } : { ok: false, reason: 'argument title must include " - <person>"' };
    case "person":
      return /\S+\s+-\s+\S+/.test(t) ? { ok: true } : { ok: false, reason: 'person title must include " - <role/context>"' };
    case "diagram":
      return /\bDiagram(?:\s+-\s+.+)?$/i.test(t) ? { ok: true } : { ok: false, reason: 'diagram title must include "Diagram"' };
    case "thoughts":
      return /^Thoughts on\s+\S/.test(t) ? { ok: true } : { ok: false, reason: 'thoughts title must start with "Thoughts on"' };
    case "formula":
      return FORMULA_KEYWORDS.test(t) ? { ok: true } : { ok: false, reason: 'formula title must name the law/formula' };
    case "definition":
    case "claim":
      return { ok: true };
  }
}
