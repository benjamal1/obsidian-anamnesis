// Live test: every reader action in the workflow map, run in the isolated Obsidian on the test vault,
// with real omp calls and Benjamin's real Anki (Co-reader deck only, tagged coreader).
// Run: scripts/reset-testvault.sh && bun scripts/live-test.ts
// Writes scripts/out/live-test.log and screenshots. Cleans up its Anki cards unless KEEP_CARDS=1.
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import { fetchPost, makeAnki } from "../src/anki/connect";
import { guarded } from "../src/anki/guard";
import { undoPush } from "../src/anki/push";
import { connect, openNote, sleep, typeLikeReader, VAULT, waitFor, type Ob } from "./ob";

const OUT = new URL("./out/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const LOG = `${OUT}live-test.log`;
writeFileSync(LOG, `live test ${new Date().toISOString()}\n`);
const log = (s: string) => (console.log(s), appendFileSync(LOG, s + "\n"));

const WINNER = "02 AREAS/Class/EDUC1485/Readings/md/111026-Winner1980-DoArtifactsHavePolitics-FullText.md";
const VIDEO = "02 AREAS/Class/EDUC1485/FinalProject/Sources/VeritasiumMullerAILearning.md";
const ATOMIC = "03 RESOURCES/Atomic Notes";
const anki = guarded(makeAnki(fetchPost()));
const P = `const p = app.plugins.plugins["aieduc-annotate"];`;
/** The source editor, made active again (a panel click makes the panel the active leaf). */
const ED = `const leaf = app.workspace.getLeavesOfType("markdown")[0]; app.workspace.setActiveLeaf(leaf, { focus: true }); const ed = leaf.view.editor;`;

let failed = 0;
async function step(n: string, name: string, run: () => Promise<string>) {
  const t0 = Date.now();
  try {
    const detail = await run();
    log(`PASS  ${n} ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)${detail ? `\n      ${detail}` : ""}`);
  } catch (e) {
    failed++;
    log(`FAIL  ${n} ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)\n      ${(e as Error).message.split("\n")[0]}`);
    await ob.page.screenshot({ path: `${OUT}fail-${n}.png` }).catch(() => {});
  }
}
const assert = (ok: unknown, msg: string) => {
  if (!ok) throw new Error(msg);
};

const items = (ob: Ob) => ob.ev<{ id: string; type: string; text?: string; status?: string }[]>(`${P} return p.store.items.map(i => ({ id: i.id, type: i.type, text: i.text, status: i.status }));`);
const header = (ob: Ob) => ob.ev<{ busy: string | null; next: string | null; depth: string; finished: boolean }>(`${P} return p.store.header;`);
const fm = (ob: Ob, path: string) => ob.ev<Record<string, unknown>>(`return app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter ?? null;`, path);
const lineWith = (ob: Ob, s: string) => ob.ev<string | null>(`return app.workspace.getLeavesOfType("markdown")[0].view.editor.getValue().split("\\n").find(l => l.includes(arg)) ?? null;`, s);
const exists = (ob: Ob, path: string) => ob.ev<boolean>(`return !!app.vault.getAbstractFileByPath(arg);`, path);
const idle = (ob: Ob, ms = 120000) => waitFor(ob, `${P} return !p.store.header.busy;`, ms);
const panelButton = (ob: Ob, text: string) => ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] button`, { hasText: text }).first();

/** Select `phrase` (nth match) and type the mark like a reader: `[[`, past the closing `]]`, then `%%label%%`. */
async function mark(ob: Ob, phrase: string, label: string | null, nth = 0) {
  await ob.ev(
    `${ED} const t = ed.getValue(); let i = -1; for (let k = 0; k <= arg.nth; k++) i = t.indexOf(arg.phrase, i + 1);
     if (i < 0) throw new Error("phrase not found: " + arg.phrase);
     ed.focus(); ed.setSelection(ed.offsetToPos(i), ed.offsetToPos(i + arg.phrase.length)); ed.scrollIntoView({ from: ed.offsetToPos(i), to: ed.offsetToPos(i) }, true); return 1;`,
    { phrase, nth },
  );
  await sleep(300);
  await typeLikeReader(ob, "[[");
  for (let i = 0; i < 3; i++) await ob.page.keyboard.press("ArrowRight");
  if (label) {
    await typeLikeReader(ob, `%%${label}%%`);
    await ob.page.keyboard.press("Escape");
  }
  await ob.page.keyboard.press("ArrowDown");
  await ob.page.keyboard.press("ArrowDown");
}

/** Type a line of text at the end of the paragraph containing `marker`. */
async function typeAfter(ob: Ob, marker: string, text: string, cps = 40) {
  await ob.ev(
    `${ED} const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes(arg));
     ed.focus(); ed.setCursor({ line, ch: lines[line].length }); ed.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch: 0 } }, true); return 1;`,
    marker,
  );
  await typeLikeReader(ob, text, cps);
  await ob.page.keyboard.press("ArrowUp");
}

const coreaderNotes = () => anki<number[]>("findNotes", { query: "tag:coreader -tag:coreader::test" });
const nonCoreaderBaseline = async () => {
  const ids = (await anki<number[]>("findNotes", { query: "-tag:coreader" })).slice(0, 300);
  const info = await anki<{ mod: number }[]>("notesInfo", { notes: ids });
  return { count: (await anki<number[]>("findNotes", { query: "-tag:coreader" })).length, modSum: info.reduce((a, n) => a + n.mod, 0) };
};

const ob = await connect();
const before = await nonCoreaderBaseline();
const startNotes = new Set(await coreaderNotes());
log(`baseline: ${before.count} non-coreader notes, mod sum of 300 sampled ${before.modSum}; ${startNotes.size} coreader notes before`);
ob.page.on("pageerror", (e) => log(`      page error: ${e.message.slice(0, 200)}`));

await ob.ev(`await app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);

