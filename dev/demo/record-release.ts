// Anamnesis 0.3.0 demo for the GitHub README: the agent plays the reader in an isolated Obsidian on the
// test vault, with real agent calls and Benjamin's real Anki. Every card it pushes is removed at the end.
// Output: docs/demo/anamnesis-demo.mp4 (1280 wide, captioned) and docs/demo/poster.png.
//
// Run from obsidian-plugin/, on a port no other harness uses:
//   OB_PORT=9417 OB_DATA=/tmp/ob-demovideo scripts/reset-testvault.sh
//   OB_PORT=9417 OB_DATA=/tmp/ob-demovideo bun ../dev/demo/record-release.ts
// NOREC=1 rehearses the same steps without recording.
import { mkdirSync } from "fs";
import type { Locator, Page } from "playwright-core";
import { fetchPost, makeAnki, type AnkiCall } from "../../obsidian-plugin/src/anki/connect";
import { guarded } from "../../obsidian-plugin/src/anki/guard";
import { undoPush } from "../../obsidian-plugin/src/anki/push";
import { tagSlug } from "../../obsidian-plugin/src/core/slug";
import { connect, openNote, sleep, waitFor, type Ob } from "../../obsidian-plugin/scripts/ob";
import { ankiStill, caption, concat, duration, Recorder, stillClip, titleClip } from "./lib";

const NOREC = !!process.env.NOREC;
const DEMO = new URL("./", import.meta.url).pathname;
const REPO = new URL("../../", import.meta.url).pathname;
const BUILD = `${DEMO}.build/release/`;
const OUT_DIR = `${REPO}docs/demo/`;
mkdirSync(BUILD, { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });

const SOURCE = "Papers/Health Is Membership (Wendell Berry).md";
const SRC_TAG = `anamnesis::src::${tagSlug("Health Is Membership (Wendell Berry)")}`;
const TERM = "universal hypochondria";
const QUESTION = "makes us conscious not only of the state of our health but of the division of our bodies and our world into parts";
const P = `const p = app.plugins.plugins["anamnesis"];`;

const anki = guarded(makeAnki(fetchPost()));
/** Unguarded, only for Anki's own windows and for removing decks this run created. */
const raw: AnkiCall = makeAnki(fetchPost());
const log = (s: string) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);
const parts: string[] = [];

const ob = await connect();
ob.page.on("pageerror", (e) => log(`page error: ${e.message.slice(0, 200)}`));
const until = <T>(body: string, ms = 120000, arg?: unknown) => waitFor<T>(ob, body, ms, arg);
const idle = () => until(`${P} return !p.store.header.busy;`);
const panel = () => ob.page.locator(`.workspace-leaf-content[data-type="anamnesis-panel"]`);

/** A soft ring where the reader clicks, so the viewer can follow. Not part of the plugin. */
async function ring(page: Page, x: number, y: number) {
  await page.evaluate(({ x, y }) => {
    const d = document.createElement("div");
    d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;width:34px;height:34px;border-radius:50%;border:3px solid #ff9f1a;left:${x - 17}px;top:${y - 17}px;transition:opacity .5s`;
    document.body.appendChild(d);
    setTimeout(() => (d.style.opacity = "0"), 700);
    setTimeout(() => d.remove(), 1300);
  }, { x, y });
}
async function click(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const b = await locator.boundingBox();
  if (b) await ring(page, b.x + b.width / 2, b.y + b.height / 2);
  await sleep(500);
  await locator.click();
}

/** Record `body` on `page` (the main window unless a popup is given), caption it, and add it to the video. */
async function scene(id: string, label: string, text: string, body: () => Promise<void>, page: () => Page = () => ob.page) {
  log(`scene ${id}: ${label}`);
  if (NOREC) return void (await body());
  const target = page();
  const view = { page: target, ev: <T>(b: string) => target.evaluate((s) => new Function(`return (async () => { ${s} })()`)(), b) as Promise<T> } as unknown as Ob;
  const rec = new Recorder(view);
  await rec.start();
  await body();
  await sleep(1000);
  const rawFile = `${BUILD}${id}.raw.mp4`;
  await rec.stop(rawFile);
  const file = `${BUILD}${id}.mp4`;
  await caption(rawFile, file, label, text);
  parts.push(file);
}
async function title(id: string, t: string, sub: string, seconds = 4) {
  if (NOREC) return;
  const file = `${BUILD}${id}.mp4`;
  await titleClip(file, t, sub, seconds);
  parts.push(file);
}

