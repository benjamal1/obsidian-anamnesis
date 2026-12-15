import { TFile } from "obsidian";
import { propertyGuessPrompt } from "../agent/prompts";
import { runCall } from "../agent/run";
import { bindingFor, deckFor, defaultDepth, fileClassesOf, guessFieldsFor, sourceExactFill } from "../core/frontmatter";
import { parseMarks } from "../core/marks";
import { tagSlug } from "../core/slug";
import type { Depth, PropertyGuess } from "../types";
import { todayIso, type Ctx } from "./ctx";

export interface SourceInfo {
  file: TFile;
  title: string;
  author: string;
  deck: string;
  slug: string;
  fm: Record<string, unknown>;
  fileClasses: string[];
  tags: string[];
}

const asList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map(String).filter(Boolean) : typeof v === "string" && v ? [v] : [];

export function isSourceNote(ctx: Ctx, file: TFile | null): file is TFile {
  if (!file || file.extension !== "md") return false;
  if (file.path.startsWith(ctx.data.settings.atomicFolder + "/")) return false;
  if (file.path.includes("/Templates/")) return false;
  const fm = ctx.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
  return fm.subtype !== "atomic" && ["reading", "note", "transcript"].includes(String(fm.type ?? ""));
}

export function sourceInfo(ctx: Ctx, file: TFile): SourceInfo {
  const cache = ctx.app.metadataCache.getFileCache(file);
  const fm = { ...(cache?.frontmatter ?? {}) } as Record<string, unknown>;
  const h1 = cache?.headings?.find((h) => h.level === 1)?.heading;
  const tags = asList(fm.tags);
  return {
    file,
    title: h1 ?? file.basename,
    author: [...asList(fm.authors), ...asList(fm.speakers), ...asList(fm.channel)].join(", "),
    deck: deckFor(file.path, tags),
    slug: tagSlug(file.basename),
    fm,
    fileClasses: fileClassesOf(fm), // `[[article]]` and `article` name the same class
    tags,
  };
}

export function depthOf(ctx: Ctx, s: SourceInfo): Depth {
  return ctx.data.depth[s.file.path] ?? defaultDepth(s.file.path, s.fm);
}

/** 4.4a: write the exact fields the plugin can compute; ask the agent for the rest and show them for confirmation. */
export async function fillSourceProperties(ctx: Ctx, file: TFile, content: string): Promise<void> {
  const s = sourceInfo(ctx, file);
  const h1 = content.match(/^# (.+)$/m)?.[1] ?? null;
  const firstUrl = content.match(/https?:\/\/[^\s)>\]]+/)?.[0] ?? null;
  const hasLabel = parseMarks(content).some((m) => m.type === "link" && m.label !== null);
  const classDir = classFolder(ctx);
  const binding = bindingFor(s.fm, (name) => !!ctx.app.vault.getAbstractFileByPath(`${classDir}${name}.md`));
  const fmBound = binding ? { ...s.fm, fileClass: binding } : s.fm;
  const fill = { ...(binding ? { fileClass: binding } : {}), ...sourceExactFill({ path: file.path, basename: file.basename, h1, fm: fmBound, today: todayIso(), firstUrl, hasLabel }) };
  const api = fileclassApi(ctx);
  if (Object.keys(fill).length) {
    await ctx.app.fileManager.processFrontMatter(file, (fm) => Object.assign(fm, fill));
    // Fileclass reads classes from the metadata cache, which updates just after the write.
    await sleep(400);
    await api?.insertMissing?.(file.path);
  }
  if (ctx.data.askedProps[file.path]) return;
  const fields = guessFieldsFor(binding ?? s.fileClasses, s.fm);
  if (!fields.length) return;
  ctx.data.askedProps[file.path] = true;
  await ctx.save();
  const spec = await Promise.all(
    fields.map(async (name) => {
      const allowed = await api?.allowedValues?.(file.path, name);
      return { name, allowed: Array.isArray(allowed) && allowed.length ? allowed.map(String) : null };
    }),
  );
  const types = new Map((await api?.getFields?.(file.path) ?? []).map((f) => [f.name, f.type]));
  const body = content.replace(/^---\n[\s\S]*?\n---\n/, "").slice(0, 6000);
  const work = ctx.busy(`Reading ${file.basename} for ${fields.join(", ")}…`);
  try {
    const p = propertyGuessPrompt({ basename: file.basename, fields: spec, head: body });
    const reply = await runCall(ctx.agent("fast", work.signal), p);
    const guesses = reply.guesses.filter((g) => (Array.isArray(g.value) ? g.value.length : String(g.value).trim()));
    if (!guesses.length) return;
    const id = `props:${file.path}`;
    ctx.store.upsert({
      id,
      type: "properties",
      guesses,
      onConfirm: (accepted: PropertyGuess[]) => {
        ctx.store.remove(id);
        void ctx.app.fileManager.processFrontMatter(file, (fm) => {
          for (const g of accepted) {
            const multi = /^Multi/.test(types.get(g.field) ?? "");
            fm[g.field] = multi && !Array.isArray(g.value) ? g.value.split(/,\s*/).filter(Boolean) : g.value;
          }
        });
      },
      onSkip: () => ctx.store.remove(id),
    });
  } catch (e) {
    if (!work.signal.aborted) ctx.store.upsert({ id: `props-err:${file.path}`, type: "info", text: `Could not guess properties: ${(e as Error).message}` });
  } finally {
    work.done();
  }
}

/** Fileclass's class folder from its settings, with a trailing slash. */
function classFolder(ctx: Ctx): string {
  const fc = fileclassPlugin(ctx);
  const dir = fc?.settings?.classFilesPath ?? "03 RESOURCES/Templates/Fileclasses/";
  return dir.endsWith("/") ? dir : `${dir}/`;
}

interface FileclassApi {
  allowedValues?(path: string, field: string): Promise<unknown[]> | unknown[];
  validate?(o: { path: string }): Promise<unknown[]>;
  insertMissing?(path: string): Promise<{ ok: boolean; message?: string }>;
  getFields?(path: string): Promise<{ name: string; type: string }[]>;
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

interface FileclassPlugin {
  api?: FileclassApi;
  settings?: { classFilesPath?: string };
}

function fileclassPlugin(ctx: Ctx): FileclassPlugin | null {
  // app.plugins is not in Obsidian's public typings; it is stable and the documented way to reach another plugin's API.
  const registry = ctx.app as unknown as { plugins: { plugins: Record<string, FileclassPlugin | undefined> } };
  return registry.plugins.plugins.fileclass ?? null;
}

export function fileclassApi(ctx: Ctx): FileclassApi | null {
  return fileclassPlugin(ctx)?.api ?? null;
}