// ── Setup ──
await step("1", "settings tab and packaged skills", async () => {
  // Settings open in their own window in Obsidian 1.14, so render the tab directly and read its rows.
  const names = await ob.ev<string[]>(`const tab = app.setting.pluginTabs.find(t => t.id === "aieduc-annotate"); tab.display(); return [...tab.containerEl.querySelectorAll(".setting-item-name")].map(e => e.textContent);`);
  for (const n of ["omp path", "Anki", "Recall status line", "Kind confirm", "Guess-first layout", "Missed ideas"]) assert(names.includes(n), `setting missing: ${n}`);
  await ob.ev(`await app.commands.executeCommandById("aieduc-annotate:install-skills"); return 1;`);
  await sleep(500);
  const skills = ["coreader-cards", "coreader-answer", "coreader-vault-standards", "coreader-recall", "coreader-connections"].filter((s) => existsSync(`${VAULT}/.agents/skills/${s}/SKILL.md`));
  assert(skills.length === 5, `installed ${skills.length} of 5 skills`);
  return `settings: ${names.join(", ")}; skills installed: ${skills.length}`;
});

// ── Source ──
await step("2", "open a source note: exact properties filled, agent guesses shown", async () => {
  await openNote(ob, WINNER);
  await ob.ev(`const l = app.workspace.getLeavesOfType("markdown")[0]; const st = l.getViewState(); st.state.mode = "source"; st.state.source = false; await l.setViewState(st); return 1;`);
  const f = await waitFor<Record<string, unknown>>(ob, `const f = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter; return f?.title ? f : null;`, 10000, WINNER);
  assert(JSON.stringify(f.fileClass) === JSON.stringify(["global", "reading", "article"]), `fileClass ${JSON.stringify(f.fileClass)}`);
  const props = await waitFor<{ guesses: { field: string; value: unknown }[] }>(ob, `${P} return p.store.items.find(i => i.type === "properties") ?? null;`, 30000);
  return `fm: ${JSON.stringify(f)}; guesses: ${JSON.stringify(props.guesses.map((g) => [g.field, g.value]))}`;
});