/** Scroll the source so `text` sits in the upper third of the editor. */
async function lookAt(text: string) {
  await ob.ev(`const ed = app.workspace.activeEditor.editor; const i = ed.getValue().indexOf(arg); const pos = ed.offsetToPos(i); ed.scrollIntoView({ from: pos, to: pos }, true); return 1;`, text);
  await sleep(800);
}
/** Select `text` in the source editor and ring it. */
async function select(text: string) {
  await lookAt(text);
  const at = await ob.ev<{ x: number; y: number }>(`
    const ed = app.workspace.activeEditor.editor; const i = ed.getValue().indexOf(arg);
    ed.focus(); ed.setSelection(ed.offsetToPos(i), ed.offsetToPos(i + arg.length));
    const c = ed.cm.coordsAtPos(i); return { x: c.left, y: (c.top + c.bottom) / 2 };`, text);
  await ring(ob.page, at.x, at.y);
  await sleep(1400);
}

const decksBefore = new Set(await raw<string[]>("deckNames"));
let deck = "";
try {
  // ── setup, not recorded ──────────────────────────────────────────────────
  await ob.ev(`
    const berry = await app.vault.read(app.vault.getAbstractFileByPath("Papers/HealthisMembership-Berry.md"));
    const body = berry.replace(/^---\\n[\\s\\S]*?\\n---\\n/, "").split("\\n\\n").slice(0, 9).join("\\n\\n") + "\\n";
    const old = app.vault.getAbstractFileByPath(arg); if (old) await app.vault.delete(old);
    await app.vault.create(arg, body);
    app.workspace.getLeavesOfType("anamnesis-chat").forEach(l => l.detach());
    app.workspace.getLeavesOfType("markdown").forEach(l => l.detach());
    app.workspace.leftSplit.expand(); app.workspace.rightSplit.expand(); app.workspace.rightSplit.setSize?.(340); app.workspace.rightSplit.containerEl.style.width = "340px";
    return 1;`, SOURCE);
  await ob.ev(`await app.commands.executeCommandById("anamnesis:open-panel"); return 1;`);
  await openNote(ob, SOURCE);
  await ob.ev(`const l = app.workspace.getLeavesOfType("markdown")[0]; const st = l.getViewState(); st.state.mode = "source"; st.state.source = false; await l.setViewState(st); return 1;`);
  await ob.page.mouse.move(5, 5);
  await sleep(1500);

  await title("t0", "Anamnesis", "Mark what matters while you read. An agent does the setup. You recall it in Anki.");

  await scene("s1", "Fill properties", "The reader opens a new source and runs Fill properties. Rules and a model fill its title, authors, date and classes.", async () => {
    await sleep(1500);
    await ob.ev(`app.commands.executeCommandById("anamnesis:fill-properties"); return 1;`);
    await until(`const f = app.vault.getAbstractFileByPath(arg); const fm = f && app.metadataCache.getFileCache(f)?.frontmatter; return fm && Array.isArray(fm.authors) && fm.authors.length ? 1 : 0;`, 90000, SOURCE);
    await idle();
    await sleep(3500);
  });

  await scene("s2", "Mark a term", "The reader links a term and types ^ to pick its kind. The agent names the link and creates an empty Atomic note.", async () => {
    await select(TERM);
    await ob.ev(`
      const ed = app.workspace.activeEditor.editor; const t = ed.getValue(); const i = t.indexOf(arg);
      ed.replaceRange("[[" + arg + "]]", ed.offsetToPos(i), ed.offsetToPos(i + arg.length));
      ed.setCursor(ed.offsetToPos(i + arg.length + 4)); return 1;`, TERM);
    await sleep(900);
    await ob.page.keyboard.type("^");
    await until(`return document.querySelector(".suggestion-container .anamnesis-suggest") ? 1 : 0;`, 10000);
    await sleep(1200);
    await ob.page.keyboard.type("defi", { delay: 140 });
    await sleep(900);
    await ob.page.keyboard.press("Enter");
    await until(`return app.vault.getMarkdownFiles().find(f => f.path.startsWith("Atomic Notes/") && app.metadataCache.getFileCache(f)?.frontmatter?.kind === "definition" && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("Health Is Membership")) ? 1 : 0;`, 90000);
    await idle();
    await sleep(3000);
  });

  const atomic = await ob.ev<string>(`return app.vault.getMarkdownFiles().find(f => f.path.startsWith("Atomic Notes/") && JSON.stringify(app.metadataCache.getFileCache(f)?.frontmatter?.source ?? "").includes("Health Is Membership")).path;`);
  await scene("s3", "Fill the Atomic note", "The note starts empty. The reader can fill it with the agent, discuss it first, or write it. Here: Fill with agent.", async () => {
    await openNote(ob, atomic);
    await until(`return document.querySelector(".anamnesis-empty-atomic-banner button.mod-cta") ? 1 : 0;`, 10000);
    await sleep(2500);
    await click(ob.page, ob.page.locator(".anamnesis-empty-atomic-banner button.mod-cta"));
    await until(`const t = await app.vault.read(app.vault.getAbstractFileByPath(arg)); return t.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "").replace(/^\\s*# [^\\n]+\\n?/, "").trim().length > 40 ? 1 : 0;`, 120000, atomic);
    await idle();
    await sleep(4500);
  });

  await openNote(ob, SOURCE);
  await sleep(800);
  // Obsidian opens the chat in a popout window, a separate page (its url is about:blank).
  const findChat = async () => {
    for (const pg of ob.browser.contexts().flatMap((c) => c.pages())) {
      if (pg !== ob.page && (await pg.locator(".anamnesis-chat-commands").count().catch(() => 0))) return pg;
    }
  };
  await scene("s4", "Ask a question", "The reader marks a passage as a question. A chat opens beside the note and explains first.", async () => {
    await select(QUESTION);
    await ob.ev(`app.commands.executeCommandById("anamnesis:mark-question"); return 1;`);
    await until(`const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view; return v && v.turns?.length >= 1 && v.turns[0].text.length > 20 && !v.busy ? 1 : 0;`, 90000);
    await sleep(1500);
  });
  let chat = await findChat();
  for (let i = 0; i < 20 && !chat; i++) { await sleep(250); chat = await findChat(); }
  if (!chat) throw new Error("chat popup window not found");
  await chat.bringToFront();
  await scene("s5", "Push back in the chat", "Teaching commands like /simpler, /example and /feynman reshape the answer. /save turns the chat into an Atomic note.", async () => {
    await sleep(3500);
    const n = await ob.ev<number>(`return app.workspace.getLeavesOfType("anamnesis-chat")[0].view.turns.length;`);
    await click(chat!, chat!.locator(".anamnesis-chat-commands button", { hasText: /^\/simpler$/ }));
    await until(`const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view; return v && v.turns.length >= arg + 2 && !v.busy ? 1 : 0;`, 90000, n);
    await chat!.locator(".anamnesis-chat-log").evaluate((el) => (el.scrollTop = el.scrollHeight));
    await sleep(5000);
    await click(chat!, chat!.locator(".anamnesis-chat-commands button", { hasText: /^\/save$/ }));
    await until(`const v = app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view; const last = v?.turns?.[v.turns.length - 1]?.text ?? ""; return /Saved to \\[\\[/.test(last) ? 1 : 0;`, 90000);
    await chat!.locator(".anamnesis-chat-log").evaluate((el) => (el.scrollTop = el.scrollHeight));
    await sleep(3500);
  }, () => chat!);
  await ob.ev(`void app.workspace.getLeavesOfType("anamnesis-chat")[0]?.view.handleInput("/exit"); return 1;`);
  await until(`return app.workspace.getLeavesOfType("anamnesis-chat").length === 0 ? 1 : 0;`, 15000);
  await ob.page.bringToFront();

  await openNote(ob, SOURCE);
  await ob.ev(`await app.commands.executeCommandById("anamnesis:open-panel"); return 1;`);
  await ob.page.mouse.move(5, 5);
  await until(`return document.querySelectorAll(".notice").length === 0 ? 1 : 0;`, 60000).catch(() => 0);
  await scene("s6", "Finish reading", "The agent drafts cards only from the Atomic notes the reader wrote in, then checks each one.", async () => {
    await sleep(1000);
    await click(ob.page, panel().getByRole("button", { name: /Finish reading/ }).first());
    await sleep(3500);
  });
  // Drafting takes about a minute; the video skips the wait.
  const cards = await until<{ deck: string }[]>(`${P} const i = p.store.items.find(i => i.type === "wrapup-cards"); return i ? i.cards.map(c => ({ deck: c.deck })) : null;`, 240000);
  const kept = cards.length;
  deck = cards[0]?.deck ?? "";
  // Room for the card list: hide the file list and widen the panel.
  await ob.ev(`app.workspace.leftSplit.collapse(); app.workspace.rightSplit.setSize?.(620); app.workspace.rightSplit.containerEl.style.width = "620px"; return 1;`);
  await sleep(800);
  await scene("s7", "Keep or skip, then push", "Every card is kept unless the reader skips it. One click pushes them to Anki.", async () => {
    await sleep(2500);
    for (const card of await panel().locator(".anamnesis-wrapup-card").all()) {
      await card.scrollIntoViewIfNeeded();
      await sleep(1800);
    }
    await click(ob.page, panel().getByRole("button", { name: /^Push \d+ cards? to Anki$/ }));
    await until(`${P} return !p.store.header.busy && !p.store.items.some(i => i.type === "wrapup-cards") ? 1 : 0;`, 90000).catch(() => 0);
    await sleep(3000);
  });
  log(`${kept} card(s) pushed to ${deck}`);

  if (!NOREC && deck) {
    await raw("guiDeckOverview", { name: deck });
    await sleep(2500);
    const shot = `${BUILD}anki.png`;
    ankiStill(shot);
    await raw("guiDeckBrowser").catch(() => {});
    const rawFile = `${BUILD}s8.raw.mp4`;
    stillClip(shot, rawFile, 6);
    await caption(rawFile, `${BUILD}s8.mp4`, "Recall in Anki", `The cards wait in Anki under ${deck}, with a Memorize and a Revisit preset. Cards the reader keeps missing come back with a new angle.`);
    parts.push(`${BUILD}s8.mp4`);
  }

  await title("t1", "Anamnesis 0.3.0", "github.com/benjamal1/obsidian-anamnesis · Obsidian, Fileclass, omp and Anki", 4);

  if (!NOREC) {
    const full = `${BUILD}full.mp4`;
    concat(parts, full);
    const out = `${OUT_DIR}anamnesis-demo.mp4`;
    const r = Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error", "-i", full, "-vf", "scale=1280:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out]);
    if (r.exitCode !== 0) throw new Error(r.stderr.toString());
    // Poster: the filled Atomic note, the clearest single frame of what the plugin does.
    Bun.spawnSync(["ffmpeg", "-y", "-loglevel", "error", "-sseof", "-1.5", "-i", `${BUILD}s3.mp4`, "-frames:v", "1", "-vf", "scale=1280:-2", `${OUT_DIR}poster.png`]);
    log(`video: ${out} ${duration(out).toFixed(1)} s`);
  }
} finally {
  // Remove every card this run pushed, then any deck it created that is now empty.
  const notes = await anki<number[]>("findNotes", { query: `tag:${SRC_TAG}` });
  if (notes.length) {
    const { kept } = await undoPush(anki, notes, { tries: 2, waitMs: 500 });
    if (kept.length) await raw("deleteNotes", { notes: kept });
  }
  const created = (await raw<string[]>("deckNames")).filter((d) => !decksBefore.has(d) && (d === "Anamnesis" || d.startsWith("Anamnesis::"))).sort((a, b) => b.length - a.length);
  for (const d of created) {
    const cards = await raw<number[]>("findCards", { query: `"deck:${d}"` });
    if (!cards.length) await raw("deleteDecks", { decks: [d], cardsToo: true });
  }
  log(`cleanup: removed ${notes.length} note(s); decks created and removed: ${created.join(", ") || "none"}`);
  await ob.close();
}
