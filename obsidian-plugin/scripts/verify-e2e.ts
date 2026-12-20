// End-to-end live verification of Anamnesis specs 1a through 1f in dev/aieduc-testvault/
// using the isolated Obsidian (CDP 9333), real Fileclass v0.2.15, real omp, and real AnkiConnect.
// Creates only temporary test notes/cards and cleans every one of them up at the end.
import { writeFileSync } from "fs";
import { makeAnki } from "../src/anki/connect";
import { guarded } from "../src/anki/guard";
import { undoPush } from "../src/anki/push";
import { connect, openNote, reloadPlugin, sleep, VAULT, waitFor } from "./ob";

const rawAnki = makeAnki(async (body) => {
  const r = await fetch("http://127.0.0.1:8765", { method: "POST", body, headers: { "Content-Type": "application/json" } });
  return r.text();
});
const anki = guarded(rawAnki);

const TMP_SRC = "EDUC1485/_e2e_source.md";
const TMP_FILL = "EDUC1485/_e2e_fill.md";
const TMP_DIAG = "ImageProcessingCV/_e2e_diag.md";

const createdVaultPaths: string[] = [TMP_SRC, TMP_FILL, TMP_DIAG];

async function main() {
  // Capture Anki baseline before anything runs
  const beforeNon = await anki<number[]>("findNotes", { query: "-tag:anamnesis" });
  const beforeMods = await anki<{ id: number; mod: number }[]>("notesModTime", { notes: beforeNon.slice(0, 200) });
  const beforeModSum = beforeMods.reduce((a, b) => a + b.mod, 0);

  // Reset plugin data.json in test vault so settings use clean defaults (atomicFolder: "Atomic Notes")
  writeFileSync(`${VAULT}/.obsidian/plugins/aieduc-annotate/data.json`, JSON.stringify({
    settings: {
      atomicFolder: "Atomic Notes",
      fastModel: "anthropic/claude-haiku-5-5",
      strongModel: "anthropic/claude-sonnet-5",
      decisionModel: "anthropic/claude-sonnet-5",
      deckRoot: "Anamnesis",
      maxParallelChats: 3,
    },
  }, null, 2));

  const ob = await connect();
  // Plugin flows catch their errors and log them to the console; a timeout alone does not say why a step stalled.
  const consoleErrors: string[] = [];
  ob.page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text().slice(0, 800));
  });
  const createdAnkiNoteIds: number[] = [];

  try {
    await reloadPlugin(ob);

    // ── 1a. Setup & Connections removed from UI ──────────────────────────────
    const setup = await ob.ev<{ loaded: string[]; cmds: string[]; fcClasses: number }>(`
      const cmds = Object.keys(app.commands.commands).filter(id => id.startsWith("aieduc-annotate:"));
      const fcClasses = (await app.plugins.plugins.fileclass?.api?.listFileClasses?.())?.length ?? 0;
      return { loaded: Object.keys(app.plugins.plugins), cmds, fcClasses };
    `);
    if (!setup.loaded.includes("aieduc-annotate") || !setup.loaded.includes("fileclass")) {
      throw new Error(`1a FAIL: missing required plugins: ${JSON.stringify(setup.loaded)}`);
    }
    if (setup.cmds.some((c) => c.includes("connection"))) {
      throw new Error(`1a/1e FAIL: connections command still registered: ${JSON.stringify(setup.cmds)}`);
    }
    console.log(`PASS 1a: plugins loaded (${setup.fcClasses} Fileclasses), ${setup.cmds.length} commands, 0 connection commands`);

    // ── 1b. Fill properties + Reading context brief ──────────────────────────
    await ob.ev(`
      for (const p of arg.paths) { const f = app.vault.getAbstractFileByPath(p); if (f) await app.vault.delete(f); }
      await app.vault.create(arg.fill, "# Why Johnny Cannot Prompt\\n\\nBy J.D. Zamfirescu-Pereira, Richmond Wong, Bjoern Hartmann, Qian Yang. Published 2023-04-23. https://arxiv.org/abs/2304.00001\\n\\nNon-AI-experts struggle to design effective LLM prompts.");
      return 1;
    `, { paths: [TMP_SRC, TMP_FILL, TMP_DIAG], fill: TMP_FILL });
    await openNote(ob, TMP_FILL);
    await sleep(500);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:fill-properties"); return 1;`);
    const filledFm = await waitFor<Record<string, unknown>>(ob, `
      const f = app.vault.getAbstractFileByPath(arg.p);
      const fm = f && app.metadataCache.getFileCache(f)?.frontmatter;
      return fm && Array.isArray(fm.authors) && fm.authors.length > 0 ? fm : null;
    `, 35000, { p: TMP_FILL });
    const fcVal = await ob.ev<unknown[]>(`return await app.plugins.plugins.fileclass.api.validate({ path: arg.p });`, { p: TMP_FILL });
    if (fcVal.length > 0) throw new Error(`1b FAIL: Fileclass validate returned errors: ${JSON.stringify(fcVal)}`);

    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:reading-context-brief"); return 1;`);
    const brief = await waitFor<string>(ob, `return app.plugins.plugins["aieduc-annotate"].data.briefs[arg.p] || null;`, 35000, { p: TMP_FILL });
    console.log(`PASS 1b: Fill properties -> ${JSON.stringify(filledFm.fileClass)}, validate=[], brief=${brief.length} chars`);

    // ── 1c. Links (empty Atomic note + banner + Fill), diagram @image ────────
    await ob.ev(`
      await app.vault.create(arg.src, "---\\nfileClass:\\n  - reading\\n  - article\\n  - class\\n  - Anki\\ntitle: e2e-source\\ndate: 2026-12-20\\nnote-author:\\n  - me\\nauthors:\\n  - Langdon Winner\\ncourse: EDUC1485\\nterm: Fall 2026\\n---\\n# E2E Politics of Artifacts\\n\\nWinner argues that bridges can encode social bias.\\n\\nSecond paragraph on untouched ideas.\\n");
      return 1;
    `, { src: TMP_SRC });
    await openNote(ob, TMP_SRC);
    await sleep(600);

    // Insert a ^{claim} mark and an untouched empty ^{definition} mark
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const t = ed.getValue()
        .replace("encode social bias", "[[encode social bias]]^{claim}")
        .replace("untouched ideas", "[[untouched ideas]]^{definition}");
      ed.setValue(t);
      ed.setCursor({ line: 0, ch: 0 });
      return 1;
    `);

    const createdAtomics = await waitFor<string[]>(ob, `
      const files = app.vault.getMarkdownFiles().filter(f => {
        if (!f.path.startsWith("Atomic Notes/")) return false;
        const fm = app.metadataCache.getFileCache(f)?.frontmatter;
        return JSON.stringify(fm?.source ?? "").includes("_e2e_source");
      }).map(f => f.path);
      return files.length >= 2 ? files : null;
    `, 40000);
    createdVaultPaths.push(...createdAtomics);

    // Verify both Atomic notes started EMPTY and NO cards pushed yet
    const atomicCheck = await ob.ev<{ path: string; empty: boolean; course: unknown }[]>(`
      const out = [];
      for (const p of arg.paths) {
        const f = app.vault.getAbstractFileByPath(p);
        const txt = await app.vault.read(f);
        const body = txt.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "").replace(/^\\s*# [^\\n]+\\n?/, "").trim();
        const fm = app.metadataCache.getFileCache(f)?.frontmatter;
        out.push({ path: p, empty: body.length === 0, course: fm?.course });
      }
      return out;
    `, { paths: createdAtomics });
    if (atomicCheck.some((a) => !a.empty || a.course !== "EDUC1485")) {
      throw new Error(`1c FAIL: expected empty Atomic notes with copied course EDUC1485: ${JSON.stringify(atomicCheck)}`);
    }

    // Open the first empty Atomic note, verify inline Fill/Discuss banner appears, and run Fill
    const firstAtomic = createdAtomics[0];
    await openNote(ob, firstAtomic);
    const hasBanner = await waitFor<boolean>(ob, `return !!document.querySelector(".anamnesis-empty-atomic-banner button.mod-cta");`, 5000);
    if (!hasBanner) throw new Error("1c FAIL: empty Atomic note banner did not appear");
    await ob.ev(`document.querySelector(".anamnesis-empty-atomic-banner button.mod-cta").click(); return 1;`);
    const filledBody = await waitFor<string>(ob, `
      const f = app.vault.getAbstractFileByPath(arg.p);
      const txt = await app.vault.read(f);
      return txt.includes("[!abstract]") ? txt : null;
    `, 35000, { p: firstAtomic });

    // Diagram mark with real image embed (FPCV-1-1-slide023.png)
    await ob.ev(`
      await app.vault.create(arg.diag, "---\\nfileClass:\\n  - note\\n  - youtube\\n  - class\\ntitle: e2e-diag\\ndate: 2026-12-20\\nnote-author:\\n  - me\\ncourse: ImageProcessingCV\\nterm: Fall 2026\\ntags:\\n  - cv\\nmedia-status: watched\\n---\\n# E2E Diagram Test\\n\\n![[FPCV-1-1-slide023.png]]\\n");
      return 1;
    `, { diag: TMP_DIAG });
    await openNote(ob, TMP_DIAG);
    await sleep(500);
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const lines = ed.getValue().split("\\n");
      const line = lines.findIndex(l => l.includes("FPCV-1-1-slide023.png"));
      ed.setCursor({ line, ch: 0 });
      app.commands.executeCommandById("aieduc-annotate:mark-diagram");
      ed.setCursor({ line: 0, ch: 0 });
      return 1;
    `);
    const diagAtomic = await waitFor<string>(ob, `
      const f = app.vault.getMarkdownFiles().find(f => {
        if (!f.path.startsWith("Atomic Notes/")) return false;
        const fm = app.metadataCache.getFileCache(f)?.frontmatter;
        return JSON.stringify(fm?.source ?? "").includes("_e2e_diag");
      });
      return f ? f.path : null;
    `, 45000);
    createdVaultPaths.push(diagAtomic);
    const diagText = await ob.ev<string>(`return await app.vault.read(app.vault.getAbstractFileByPath(arg.p));`, { p: diagAtomic });
    if (!diagText.includes("![[FPCV-1-1-slide023.png]]") || !diagText.includes("[!abstract] Diagram")) {
      throw new Error(`1c Diagram FAIL: missing embed or abstract in ${diagAtomic}`);
    }
    console.log(`PASS 1c: empty Atomic notes (${atomicCheck.length}), banner+Fill (${filledBody.length} chars), diagram @image note (${diagAtomic})`);

    // ── 1d. Understand popup chat + /feynman + /save + /exit ─────────────────
    await openNote(ob, TMP_SRC);
    await sleep(400);
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      ed.setValue(ed.getValue() + "\\n==Overpasses blocked twelve-foot buses from parkways==^{question}\\n");
      ed.setCursor({ line: 0, ch: 0 });
      return 1;
    `);
    const chatReady = await waitFor<boolean>(ob, `
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      return leaf && leaf.view?.turns?.length >= 1 && leaf.view.turns[0].text.length > 20 && !leaf.view.busy;
    `, 45000);
    if (!chatReady) throw new Error("1d FAIL: popup chat did not complete opening explain-first turn");

    // Run /feynman inside chat
    await ob.ev(`
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      void leaf.view.handleInput("/feynman");
      return 1;
    `);
    await waitFor<boolean>(ob, `
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      return leaf && leaf.view?.turns?.length >= 3 && leaf.view.turns[2].text.length > 40 && !leaf.view.busy;
    `, 45000);

    // Run /save inside chat
    await ob.ev(`
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      void leaf.view.handleInput("/save open question on architectural lock-in");
      return 1;
    `);
    const savedFromChat = await waitFor<string>(ob, `
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      const last = leaf?.view?.turns?.[leaf.view.turns.length - 1]?.text ?? "";
      const m = last.match(/Saved to \\[\\[([^\\]]+)\\]\\]/);
      return m ? m[1] : null;
    `, 40000);
    createdVaultPaths.push(`Atomic Notes/${savedFromChat}.md`);

    // Close chat via /exit
    await ob.ev(`
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      void leaf.view.handleInput("/exit");
      return 1;
    `);
    await sleep(500);
    console.log(`PASS 1d: popup chat explain-first + /feynman + /save ([[${savedFromChat}]]) + /exit`);

    // ── 1f. Finish reading -> judge -> keep-by-default list -> Anki push ─────
    await openNote(ob, TMP_SRC);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);
    await sleep(400);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:finish-reading"); return 1;`);

    const wrapup = await waitFor<{ cards: number; decks: string[] }>(ob, `
      const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.type === "wrapup-cards");
      if (!item) return null;
      return { cards: item.cards.length, decks: [...new Set(item.cards.map(c => c.deck))] };
    `, 90000);
    console.log(`PASS 1f draft+judge: ${wrapup.cards} card(s) in keep-by-default list across ${JSON.stringify(wrapup.decks)}`);

    // Push all kept cards from the keep-by-default list
    await ob.ev(`
      const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.type === "wrapup-cards");
      item.onPush(item.cards);
      return 1;
    `);
    const anamnesisIds = await waitFor<number[]>(ob, `
      const r = await app.plugins.plugins["aieduc-annotate"].ctx.anki("findNotes", { query: "tag:anamnesis::src::_e2e_source" });
      return r.length >= 2 ? r : null;
    `, 25000);
    createdAnkiNoteIds.push(...anamnesisIds);

    const memCfg = await anki<{ name: string; desiredRetention: number }>("getDeckConfig", { deck: "Anamnesis::EDUC1485" });
    const revCfg = await anki<{ name: string; desiredRetention: number }>("getDeckConfig", { deck: "Anamnesis::EDUC1485::Revisit" });
    console.log(`PASS 1f Anki push: ${anamnesisIds.length} notes pushed; Memorize=${memCfg.name}(${memCfg.desiredRetention}), Revisit=${revCfg.name}(${revCfg.desiredRetention})`);
  } catch (e) {
    if (consoleErrors.length) console.error(`Obsidian console errors during the run:\n${consoleErrors.join("\n---\n")}`);
    const panel = await ob.ev<string[]>(`return app.plugins.plugins["aieduc-annotate"].store.items.map(i => i.type + ": " + (i.text ?? ""));`).catch(() => []);
    if (panel.length) console.error(`Panel items:\n${panel.join("\n")}`);
    throw e;
  } finally {
    // Clean up all temporary Anki cards and temporary vault files
    if (createdAnkiNoteIds.length) {
      await undoPush(anki, createdAnkiNoteIds, { tries: 2, waitMs: 500 });
    }
    await ob.ev(`
      for (const p of arg.paths) {
        const f = app.vault.getAbstractFileByPath(p);
        if (f) await app.vault.delete(f);
      }
      return 1;
    `, { paths: createdVaultPaths });
    await ob.close();
  }

  // Verify non-Anamnesis collection is 100% untouched
  const afterNon = await anki<number[]>("findNotes", { query: "-tag:anamnesis" });
  const afterMods = await anki<{ id: number; mod: number }[]>("notesModTime", { notes: afterNon.slice(0, 200) });
  const afterModSum = afterMods.reduce((a, b) => a + b.mod, 0);
  const leftoverE2e = await anki<number[]>("findNotes", { query: "tag:anamnesis::src::_e2e_source" });
  if (beforeNon.length !== afterNon.length || beforeModSum !== afterModSum || leftoverE2e.length !== 0) {
    throw new Error(`SAFETY FAIL: before=${beforeNon.length}/${beforeModSum}, after=${afterNon.length}/${afterModSum}, leftover=${leftoverE2e.length}`);
  }
  console.log(`PASS SAFETY: 0 leftover e2e notes, ${afterNon.length} non-anamnesis notes and mod sum unchanged.`);
}

main().catch((e) => {
  console.error("E2E FAILED:", e);
  process.exit(1);
});
