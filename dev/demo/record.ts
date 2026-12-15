// Co-reader demo: the agent plays the reader in the isolated Obsidian on the test vault, with real
// agent calls and Benjamin's real Anki (Co-reader deck only). Outputs dev/demo/coreader-demo.mp4,
// one clip per version, the second-source clip, and dev/demo/scenes.json for the review page.
//
// Run from obsidian-plugin/:  scripts/reset-testvault.sh && bun ../dev/demo/record.ts
// DRY=1 fakes the Anki review grades (no card is reviewed) to rehearse the script.
import { mkdirSync, writeFileSync } from "fs";
import { fetchPost, makeAnki, type AnkiCall } from "../../obsidian-plugin/src/anki/connect";
import { guarded } from "../../obsidian-plugin/src/anki/guard";
import { connect, openNote, sleep, typeLikeReader, waitFor, type Ob } from "../../obsidian-plugin/scripts/ob";
import { ankiStill, caption, concat, duration, Recorder, stillClip, titleClip } from "./lib";

const DRY = !!process.env.DRY;
const DEMO = new URL("./", import.meta.url).pathname;
const BUILD = `${DEMO}.build/`;
const CLIPS = `${DEMO}clips/`;
mkdirSync(BUILD, { recursive: true });
mkdirSync(CLIPS, { recursive: true });

const WINNER = "02 AREAS/Class/EDUC1485/Readings/md/111026-Winner1980-DoArtifactsHavePolitics-FullText.md";
const VIDEO = "02 AREAS/Class/EDUC1485/FinalProject/Sources/VeritasiumMullerAILearning.md";
const P = `const p = app.plugins.plugins["aieduc-annotate"];`;
const ED = `const leaf = app.workspace.getLeavesOfType("markdown")[0]; app.workspace.setActiveLeaf(leaf, { focus: true }); const ed = leaf.view.editor;`;
const anki = guarded(makeAnki(fetchPost()));
/** Unguarded, used only for Anki's own review window after checking the card is an unstudied coreader card. */
const raw: AnkiCall = makeAnki(fetchPost());

interface Scene { id: string; label: string; features: string; text: string; file: string; start: number; length: number; clip?: string }
const scenes: Scene[] = [];
const mainParts: string[] = [];
let clock = 0;
const log = (s: string) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);

const ob = await connect();
const rec = new Recorder(ob);
// Larger UI for the video; reset at the end.
await ob.ev(`require("electron").webFrame.setZoomFactor(1.2); return 1;`);
ob.page.on("pageerror", (e) => log(`page error: ${e.message.slice(0, 200)}`));

// ── reader helpers ──────────────────────────────────────────────────────────

/** A soft ring where the reader clicks, so the viewer can follow (not part of the plugin). */
async function ring(x: number, y: number) {
  await ob.ev(
    `const d = document.createElement("div"); d.style.cssText = "position:fixed;z-index:99999;pointer-events:none;width:34px;height:34px;border-radius:50%;border:3px solid #ff9f1a;left:" + (arg.x - 17) + "px;top:" + (arg.y - 17) + "px;transition:opacity .5s"; document.body.appendChild(d); setTimeout(() => d.style.opacity = "0", 700); setTimeout(() => d.remove(), 1300); return 1;`,
    { x, y },
  );
}

