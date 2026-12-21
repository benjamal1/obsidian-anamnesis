// Recording helpers for the Anamnesis demo: CDP screencast of the isolated Obsidian, stills of
// Anki's own window, caption bars rendered with headless Chrome, and ffmpeg assembly.
import { spawnSync } from "child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { chromium, type CDPSession, type Ob } from "../../obsidian-plugin/scripts/ob";

export const W = 1920;
export const H = 1138; // the Obsidian window's aspect (2924 x 1734) at 1920 wide, even
export const FPS = 30;
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.slice(-800)}`);
  return r.stdout;
};

/** Screencast of the Obsidian page into timed JPEG frames. */
export class Recorder {
  private frames: { data: string; t: number }[] = [];
  private cdp!: CDPSession;
  constructor(private ob: Ob) {}

  async start() {
    this.frames = [];
    this.cdp = await this.ob.page.context().newCDPSession(this.ob.page);
    this.cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number; metadata: { timestamp: number } }) => {
      this.frames.push({ data: f.data, t: f.metadata.timestamp });
      void this.cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
    await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: W, maxHeight: 1400, everyNthFrame: 1 });
    // A first frame even if nothing moves.
    await this.ob.ev(`document.body.style.opacity = "0.999"; await new Promise(r => setTimeout(r, 60)); document.body.style.opacity = ""; return 1;`);
  }

  /** Stop and write an mp4 of exactly the recorded wall time (plus a short hold on the last frame). */
  async stop(out: string, hold = 0.8): Promise<number> {
    await this.cdp.send("Page.stopScreencast");
    await this.cdp.detach().catch(() => {});
    const dir = `${out}.frames`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const lines: string[] = [];
    this.frames.forEach((f, i) => {
      const name = `${dir}/${String(i).padStart(6, "0")}.jpg`;
      writeFileSync(name, Buffer.from(f.data, "base64"));
      const next = this.frames[i + 1]?.t ?? f.t + hold;
      lines.push(`file '${name}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
    });
    lines.push(`file '${dir}/${String(this.frames.length - 1).padStart(6, "0")}.jpg'`);
    writeFileSync(`${dir}/list.txt`, lines.join("\n"));
    run("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-vf", `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x202020,fps=${FPS},format=yuv420p`, "-c:v", "libx264", "-preset", "medium", "-crf", "20", out]);
    rmSync(dir, { recursive: true, force: true });
    return duration(out);
  }
}

export const duration = (file: string) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).trim());

/** Render HTML (a caption bar or a title card) to a PNG with headless Chrome. */
export async function renderPng(html: string, out: string, width: number, height: number) {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.screenshot({ path: out, omitBackground: true });
  await browser.close();
}

// Single quotes: this goes inside style="…" attributes, where a double quote would end the attribute.
const FONT = `-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif`;

export function captionHtml(scene: string, text: string) {
  return `<html><body style="margin:0;background:transparent">
  <div style="position:absolute;left:0;right:0;bottom:0;padding:22px 40px;background:rgba(20,20,24,.9);color:#f2f2f2;font:500 34px/1.35 ${FONT}">
  <span style="color:#b8a4ff;font-weight:700;margin-right:14px">${scene}</span>${text}</div></body></html>`;
}

export function titleHtml(title: string, sub: string) {
  return `<html><body style="margin:0;width:${W}px;height:${H}px;background:#1e1e22;color:#f2f2f2;display:flex;flex-direction:column;justify-content:center;align-items:center;font-family:${FONT}">
  <div style="font:700 64px/1.2 ${FONT}">${title}</div><div style="margin-top:24px;font:400 34px/1.4 ${FONT};color:#c9c9d1;max-width:1400px;text-align:center">${sub}</div></body></html>`;
}

/** Burn a caption bar onto a clip. */
export async function caption(inp: string, out: string, scene: string, text: string) {
  const png = `${out}.caption.png`;
  await renderPng(captionHtml(scene, text), png, W, 230);
  run("ffmpeg", ["-y", "-loglevel", "error", "-i", inp, "-i", png, "-filter_complex", `[0:v][1:v]overlay=0:H-h`, "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", out]);
  rmSync(png);
}

/** A still image (title card or Anki window) shown for `seconds`. */
export function stillClip(png: string, out: string, seconds: number) {
  run("ffmpeg", ["-y", "-loglevel", "error", "-loop", "1", "-t", String(seconds), "-i", png, "-vf", `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x202020,fps=${FPS},format=yuv420p`, "-c:v", "libx264", "-preset", "medium", "-crf", "20", out]);
}

export async function titleClip(out: string, title: string, sub: string, seconds = 3.5) {
  const png = `${out}.png`;
  await renderPng(titleHtml(title, sub), png, W, H);
  stillClip(png, out, seconds);
  rmSync(png);
}

export function concat(parts: string[], out: string) {
  const list = `${out}.txt`;
  writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
  run("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]);
  rmSync(list);
}

/** Window id of an Anki window (default the main "<profile> - Anki" window), found with a tiny Swift helper. */
export function ankiWindowId(title: RegExp = / - Anki$/): number {
  const bin = "/tmp/anamnesis-wins";
  if (!existsSync(bin)) build();
  const out = run(bin, []);
  const line = out.split("\n").find((l) => title.test(l.split("\t")[1] ?? ""));
  if (!line) throw new Error(`Anki window ${title} not found`);
  return Number(line.split("\t")[0]);
  function build() {
    writeFileSync(
      "/tmp/anamnesis-wins.swift",
      `import CoreGraphics
let list = CGWindowListCopyWindowInfo([.optionAll], kCGNullWindowID) as! [[String: Any]]
for w in list { if let o = w[kCGWindowOwnerName as String] as? String, o == "Anki", let n = w[kCGWindowName as String] as? String, !n.isEmpty { print("\\(w[kCGWindowNumber as String]!)\\t\\(n)") } }`,
    );
    run("swiftc", ["-O", "/tmp/anamnesis-wins.swift", "-o", bin]);
  }
}

/** Screenshot of Anki's own window only (never the rest of the screen). */
export function ankiStill(out: string, title?: RegExp) {
  run("screencapture", ["-x", "-o", `-l${ankiWindowId(title)}`, out]);
}
