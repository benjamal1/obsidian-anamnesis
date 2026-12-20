// End-to-end live verification of Anamnesis specs 1a through 1f in dev/aieduc-testvault/
// using the isolated Obsidian (CDP 9333), real Fileclass v0.2.15, real omp, and real AnkiConnect.
// Creates only temporary test notes/cards and cleans every one of them up at the end.
import { writeFileSync } from "fs";
import { makeAnki } from "../src/anki/connect";
import { guarded } from "../src/anki/guard";
import { undoPush } from "../src/anki/push";
import { tagSlug } from "../src/core/slug";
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
// Every card the app pushes for a source carries `anamnesis::src::<slug of the file name>`.
const SRC_TAG = `anamnesis::src::${tagSlug("_e2e_source")}`;

/** Mod time of every note and card outside the `anamnesis` tag: a review, edit, move or delete changes one. */
async function nonAnamnesisState() {
  const notes = await anki<number[]>("findNotes", { query: "-tag:anamnesis" });
  const cards = await anki<number[]>("findCards", { query: "-tag:anamnesis" });
  const noteMods = await anki<{ noteId: number; mod: number }[]>("notesModTime", { notes });
  const cardMods = await anki<{ cardId: number; mod: number }[]>("cardsModTime", { cards });
  const mods = new Map<string, number>([...noteMods.map((n) => [`n${n.noteId}`, n.mod] as const), ...cardMods.map((c) => [`c${c.cardId}`, c.mod] as const)]);
  return { notes: notes.length, cards: cards.length, mods };
}