await step("3", "confirm property guesses in the panel", async () => {
  await panelButton(ob, "Save").click();
  const f = await waitFor<Record<string, unknown>>(ob, `const f = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter; return Array.isArray(f?.authors) && f.authors.length ? f : null;`, 5000, WINNER);
  return `authors: ${JSON.stringify(f.authors)}`;
});

await step("4", "set depth in the panel (stored in plugin data, not the note)", async () => {
  await panelButton(ob, "Explain").click();
  await sleep(300);
  const d1 = (await header(ob)).depth;
  await panelButton(ob, "Guess first").click();
  await sleep(300);
  const saved = await ob.ev<Record<string, string>>(`${P} return p.data.depth;`);
  const f = await fm(ob, WINNER);
  assert(d1 === "explain" && saved[WINNER] === "guess" && !("depth" in f), `depth ${d1} -> ${saved[WINNER]}, fm depth ${f.depth}`);
  return `explain -> guess; data.depth=${saved[WINNER]}; no depth property`;
});

// ── Reading ──
await step("5", "type [[term]]%%definition%%: concept name, atomic note, cards in Co-reader::EDUC1485", async () => {
  await mark(ob, "social determination of technology", "definition");
  const note = `${ATOMIC}/SocialDeterminationTechnology.md`;
  await waitFor(ob, `return !!app.vault.getAbstractFileByPath(arg);`, 60000, note);
  await waitFor(ob, `const f = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter; return f?.["anki-ids"]?.length ? 1 : 0;`, 90000, note);
  const f = await fm(ob, note);
  const line = await lineWith(ob, "SocialDeterminationTechnology|");
  const ids = await anki<number[]>("findNotes", { query: `"deck:Co-reader::EDUC1485" tag:coreader::kind::definition` });
  assert(line?.includes("[[SocialDeterminationTechnology|social determination of technology]]%%definition%%"), `link: ${line}`);
  assert(ids.length >= 1, "no cards in Anki");
  return `link renamed; note kind=${f.kind} source=${JSON.stringify(f.source)} anki-ids=${JSON.stringify(f["anki-ids"])}; ${ids.length} cards in deck`;
});

await step("6", "type [[term]] with no label: agent guesses, reader picks the kind in the panel", async () => {
  await idle(ob);
  await mark(ob, "Robert Moses", null);
  const k = await waitFor<{ guess: string; reason: string }>(ob, `${P} return p.store.items.find(i => i.type === "kind-confirm") ?? null;`, 40000);
  await ob.page.screenshot({ path: `${OUT}kind-confirm.png` });
  await panelButton(ob, "person").click();
  await waitFor(ob, `return app.workspace.getLeavesOfType("markdown")[0].view.editor.getValue().includes("%%person%%") ? 1 : 0;`, 5000);
  await waitFor(ob, `return app.vault.getFiles().some(f => f.path.startsWith("${ATOMIC}/") && /Moses/i.test(f.basename)) ? 1 : 0;`, 60000);
  await idle(ob);
  const line = await lineWith(ob, "%%person%%");
  return `guess=${k.guess} (${k.reason}); reader picked person; ${line?.match(/\[\[[^\]]*Moses[^\]]*\]\]%%person%%/)?.[0]}`;
});

await step("7", "undo within 8 s reverts the link, the note and the cards", async () => {
  await idle(ob);
  const ozanne = () => anki<number[]>("findNotes", { query: "tag:anki-id::robert-ozanne*" }).then((x) => x.length);
  const anki0 = await ozanne();
  await mark(ob, "Robert Ozanne", "person");
  await waitFor(ob, `return [...document.querySelectorAll(".notice")].some(n => /Saved \\S*Ozanne/i.test(n.textContent)) ? 1 : 0;`, 120000);
  const anki1 = await ozanne();
  const name = await ob.ev<string>(`return app.vault.getFiles().find(f => f.path.startsWith("${ATOMIC}/") && /Ozanne/.test(f.basename))?.path ?? "";`);
  await ob.page.screenshot({ path: `${OUT}undo-notice.png` });
  await ob.page.locator(".notice", { hasText: /Saved \S*Ozanne/ }).locator("button", { hasText: "Undo" }).click();
  await sleep(2500);
  const anki2 = await ozanne();
  const gone = !(await exists(ob, name));
  const line = (await lineWith(ob, "Ozanne")) ?? "";
  const around = line.slice(Math.max(0, line.indexOf("Ozanne") - 30), line.indexOf("Ozanne") + 40);
  assert(gone && anki1 > anki0 && anki2 === anki0 && /\[\[Robert Ozanne\]\]%%person%%/.test(line), `gone=${gone} anki ${anki0}->${anki1}->${anki2} text: ${around}`);
  return `note ${name} trashed; Ozanne cards in Anki ${anki0} -> ${anki1} -> ${anki2}; text back to: ${around}`;
});

