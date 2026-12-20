// PROTOTYPE recorder: steps the page's virtual clock one frame at a time and pipes
// screenshots into ffmpeg, so the video is smooth no matter how slow capture is.
// Run: bun record.ts            -> walkthrough.mp4
//      bun record.ts --stills   -> stills/ (one PNG per second, for review)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";

declare global {
  interface Window {
    __rec: { start(): void; advance(ms: number): Promise<void> };
    __done?: boolean;
  }
}

const FPS = 30;
const stills = process.argv.includes("--stills");
const here = (p: string) => new URL(p, import.meta.url).pathname;
const browser = await chromium.launch({ channel: "chrome" }); // installed Google Chrome; no browser download
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(new URL("./index.html?record=1", import.meta.url).href);
await page.evaluate(() => window.__rec.start());

const ffmpeg = stills
  ? null
  : spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", `${FPS}`, "-i", "-",
      "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      here("./walkthrough.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
if (stills) mkdirSync(here("./stills"), { recursive: true });

for (let frame = 0; ; frame++) {
  await page.evaluate((ms) => window.__rec.advance(ms), 1000 / FPS);
  if (!ffmpeg) {
    if (frame % FPS === 0) await page.screenshot({ path: here(`./stills/${String(frame / FPS).padStart(3, "0")}.png`) });
  } else if (!ffmpeg.stdin.write(await page.screenshot({ type: "jpeg", quality: 95 }))) {
    await once(ffmpeg.stdin, "drain");
  }
  if (frame % (FPS * 10) === 0) console.log(`${frame / FPS}s`);
  if (await page.evaluate(() => window.__done)) break;
}
await browser.close();
if (ffmpeg) {
  ffmpeg.stdin.end();
  await once(ffmpeg, "close");
}