async function main() {
  // Capture Anki baseline before anything runs
  const before = await nonAnamnesisState();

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
    if (m.type() === "error" || (m.type() === "warning" && m.text().startsWith("anamnesis"))) consoleErrors.push(m.text().slice(0, 800));
  });
  const createdAnkiNoteIds: number[] = [];

  try {
    await reloadPlugin(ob);
    // Notices vanish after a few seconds; keep every one so a failed step can show what the reader was told.
    await ob.ev(`
      window.__e2eNotices = [];
      window.__e2eNoticeObs?.disconnect();
      window.__e2eNoticeObs = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList?.contains("notice")) window.__e2eNotices.push(n.textContent); });
      window.__e2eNoticeObs.observe(document.body, { childList: true, subtree: true });
      // Chats open in popup windows, which have their own document.
      if (!window.__e2eNoticeWin) window.__e2eNoticeWin = app.workspace.on("window-open", (w) => window.__e2eNoticeObs.observe(w.doc.body, { childList: true, subtree: true }));
      return 1;
    `);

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
      // Atomic notes an interrupted earlier run made from the e2e sources would count as this run's.
      for (const f of app.vault.getMarkdownFiles()) {
        if (f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("_e2e_")) await app.vault.delete(f);
      }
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
      await app.vault.create(arg.src, "---\\nfileClass:\\n  - reading\\n  - article\\n  - class\\n  - Anki\\ntitle: e2e-source\\ndate: 2026-12-20\\nnote-author:\\n  - me\\nauthors:\\n  - Langdon Winner\\ncourse: EDUC1485\\nterm: Fall 2026\\n---\\n# E2E Politics of Artifacts\\n\\nWinner argues that the low overpasses on Long Island parkways encode social bias: Robert Moses had them built so that twelve-foot buses could not pass, which kept poorer riders, many of them Black, off the road to Jones Beach.\\n\\nWinner calls nuclear power and other inherently political technologies systems that require, or fit strongly with, particular patterns of power and authority.\\n");
      return 1;
    `, { src: TMP_SRC });
    await openNote(ob, TMP_SRC);
    await sleep(600);

    // Insert a ^{claim} mark and an untouched empty ^{definition} mark, each as a local edit the way a reader makes it
    // (setValue would replace the whole document and lose track of every mark already handled).
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      for (const [term, kind] of [["encode social bias", "claim"], ["inherently political technologies", "definition"]]) {
        const lines = ed.getValue().split("\\n");
        const line = lines.findIndex(l => l.includes(term));
        const ch = lines[line].indexOf(term);
        ed.replaceRange("[[" + term + "]]^{" + kind + "}", { line, ch }, { line, ch: ch + term.length });
      }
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
      const end = { line: ed.lastLine(), ch: ed.getLine(ed.lastLine()).length };
      ed.replaceRange("\\n==Overpasses blocked twelve-foot buses from parkways==^{question}\\n", end, end);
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

    type ListedCard = { id: string; notePath: string; deck: string; purpose: string; kind: string };
    const wrapup = await waitFor<{ cards: ListedCard[]; dropped: number }>(ob, `
      const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.type === "wrapup-cards");
      if (!item) return null;
      return { cards: item.cards.map(c => ({ id: c.id, notePath: c.notePath, deck: c.deck, purpose: c.purpose, kind: c.kind })), dropped: item.droppedCount };
    `, 180000);
    const cardsOf = (p: string) => wrapup.cards.filter((c) => c.notePath === p);
    const [filledAtomic, emptyAtomic] = [firstAtomic, createdAtomics[1]];
    const savedPath = `Atomic Notes/${savedFromChat}.md`;
    const savedKind = await ob.ev<string>(`return String(app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter?.kind ?? "");`, savedPath);
    const savedDeck = ["example", "question", "thoughts"].includes(savedKind) ? "Anamnesis::EDUC1485::Revisit" : "Anamnesis::EDUC1485";
    const problems = [
      // Spec 1f: cards come from every non-empty Atomic note from this source (filled, saved); untouched empty notes get none.
      !cardsOf(filledAtomic).length && `no card from the filled note ${filledAtomic}`,
      cardsOf(filledAtomic).some((c) => c.deck !== "Anamnesis::EDUC1485" || c.purpose !== "memorize") && `filled ${filledAtomic} cards not Memorize in Anamnesis::EDUC1485`,
      cardsOf(emptyAtomic).length && `${cardsOf(emptyAtomic).length} card(s) from the untouched empty note ${emptyAtomic}`,
      !cardsOf(savedPath).length && `no card from the /save note ${savedPath}`,
      cardsOf(savedPath).some((c) => c.deck !== savedDeck) && `/save note (${savedKind}) cards not in ${savedDeck}`,
      // "...plus the reading's Revisit card", in the same list.
      cardsOf(TMP_SRC).length !== 1 && `${cardsOf(TMP_SRC).length} reading Revisit card(s) in the list`,
      cardsOf(TMP_SRC).some((c) => c.deck !== "Anamnesis::EDUC1485::Revisit") && `reading's Revisit card not in Anamnesis::EDUC1485::Revisit`,
    ].filter(Boolean);
    if (problems.length) throw new Error(`1f FAIL: ${problems.join("; ")}. List: ${JSON.stringify(wrapup)}`);
    console.log(`PASS 1f draft+judge: ${wrapup.cards.length} card(s) kept by default (${wrapup.dropped} dropped): filled ${cardsOf(filledAtomic).length}, /save ${savedKind} ${cardsOf(savedPath).length}, empty 0`);

    // In the panel: skip one card (spec 1f "skip any; a skipped card is gone"), then push the rest.
    const skipped = cardsOf(filledAtomic)[0];
    const panel = ob.page.locator(`.workspace-leaf-content[data-type="anamnesis-panel"]`);
    await panel.locator(".anamnesis-wrapup-card").nth(wrapup.cards.indexOf(skipped)).getByRole("button", { name: "Skip" }).click();
    const keptCount = wrapup.cards.length - 1;
    await panel.getByRole("button", { name: `Push ${keptCount} card${keptCount === 1 ? "" : "s"} to Anki` }).click();
    // Every kept card reaches Anki, the reading's Revisit card included; the skipped one does not.
    const anamnesisIds = await waitFor<number[]>(ob, `
      const anki = app.plugins.plugins["aieduc-annotate"].ctx.anki;
      const r = await anki("findNotes", { query: "tag:" + arg.tag });
      return r.length >= arg.n ? r : null;
    `, 60000, { tag: SRC_TAG, n: keptCount });
    await sleep(3000); // a late extra push would show up here
    const pushedIds = await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` });
    const skippedInAnki = await anki<number[]>("findNotes", { query: `"tag:anki-id::${skipped.id.replace(/_/g, "\\_")}"` });
    if (pushedIds.length !== keptCount || skippedInAnki.length) throw new Error(`1f FAIL: ${pushedIds.length} notes pushed for ${keptCount} kept; skipped card in Anki: ${skippedInAnki.length}`);
    createdAnkiNoteIds.push(...anamnesisIds);
    const pushedCards = await anki<{ deckName: string }[]>("cardsInfo", { cards: await anki<number[]>("findCards", { query: `tag:${SRC_TAG}` }) });
    const pushedDecks = [...new Set(pushedCards.map((c) => c.deckName))].sort();
    const recallDeck = (await anki<{ deckName: string }[]>("cardsInfo", { cards: await anki<number[]>("findCards", { query: `tag:${SRC_TAG} tag:anamnesis::recall` }) }))[0]?.deckName;
    if (recallDeck !== "Anamnesis::EDUC1485::Revisit") throw new Error(`1f FAIL: reading's Revisit card is in ${recallDeck}`);

    // Spec 1f: Memorize -> Anamnesis::<course> at retention 0.90; Revisit -> its subdeck with the shared preset "Anamnesis Revisit" at 0.75.
    const memCfg = await anki<{ name: string; desiredRetention: number }>("getDeckConfig", { deck: "Anamnesis::EDUC1485" });
    const revCfg = await anki<{ name: string; desiredRetention: number }>("getDeckConfig", { deck: "Anamnesis::EDUC1485::Revisit" });
    if (memCfg.desiredRetention !== 0.9 || revCfg.name !== "Anamnesis Revisit" || revCfg.desiredRetention !== 0.75 || memCfg.name === revCfg.name) {
      throw new Error(`1f FAIL: presets Memorize=${memCfg.name}(${memCfg.desiredRetention}) Revisit=${revCfg.name}(${revCfg.desiredRetention})`);
    }
    console.log(`PASS 1f Anki push: ${anamnesisIds.length} notes in ${JSON.stringify(pushedDecks)}; Memorize=${memCfg.name}(${memCfg.desiredRetention}), Revisit=${revCfg.name}(${revCfg.desiredRetention})`);
  } catch (e) {
    if (consoleErrors.length) console.error(`Obsidian console errors during the run:\n${consoleErrors.join("\n---\n")}`);
    const panel = await ob.ev<string[]>(`return app.plugins.plugins["aieduc-annotate"].store.items.map(i => i.type + ": " + (i.text ?? ""));`).catch(() => []);
    if (panel.length) console.error(`Panel items:\n${panel.join("\n")}`);
    const notices = await ob.ev<string[]>(`return window.__e2eNotices ?? [];`).catch(() => []);
    if (notices.length) console.error(`Notices:\n${notices.join("\n")}`);
    const chats = await ob.ev<string[]>(`return app.workspace.getLeavesOfType("anamnesis-chat").flatMap(l => (l.view.turns ?? []).map(t => t.role + ": " + t.text.slice(0, 200)));`).catch(() => []);
    if (chats.length) console.error(`Chat turns:\n${chats.join("\n")}`);
    throw e;
  } finally {
    // Clean up all temporary Anki cards and temporary vault files
    // By tag, not by the ids a step collected: a step that fails after a push must not leave cards behind.
    const leftover = await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` });
    const toUndo = [...new Set([...createdAnkiNoteIds, ...leftover])];
    if (toUndo.length) {
      const { kept } = await undoPush(anki, toUndo, { tries: 2, waitMs: 500 });
      if (kept.length) console.error(`cleanup kept ${kept.length} e2e note(s) in Anki: ${kept.join(", ")}`);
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
  const after = await nonAnamnesisState();
  const leftoverE2e = await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` });
  const changed = [...after.mods].filter(([k, v]) => before.mods.get(k) !== v).length + [...before.mods.keys()].filter((k) => !after.mods.has(k)).length;
  if (changed || leftoverE2e.length !== 0) {
    throw new Error(`SAFETY FAIL: ${changed} non-anamnesis note/card mod time(s) changed, appeared or vanished; leftover e2e notes=${leftoverE2e.length}`);
  }
  console.log(`PASS SAFETY: 0 leftover e2e notes; all ${after.notes} non-anamnesis notes and ${after.cards} cards have the same mod times as before.`);
}

main().catch((e) => {
  console.error("E2E FAILED:", e);
  process.exit(1);
});
