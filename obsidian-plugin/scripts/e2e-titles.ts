// Brief success criterion: Atomic note titles pass the code title-pattern checks for every kind on the
// Winner 1980 and FPCV03 sources. Marks fresh phrases in copies of both sources, waits for the notes,
// then runs `checkTitlePattern` on each note's H1. Formula and diagram notes must also carry their artifact.
import { checkTitlePattern } from "../src/core/titles";
import type { Kind } from "../src/types";
import { connect, openNote, reloadPlugin, sleep, waitFor, type Ob } from "./ob";

interface TitleSource {
  path: string;
  copy: string;
  author: string;
  marks: { phrase: string; kind: Kind }[];
  /** Image embed to mark with the diagram hotkey. */
  diagramEmbed?: string;
}

export const TITLE_SOURCES: TitleSource[] = [
  {
    path: "EDUC1485/111026-Winner1980-DoArtifactsHavePolitics-FullText.md",
    copy: "EDUC1485/_e2e_titles_winner.md",
    author: "Langdon Winner",
    marks: [
      { phrase: "technological determinism", kind: "definition" },
      { phrase: "inherently political technologies", kind: "claim" },
      { phrase: "nuclear power facilities must lead society toward authoritarianism", kind: "argument" },
      { phrase: "discourage the presence of buses", kind: "procedure" },
      { phrase: "antinuclear and prosolar energy movements", kind: "comparison" },
      { phrase: "pneumatic molding machines", kind: "example" },
      { phrase: "the meaning of technology", kind: "question" },
      { phrase: "Cyrus McCormick", kind: "person" },
      { phrase: "life is fascinating", kind: "thoughts" },
    ],
  },
  {
    path: "ImageProcessingCV/FPCV03-ImageFormationLenses.md",
    copy: "ImageProcessingCV/_e2e_titles_fpcv03.md",
    author: "",
    marks: [
      { phrase: "plane of focus", kind: "definition" },
      { phrase: "the refractive index is significantly greater than that of air", kind: "claim" },
      { phrase: "bring the object into focus", kind: "procedure" },
      { phrase: "glass or plastic", kind: "comparison" },
      { phrase: "street lamp", kind: "example" },
      { phrase: "blur circle", kind: "question" },
      { phrase: "magnification of the complete system", kind: "formula" },
    ],
    diagramEmbed: "![[FPCV-1-1-slide024.png|450]]",
  },
];

export interface TitleResult {
  source: string;
  path: string;
  kind: string;
  title: string;
  problem: string | null;
}

/** Marks every phrase of `src` in its copy and returns once each mark has its Atomic note. */
async function markCopy(ob: Ob, src: TitleSource): Promise<string[]> {
  await ob.ev(
    `const text = await app.vault.read(app.vault.getAbstractFileByPath(arg.path));
     const old = app.vault.getAbstractFileByPath(arg.copy); if (old) await app.vault.delete(old);
     await app.vault.create(arg.copy, text); return 1;`,
    src,
  );
  await sleep(1500); // the metadata cache must index the copy before it counts as a source
  await openNote(ob, src.copy);
  await sleep(800);
  await ob.ev(
    `const ed = app.workspace.activeEditor.editor;
     // First occurrence outside any [[link]] or %%comment%% on its line.
     const plainAt = (lines, phrase) => {
       for (let line = 0; line < lines.length; line++) {
         for (let ch = lines[line].indexOf(phrase); ch >= 0; ch = lines[line].indexOf(phrase, ch + 1)) {
           const before = lines[line].slice(0, ch);
           const open = (before.match(/\\[\\[/g) ?? []).length - (before.match(/\\]\\]/g) ?? []).length;
           if (open === 0 && (before.match(/%%/g) ?? []).length % 2 === 0) return { line, ch };
         }
       }
       return null;
     };
     for (const m of arg.marks) {
       const at = plainAt(ed.getValue().split("\\n"), m.phrase);
       if (!at) throw new Error("phrase not found as plain text: " + m.phrase);
       ed.replaceRange("[[" + m.phrase + "]]^{" + m.kind + "}", at, { line: at.line, ch: at.ch + m.phrase.length });
     }
     if (arg.diagramEmbed) {
       const line = ed.getValue().split("\\n").findIndex(l => l.trim() === arg.diagramEmbed);
       if (line < 0) throw new Error("embed not found: " + arg.diagramEmbed);
       ed.setCursor({ line, ch: 0 });
       app.commands.executeCommandById("aieduc-annotate:mark-diagram");
     }
     ed.setCursor({ line: 0, ch: 0 });
     return 1;`,
    src,
  );
  const expected = src.marks.length + (src.diagramEmbed ? 1 : 0);
  const stem = src.copy.split("/").pop()!.replace(/\.md$/, "");
  return waitFor<string[]>(
    ob,
    `const files = app.vault.getMarkdownFiles().filter(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes(arg.stem));
     const busy = app.plugins.plugins["aieduc-annotate"].store.header.busy;
     return files.length >= arg.expected && !busy ? files.map(f => f.path) : null;`,
    240000,
    { stem, expected },
  );
}

