import { Notice, TFile } from "obsidian";
import { classPickPrompt, propertyGuessPrompt, readingBriefPrompt } from "../agent/prompts";
import { runCall, runStream } from "../agent/run";
import {
  bindingFor,
  deckFor,
  defaultDepth,
  FAMILY_CLASSES,
  fileClassesOf,
  guessFieldsFor,
  inferClassesByRules,
  orderFileClasses,
  revisitDeckFor,
  ROLE_CLASSES,
  sourceExactFill,
} from "../core/frontmatter";
import { parseMarks } from "../core/marks";
import { tagSlug } from "../core/slug";
import type { Depth } from "../types";
import { todayIso, type Ctx } from "./ctx";

export interface SourceInfo {
  file: TFile;
  title: string;
  author: string;
  deck: string;
  revisitDeck: string;
  slug: string;
  fm: Record<string, unknown>;
  fileClasses: string[];
  tags: string[];
}

const SOURCE_ROLES = new Set<string>(ROLE_CLASSES.filter((r) => r !== "atomic"));

const asList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String).filter(Boolean) : typeof v === "string" && v ? [v] : [];

export function isSourceNote(ctx: Ctx, file: TFile | null): file is TFile {
  if (!file || file.extension !== "md") return false;
  if (file.path.startsWith(ctx.data.settings.atomicFolder + "/")) return false;
  if (file.path.includes("/Templates/") || file.path.startsWith("Templates/")) return false;
  const fm = ctx.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
  const classes = fileClassesOf(fm);
  if (classes.includes("atomic") || fm.subtype === "atomic") return false;
  if (classes.some((c) => SOURCE_ROLES.has(c))) return true;
  return ["reading", "note", "transcript"].includes(String(fm.type ?? ""));
}

export function sourceInfo(ctx: Ctx, file: TFile): SourceInfo {
  const cache = ctx.app.metadataCache.getFileCache(file);
  const fm = { ...(cache?.frontmatter ?? {}) } as Record<string, unknown>;
  const h1 = cache?.headings?.find((h) => h.level === 1)?.heading;
  const tags = asList(fm.tags);
  const root = ctx.data.settings.deckRoot || "Anamnesis";
  return {
    file,
    title: h1 ?? file.basename,
    author: [...asList(fm.authors), ...asList(fm.speakers), ...asList(fm.channel)].join(", "),
    deck: deckFor(fm, tags, root),
    revisitDeck: revisitDeckFor(fm, tags, root),
    slug: tagSlug(file.basename),
    fm,
    fileClasses: fileClassesOf(fm),
    tags,
  };
}

export function depthOf(ctx: Ctx, s: SourceInfo): Depth {
  return ctx.data.depth[s.file.path] ?? defaultDepth(s.fm);
}

/**
 * Spec 1b: Fill properties on a note.
 * 1) Fill known facts at once (title, date, note-author, source from first URL).
 * 2) Pick classes: rules first, then decision model on first 500 chars if needed.
 * 3) Write ordered fileClass list (role first, then family classes, then extras; no global).
 * 4) One LLM call fills remaining empty fields via Fileclass setValue (blank if text has no answer).
 */