async function click(locator: ReturnType<Ob["page"]["locator"]>) {
  await locator.scrollIntoViewIfNeeded();
  const b = await locator.boundingBox();
  if (b) await ring(b.x + b.width / 2, b.y + b.height / 2);
  await sleep(450);
  await locator.click();
}
const panelButton = (text: string | RegExp) => ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] button`, { hasText: text }).first();
const until = <T>(body: string, ms = 120000, arg?: unknown) => waitFor<T>(ob, body, ms, arg);
const idle = () => until(`${P} return !p.store.header.busy;`);

/** Scroll the source so `text` sits in the upper third, like a reader's eyes on it. */
async function lookAt(text: string, nth = 0) {
  await ob.ev(`${ED} const t = ed.getValue(); let i = -1; for (let k = 0; k <= arg.nth; k++) i = t.indexOf(arg.text, i + 1); const pos = ed.offsetToPos(i); ed.scrollIntoView({ from: pos, to: pos }, true); return 1;`, { text, nth });
  await sleep(900);
}

/** Select a phrase and type the mark like a reader. `pickWithSuggest` uses the kind list (Enter). */
async function mark(phrase: string, label: string | null, nth = 0, pickWithSuggest = false) {
  await lookAt(phrase, nth);
  const box = await ob.ev<{ x: number; y: number }>(
    `${ED} const t = ed.getValue(); let i = -1; for (let k = 0; k <= arg.nth; k++) i = t.indexOf(arg.phrase, i + 1);
     ed.setSelection(ed.offsetToPos(i), ed.offsetToPos(i + arg.phrase.length)); const c = ed.cm.coordsAtPos(i); return { x: c.left, y: (c.top + c.bottom) / 2 };`,
    { phrase, nth },
  );
  await ring(box.x, box.y);
  await sleep(900);
  await typeLikeReader(ob, "[[", 14);
  for (let i = 0; i < 3; i++) await ob.page.keyboard.press("ArrowRight");
  await sleep(300);
  if (label && pickWithSuggest) {
    await typeLikeReader(ob, `%%${label.slice(0, 3)}`, 8);
    await sleep(1100);
    await ob.page.keyboard.press("Enter");
  } else if (label) {
    await typeLikeReader(ob, `%%${label}%%`, 10);
    await ob.page.keyboard.press("Escape");
  }
  await sleep(500);
  await ob.page.keyboard.press("ArrowDown");
  await ob.page.keyboard.press("ArrowDown");
}

async function typeAtEnd(marker: string, text: string, cps = 16) {
  await lookAt(marker);
  await ob.ev(`${ED} const lines = ed.getValue().split("\\n"); const line = lines.findIndex(l => l.includes(arg)); ed.setCursor({ line, ch: lines[line].length }); return 1;`, marker);
  await typeLikeReader(ob, text, cps);
  await sleep(400);
  await ob.page.keyboard.press("ArrowDown");
  await ob.page.keyboard.press("ArrowDown");
}

async function scene(id: string, label: string, features: string, text: string, body: () => Promise<void>, into: string[] | null = mainParts) {
  log(`scene ${id}: ${label}`);
  await rec.start();
  await body();
  await sleep(1200);
  const rawFile = `${BUILD}${id}.raw.mp4`;
  await rec.stop(rawFile);
  const file = `${BUILD}${id}.mp4`;
  await caption(rawFile, file, label, text);
  const length = duration(file);
  if (into === mainParts) {
    scenes.push({ id, label, features, text, file, start: clock, length });
    clock += length;
    mainParts.push(file);
  } else if (into) into.push(file);
}

async function title(id: string, t: string, sub: string, seconds = 3.5) {
  const file = `${BUILD}${id}.mp4`;
  await titleClip(file, t, sub, seconds);
  mainParts.push(file);
  clock += duration(file);
}

async function stillScene(id: string, label: string, features: string, text: string, shots: { png: string; seconds: number }[]) {
  const parts = shots.map((s, i) => {
    const f = `${BUILD}${id}-${i}.mp4`;
    stillClip(s.png, f, s.seconds);
    return f;
  });
  const rawFile = `${BUILD}${id}.raw.mp4`;
  concat(parts, rawFile);
  const file = `${BUILD}${id}.mp4`;
  await caption(rawFile, file, label, text);
  const length = duration(file);
  scenes.push({ id, label, features, text, file, start: clock, length });
  clock += length;
  mainParts.push(file);
}

/** Review the card Anki shows, as the reader would press a button, after checking it is ours and unstudied. */
async function reviewCurrent(choose: (isRecall: boolean) => 1 | 2 | 3 | null, shotPrefix: string) {
  const cur = await raw<{ cardId: number } | null>("guiCurrentCard");
  if (!cur) return null;
  const [info] = await raw<{ note: number; reps: number }[]>("cardsInfo", { cards: [cur.cardId] });
  const [note] = await raw<{ tags: string[] }[]>("notesInfo", { notes: [info.note] });
  if (!note.tags.includes("coreader") || info.reps > 0) throw new Error(`refusing to review card ${cur.cardId}: not an unstudied coreader card`);
  const isRecall = note.tags.includes("coreader::recall");
  const ease = choose(isRecall);
  if (ease === null) return { isRecall, ease, cardId: cur.cardId };
  await sleep(1500);
  ankiStill(`${shotPrefix}-front.png`);
  await raw("guiShowAnswer");
  await sleep(1500);
  ankiStill(`${shotPrefix}-back.png`);
  await raw("guiAnswerCard", { ease });
  await sleep(800);
  return { isRecall, ease, cardId: cur.cardId };
}

// ── main run: one course reading, Guess first ───────────────────────────────

await ob.ev(`${P} p.data.settings.versions = { statusLine: "statusbar", kindConfirm: "panel", guessLayout: "stacked", misses: "one-at-a-time" }; await p.saveSettings(); return 1;`);
await ob.ev(`app.workspace.getLeavesOfType("coreader-stats").forEach(l => l.detach()); await app.commands.executeCommandById("aieduc-annotate:open-panel"); return 1;`);
await openNote(ob, "README.md");

await title("t0", "Co-reader demo", "The agent plays the reader. Real Obsidian (test vault), real agent calls, real Anki (Co-reader deck).", 4);

await scene("s01", "Open a source", "4.4a", "The reader opens a course reading. The plugin fills the exact properties and binds the fileClasses; the agent's author guess waits in the panel.", async () => {
  await openNote(ob, WINNER);
  await ob.ev(`const l = app.workspace.getLeavesOfType("markdown")[0]; const st = l.getViewState(); st.state.mode = "source"; st.state.source = false; await l.setViewState(st); return 1;`);
  await until(`${P} return p.store.items.find(i => i.type === "properties") ? 1 : 0;`, 60000);
  await sleep(2500);
  await click(panelButton("Save"));
  await sleep(1500);
});

await scene("s02", "Mark a phrase with a kind", "4.0, 4.2, 4.4", "The reader types [[ ]] around a phrase and picks “definition” from the kind list, then keeps reading. The co-reader names the link, writes the atomic note and pushes cards.", async () => {
  await mark("social determination of technology", "definition", 0, true);
  await until(`return app.vault.getFiles().some(f => f.basename === "SocialDeterminationTechnology") ? 1 : 0;`, 90000);
  await until(`return [...document.querySelectorAll(".notice")].some(n => /pushed/i.test(n.textContent)) ? 1 : 0;`, 90000);
  await sleep(2500);
});

await scene("s03", "The atomic note", "4.2, 4.4a", "The new note quotes the source sentence and carries its fileClass properties, kind, source link and Anki ids.", async () => {
  await ob.ev(`const f = app.vault.getFiles().find(f => f.basename === "SocialDeterminationTechnology"); const leaf = app.workspace.getLeaf("split", "vertical"); await leaf.openFile(f); return 1;`);
  await sleep(6000);
  await ob.ev(`app.workspace.getLeavesOfType("markdown").filter(l => l.view.file?.basename === "SocialDeterminationTechnology").forEach(l => l.detach()); return 1;`);
  await sleep(800);
});

await scene("s04", "A link with no label", "4.0", "The reader links “Robert Moses” with no kind. The agent guesses, the reader confirms or picks another kind. Nothing is written until the reader picks.", async () => {
  await idle();
  await mark("Robert Moses", null);
  await until(`${P} return p.store.items.find(i => i.type === "kind-confirm") ? 1 : 0;`, 60000);
  await sleep(2500);
  await click(panelButton(/^person$/));
  await until(`return app.vault.getFiles().some(f => f.basename === "RobertMoses") ? 1 : 0;`, 90000);
  await idle();
  await sleep(1500);
});

await scene("s05", "Ask while reading: Guess first", "4.3", "The reader writes a question as a comment. This reading is at Guess first, so the panel asks back with one multiple-choice question. The answer says why each option fails.", async () => {
  await typeAtEnd("Many of the overpasses are extraordinarily low", " %% Why would low overpasses keep buses off the parkways? %%");
  await until(`${P} const i = p.store.items.find(i => i.type === "answer"); return i?.mcq ? 1 : 0;`, 130000);
  await sleep(4000);
  const wrong = await ob.ev<number>(`${P} return p.store.items.find(i => i.type === "answer").mcq.options.findIndex(o => !o.correct);`);
  await click(ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] .coreader-option`).nth(wrong));
  await sleep(2500);
  await ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] .coreader-tag-answer`).first().scrollIntoViewIfNeeded().catch(() => {});
  await sleep(5000);
});

await scene("s06", "Connections", "4.1", "The reader selects a passage and asks for connections. The agent searches a local index of the vault and gives options, each with a relation and a reason. The reader picks one.", async () => {
  await idle();
  const sel = "Moses’s low bridges and McCormick’s molding machines";
  await lookAt(sel);
  await ob.ev(`${ED} const t = ed.getValue(); const i = t.indexOf(arg); ed.setSelection(ed.offsetToPos(i), ed.offsetToPos(i + arg.length)); return 1;`, sel);
  await sleep(1200);
  await ob.ev(`app.commands.executeCommandById("aieduc-annotate:find-connections"); return 1;`);
  await until(`${P} const i = p.store.items.find(i => i.type === "connections"); return i && i.status !== "working" ? 1 : 0;`, 90000);
  await sleep(4000);
  await click(panelButton(/^Link$/));
  await sleep(2500);
});

await idle();
const cardShot = `${BUILD}anki-browse.png`;
// Deck overview, not the Browse window: a Browse window left open blocks deletes of the notes it shows,
// and with an empty search it crashed Anki when new notes arrived.
await raw("guiDeckOverview", { name: "Co-reader::EDUC1485" });
await sleep(2500);
ankiStill(cardShot);
await raw("guiDeckBrowser").catch(() => {});
await stillScene("s07", "Cards in Anki", "4.4", "The cards are already in Benjamin's Anki, in the Co-reader::EDUC1485 deck, tagged by source and kind. No confirm step: the gate in code held back any bad card.", [{ png: cardShot, seconds: 7 }]);

await scene("s08", "Finish reading", "4.3a", "The reader presses Finish reading. The agent lists the source's ideas and pushes one recall card, due tomorrow.", async () => {
  await click(panelButton("Finish reading"));
  await until(`${P} return p.store.header.finished ? 1 : 0;`, 120000);
  await sleep(3000);
});

// ── next day ────────────────────────────────────────────────────────────────

await title("t1", "Next day", "For the demo the recall card's due date is moved to today. The reader reviews in Anki.", 4);
const recall = await anki<number[]>("findCards", { query: "tag:coreader::recall" });
await anki("setDueDate", { cards: recall, days: "0" });
const shots: { png: string; seconds: number }[] = [];
if (DRY) {
  log("DRY: skipping the Anki review; faking grades in the plugin's Anki client");
  const termCard = (await anki<number[]>("findCards", { query: "tag:coreader -tag:coreader::recall" }))[0];
  await ob.ev(
    `${P} const real = p.ctx.anki; p.ctx.anki = async (action, params) => { const r = await real(action, params);
       if (action === "cardsInfo") return r.map(c => arg.ids.includes(c.cardId) ? { ...c, reps: 1 } : c);
       if (action === "getReviewsOfCards") { for (const id of arg.ids) r[String(id)] = [{ id: Date.now() - 60000, ease: id === arg.recall ? 2 : 1, type: 0, ivl: 0 }]; }
       return r; }; return 1;`,
    { ids: [recall[0], termCard], recall: recall[0] },
  );
} else {
  await raw("guiDeckReview", { name: "Co-reader::EDUC1485" });
  await sleep(2000);
  let recallDone = false;
  let againDone = false;
  for (let i = 0; i < 6 && !(recallDone && againDone); i++) {
    // His Anki shows two buttons (Again, Good), so the weak recall grade is Again.
    const r = await reviewCurrent((isRecall) => (isRecall ? 1 : againDone ? 3 : 1), `${BUILD}review-${i}`);
    if (!r) break;
    const [after] = await raw<{ reps: number }[]>("cardsInfo", { cards: [r.cardId] });
    if (!after.reps) throw new Error(`Anki did not record the review of card ${r.cardId}`);
    if (r.isRecall) {
      recallDone = true;
      shots.push({ png: `${BUILD}review-${i}-front.png`, seconds: 6 }, { png: `${BUILD}review-${i}-back.png`, seconds: 8 });
    } else if (r.ease === 1) {
      againDone = true;
      shots.push({ png: `${BUILD}review-${i}-back.png`, seconds: 4 });
    }
  }
  await raw("guiDeckBrowser").catch(() => {});
  await stillScene("s09", "Recall in Anki", "4.3a", "Front: what do you remember from this source? The reader recalls, flips, checks against the idea list (their links marked) and grades Again. One term card gets Again too.", shots);
}

await scene("s10", "Back in Obsidian", "4.3a", "Opening the source reads Anki once a day. Recall was Again, so the panel lists the ideas the reader did not link: confirm adds the link and a card. A card that slipped gets one new card from another angle.", async () => {
  await openNote(ob, "README.md");
  await sleep(800);
  await ob.ev(`${P} p.data.statsDay = ""; await p.saveData(p.data); return 1;`);
  await openNote(ob, WINNER);
  await until(`${P} return p.store.items.find(i => i.type === "misses") ? 1 : 0;`, 90000);
  await sleep(4000);
  await click(panelButton("Add link and card"));
  await until(`return [...document.querySelectorAll(".notice")].some(n => /pushed/i.test(n.textContent)) ? 1 : 0;`, 120000).catch(() => log("no push notice after miss confirm"));
  await sleep(2500);
  const angle = await until<number>(`${P} return p.store.items.find(i => i.type === "new-angle") ? 1 : 0;`, 60000).catch(() => 0);
  if (angle) {
    await sleep(3000);
    await click(panelButton("Add card"));
    await sleep(3000);
  }
});

await scene("s11", "Status line and stats", "4.3a", "The status line shows the recall grade and ideas left. The stats view opens only on command and waits for 10 reviews.", async () => {
  await ob.ev(`${P} p.ctx.refreshStatus(); return 1;`);
  const bar = ob.page.locator(".status-bar-item", { hasText: /Recall/ }).first();
  if (await bar.count()) await ring(...(await bar.boundingBox().then((b) => [b!.x + b!.width / 2, b!.y + b!.height / 2] as [number, number])));
  await sleep(4000);
  await ob.ev(`app.commands.executeCommandById("aieduc-annotate:open-stats"); return 1;`);
  await sleep(4500);
  await ob.ev(`app.workspace.getLeavesOfType("coreader-stats").forEach(l => l.detach()); return 1;`);
  await sleep(800);
});

await ob.ev(`await app.commands.executeCommandById("aieduc-annotate:install-skills"); return 1;`);
await sleep(700);
const skillShot = `${BUILD}skills.png`;
await ob.page.screenshot({ path: skillShot });
await ob.ev(`app.setting.open(); app.setting.openTabById("aieduc-annotate"); return 1;`);
await sleep(1500);
const settingsPage = ob.browser.contexts().flatMap((c) => c.pages()).find((pg) => pg.url() === "about:blank");
const settingsShot = `${BUILD}settings.png`;
if (settingsPage) await settingsPage.screenshot({ path: settingsShot });
await ob.ev(`app.setting.close(); return 1;`);
await stillScene("s12", "Packaged skills and settings", "4.5", "The five pipeline skills ship inside the plugin and install into the vault's .agents/skills. Settings hold the models, the atomic-note folder, Test buttons and the version switches.", [
  { png: skillShot, seconds: 5 },
  ...(settingsPage ? [{ png: settingsShot, seconds: 6 }] : []),
]);

concat(mainParts, `${DEMO}coreader-demo.mp4`);
log(`main video: ${duration(`${DEMO}coreader-demo.mp4`).toFixed(1)} s`);

// ── version clips ───────────────────────────────────────────────────────────

const clipScenes: Scene[] = [];
async function versionClip(id: string, label: string, setKey: string | null, value: string, text: string, body: () => Promise<void>) {
  if (setKey) await ob.ev(`${P} p.data.settings.versions[arg.k] = arg.v; await p.saveSettings(); app.workspace.getLeavesOfType("coreader-panel").forEach(l => l.view.refresh?.()); return 1;`, { k: setKey, v: value });
  const parts: string[] = [];
  await scene(id, label, setKey ?? value, text, body, parts);
  const out = `${CLIPS}${id}.mp4`;
  concat(parts, out);
  clipScenes.push({ id, label, features: setKey ?? value, text, file: out, start: 0, length: duration(out), clip: `clips/${id}.mp4` });
}

await openNote(ob, WINNER);
await versionClip("v1a-statusline-statusbar", "V1a Status line in the status bar", "statusLine", "statusbar", "The one-line recall status sits in Obsidian's status bar.", async () => {
  await sleep(1500);
  await ob.ev(`${P} p.ctx.refreshStatus(); return 1;`);
  await sleep(4000);
});
await versionClip("v1b-statusline-above-note", "V1b Status line above the note", "statusLine", "above-note", "The same line sits above the note, where the reader's eyes already are.", async () => {
  await ob.ev(`${P} p.ctx.refreshStatus(); return 1;`);
  await sleep(4500);
});
await ob.ev(`${P} p.data.settings.versions.statusLine = "statusbar"; await p.saveSettings(); return 1;`);

await versionClip("v2a-kind-panel", "V2a Kind confirm in the panel", "kindConfirm", "panel", "A link with no label: the guess waits in the panel; the reader picks there.", async () => {
  await mark("Louis Napoleon", null);
  await until(`${P} return p.store.items.find(i => i.type === "kind-confirm") ? 1 : 0;`, 60000);
  await sleep(2500);
  await click(panelButton(/^person$/));
  await until(`return app.vault.getFiles().some(f => /Napoleon/.test(f.basename) && f.path.includes("Atomic")) ? 1 : 0;`, 90000);
  await idle();
});
await versionClip("v2b-kind-menu", "V2b Kind confirm as a menu at the link", "kindConfirm", "menu", "The same, as a small menu at the link: guess first, the other kinds below. The cursor stays put.", async () => {
  await mark("Lewis Mumford", null);
  await until(`return document.querySelector(".menu") ? 1 : 0;`, 60000);
  await sleep(2500);
  await click(ob.page.locator(".menu .menu-item", { hasText: /^person/ }).first());
  await until(`return app.vault.getFiles().some(f => /Mumford/.test(f.basename) && f.path.includes("Atomic")) ? 1 : 0;`, 90000);
  await idle();
});
await ob.ev(`${P} p.data.settings.versions.kindConfirm = "panel"; await p.saveSettings(); return 1;`);

for (const [id, layout, q, marker] of [
  ["v3a-guess-stacked", "stacked", " %% Why did McCormick add the molding machines? %%", "One poignant illustration"],
  ["v3b-guess-cards", "cards", " %% Why were campus plazas built so large? %%", "Histories of architecture"],
] as const) {
  await versionClip(id, layout === "stacked" ? "V3a Guess first, stacked" : "V3b Guess first, one card at a time", "guessLayout", layout, layout === "stacked" ? "Question, options, then the answer below them." : "The question card turns into the answer card; one card on screen at a time.", async () => {
    await idle();
    await typeAtEnd(marker, q, 22);
    const key = q.replace(/%%/g, "").trim().slice(0, 20);
    await until(`${P} const i = p.store.items.find(i => i.type === "answer" && i.question.startsWith(arg)); return i?.mcq ? 1 : 0;`, 90000, key);
    await sleep(3000);
    const wrong = await ob.ev<number>(`${P} return p.store.items.find(i => i.type === "answer" && i.question.startsWith(arg)).mcq.options.findIndex(o => !o.correct);`, key);
    await click(ob.page.locator(`.workspace-leaf-content[data-type="coreader-panel"] .coreader-option`).nth(wrong));
    await sleep(5000);
  });
}

const hasMisses = await ob.ev<boolean>(`${P} return !!p.store.items.find(i => i.type === "misses");`);
for (const [id, mode] of [["v4a-misses-one", "one-at-a-time"], ["v4b-misses-checklist", "checklist"]] as const) {
  await versionClip(id, mode === "one-at-a-time" ? "V4a Missed ideas one at a time" : "V4b Missed ideas as a checklist", "misses", mode, mode === "one-at-a-time" ? "One idea at a time, “2 of 5”: add it or skip it." : "All missed ideas at once; check the ones to add.", async () => {
    await ob.ev(`const el = document.querySelector('.workspace-leaf-content[data-type="coreader-panel"] .coreader-items'); el?.scrollIntoView(); return 1;`);
    await sleep(hasMisses ? 5000 : 2000);
  });
}

// ── second source type: a video summary, Explain by default ─────────────────

await versionClip("x1-video-explain", "Second source type: video notes, Explain", null, "default depth: explain", "A video summary gets the media fileClass binding and the Explain depth by default: a short streamed answer, no ask-back.", async () => {
  await openNote(ob, VIDEO);
  await ob.ev(`const l = app.workspace.getLeavesOfType("markdown")[0]; const st = l.getViewState(); st.state.mode = "source"; st.state.source = false; await l.setViewState(st); return 1;`);
  await sleep(2500);
  await typeAtEnd("System 1 and System 2", " %% What is chunking? %%", 18);
  await until(`${P} return p.store.items.find(i => i.type === "answer" && i.status === "done") ? 1 : 0;`, 90000);
  await sleep(5000);
});

writeFileSync(`${DEMO}scenes.json`, JSON.stringify({ recordedAt: new Date().toISOString(), dry: DRY, main: { file: "coreader-demo.mp4", length: duration(`${DEMO}coreader-demo.mp4`), scenes: scenes.map(({ file, ...s }) => s) }, clips: clipScenes.map(({ file, ...s }) => s) }, null, 2));
await ob.ev(`require("electron").webFrame.setZoomFactor(1); return 1;`);
log("done");
await ob.close();
