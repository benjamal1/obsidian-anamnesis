// End-to-end live verification of Anamnesis specs 1a through 1f in dev/aieduc-testvault/
// using the isolated Obsidian (CDP port OB_PORT, default 9333), real Fileclass v0.2.15, real omp, and real AnkiConnect.
// Creates only temporary test notes/cards and cleans every one of them up at the end.
import { readFileSync, writeFileSync } from "fs";
import { homedir } from "os";
import { makeAnki } from "../src/anki/connect";
import { guarded, isAnamnesisDeck } from "../src/anki/guard";
import { undoPush } from "../src/anki/push";
import { tagSlug } from "../src/core/slug";
import { checkTitles, printTitles } from "./e2e-titles";
import { Database } from "bun:sqlite";
import { existsSync, readdirSync } from "fs";
import type { Page } from "playwright-core";
import { connect, focusMain, openNote, PORT, reloadPlugin, sleep, typeLikeReader, VAULT, waitFor, type Ob } from "./ob";

const rawAnki = makeAnki(async (body) => {
  const r = await fetch("http://127.0.0.1:8765", { method: "POST", body, headers: { "Content-Type": "application/json" } });
  return r.text();
});
const anki = guarded(rawAnki);

const TMP_SRC = "EDUC1485/_e2e_source.md";
const TMP_FILL = "EDUC1485/_e2e_fill.md";
const TMP_DIAG = "ImageProcessingCV/_e2e_diag.md";
const TMP_BR = "EDUC1485/_e2e_branches.md";
// No class yet, so opening it does not auto-fill; "transcript" in the name is the rule that picks its role.
const TMP_PICK = "EDUC1485/_e2e_pick_transcript.md";
const TMP_MEM_A = "EDUC1485/_e2e_memory_a.md";
const TMP_MEM_B = "EDUC1485/_e2e_memory_b.md";
/** A word only the first memory chat sees; the second chat can know it only from Mnemopi. */
const MEM_WORD = `Quillfern${Date.now() % 100000}`;
const MEM_BANKS = `${homedir()}/.anamnesis/omp-agent/memories/mnemopi/banks`;
/** Nothing listens here, so AnkiConnect at this address looks like a closed Anki. */
const CLOSED_ANKI = "http://127.0.0.1:9";

const createdVaultPaths: string[] = [TMP_SRC, TMP_FILL, TMP_DIAG];
// Every card the app pushes for a source carries `anamnesis::src::<slug of the file name>`.
const SRC_TAG = `anamnesis::src::${tagSlug("_e2e_source")}`;
const DIAG_TAG = `anamnesis::src::${tagSlug("_e2e_diag")}`;
const E2E_TAGS = [SRC_TAG, DIAG_TAG];

/** The omp chat processes under this run's Obsidian: their environment and Anamnesis's agent folder config. */
function agentIsolation(): { ok: boolean; detail: string } {
  const ps = Bun.spawnSync(["ps", "-Ao", "pid=,ppid=,command="]).stdout.toString().trim().split("\n").map((l) => {
    const m = l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)!;
    return { pid: Number(m[1]), ppid: Number(m[2]), cmd: m[3] };
  });
  const root = ps.find((p) => p.cmd.includes(`--remote-debugging-port=${PORT}`) && !p.cmd.includes("Helper"));
  if (!root) return { ok: false, detail: `no Obsidian on port ${PORT}` };
  const ours = new Set([root.pid]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const p of ps) if (ours.has(p.ppid) && !ours.has(p.pid)) (ours.add(p.pid), (grew = true));
  }
  const chats = ps.filter((p) => ours.has(p.pid) && /\bomp\b/.test(p.cmd) && p.cmd.includes("--mode rpc"));
  if (!chats.length) return { ok: false, detail: "no omp --mode rpc process under this Obsidian" };
  const agentDir = `${homedir()}/.anamnesis/omp-agent`;
  const env = Bun.spawnSync(["ps", "eww", "-o", "command=", "-p", String(chats[0].pid)]).stdout.toString();
  if (!env.includes(`PI_CODING_AGENT_DIR=${agentDir}`)) return { ok: false, detail: `chat omp env lacks PI_CODING_AGENT_DIR=${agentDir}` };
  const cfg = readFileSync(`${agentDir}/config.yml`, "utf8");
  if (!/backend:\s*mnemopi/.test(cfg) || !/scoping:\s*per-project/.test(cfg)) return { ok: false, detail: `config.yml lacks mnemopi per-project: ${cfg}` };
  return { ok: true, detail: `chat omp pid ${chats[0].pid} runs with PI_CODING_AGENT_DIR=${agentDir}; config.yml memory backend mnemopi, scoping per-project` };
}

/** Mnemopi memories that hold `word`, across every bank of Anamnesis's omp; `forget` deletes them with their embeddings and annotations. */
function memoriesWith(word: string, forget = false): number {
  if (!existsSync(MEM_BANKS)) return 0;
  let n = 0;
  for (const bank of readdirSync(MEM_BANKS)) {
    const db = new Database(`${MEM_BANKS}/${bank}/mnemopi.db`, { readonly: !forget });
    try {
      db.exec("PRAGMA busy_timeout = 5000");
      const ids = db.query<{ id: string }, [string]>("SELECT id FROM working_memory WHERE content LIKE ?").all(`%${word}%`).map((r) => r.id);
      n += ids.length;
      if (forget) {
        for (const id of ids) {
          db.query("DELETE FROM annotations WHERE memory_id = ?").run(id);
          db.query("DELETE FROM memory_embeddings WHERE memory_id = ?").run(id);
          db.query("DELETE FROM working_memory WHERE id = ?").run(id);
        }
        db.query("DELETE FROM episodic_memory WHERE content LIKE ?").run(`%${word}%`);
      }
    } finally {
      db.close();
    }
  }
  return n;
}

/** Opens Anamnesis's settings tab the way the reader does; Obsidian shows settings in a popout window, returned here. */
async function openSettings(ob: Ob): Promise<Page> {
  await ob.ev(`app.setting.open(); app.setting.openTabById("aieduc-annotate"); return 1;`);
  for (let i = 0; i < 20; i++) {
    for (const page of ob.browser.contexts().flatMap((c) => c.pages())) {
      if (await page.locator(".setting-item-name", { hasText: /^omp path$/ }).isVisible().catch(() => false)) return page;
    }
    await sleep(250);
  }
  throw new Error("Anamnesis settings tab did not open");
}