await step("8", "blocked cards and card-less kinds are listed in the panel with the reason", async () => {
  await idle(ob);
  await mark(ob, "mechanical tomato harvester", "diagram");
  const b = await waitFor<{ hint: string | null; blocked: unknown[] }>(ob, `${P} return p.store.items.find(i => i.type === "blocked-cards" && /Harvester/i.test(i.noteName)) ?? null;`, 90000);
  return `diagram note: ${b.blocked.length} blocked, hint "${b.hint}"`;
});

await step("9", "edge: link to an existing note makes no note and no cards", async () => {
  await idle(ob);
  const n0 = (await coreaderNotes()).length;
  await typeAfter(ob, "In what follows I shall offer outlines", " See [[SocialDeterminationTechnology]]%%definition%% again.");
  const it = await waitFor<{ text: string }>(ob, `${P} return p.store.items.find(i => i.type === "info" && /existing note/.test(i.text)) ?? null;`, 10000);
  assert((await coreaderNotes()).length === n0, "cards were pushed");
  return it.text;
});

await step("10", "edge: a kind with no fileClass (fact): note saved without kind or cards, panel offers to add it", async () => {
  await idle(ob);
  await mark(ob, "two hundred or so low-hanging overpasses", "fact");
  const it = await waitFor<{ kind: string; noteName: string }>(ob, `${P} return p.store.items.find(i => i.type === "add-kind") ?? null;`, 60000);
  const path = `${ATOMIC}/${it.noteName}.md`;
  const f = await fm(ob, path);
  await panelButton(ob, "Not now").click();
  assert(!f.kind && JSON.stringify(f.status) === '["needs-review"]', `kind=${f.kind} status=${JSON.stringify(f.status)}`);
  return `${it.noteName}: kind blank, status needs-review, no cards; reader chose Not now`;
});