export async function fillSourceProperties(
  ctx: Ctx,
  file: TFile,
  content: string,
  opts: { explicit?: boolean } = {},
): Promise<void> {
  const s = sourceInfo(ctx, file);
  const body = content.replace(/^---\n[\s\S]*?\n---\n?/, "");
  const h1 = body.match(/^# (.+)$/m)?.[1] ?? null;
  const firstUrl = content.match(/https?:\/\/[^\s)>\]]+/)?.[0] ?? null;
  const hasLabel = parseMarks(content).some((m) => m.type === "link" && m.label !== null);
  const classDir = classFolder(ctx);
  const classExists = (name: string) => !!ctx.app.vault.getAbstractFileByPath(`${classDir}${name}.md`);
  const api = fileclassApi(ctx);

  // Step 1: Fill known facts at once
  const exact = sourceExactFill({ basename: file.basename, h1, fm: s.fm, today: todayIso(), firstUrl, hasLabel });

  // Step 2: Pick classes (rules first, then decision model on 500 chars if explicit or missing role)
  const rules = inferClassesByRules({ basename: file.basename, firstUrl, body, fm: s.fm });
  let role = rules.role;
  let families = [...rules.families];

  const needClassPick = !role || (opts.explicit && !families.length);
  if (needClassPick && (opts.explicit || !ctx.data.askedProps[file.path])) {
    const work = ctx.busy(`Picking classes for ${file.basename}…`);
    try {
      const roles = ROLE_CLASSES.filter((c) => classExists(c) || c === "reading" || c === "note" || c === "transcript");
      const fams = FAMILY_CLASSES.filter((c) => classExists(c));
      const pick = await runCall(
        ctx.agent("decision", work.signal),
        classPickPrompt({
          basename: file.basename,
          head500: body.slice(0, 500),
          allowedRoles: roles.length ? roles : ROLE_CLASSES,
          allowedFamilies: fams.length ? fams : FAMILY_CLASSES,
          knownRole: role,
          knownFamilies: families,
        }),
      );
      role = pick.role;
      families = pick.families;
    } catch (e) {
      if (!work.signal.aborted && opts.explicit) {
        ctx.store.upsert({ id: `cls-err:${file.path}`, type: "info", text: `Could not pick classes: ${(e as Error).message}` });
      }
    } finally {
      work.done();
    }
  }

  // Step 3: Write ordered fileClass list + exact facts
  const existingExtras = s.fileClasses.filter((c) => !ROLE_CLASSES.includes(c as never) && !FAMILY_CLASSES.includes(c as never) && c !== "global");
  const computedStack = role ? orderFileClasses([role, ...families, ...existingExtras]) : bindingFor(s.fm, classExists);
  const currentStack = s.fileClasses;
  const stackChanged =
    !!computedStack &&
    (currentStack.includes("global") ||
      computedStack.length !== currentStack.length ||
      computedStack.some((c, i) => c !== currentStack[i]));

  const fill = { ...(stackChanged && computedStack ? { fileClass: computedStack } : {}), ...exact };
  if (Object.keys(fill).length) {
    await ctx.app.fileManager.processFrontMatter(file, (fm) => Object.assign(fm, fill));
    await waitForCache(ctx, file);
    await api?.insertMissing?.(file.path);
    await waitForCache(ctx, file);
  }

  const activeClasses = computedStack ?? currentStack;
  if (!opts.explicit && ctx.data.askedProps[file.path]) return;
  const fields = guessFieldsFor(activeClasses, { ...s.fm, ...fill });
  if (!fields.length) return;
  ctx.data.askedProps[file.path] = true;
  await ctx.save();

  const spec = await Promise.all(
    fields.map(async (name) => {
      const allowed = await api?.allowedValues?.(file.path, name);
      return { name, allowed: Array.isArray(allowed) && allowed.length ? allowed.map(String) : null };
    }),
  );
  const types = new Map(((await api?.getFields?.(file.path)) ?? []).map((f) => [f.name, f.type]));
  const work = ctx.busy(`Filling ${fields.join(", ")} for ${file.basename}…`);
  try {
    const p = propertyGuessPrompt({ basename: file.basename, fields: spec, head: body.slice(0, 6000) });
    const reply = await runCall(ctx.agent("fast", work.signal), p);
    const guesses = reply.guesses.filter((g) => (Array.isArray(g.value) ? g.value.length : String(g.value).trim()));
    if (!guesses.length) return;

    // Step 4: Write validated values directly through Fileclass setValue (1b: LLM fills in one call, you edit in Properties)
    const written: { field: string; before: unknown }[] = [];
    for (const g of guesses) {
      const multi = /^Multi/.test(types.get(g.field) ?? "");
      const val = multi && !Array.isArray(g.value) ? g.value.split(/,\s*/).filter(Boolean) : g.value;
      written.push({ field: g.field, before: s.fm[g.field] });
      if (api?.setValue) {
        const res = await api.setValue(file.path, g.field, val);
        if (!res.ok) {
          await ctx.app.fileManager.processFrontMatter(file, (fm) => {
            fm[g.field] = val;
          });
        }
      } else {
        await ctx.app.fileManager.processFrontMatter(file, (fm) => {
          fm[g.field] = val;
        });
      }
    }

    await waitForCache(ctx, file);
    const validation = (await api?.validate?.({ path: file.path })) ?? [];
    const summary = `Filled ${written.map((w) => w.field).join(", ")}${validation.length ? ` (${validation.length} property issue(s) left in Properties)` : ""}.`;
    ctx.store.upsert({ id: `props-done:${file.path}`, type: "info", text: summary });
    if (opts.explicit) new Notice(summary, 5000);
  } catch (e) {
    if (!work.signal.aborted) {
      ctx.store.upsert({ id: `props-err:${file.path}`, type: "info", text: `Could not fill properties: ${(e as Error).message}` });
    }
  } finally {
    work.done();
  }
}