const settingRow = (page: Page, name: string) =>
  page.locator(".setting-item").filter({ has: page.locator(".setting-item-name", { hasText: new RegExp(`^${name}$`) }) });

/** Clicks the Test button of a settings row and returns the Notice it shows, in the settings window or the main one. */
async function settingsTest(ob: Ob, page: Page, name: string): Promise<string> {
  type W = Window & { __settingsNotices?: string[]; __settingsObs?: MutationObserver };
  await page.evaluate(() => {
    const w = window as W;
    w.__settingsNotices = [];
    w.__settingsObs ??= new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) if ((n as HTMLElement).classList?.contains("notice")) w.__settingsNotices!.push(n.textContent ?? "");
    });
    w.__settingsObs.observe(document.body, { childList: true, subtree: true });
  });
  const seen = await ob.ev<number>(`return window.__e2eNotices.length;`);
  await settingRow(page, name).getByRole("button", { name: "Test" }).click();
  // Longer than the app's 60 s omp timeout, so a slow call still ends in the app's own Notice.
  for (const t0 = Date.now(); Date.now() - t0 < 90000; await sleep(300)) {
    const here = await page.evaluate(() => (window as W).__settingsNotices?.[0] ?? null);
    const main = await ob.ev<string | null>(`return window.__e2eNotices.slice(arg)[0] ?? null;`, seen);
    if (here ?? main) return (here ?? main)!;
  }
  throw new Error(`no Notice after the ${name} Test button`);
}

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
  // A deck this run creates is this run's to remove once its cards are gone.
  const decksBefore = new Set(await rawAnki<string[]>("deckNames"));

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

    // ── 1a. Settings: each Test button, clicked in the real settings tab, says the part works ──
    const settings = await openSettings(ob);
    const tests = { omp: await settingsTest(ob, settings, "omp path"), anki: await settingsTest(ob, settings, "Anki"), fileclass: await settingsTest(ob, settings, "Fileclass") };
    await ob.ev(`app.setting.close(); return 1;`);
    const testProblems = [
      tests.omp !== "omp works (isolated runtime + auth verified)." && `omp: "${tests.omp}"`,
      !/^AnkiConnect works \(version \d+\)\.$/.test(tests.anki) && `Anki: "${tests.anki}"`,
      tests.fileclass !== `Fileclass works (${setup.fcClasses} classes loaded).` && `Fileclass: "${tests.fileclass}"`,
    ].filter(Boolean);
    if (testProblems.length) throw new Error(`1a settings FAIL: ${testProblems.join("; ")}`);
    console.log(`PASS 1a settings: Test buttons say "${tests.omp}" / "${tests.anki}" / "${tests.fileclass}"`);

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
    // Spec 1b: the plugin fills title, date, note-author; the fileClass list puts the role class first.
    const fileClasses = [].concat((filledFm.fileClass as string[]) ?? []);
    const missing1b = [
      !filledFm.title && "title",
      !filledFm.date && "date",
      !(filledFm["note-author"] as unknown[] | undefined)?.length && "note-author",
      !["reading", "transcript", "note"].includes(fileClasses[0]) && `role class first (got ${JSON.stringify(fileClasses)})`,
    ].filter(Boolean);
    if (missing1b.length) throw new Error(`1b FAIL: missing ${missing1b.join(", ")}: ${JSON.stringify(filledFm)}`);

    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:reading-context-brief"); return 1;`);
    const brief = await waitFor<string>(ob, `return app.plugins.plugins["aieduc-annotate"].data.briefs[arg.p] || null;`, 35000, { p: TMP_FILL });
    console.log(`PASS 1b: Fill properties -> ${JSON.stringify(filledFm.fileClass)}, validate=[], brief=${brief.length} chars`);

    // ── 1b. The known facts and the rule-picked classes are written at once, before the class pick, and stay after a Cancel ──
    await ob.ev(`
      const old = app.vault.getAbstractFileByPath(arg); if (old) await app.vault.delete(old);
      await app.vault.create(arg, "# Seminar on Legibility\\n\\n[00:01] James Scott on legibility and high modernism.\\n");
      return 1;
    `, TMP_PICK);
    createdVaultPaths.push(TMP_PICK);
    await sleep(1000);
    await openNote(ob, TMP_PICK);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);
    await sleep(400);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:fill-properties"); return 1;`);
    const pickBusy = ob.page.locator(`.workspace-leaf-content[data-type="anamnesis-panel"] .anamnesis-busy`);
    await pickBusy.filter({ hasText: "Picking classes" }).waitFor({ timeout: 10000 });
    const pickFm = (() => ob.ev<Record<string, unknown>>(`return { ...(app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter ?? {}) };`, TMP_PICK));
    const duringPick = await pickFm();
    await pickBusy.getByRole("button", { name: "Cancel" }).click();
    await sleep(10000); // longer than the pick and a property fill take
    const afterPickCancel = await pickFm();
    const pickBusyAfter = await ob.ev<string | null>(`return app.plugins.plugins["aieduc-annotate"].store.header.busy;`);
    const factsOf = (fm: Record<string, unknown>) => [
      !fm.title && "title",
      !fm.date && "date",
      !(fm["note-author"] as unknown[] | undefined)?.length && "note-author",
      [].concat((fm.fileClass as never) ?? []).join() !== "transcript" && `rule class [transcript] (got ${JSON.stringify(fm.fileClass)})`,
    ].filter(Boolean);
    const pickProblems = [
      ...factsOf(duringPick).map((m) => `${m} missing while the pick ran`),
      ...factsOf(afterPickCancel).map((m) => `${m} missing after Cancel`),
      pickBusyAfter && `still busy after Cancel: ${pickBusyAfter}`,
      ...Object.entries(afterPickCancel)
        .filter(([k, v]) => !["title", "date", "note-author", "fileClass"].includes(k) && [].concat((v as never) ?? []).some((x) => String(x).trim()))
        .map(([k, v]) => `field guessed after Cancel: ${k}=${JSON.stringify(v)}`),
    ].filter(Boolean);
    if (pickProblems.length) throw new Error(`1b at once FAIL: ${pickProblems.join("; ")}: ${JSON.stringify(afterPickCancel)}`);
    console.log(`PASS 1b at once: title, date, note-author and the rule class [transcript] were in the note while the class pick ran; Cancel kept them and guessed nothing (${JSON.stringify(afterPickCancel)})`);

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
    `, 60000); // two marks named in turn, each may ask once more for a title that failed its check
    createdVaultPaths.push(...createdAtomics);

    // Verify both Atomic notes started EMPTY and NO cards pushed yet
    const atomicCheck = await ob.ev<{ path: string; empty: boolean; course: unknown; fileClass: string[]; source: string; kind: unknown }[]>(`
      const out = [];
      for (const p of arg.paths) {
        const f = app.vault.getAbstractFileByPath(p);
        const txt = await app.vault.read(f);
        const body = txt.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "").replace(/^\\s*# [^\\n]+\\n?/, "").trim();
        const fm = app.metadataCache.getFileCache(f)?.frontmatter;
        out.push({ path: p, empty: body.length === 0, course: fm?.course, fileClass: [].concat(fm?.fileClass ?? []), source: JSON.stringify(fm?.source ?? ""), kind: fm?.kind });
      }
      return out;
    `, { paths: createdAtomics });
    // Spec 1c: empty, [atomic, Anki] plus the copied group class (class) and its values, source, and the kind.
    const badAtomic = atomicCheck.filter((a) =>
      !a.empty || a.course !== "EDUC1485" || [...a.fileClass].sort().join(",") !== "Anki,atomic,class" || !a.source.includes("[[_e2e_source") || !["claim", "definition"].includes(String(a.kind)),
    );
    if (badAtomic.length) throw new Error(`1c FAIL: Atomic notes not as spec 1c says: ${JSON.stringify(badAtomic)}`);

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

    // ── 1c. Titles: every kind's code pattern on copies of the Winner 1980 and FPCV03 sources ──
    const titles = await checkTitles(ob, createdVaultPaths);
    const badTitles = titles.filter((r) => r.problem);
    printTitles(titles);
    if (badTitles.length) throw new Error(`1c titles FAIL: ${badTitles.length} of ${titles.length}`);
    console.log(`PASS 1c titles: ${titles.length} notes across ${new Set(titles.map((r) => r.kind)).size} kinds pass checkTitlePattern; formula and diagram notes carry their artifact`);

    // ── 1c. Branches: plain link, existing note, typed ^ with Later, hotkey picker; 1e: footnotes stay yours ──
    await ob.ev(`
      const old = app.vault.getAbstractFileByPath(arg); if (old) await app.vault.delete(old);
      await app.vault.create(arg, "---\\nfileClass:\\n  - reading\\n  - article\\n  - class\\n  - Anki\\ntitle: e2e-branches\\ndate: 2026-12-20\\nnote-author:\\n  - me\\nauthors:\\n  - Langdon Winner\\ncourse: EDUC1485\\nterm: Fall 2026\\n---\\n# E2E Branches\\n\\nWinner keeps plain words as they are.\\n\\nMumford wrote about authoritarian technics.\\n\\nHaussmann widened the boulevards of Paris.\\n\\nFriedrich Engels wrote that factories need authority.\\n\\nThis is my own aside.[^1]\\n\\n[^1]: I doubt the factory claim.\\n");
      return 1;
    `, TMP_BR);
    createdVaultPaths.push(TMP_BR);
    await sleep(1500);
    await focusMain(ob);
    await openNote(ob, TMP_BR);
    await sleep(800);
    // Plain [[term]] and a link to an existing Atomic note, as local edits; then move the cursor away.
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const swap = (from, to) => { const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes(from)); const ch = lines[line].indexOf(from); ed.replaceRange(to, { line, ch }, { line, ch: ch + from.length }); };
      swap("plain words", "[[plain words]]");
      swap("Mumford", "[[LewisMumford]]^{person}");
      ed.setCursor({ line: 0, ch: 0 });
      return 1;
    `);
    // Typed [[term]]^ opens the kind picker; choosing Later writes ^{null} and no note.
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes("Haussmann")); const ch = lines[line].indexOf("Haussmann");
      ed.replaceRange("[[Haussmann]]", { line, ch }, { line, ch: ch + "Haussmann".length });
      ed.focus(); ed.setCursor({ line, ch: ch + "[[Haussmann]]".length });
      return 1;
    `);
    await ob.page.keyboard.type("^");
    await waitFor<boolean>(ob, `return [...document.querySelectorAll(".suggestion-container .anamnesis-suggest")].some(e => e.textContent.startsWith("Later"));`, 5000);
    await typeLikeReader(ob, "later");
    await waitFor<boolean>(ob, `const items = [...document.querySelectorAll(".suggestion-container .anamnesis-suggest")]; return items.length === 1 && items[0].textContent.startsWith("Later");`, 5000);
    await ob.page.keyboard.press("Enter");
    // Hotkey on a highlight: the link becomes [[term]]^{null} at once, then the picker shows the agent's guess on top.
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes("Friedrich Engels")); const ch = lines[line].indexOf("Friedrich Engels");
      ed.focus(); ed.setSelection({ line, ch }, { line, ch: ch + "Friedrich Engels".length });
      app.commands.executeCommandById("aieduc-annotate:link-as-atomic-note");
      return 1;
    `);
    const nullAtOnce = await ob.ev<boolean>(`return app.workspace.activeEditor.editor.getValue().includes("[[Friedrich Engels]]^{null}");`);
    const menu = await waitFor<string[]>(ob, `const items = [...document.querySelectorAll(".menu .menu-item-title")].map(e => e.textContent); return items.some(t => t.endsWith("(guess)")) ? items : null;`, 30000);
    await ob.ev(`[...document.querySelectorAll(".menu .menu-item")].find(e => e.querySelector(".menu-item-title")?.textContent === "person" || e.querySelector(".menu-item-title")?.textContent === "person (guess)").click(); return 1;`);
    const engels = await waitFor<string>(ob, `
      const f = app.vault.getMarkdownFiles().find(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("_e2e_branches"));
      return f && app.metadataCache.getFileCache(f)?.frontmatter?.kind === "person" ? f.path : null;
    `, 45000);
    createdVaultPaths.push(engels);
    await sleep(4000); // a stray note from the other marks would appear by now
    const br = await ob.ev<{ text: string; notes: string[]; sups: string[]; nulls: number; chats: number }>(`
      const notes = app.vault.getMarkdownFiles().filter(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("_e2e_branches")).map(f => f.path);
      const ed = app.workspace.activeEditor.editor; ed.setCursor({ line: 0, ch: 0 });
      await new Promise(r => setTimeout(r, 300));
      const dom = app.workspace.activeEditor.containerEl;
      return { text: ed.getValue(), notes, sups: [...dom.querySelectorAll(".anamnesis-kind-sup")].map(e => e.textContent), nulls: dom.querySelectorAll(".anamnesis-hidden-null").length, chats: app.workspace.getLeavesOfType("anamnesis-chat").length };
    `);
    const brProblems = [
      !br.text.includes("Winner keeps [[plain words]] as they are.") && "plain [[term]] changed",
      !br.text.includes("[[LewisMumford]]^{person} wrote") && "link to the existing note changed",
      !br.sups.includes("person") && "no kind superscript shown on links to Atomic notes",
      !br.text.includes("[[Haussmann]]^{null}") && "typed ^ + Later did not write ^{null}",
      br.nulls < 1 && "^{null} is not hidden (should look like a plain link)",
      !nullAtOnce && "hotkey did not write [[term]]^{null} before the picker",
      menu[0] && !menu[0].endsWith("(guess)") && `agent guess not on top: ${menu[0]}`,
      !/\[\[[^|\]]+\|Friedrich Engels\]\]\^\{person\}/.test(br.text) && "picked kind did not rename the link",
      br.notes.length !== 1 && `expected only the picked note, got ${JSON.stringify(br.notes)}`,
      br.chats !== 0 && "a chat opened for a footnote or plain link",
    ].filter(Boolean);
    if (brProblems.length) throw new Error(`1c branches FAIL: ${brProblems.join("; ")}`);
    console.log(`PASS 1c branches: plain link untouched, existing note linked (superscript), typed ^ + Later -> ^{null} with no note, hotkey -> ^{null} then picker (${menu[0]}) -> ${engels}; 1e footnote: no agent action`);

    // ── 1a. Every agent step shows a busy line with Cancel, which stops the call and writes nothing ──
    // The titles step leaves a stack of Undo notices over the panel; the reader's click waits until they fade.
    // Obsidian holds a notice while the pointer rests on it, so the pointer moves away first.
    await ob.page.mouse.move(5, 5);
    await waitFor<boolean>(ob, `return document.querySelectorAll(".notice").length === 0;`, 60000);
    await openNote(ob, engels);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);
    await waitFor<boolean>(ob, `return !!document.querySelector(".anamnesis-empty-atomic-banner button.mod-cta");`, 5000);
    await ob.ev(`document.querySelector(".anamnesis-empty-atomic-banner button.mod-cta").click(); return 1;`);
    const busyPanel = ob.page.locator(`.workspace-leaf-content[data-type="anamnesis-panel"] .anamnesis-busy`);
    await busyPanel.waitFor({ timeout: 5000 });
    const busyText = await busyPanel.innerText();
    await busyPanel.getByRole("button", { name: "Cancel" }).click();
    await sleep(15000); // longer than a Fill call takes
    const afterCancel = await ob.ev<{ empty: boolean; busy: string | null; authors: unknown }>(`
      const f = app.vault.getAbstractFileByPath(arg);
      const t = await app.vault.read(f);
      return { empty: t.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "").replace(/^\\s*# [^\\n]+\\n?/, "").trim() === "", busy: app.plugins.plugins["aieduc-annotate"].store.header.busy, authors: app.metadataCache.getFileCache(f)?.frontmatter?.["note-author"] };
    `, engels);
    if (!afterCancel.empty || afterCancel.busy) throw new Error(`1a Cancel FAIL: ${JSON.stringify(afterCancel)}`);
    console.log(`PASS 1a Cancel: busy line "${busyText.split("\n")[0]}" + Cancel stopped Fill; the note stayed empty (note-author ${JSON.stringify(afterCancel.authors)})`);

    // ── 1c. Discuss first: the empty note's banner opens a popup chat before anything is written ──
    await openNote(ob, createdAtomics[1]);
    await waitFor<boolean>(ob, `return [...document.querySelectorAll(".anamnesis-empty-atomic-banner button")].some(b => /discuss/i.test(b.textContent));`, 5000);
    await ob.ev(`[...document.querySelectorAll(".anamnesis-empty-atomic-banner button")].find(b => /discuss/i.test(b.textContent)).click(); return 1;`);
    const discuss = await waitFor<{ target: string; text: string }>(ob, `
      const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view;
      return v?.turns?.length >= 1 && v.turns[0].text.length > 20 && !v.busy ? { target: v.req.targetAtomicFile?.path ?? "", text: v.turns[0].text } : null;
    `, 60000);
    const stillEmpty = await ob.ev<boolean>(`const t = await app.vault.read(app.vault.getAbstractFileByPath(arg)); return t.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "").replace(/^\\s*# [^\\n]+\\n?/, "").trim() === "";`, createdAtomics[1]);
    if (discuss.target !== createdAtomics[1] || !stillEmpty) throw new Error(`1c Discuss FAIL: chat target ${discuss.target}, note still empty: ${stillEmpty}`);
    await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput("/exit"); return 1;`);
    await waitFor<boolean>(ob, `return app.workspace.getLeavesOfType("anamnesis-chat").length === 0;`, 10000);
    console.log(`PASS 1c Discuss first: popup chat on ${createdAtomics[1]} explained first; the note stayed empty`);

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
    // Spec 1d: "A chat opens in a popup window", explains first (no quiz before the answer).
    const inPopup = await ob.ev<boolean>(`const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0]; return leaf.view.containerEl.ownerDocument !== document;`);
    if (!inPopup) throw new Error("1d FAIL: the chat did not open in a popup window");
    // Spec 1d memory: the chat runs Anamnesis's own omp (its own PI_CODING_AGENT_DIR) with Mnemopi per project.
    const iso = agentIsolation();
    if (!iso.ok) throw new Error(`1d FAIL: agent isolation: ${iso.detail}`);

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

    // Run /check-understanding: the agent quizzes the reader
    await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput("/check-understanding"); return 1;`);
    await waitFor<boolean>(ob, `
      const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view;
      return v && v.turns.length >= 5 && v.turns[4].text.length > 40 && !v.busy;
    `, 60000);
    // The other teaching commands each answer in the chat.
    for (const cmd of ["/example", "/simpler", "/analogy", "/why"]) {
      const before = await ob.ev<number>(`return app.workspace.getLeavesOfType("anamnesis-chat")[0].view.turns.length;`);
      await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput(arg); return 1;`, cmd);
      await waitFor<boolean>(ob, `
        const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view;
        return v && v.turns.length >= arg + 2 && v.turns[arg + 1].text.length > 40 && !v.busy;
      `, 60000, before);
    }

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
    // Spec 1f: /save question notes carry the tag anamnesis-revisit.
    const savedFm = await ob.ev<{ kind: string; tags: string[] }>(`const fm = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter ?? {}; return { kind: String(fm.kind ?? ""), tags: [].concat(fm.tags ?? []) };`, `Atomic Notes/${savedFromChat}.md`);
    if (savedFm.kind === "question" && !savedFm.tags.includes("anamnesis-revisit")) throw new Error(`1d FAIL: /save question note lacks tag anamnesis-revisit: ${JSON.stringify(savedFm)}`);

    // Close chat via /exit
    await ob.ev(`
      const leaf = app.workspace.getLeavesOfType("anamnesis-chat")[0];
      void leaf.view.handleInput("/exit");
      return 1;
    `);
    await sleep(500);
    console.log(`PASS 1d memory: ${iso.detail}`);
    console.log(`PASS 1d: popup chat explain-first + /feynman + /check-understanding + /example /simpler /analogy /why + /save ([[${savedFromChat}]], ${savedFm.kind}, tags ${JSON.stringify(savedFm.tags)}) + /exit`);

    // ── 1d. One resource cap for the whole app; bare ^{question}; closing the source tab ends its chats ──
    await ob.ev(`const p = app.plugins.plugins["aieduc-annotate"]; p.data.settings.maxParallelChats = 1; await p.saveData(p.data); return 1;`);
    await openNote(ob, TMP_SRC);
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor;
      const end = { line: ed.lastLine(), ch: ed.getLine(ed.lastLine()).length };
      ed.replaceRange("\\n==Parkway buses carried poorer riders==^{question}\\n\\nMoses kept the overpasses low on purpose.^{question}\\n", end, end);
      ed.setCursor({ line: 0, ch: 0 });
      return 1;
    `);
    const capped = await waitFor<{ leaves: number; next: string }>(ob, `
      const p = app.plugins.plugins["aieduc-annotate"];
      const leaves = app.workspace.getLeavesOfType("anamnesis-chat").length;
      return leaves === 1 && p.chats.queuedCount === 1 ? { leaves, next: p.store.header.next ?? "" } : null;
    `, 20000);
    await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput("/exit"); return 1;`);
    // The waiting chat opens once the first ends; a bare ^{question} targets the sentence before it.
    const bare = await waitFor<string>(ob, `
      const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view;
      return v?.req && app.plugins.plugins["aieduc-annotate"].chats.queuedCount === 0 ? v.req.passage : null;
    `, 20000);
    if (!/Moses kept the overpasses low on purpose/.test(bare)) throw new Error(`1d FAIL: the queued bare ^{question} chat targets "${bare}"`);
    // Closing the source note's tab ends its chats.
    await ob.ev(`for (const l of app.workspace.getLeavesOfType("markdown")) if (l.view.file?.path === arg) l.detach(); return 1;`, TMP_SRC);
    await waitFor<boolean>(ob, `return app.workspace.getLeavesOfType("anamnesis-chat").length === 0;`, 10000);
    await ob.ev(`const p = app.plugins.plugins["aieduc-annotate"]; p.data.settings.maxParallelChats = 3; await p.saveData(p.data); return 1;`);
    console.log(`PASS 1d cap: cap 1 kept 1 chat open and 1 waiting ("${capped.next}"); /exit opened the waiting bare ^{question} chat on "${bare.slice(0, 50)}"; closing the source tab closed it`);

    // ── 1d. Memory across chats: a word only the first chat saw comes back in a later, separate chat on another note ──
    const memNote = (p: string, line: string) => ob.ev(`
      const old = app.vault.getAbstractFileByPath(arg.p); if (old) await app.vault.delete(old);
      await app.vault.create(arg.p, "---\\nfileClass:\\n  - reading\\n  - article\\ntitle: e2e-memory\\ndate: 2026-12-20\\nnote-author:\\n  - me\\ncourse: EDUC1485\\n---\\n# Planetary Motion\\n\\n" + arg.line + "\\n");
      return 1;
    `, { p, line });
    const memChat = async (p: string) => {
      await sleep(1500);
      await openNote(ob, p);
      await ob.ev(`const ed = app.workspace.activeEditor.editor; const i = ed.lastLine() - 1; ed.replaceRange("^{question}", { line: i, ch: ed.getLine(i).length }); ed.setCursor({ line: 0, ch: 0 }); return 1;`);
      await waitFor(ob, `const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view; return v?.turns?.length >= 1 && !v.busy;`, 90000);
    };
    const memExit = async () => {
      await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput("/exit"); return 1;`);
      await waitFor(ob, `return app.workspace.getLeavesOfType("anamnesis-chat").length === 0;`, 10000);
    };
    createdVaultPaths.push(TMP_MEM_A, TMP_MEM_B);
    await memNote(TMP_MEM_A, `Kepler called the equal-areas pattern the ${MEM_WORD} rule.`);
    await memNote(TMP_MEM_B, "Kepler showed that a planet moves faster when it is closer to the sun.");
    await memChat(TMP_MEM_A);
    await memExit();
    const t0 = Date.now();
    while (!memoriesWith(MEM_WORD) && Date.now() - t0 < 60000) await sleep(2000);
    if (!memoriesWith(MEM_WORD)) throw new Error(`1d memory FAIL: the first chat's turn with ${MEM_WORD} was not saved in Mnemopi within 60 s`);
    await memChat(TMP_MEM_B);
    const memTurns = await ob.ev<number>(`return app.workspace.getLeavesOfType("anamnesis-chat")[0].view.turns.length;`);
    await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0].view.handleInput("In an earlier session we discussed Kepler. What name did Kepler give the equal-areas pattern?"); return 1;`);
    const recalled = await waitFor<string>(ob, `const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view; return v && v.turns.length >= arg + 2 && !v.busy ? v.turns[v.turns.length - 1].text : null;`, 90000, memTurns);
    await memExit();
    if (!recalled.includes(MEM_WORD)) throw new Error(`1d memory FAIL: the second chat did not recall ${MEM_WORD}: ${recalled.slice(0, 300)}`);
    console.log(`PASS 1d memory across chats: chat 1 on ${TMP_MEM_A} saw ${MEM_WORD}; Mnemopi saved it; chat 2 on ${TMP_MEM_B} answered "${recalled.slice(0, 90).replace(/\n/g, " ")}…"`);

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
    const droppedFrom = (p: string) => consoleErrors.some((e) => e.startsWith(`anamnesis: dropped card from ${p}:`));
    const [filledAtomic, emptyAtomic] = [firstAtomic, createdAtomics[1]];
    const savedPath = `Atomic Notes/${savedFromChat}.md`;
    const savedKind = await ob.ev<string>(`return String(app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter?.kind ?? "");`, savedPath);
    const savedDeck = ["example", "question", "thoughts"].includes(savedKind) ? "Anamnesis::EDUC1485::Revisit" : "Anamnesis::EDUC1485";
    const problems = [
      // Spec 1f: cards come from every non-empty Atomic note from this source (filled, saved); untouched empty notes get none.
      // A note whose every card failed the checks twice gives none, but its drop must be logged.
      !cardsOf(filledAtomic).length && !droppedFrom(filledAtomic) && `no card (and no logged drop) from the filled note ${filledAtomic}`,
      cardsOf(filledAtomic).some((c) => c.deck !== "Anamnesis::EDUC1485" || c.purpose !== "memorize") && `filled ${filledAtomic} cards not Memorize in Anamnesis::EDUC1485`,
      cardsOf(emptyAtomic).length && `${cardsOf(emptyAtomic).length} card(s) from the untouched empty note ${emptyAtomic}`,
      !cardsOf(savedPath).length && !droppedFrom(savedPath) && `no card (and no logged drop) from the /save note ${savedPath}`,
      cardsOf(savedPath).some((c) => c.deck !== savedDeck) && `/save note (${savedKind}) cards not in ${savedDeck}`,
      // "...plus the reading's Revisit card", in the same list.
      cardsOf(TMP_SRC).length !== 1 && `${cardsOf(TMP_SRC).length} reading Revisit card(s) in the list`,
      cardsOf(TMP_SRC).some((c) => c.deck !== "Anamnesis::EDUC1485::Revisit") && `reading's Revisit card not in Anamnesis::EDUC1485::Revisit`,
    ].filter(Boolean);
    if (problems.length) throw new Error(`1f FAIL: ${problems.join("; ")}. List: ${JSON.stringify(wrapup)}`);
    console.log(`PASS 1f draft+judge: ${wrapup.cards.length} card(s) kept by default (${wrapup.dropped} dropped): filled ${cardsOf(filledAtomic).length}, /save ${savedKind} ${cardsOf(savedPath).length}, empty 0`);

    // In the panel: skip one card (spec 1f "skip any; a skipped card is gone"), then push the rest.
    // The skipped card is an Atomic note's card; the reading's Revisit card stays kept so the later checks can use it.
    const skipped = wrapup.cards.find((c) => c.notePath !== TMP_SRC);
    if (!skipped) throw new Error(`1f FAIL: no Atomic note card in the list to skip: ${JSON.stringify(wrapup)}`);
    const panel = ob.page.locator(`.workspace-leaf-content[data-type="anamnesis-panel"]`);
    await panel.locator(".anamnesis-wrapup-card").nth(wrapup.cards.indexOf(skipped)).getByRole("button", { name: "Skip" }).click();
    const keptCount = wrapup.cards.length - 1;
    // Spec 1f "Anki open? no: cards wait, nothing is lost". Anki stays open; the plugin's AnkiConnect address points at a closed port.
    const closedSettings = await openSettings(ob);
    await settingRow(closedSettings, "Anki").locator("input[type=text]").fill(CLOSED_ANKI);
    const closedNotice = await settingsTest(ob, closedSettings, "Anki");
    await ob.ev(`app.setting.close(); return 1;`);
    await panel.getByRole("button", { name: `Push ${keptCount} card${keptCount === 1 ? "" : "s"} to Anki` }).click();
    const waiting = await waitFor<{ cards: number; recall: number; told: string }>(ob, `
      const p = app.plugins.plugins["aieduc-annotate"];
      if (p.store.header.busy || !p.data.pendingRecall.length) return null;
      return { cards: p.data.pending.reduce((n, j) => n + j.cards.length, 0), recall: p.data.pendingRecall.length, told: p.store.items.filter(i => i.id === "anki-closed" || i.id === "finish-err").map(i => i.text).join(" | ") };
    `, 30000);
    const inAnkiWhileClosed = (await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` })).length;
    const waitProblems = [
      closedNotice !== "Anki is closed. Open Anki with AnkiConnect installed." && `Anki Test said "${closedNotice}"`,
      waiting.cards !== keptCount - 1 && `${waiting.cards} of ${keptCount - 1} cards waiting`,
      waiting.recall !== 1 && `${waiting.recall} recall cards waiting`,
      !waiting.told.includes("Anki is closed") && `reader not told: "${waiting.told}"`,
      inAnkiWhileClosed && `${inAnkiWhileClosed} notes reached Anki while it looked closed`,
    ].filter(Boolean);
    if (waitProblems.length) throw new Error(`1f cards wait FAIL: ${waitProblems.join("; ")}`);
    // Anki "opens again": restore the address, then a stats refresh pushes what waited.
    const openSettingsPage = await openSettings(ob);
    await settingRow(openSettingsPage, "Anki").locator("input[type=text]").fill("http://127.0.0.1:8765");
    const openNotice = await settingsTest(ob, openSettingsPage, "Anki");
    await ob.ev(`app.setting.close(); return 1;`);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:refresh-stats"); return 1;`);
    await waitFor<boolean>(ob, `const p = app.plugins.plugins["aieduc-annotate"]; return !p.data.pending.length && !p.data.pendingRecall.length;`, 60000);
    console.log(`PASS 1f cards wait: with AnkiConnect unreachable ("${closedNotice}") ${waiting.cards} cards and ${waiting.recall} recall card waited, 0 reached Anki, panel said "${waiting.told}"; address restored ("${openNotice}"), Refresh Anki stats pushed them`);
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

    // A second course shares the one "Anamnesis Revisit" preset: finish the diagram source (ImageProcessingCV).
    // Its diagram note gets no card (an Image Occlusion hint), so the list holds only the reading's Revisit card.
    await openNote(ob, TMP_DIAG);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:finish-reading"); return 1;`);
    const diagList = await waitFor<{ kinds: string[]; hints: string[] }>(ob, `
      const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.type === "wrapup-cards" && i.id === "wrapup:" + arg);
      return item ? { kinds: item.cards.map(c => c.kind), hints: item.hints.map(h => h.hint) } : null;
    `, 120000, TMP_DIAG);
    if (diagList.kinds.join() !== "recall" || !diagList.hints.length) throw new Error(`1f FAIL: diagram source list ${JSON.stringify(diagList)}`);
    await ob.ev(`const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.id === "wrapup:" + arg); item.onPush(item.cards); return 1;`, TMP_DIAG);
    await waitFor<number[]>(ob, `const r = await app.plugins.plugins["aieduc-annotate"].ctx.anki("findNotes", { query: "tag:" + arg }); return r.length ? r : null;`, 30000, DIAG_TAG);
    const cvRevCfg = await anki<{ id: number; name: string }>("getDeckConfig", { deck: "Anamnesis::ImageProcessingCV::Revisit" });
    const eduRevCfg = await anki<{ id: number; name: string }>("getDeckConfig", { deck: "Anamnesis::EDUC1485::Revisit" });
    if (cvRevCfg.id !== eduRevCfg.id) throw new Error(`1f FAIL: Revisit presets differ by course: ${cvRevCfg.name}#${cvRevCfg.id} vs ${eduRevCfg.name}#${eduRevCfg.id}`);
    console.log(`PASS 1f shared preset: diagram note gave no card ("${diagList.hints[0].slice(0, 60)}"); ImageProcessingCV and EDUC1485 Revisit decks share preset #${cvRevCfg.id} "${cvRevCfg.name}"`);

    // ── 1f. Reviews: a missed reading Revisit card opens the misses list; a Memorize card with 2 lapses gets one new-angle card ──
    // Real answers on cards this run pushed (their review-log rows outlive the cards; approved).
    const [recallCard] = await anki<number[]>("findCards", { query: `tag:${SRC_TAG} tag:anamnesis::recall` });
    await rawAnki("answerCards", { answers: [{ cardId: recallCard, ease: 1 }] });
    const memorizeCards = await anki<{ cardId: number; tags?: string[] }[]>("cardsInfo", {
      cards: await anki<number[]>("findCards", { query: `tag:${SRC_TAG} "deck:Anamnesis::EDUC1485" -"deck:Anamnesis::EDUC1485::*" -tag:anamnesis::recall` }),
    });
    const weak = memorizeCards[0];
    if (!weak) throw new Error("1f reviews FAIL: no Memorize card from this run in Anamnesis::EDUC1485");
    // Easy graduates the new card to review; Again from review is a lapse; Easy brings it back from relearning.
    for (const ease of [4, 1, 4, 1]) await rawAnki("answerCards", { answers: [{ cardId: weak.cardId, ease }] });
    const [weakInfo] = await anki<{ lapses: number; note: number }[]>("cardsInfo", { cards: [weak.cardId] });
    const weakTags = (await anki<{ tags: string[] }[]>("notesInfo", { notes: [weakInfo.note] }))[0].tags;
    const weakAnkiId = weakTags.find((t) => t.startsWith("anki-id::"))!.slice("anki-id::".length);
    if (weakInfo.lapses !== 2) throw new Error(`1f reviews FAIL: the Memorize card has ${weakInfo.lapses} lapses after Easy, Again, Easy, Again`);
    await openNote(ob, TMP_SRC);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:refresh-stats"); return 1;`);
    type Miss = { term: string; kind: string; linked: boolean };
    const misses = await waitFor<{ grade: number; ideas: Miss[]; links: string[] }>(ob, `
      const item = app.plugins.plugins["aieduc-annotate"].store.items.find(i => i.id === "misses:" + arg);
      const f = app.vault.getAbstractFileByPath(arg);
      return item ? { grade: item.grade, ideas: item.ideas.map(x => ({ term: x.term, kind: x.kind, linked: !!x.linked })), links: (app.metadataCache.getFileCache(f)?.links ?? []).map(l => (l.displayText ?? l.link).toLowerCase()) } : null;
    `, 60000, TMP_SRC);
    const linkedMiss = misses.ideas.filter((i) => i.linked || misses.links.includes(i.term.toLowerCase()));
    if (misses.grade !== 1 || !misses.ideas.length || linkedMiss.length) throw new Error(`1f misses FAIL: ${JSON.stringify(misses)}`);
    // Confirm the first idea: it becomes a [[term]]^{kind} mark in the source; skip the rest.
    const first = misses.ideas[0];
    const missesEl = panel.locator(".anamnesis-misses");
    await missesEl.getByRole("button", { name: "Add link and card" }).click();
    for (let i = 1; i < misses.ideas.length; i++) await missesEl.getByRole("button", { name: "Skip" }).click();
    const esc = first.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const marked = await waitFor<string>(ob, `
      const t = await app.vault.read(app.vault.getAbstractFileByPath(arg.p));
      const m = t.match(new RegExp("\\\\[\\\\[[^\\\\]]*" + arg.term + "\\\\]\\\\]\\\\^\\\\{" + arg.kind + "\\\\}", "i"));
      return m ? m[0] : null;
    `, 60000, { p: TMP_SRC, term: esc, kind: first.kind });
    const missesGone = await waitFor<boolean>(ob, `return !app.plugins.plugins["aieduc-annotate"].store.items.some(i => i.id === "misses:" + arg);`, 10000, TMP_SRC);
    console.log(`PASS 1f misses: Again on the reading's Revisit card -> ${misses.ideas.length} unlinked idea(s); confirmed "${first.term}" became ${marked}; skipped the rest (list closed: ${missesGone})`);

    // The plugin decides once per weak card: it offers a card, or its card fails the code gate and nothing is offered.
    const angleState = await waitFor<{ text: string | null }>(ob, `
      const p = app.plugins.plugins["aieduc-annotate"];
      const item = p.store.items.find(i => i.id === "angle:" + arg);
      return item || p.data.offeredWeak.includes(arg) ? { text: item ? item.card.text : null } : null;
    `, 120000, weakAnkiId);
    if (!angleState.text) throw new Error(`1f new angle FAIL: the plugin handled ${weakAnkiId} but offered no card (its card failed the code gate)`);
    const angle = { text: angleState.text };
    const notesBeforeAngle = await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` });
    await panel.locator(".anamnesis-new-angle").getByRole("button", { name: "Add card" }).click();
    const angleNote = await waitFor<number>(ob, `
      const r = await app.plugins.plugins["aieduc-annotate"].ctx.anki("findNotes", { query: "tag:" + arg.tag });
      return r.find(id => !arg.before.includes(id)) ?? null;
    `, 30000, { tag: SRC_TAG, before: notesBeforeAngle });
    const angleDeck = (await anki<{ deckName: string }[]>("cardsInfo", { cards: await anki<number[]>("findCards", { query: `nid:${angleNote}` }) }))[0].deckName;
    const weakStill = (await anki<{ lapses: number }[]>("cardsInfo", { cards: [weak.cardId] }))[0];
    // Once per weak card: the next stats read offers nothing new for it.
    await ob.ev(`app.commands.executeCommandById("aieduc-annotate:refresh-stats"); return 1;`);
    await sleep(8000);
    const offeredAgain = await ob.ev<boolean>(`return app.plugins.plugins["aieduc-annotate"].store.items.some(i => i.id === "angle:" + arg);`, weakAnkiId);
    if (angleDeck !== "Anamnesis::EDUC1485" || !weakStill || offeredAgain) throw new Error(`1f new angle FAIL: deck ${angleDeck}, old card kept ${!!weakStill}, offered again ${offeredAgain}`);
    console.log(`PASS 1f new angle: 2 lapses on ${weakAnkiId} -> one card offered ("${angle.text.slice(0, 70)}"); Add card pushed note ${angleNote} to ${angleDeck}; the old card stays; not offered again`);
  } catch (e) {
    if (consoleErrors.length) console.error(`Obsidian console errors during the run:\n${consoleErrors.join("\n---\n")}`);
    const panel = await ob.ev<string[]>(`return app.plugins.plugins["aieduc-annotate"].store.items.map(i => i.type + ": " + (i.text ?? ""));`).catch(() => []);
    if (panel.length) console.error(`Panel items:\n${panel.join("\n")}`);
    const state = await ob.ev(`
      const p = app.plugins.plugins["aieduc-annotate"];
      const notes = app.vault.getMarkdownFiles().filter(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("_e2e_")).map(f => f.path);
      return { busy: p.store.header.busy, active: app.workspace.getActiveFile()?.path, e2eNotes: notes, editorMarks: (app.workspace.activeEditor?.editor?.getValue() ?? "").match(/\\[\\[[^\\]]+\\]\\]\\^\\{\\w+\\}/g) };
    `).catch(() => null);
    console.error(`State: ${JSON.stringify(state)}`);
    const notices = await ob.ev<string[]>(`return window.__e2eNotices ?? [];`).catch(() => []);
    if (notices.length) console.error(`Notices:\n${notices.join("\n")}`);
    const chats = await ob.ev<string[]>(`return app.workspace.getLeavesOfType("anamnesis-chat").flatMap(l => (l.view.turns ?? []).map(t => t.role + ": " + t.text.slice(0, 200)));`).catch(() => []);
    if (chats.length) console.error(`Chat turns:\n${chats.join("\n")}`);
    throw e;
  } finally {
    // Clean up all temporary Anki cards and temporary vault files
    // By tag, not by the ids a step collected: a step that fails after a push must not leave cards behind.
    const leftover = (await Promise.all(E2E_TAGS.map((t) => anki<number[]>("findNotes", { query: `tag:${t}` })))).flat();
    const toUndo = [...new Set([...createdAnkiNoteIds, ...leftover])];
    if (toUndo.length) {
      const { kept } = await undoPush(anki, toUndo, { tries: 2, waitMs: 500 });
      // undoPush keeps studied notes, as the app must; the notes this run reviewed are its own, found by its tags.
      if (kept.length) await rawAnki("deleteNotes", { notes: kept });
    }
    // Deepest first, so a parent deck is checked after its subdecks are gone.
    const newDecks = (await rawAnki<string[]>("deckNames"))
      .filter((d) => !decksBefore.has(d) && isAnamnesisDeck(d))
      .sort((a, b) => b.split("::").length - a.split("::").length);
    for (const deck of newDecks) {
      if (!(await rawAnki<number[]>("findCards", { query: `deck:"${deck}"` })).length) await rawAnki("deleteDecks", { decks: [deck], cardsToo: true });
    }
    // Atomic notes the run made later (a confirmed miss) carry an e2e source.
    await ob.ev(`
      for (const p of arg.paths) {
        const f = app.vault.getAbstractFileByPath(p);
        if (f) await app.vault.delete(f);
      }
      for (const f of app.vault.getMarkdownFiles()) {
        if (f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("_e2e_")) await app.vault.delete(f);
      }
      return 1;
    `, { paths: createdVaultPaths });
    memoriesWith(MEM_WORD, true);
    await ob.close();
  }

  // Verify non-Anamnesis collection is 100% untouched
  const after = await nonAnamnesisState();
  const leftoverE2e = (await Promise.all(E2E_TAGS.map((t) => anki<number[]>("findNotes", { query: `tag:${t}` })))).flat();
  const leftoverDecks = (await rawAnki<string[]>("deckNames")).filter((d) => !decksBefore.has(d));
  const leftoverMemories = memoriesWith(MEM_WORD);
  const changed = [...after.mods].filter(([k, v]) => before.mods.get(k) !== v).length + [...before.mods.keys()].filter((k) => !after.mods.has(k)).length;
  if (changed || leftoverE2e.length !== 0 || leftoverDecks.length || leftoverMemories) {
    throw new Error(`SAFETY FAIL: ${changed} non-anamnesis note/card mod time(s) changed, appeared or vanished; leftover e2e notes=${leftoverE2e.length}; decks the run created and left: ${JSON.stringify(leftoverDecks)}; memories with ${MEM_WORD}: ${leftoverMemories}`);
  }
  console.log(`PASS SAFETY: 0 leftover e2e notes; every deck the run created is gone again; 0 memories hold the test word; all ${after.notes} non-anamnesis notes and ${after.cards} cards have the same mod times as before.`);
}

main().catch((e) => {
  console.error("E2E FAILED:", e);
  process.exit(1);
});