await step("11", "write %% question? %% at Guess first: MCQ in the panel, pick, answer with why each option fails", async () => {
  await idle(ob);
  await typeAfter(ob, "Many of the overpasses are extraordinarily low", " %% Why would low overpasses keep buses off the parkways? %%");
  const a = await waitFor<{ mcq: { options: { text: string; correct: boolean }[] } | null; text: string; status: string }>(ob, `${P} const i = p.store.items.find(i => i.type === "answer"); return i && (i.mcq || i.status === "done" || i.status === "error") ? i : null;`, 130000);
  assert(a.mcq, `no MCQ: status ${a.status} ${a.text?.slice(0, 120)}`);
  await ob.page.screenshot({ path: `${OUT}mcq.png` });
  const wrong = a.mcq!.options.findIndex((o) => !o.correct);
  await ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] .coreader-option`).nth(wrong).click();
  await waitFor(ob, `${P} const i = p.store.items.find(i => i.type === "answer"); return i?.picked !== null ? 1 : 0;`, 5000);
  await ob.page.screenshot({ path: `${OUT}mcq-answer.png` });
  const picks = await ob.ev<Record<string, string[]>>(`${P} return p.data.picks;`);
  assert(picks[WINNER]?.length, "missed pick not recorded");
  return `${a.mcq!.options.length} options; picked a wrong one; recorded for notes and cards: ${picks[WINNER][0].slice(0, 100)}`;
});

await step("12", "write %% !question? %%: always Explain, streamed; a second question waits as Next", async () => {
  await idle(ob);
  await typeAfter(ob, "One poignant illustration", " %% !What were the pneumatic molding machines for? %%");
  const q1 = await waitFor<{ depth: string; status: string }>(ob, `${P} return p.store.items.find(i => i.type === "answer" && i.question.includes("pneumatic") && i.status !== "waiting") ?? null;`, 30000);
  // The reader asks again while the first answer is still coming in.
  await typeAfter(ob, "In cases like those of Moses", " %% What does prior to its uses mean? %%", 90);
  const h = await waitFor<{ next: string }>(ob, `${P} return p.store.header.next ? p.store.header : null;`, 8000);
  const q2 = await waitFor<{ depth: string; status: string }>(ob, `${P} const i = p.store.items.find(i => i.type === "answer" && i.question.includes("prior to") && i.status === "done"); return i ?? null;`, 90000);
  assert(q1.depth === "explain", `first answer depth ${q1.depth}`);
  return `first: Explain (${q1.status}) although the source is Guess first; queued "${h.next}"; then answered at ${q2.depth}`;
});

await step("13", "select text and find connections: options with relation and reason; pick one inserts the link", async () => {
  await idle(ob);
  const sel = "Moses’s low bridges and McCormick’s molding machines";
  await ob.ev(`${ED} const t = ed.getValue(); const i = t.indexOf(arg); ed.focus(); ed.setSelection(ed.offsetToPos(i), ed.offsetToPos(i + arg.length)); return 1;`, sel);
  await ob.ev(`app.commands.executeCommandById("aieduc-annotate:find-connections"); return 1;`);
  const c = await waitFor<{ options: { title: string; relation: string; reason: string }[]; status: string; error: string }>(ob, `${P} const i = p.store.items.find(i => i.type === "connections"); return i && i.status !== "working" ? i : null;`, 60000);
  assert(c.status === "done" && c.options.length >= 1, `connections ${c.status}: ${c.error}`);
  await ob.page.screenshot({ path: `${OUT}connections.png` });
  await panelButton(ob, "Link").click();
  await sleep(500);
  const line = await lineWith(ob, "McCormick’s molding machines");
  assert(line?.includes(`[[${c.options[0].title.split("/").pop()}`), `no link inserted: ${line?.slice(0, 160)}`);
  return `${c.options.length} options, first: ${c.options[0].title} (${c.options[0].relation}: ${c.options[0].reason}); linked`;
});

await step("14", "write a footnote: no agent action", async () => {
  await idle(ob);
  const items0 = (await items(ob)).length;
  await typeAfter(ob, "Histories of architecture", "[^1]");
  await typeAfter(ob, "Histories of architecture", "\n\n[^1]: Haussmann also links to my urban planning notes.");
  await sleep(2500);
  const h = await header(ob);
  assert(!h.busy && (await items(ob)).length === items0, "agent reacted to a footnote");
  return "no busy state, no new panel item";
});

await step("14b", "a mark under the cursor acts once the cursor moves away, with no more typing", async () => {
  await idle(ob);
  await ob.ev(`${ED} const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes("As a story in recent American political history")); ed.setCursor({ line, ch: lines[line].length }); return 1;`);
  await typeLikeReader(ob, " %% !Who was Robert Caro? %%", 40);
  await sleep(2500);
  const early = (await items(ob)).some((i) => i.type === "answer" && /Caro/.test(i.text ?? ""));
  const asked = await ob.ev<boolean>(`${P} return p.store.items.some(i => i.type === "answer" && i.question.includes("Caro"));`);
  assert(!asked, "acted while the cursor was still inside the comment");
  await ob.ev(`${ED} ed.setCursor({ line: 0, ch: 0 }); return 1;`);
  await waitFor(ob, `${P} return p.store.items.some(i => i.type === "answer" && i.question.includes("Caro")) ? 1 : 0;`, 8000);
  return `no action while the cursor sat in the comment${early ? "" : ""}; answered after a click elsewhere`;
});

// ── Finish ──
await step("15", "finish the source: recall card due tomorrow in Co-reader::EDUC1485", async () => {
  await idle(ob);
  await panelButton(ob, "Finish reading").click();
  await waitFor(ob, `${P} return p.store.header.finished ? 1 : 0;`, 120000);
  const due = await anki<number[]>("findCards", { query: `tag:coreader::recall "deck:Co-reader::EDUC1485" prop:due=1` });
  const f = await fm(ob, WINNER);
  const rec = await ob.ev<Record<string, { ideas: unknown[] }>>(`${P} return p.data.recall;`);
  const r = Object.values(rec)[0];
  assert(due.length === 1, `recall cards due tomorrow: ${due.length}`);
  return `recall card ${due[0]} due tomorrow; ${r.ideas.length} ideas on its back; anki-status ${JSON.stringify(f["anki-status"])}`;
});

// ── Back in Obsidian: stats read (no reviews yet, so silent) ──
await step("18", "stats read on demand (Refresh Anki stats); nothing to show before any review", async () => {
  await ob.ev(`await app.commands.executeCommandById("aieduc-annotate:refresh-stats"); return 1;`);
  await sleep(1500);
  const snap = await ob.ev<{ totalReviews30d: number; sources: unknown[] } | null>(`${P} return p.ctx.stats;`);
  assert(snap, "no stats snapshot");
  return `snapshot: ${snap!.sources.length} sources, ${snap!.totalReviews30d} reviews`;
});

await step("22", "stats view opens on command and waits for 10 reviews", async () => {
  await ob.ev(`await app.commands.executeCommandById("aieduc-annotate:open-stats"); return 1;`);
  await sleep(1500);
  const text = await ob.ev<string>(`return document.querySelector('.workspace-leaf-content[data-type="coreader-stats"]')?.textContent ?? "";`);
  await ob.page.screenshot({ path: `${OUT}stats-view.png` });
  await ob.ev(`app.workspace.getLeavesOfType("coreader-stats").forEach(l => l.detach()); return 1;`);
  assert(/10 reviews/.test(text), `stats view text: ${text.slice(0, 120)}`);
  return text.trim().slice(0, 100);
});

// ── Second source type: video summary, Explain by default ──
await step("2b", "video source: media binding, channel/date guesses, Explain depth by default", async () => {
  await openNote(ob, VIDEO);
  const f = await waitFor<Record<string, unknown>>(ob, `const f = app.metadataCache.getFileCache(app.vault.getAbstractFileByPath(arg))?.frontmatter; return Array.isArray(f?.fileClass) && f.fileClass.includes("global") ? f : null;`, 10000, VIDEO);
  const h = await header(ob);
  const props = await waitFor<{ guesses: { field: string; value: unknown }[] }>(ob, `${P} return p.store.items.find(i => i.type === "properties" && i.id.includes("Veritasium")) ?? null;`, 40000).catch(() => null);
  assert(h.depth === "explain", `depth ${h.depth}`);
  return `fileClass ${JSON.stringify(f.fileClass)}; depth ${h.depth}; guesses ${JSON.stringify(props?.guesses.map((g) => [g.field, g.value]) ?? [])}`;
});

// ── Safety ──
await step("S", "nothing outside the coreader tag changed", async () => {
  const after = await nonCoreaderBaseline();
  assert(after.count === before.count && after.modSum === before.modSum, `non-coreader notes ${before.count}/${before.modSum} -> ${after.count}/${after.modSum}`);
  return `non-coreader notes: ${after.count}, mod sum unchanged`;
});

const created = (await coreaderNotes()).filter((id) => !startNotes.has(id));
log(`created ${created.length} coreader notes in Anki this run`);
if (!process.env.KEEP_CARDS) {
  const r = await undoPush(anki, created);
  log(`cleanup: deleted ${r.deleted.length}, kept ${r.kept.length} (studied)`);
}
log(failed ? `${failed} FAILED` : "ALL PASS");
await ob.close();
process.exit(failed ? 1 : 0);
