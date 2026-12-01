// Real-UI test: right-click in the editor through CDP, click our menu item, read the result.
// Needs Obsidian running with /tmp/aieduc-testvault open (scripts/reset-testvault.sh) and the plugin enabled.
// Run: bun scripts/click-test.ts
import { mkdirSync } from "fs";

const V = "vault=aieduc-testvault";
const NOTE = "02 AREAS/YoutubeCourses/ImageProcessingCVNotes/FPCV01-ImageFormationOverview.md";
const OUT = new URL("./out/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function ob(...args: string[]): Promise<string> {
  const p = Bun.spawn(["obsidian", V, ...args], { stdout: "pipe", stderr: "pipe" });
  const out = await new Response(p.stdout).text();
  await p.exited;
  return out.trim();
}
/** Run JS in Obsidian; code must return a JSON-serialisable value. */
async function ev<T>(code: string): Promise<T> {
  const out = await ob("eval", `code=JSON.stringify((() => {${code}})())`);
  const m = /^=> (.*)$/s.exec(out);
  if (!m) throw new Error(`eval failed: ${out}`);
  return JSON.parse(m[1]) as T;
}
const cdp = (method: string, params: object) => ob("dev:cdp", `method=${method}`, `params=${JSON.stringify(params)}`);

async function mouse(type: string, x: number, y: number, button: "left" | "right") {
  await cdp("Input.dispatchMouseEvent", { type, x, y, button, buttons: button === "right" ? 2 : 1, clickCount: 1 });
}
async function click(x: number, y: number, button: "left" | "right") {
  await mouse("mouseMoved", x, y, "none" as never);
  await mouse("mousePressed", x, y, button);
  await mouse("mouseReleased", x, y, button);
}

const ED = `const ed = app.workspace.getLeavesOfType('markdown')[0].view.editor; const lines = ed.getValue().split("\\n");`;

async function setup(): Promise<string> {
  await ob("eval", `code=app.workspace.openLinkText(${JSON.stringify(NOTE)}, "", false).then(() => 1)`);
  await sleep(500);
  return ev<string>(`return app.workspace.getLeavesOfType('markdown')[0].view.editor.getValue()`);
}
async function restore(original: string) {
  await ev(`const ed = app.workspace.getLeavesOfType('markdown')[0].view.editor; ed.setValue(${JSON.stringify(original)}); ed.setCursor({line:0,ch:0}); return 1`);
  await sleep(300);
}
/** Screen point of `inner` offset inside the first line containing `marker`. */
async function pointOf(marker: string, innerWord: string) {
  return ev<{ x: number; y: number; line: number }>(`${ED}
    const line = lines.findIndex(l => l.includes(${JSON.stringify(marker)}));
    const ch = lines[line].indexOf(${JSON.stringify(marker)}) + ${JSON.stringify(marker)}.indexOf(${JSON.stringify(innerWord)}) + 2;
    ed.scrollIntoView({from:{line,ch},to:{line,ch}}, true);
    return {line, ch};`).then(async (p) => {
    await sleep(500);
    return ev<{ x: number; y: number; line: number }>(`${ED}
      const off = ed.posToOffset({line:${p.line}, ch:${p.ch}});
      const c = ed.cm.coordsAtPos(off);
      return {x: Math.round(c.left + 1), y: Math.round((c.top + c.bottom) / 2), line: ${p.line}};`);
  });
}
async function menuItem(title: string) {
  for (let i = 0; i < 20; i++) {
    const r = await ev<{ x: number; y: number } | null>(`
      const it = [...document.querySelectorAll(".menu .menu-item")].find(e => e.textContent.trim() === ${JSON.stringify(title)});
      if (!it) return null; const r = it.getBoundingClientRect();
      return {x: Math.round(r.left + r.width/2), y: Math.round(r.top + r.height/2)};`);
    if (r) return r;
    await sleep(150);
  }
  return null;
}
async function closeMenus() {
  for (let i = 0; i < 10; i++) {
    if (!(await ev<boolean>(`return document.querySelector(".menu") !== null`))) return;
    await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(200);
  }
}
const lineText = (n: number) => ev<string>(`return app.workspace.getLeavesOfType('markdown')[0].view.editor.getLine(${n})`);
const diskText = (n: number) =>
  ev<string>(`return 1`).then(() =>
    ob("eval", `code=app.vault.adapter.read(${JSON.stringify(NOTE)}).then(t => JSON.stringify(t.split("\\n")[${n}]))`).then((o) => JSON.parse(o.replace(/^=> /, ""))),
  );