/** Every file it makes goes into `created` as soon as it exists, so the caller can clean up after a failure. */
export async function checkTitles(ob: Ob, created: string[]): Promise<TitleResult[]> {
  const results: TitleResult[] = [];
  for (const src of TITLE_SOURCES) {
    created.push(src.copy);
    const notes = await markCopy(ob, src).catch(async (e) => {
      const made = await ob.ev<string[]>(
        `return app.vault.getMarkdownFiles().filter(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes(arg)).map(f => f.path);`,
        src.copy.split("/").pop()!.replace(/\.md$/, ""),
      );
      created.push(...made);
      throw new Error(`${src.copy}: ${made.length} of ${src.marks.length + (src.diagramEmbed ? 1 : 0)} notes made (${made.join(", ")}): ${(e as Error).message}`);
    });
    created.push(...notes);
    for (const path of notes) {
      const n = await ob.ev<{ kind: string; text: string }>(
        `const f = app.vault.getAbstractFileByPath(arg); return { kind: String(app.metadataCache.getFileCache(f)?.frontmatter?.kind ?? ""), text: await app.vault.read(f) };`,
        path,
      );
      const title = n.text.match(/^# (.+)$/m)?.[1]?.trim() ?? "";
      const check = checkTitlePattern(n.kind as Kind, title, src.author);
      let problem = check.ok ? null : (check.reason ?? "pattern failed");
      if (!problem && n.kind === "formula" && !n.text.includes("$$")) problem = "formula note lacks its $$ block";
      if (!problem && n.kind === "diagram" && !n.text.includes("![[FPCV-1-1-slide024.png")) problem = "diagram note lacks its image";
      results.push({ source: src.path, path, kind: n.kind, title, problem });
    }
    const kinds = new Set(results.filter((r) => r.source === src.path).map((r) => r.kind));
    for (const m of [...src.marks.map((x) => x.kind), ...(src.diagramEmbed ? ["diagram"] : [])]) {
      if (!kinds.has(m)) results.push({ source: src.path, path: "", kind: m, title: "", problem: `no note of kind ${m}` });
    }
  }
  return results;
}

export function printTitles(results: TitleResult[]) {
  for (const r of results) console.log(`      ${r.problem ? "FAIL" : "ok  "} ${r.source.split("/").pop()!.slice(0, 18).padEnd(18)} ${r.kind.padEnd(10)} ${r.title}${r.problem ? `  <- ${r.problem}` : ""}`);
}

// Run alone: bun scripts/e2e-titles.ts (OB_PORT/OB_DATA pick the isolated Obsidian). Deletes every note it made.
if (import.meta.main) {
  const ob = await connect();
  const created: string[] = [];
  let bad = 1;
  try {
    await reloadPlugin(ob);
    const results = await checkTitles(ob, created);
    printTitles(results);
    bad = results.filter((r) => r.problem).length;
    console.log(`${bad ? "FAIL" : "PASS"} titles: ${results.length - bad} of ${results.length} notes pass checkTitlePattern`);
  } finally {
    await ob.ev(`for (const p of arg) { const f = app.vault.getAbstractFileByPath(p); if (f) await app.vault.delete(f); } return 1;`, created);
    await ob.close();
  }
  process.exit(bad ? 1 : 0);
}
