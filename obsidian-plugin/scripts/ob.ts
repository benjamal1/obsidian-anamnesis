// Drive an isolated Obsidian through the Chrome DevTools Protocol.
// The instance has its own user-data dir, so it only knows the test vault; Benjamin's
// running Obsidian and his real vault are never touched.
import { spawn } from "child_process";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { chromium, type Browser, type CDPSession, type Page } from "playwright-core";

export { chromium, type CDPSession };

export const PORT = Number(process.env.OB_PORT ?? 9333);
export const DATA_DIR = process.env.OB_DATA ?? "/tmp/ob-anamnesis";
export const REPO = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
export const VAULT = `${REPO}/dev/aieduc-testvault`;
const APP = "/Applications/Obsidian.app/Contents/MacOS/Obsidian";

export const sleep = (ms: number) => Bun.sleep(ms);

async function up(): Promise<boolean> {
  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    return r.ok;
  } catch {
    return false;
  }
}

/** Start the isolated Obsidian on the test vault unless it already runs. */
export async function launch(): Promise<void> {
  if (await up()) return;
  mkdirSync(DATA_DIR, { recursive: true });
  const reg = `${DATA_DIR}/obsidian.json`;
  if (!existsSync(reg)) {
    writeFileSync(reg, JSON.stringify({ vaults: { anamnesis0testvlt: { path: VAULT, ts: Date.now(), open: true } } }));
  }
  const child = spawn(APP, [`--user-data-dir=${DATA_DIR}`, `--remote-debugging-port=${PORT}`], { detached: true, stdio: "ignore" });
  child.unref();
  for (let i = 0; i < 60 && !(await up()); i++) await sleep(500);
}

export interface Ob {
  browser: Browser;
  page: Page;
  /** Evaluate a function body in Obsidian's window; `app` is in scope. Must return JSON-serialisable data. */
  ev<T = unknown>(body: string, arg?: unknown): Promise<T>;
  close(): Promise<void>;
}

export async function connect(): Promise<Ob> {
  await launch();
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
  let page: Page | undefined;
  for (let i = 0; i < 40 && !page; i++) {
    page = browser.contexts().flatMap((c) => c.pages()).find((p) => p.url().startsWith("app://obsidian.md"));
    if (!page) await sleep(250);
  }
  if (!page) throw new Error("Obsidian window not found");
  type Win = { app?: { workspace?: { layoutReady?: boolean } } };
  await page.waitForFunction(() => (window as unknown as Win).app?.workspace?.layoutReady === true, null, { timeout: 30000 });
  // A fresh data dir asks once whether to trust the vault's plugins; the modal blocks every click until answered.
  const trust = page.getByRole("button", { name: "Trust author and enable plugins" });
  if (await trust.isVisible()) await trust.click();
  const ev = <T>(body: string, arg?: unknown) =>
    page!.evaluate(
      ({ body, arg }) => new Function("arg", `return (async () => { ${body} })()`)(arg),
      { body, arg },
    ) as Promise<T>;
  return { browser, page, ev, close: async () => void (await browser.close().catch(() => {})) };
}

/** Reload the Anamnesis plugin after a build was copied into the vault. */
export async function reloadPlugin(ob: Ob, id = "anamnesis") {
  // Obsidian does not wait for an async onload. Disabling a plugin before its onload ends leaves that instance's
  // views registered, and every later load fails until Obsidian restarts. So never disable a plugin mid-load:
  // wait until onload has added the plugin's commands, before the disable and after the enable.
  const loaded = () => waitFor(ob, `return app.commands.listCommands().some((c) => c.id.startsWith(arg + ":"));`, 15000, id).catch(() => null);
  const enabled = await ob.ev<boolean>(`if (!app.plugins.isEnabled()) await app.plugins.setEnable(true); return app.plugins.enabledPlugins.has(arg);`, id);
  if (enabled) await loaded();
  await ob.ev(`await app.plugins.disablePlugin(arg); await app.plugins.enablePlugin(arg); return 1;`, id);
  await loaded();
  await sleep(800);
}

export async function openNote(ob: Ob, path: string) {
  // The note opens in the active window; after a popup chat or settings window closes, that may not be the main one.
  await ob.ev(`window.dispatchEvent(new FocusEvent("focus")); await app.workspace.openLinkText(arg, "", false); return 1;`, path);
  await sleep(600);
}

export const editorText = (ob: Ob) => ob.ev<string>(`return app.workspace.activeEditor?.editor?.getValue() ?? null;`);

/** Put the cursor at the end of the first line that contains `marker` (or right after `marker` when after=true). */
export async function cursorAt(ob: Ob, marker: string, where: "end" | "after" = "end") {
  const pos = await ob.ev<{ line: number; ch: number } | null>(
    `const ed = app.workspace.activeEditor.editor; const lines = ed.getValue().split("\\n");
     const line = lines.findIndex(l => l.includes(arg.marker)); if (line < 0) return null;
     const ch = arg.where === "end" ? lines[line].length : lines[line].indexOf(arg.marker) + arg.marker.length;
     ed.focus(); ed.setCursor({ line, ch }); ed.scrollIntoView({ from: { line, ch }, to: { line, ch } }, true); return { line, ch };`,
    { marker, where },
  );
  if (!pos) throw new Error(`marker not found: ${marker}`);
  await sleep(250);
  return pos;
}

/**
 * Make the main window Obsidian's active window again. CDP never moves OS focus, so after a popup chat closes
 * `activeWindow` keeps pointing at it and suggests and menus open there, out of sight. A reader's click does this.
 */
export async function focusMain(ob: Ob) {
  await ob.ev(`window.dispatchEvent(new FocusEvent("focus")); return activeWindow === window;`);
}

/** Type like a reader: real key events into CodeMirror, `cps` characters per second. */
export async function typeLikeReader(ob: Ob, text: string, cps = 14) {
  await ob.page.keyboard.type(text, { delay: Math.round(1000 / cps) });
}

/** Wait until `check` (a function body returning truthy) holds, or throw after `ms`. */
export async function waitFor<T>(ob: Ob, body: string, ms: number, arg?: unknown): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = await ob.ev<T>(body, arg).catch(() => null as T);
    if (v) return v;
    if (Date.now() - t0 > ms) throw new Error(`timed out after ${ms} ms waiting for: ${body.slice(0, 120)}`);
    await sleep(300);
  }
}

export async function screenshot(ob: Ob, path: string) {
  await ob.page.screenshot({ path });
}