interface Case {
  name: string;
  marker: string;
  word: string;
  item: string;
  shot: string;
  wait: number; // ms to wait for the result
  pass: (before: string, after: string) => boolean;
}
const cases: Case[] = [
  {
    name: "highlight: right-click one word links the whole highlight",
    marker: "==geometric and photometric relation between the scene and its image==", word: "photometric", item: "Link as atomic note", shot: "menu-link.png", wait: 1500,
    pass: (b, a) => a === b.replace("==geometric and photometric relation between the scene and its image==", "[[geometric and photometric relation between the scene and its image]]"),
  },
  {
    name: "colored highlight: color emoji is dropped from the link",
    marker: "==🟡Remember this idea==", word: "Remember", item: "Link as atomic note", shot: "menu-color.png", wait: 1500,
    pass: (b, a) => a === b.replace("==🟡Remember this idea==", "[[Remember this idea]]"),
  },
  {
    name: "plain text: right-click one word links just that word",
    marker: "we use lenses", word: "lenses", item: "Link as atomic note", shot: "menu-plain.png", wait: 1500,
    pass: (b, a) => a === b.replace("we use lenses", "we use [[lenses]]"),
  },
  {
    name: "rename: right-click in [[pinhole camera]] asks the agent",
    marker: "[[pinhole camera]]", word: "pinhole", item: "Rename link with agent", shot: "menu-rename.png", wait: 60000,
    pass: (_b, a) => /\[\[[A-Z][A-Za-z0-9]*(-[A-Z][A-Za-z0-9]*)*\|pinhole camera\]\]/.test(a),
  },
];

let failed = 0;
await ev("app.vault.setConfig(\"nativeMenus\", false); return 1");
await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
const original = await setup();
for (const c of cases) {
  await restore(original);
  let after = "", before = "", ok = false, note = "";
  try {
    let p = await pointOf(c.marker, c.word);
    before = await lineText(p.line);
    let item = null;
    for (let attempt = 0; attempt < 3 && !item; attempt++) {
      await closeMenus();
      p = await pointOf(c.marker, c.word);
      await click(p.x, p.y, "right");
      item = await menuItem(c.item);
    }
    if (!item) throw new Error(`menu item "${c.item}" not found`);
    await ob("dev:screenshot", `path=${OUT}${c.shot}`);
    await click(item.x, item.y, "left");
    const t0 = Date.now();
    do {
      await sleep(400);
      after = await lineText(p.line);
      ok = c.pass(before, after);
    } while (!ok && Date.now() - t0 < c.wait);
    if (ok) {
      // the editor line is what the user sees; also confirm Obsidian saved it to disk
      for (let i = 0; i < 20 && (await diskText(p.line)) !== after; i++) await sleep(500);
      ok = (await diskText(p.line)) === after;
      if (!ok) note = "editor changed but disk did not";
    }
  } catch (e) {
    note = (e as Error).message;
  }
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}${note ? ` (${note})` : ""}`);
  let d = 0;
  while (d < before.length && before[d] === after[d]) d++;
  const cut = (s: string) => "..." + s.slice(Math.max(0, d - 40), d + 100);
  console.log(`  before: ${cut(before)}`);
  console.log(`  after:  ${cut(after)}`);
  console.log(`  screenshot: ${OUT}${c.shot}`);
}
await restore(original);
console.log("errors:", await ob("dev:errors"));
process.exit(failed ? 1 : 0);