/** Spec 1a / 1f: Optional one-click reading context brief, cached per source and fed into card drafting. */
export async function generateReadingBrief(ctx: Ctx, file: TFile, content: string): Promise<string | null> {
  const s = sourceInfo(ctx, file);
  const body = content.replace(/^---\n[\s\S]*?\n---\n?/, "");
  const work = ctx.busy(`Writing reading context brief for ${s.title}…`);
  const id = `brief:${file.path}`;
  let text = "";
  try {
    const p = readingBriefPrompt({ sourceTitle: s.title, author: s.author, head: body });
    text = (
      await runStream({ ...ctx.agent("strong", work.signal), system: p.system }, p.prompt, (d) => {
        text += d;
        ctx.store.upsert({ id, type: "info", text: `Context brief: ${text.trim()}` });
      })
    ).trim();
    if (text) {
      ctx.data.briefs[file.path] = text;
      await ctx.save();
      ctx.store.upsert({ id, type: "info", text: `Context brief: ${text}` });
    }
    return text || null;
  } catch (e) {
    if (!work.signal.aborted) {
      ctx.store.upsert({ id: `brief-err:${file.path}`, type: "info", text: `Could not build context brief: ${(e as Error).message}` });
    }
    return null;
  } finally {
    work.done();
  }
}

/** Fileclass's class folder from its settings, with a trailing slash. */
export function classFolder(ctx: Ctx): string {
  const fc = fileclassPlugin(ctx);
  const dir = fc?.settings?.classFilesPath ?? "Templates/";
  return dir.endsWith("/") ? dir : `${dir}/`;
}

export interface FileclassApi {
  allowedValues?(path: string, field: string): Promise<unknown[]> | unknown[];
  validate?(o: { path: string }): Promise<unknown[]>;
  insertMissing?(path: string): Promise<{ ok: boolean; message?: string }>;
  setValue?(path: string, field: string, value: unknown): Promise<{ ok: boolean; message?: string }>;
  getFields?(path: string): Promise<{ name: string; type: string }[]>;
  getSchema?(fileClass: string): Promise<{ fields: { name: string; options?: { valuesList?: Record<string, string> } }[] } | null>;
  listFileClasses?(): Promise<{ name: string; extends?: string }[]> | { name: string; extends?: string }[];
}

/** Wait for Obsidian's metadataCache to index a recent frontmatter write (no-op in unit tests without `on`). */
function waitForCache(ctx: Ctx, file: TFile, timeoutMs = 1500): Promise<void> {
  const mc = ctx.app.metadataCache as unknown as {
    on?: (ev: string, cb: (f: TFile) => void) => unknown;
    offref?: (ref: unknown) => void;
  };
  if (typeof mc?.on !== "function") return Promise.resolve();
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (ref && typeof mc.offref === "function") mc.offref(ref);
      resolve();
    };
    const ref = mc.on!("changed", (f: TFile) => {
      if (f?.path === file.path) finish();
    });
    const timer = window.setTimeout(finish, timeoutMs);
  });
}

interface FileclassPlugin {
  api?: FileclassApi;
  settings?: { classFilesPath?: string };
}

function fileclassPlugin(ctx: Ctx): FileclassPlugin | null {
  const registry = ctx.app as unknown as { plugins: { plugins: Record<string, FileclassPlugin | undefined> } };
  return registry.plugins.plugins.fileclass ?? null;
}

export function fileclassApi(ctx: Ctx): FileclassApi | null {
  return fileclassPlugin(ctx)?.api ?? null;
}
