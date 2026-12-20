// Build dev/demo/index.html from scenes.json: the main video, one commentable section per scene,
// and one section per version clip. Stills come from the videos with ffmpeg.
// Run: bun dev/demo/build-page.ts
import { spawnSync } from "child_process";
import { mkdirSync, readFileSync, writeFileSync } from "fs";

const DEMO = new URL("./", import.meta.url).pathname;
interface Scene { id: string; label: string; features: string; text: string; start: number; length: number; clip?: string }
const data = JSON.parse(readFileSync(`${DEMO}scenes.json`, "utf8")) as { recordedAt: string; dry: boolean; main: { file: string; length: number; scenes: Scene[] }; clips: Scene[] };
mkdirSync(`${DEMO}stills`, { recursive: true });

function still(video: string, at: number, out: string) {
  spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", at.toFixed(2), "-i", `${DEMO}${video}`, "-frames:v", "1", "-vf", "scale=960:-2", `${DEMO}stills/${out}`]);
  return `stills/${out}`;
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

const sceneHtml = data.main.scenes
  .map((s, i) => {
    const img = still(data.main.file, s.start + s.length * 0.75, `${s.id}.jpg`);
    return `<section class="scene" data-comments-anchor="${s.id}" data-comments-label="Scene ${i + 1}: ${esc(s.label)}">
  <header><span class="n">Scene ${i + 1}</span><h2>${esc(s.label)}</h2><span class="feat">${esc(s.features)}</span></header>
  <p>${esc(s.text)}</p>
  <button class="play" data-start="${s.start.toFixed(2)}" data-end="${(s.start + s.length).toFixed(2)}">Play this scene (${mmss(s.start)} to ${mmss(s.start + s.length)})</button>
  <img src="${img}" alt="Still from scene ${i + 1}" loading="lazy">
</section>`;
  })
  .join("\n");

const clipHtml = data.clips
  .map((c) => `<section class="scene" data-comments-anchor="${c.id}" data-comments-label="${esc(c.label)}">
  <header><h2>${esc(c.label)}</h2><span class="feat">${esc(c.features)}</span></header>
  <p>${esc(c.text)}</p>
  <video controls preload="metadata" src="${c.clip}"></video>
</section>`)
  .join("\n");

writeFileSync(
  `${DEMO}index.html`,
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Anamnesis demo review</title>
<style>
  :root { color-scheme: light dark; --ink: #1a1d21; --muted: #5b6270; --line: #e3e5ea; --bg: #faf9f6; --accent: #6b4fd8; }
  @media (prefers-color-scheme: dark) { :root { --ink: #e8e8ec; --muted: #a3a7b3; --line: #33363d; --bg: #1c1d21; --accent: #b8a4ff; } }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 17px/1.5 -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif; }
  main { max-width: 1000px; margin: 0 auto; padding: 24px 20px 120px; }
  h1 { margin: 0 0 6px; font-size: 30px; } h2 { margin: 0; font-size: 21px; }
  .lead { color: var(--muted); max-width: 65ch; }
  .player { position: sticky; top: 0; z-index: 5; background: var(--bg); padding: 10px 0; border-bottom: 1px solid var(--line); }
  .player video { display: block; width: 100%; max-height: 35vh; object-fit: contain; border-radius: 8px; background: #000; }
  .scene { border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; margin: 18px 0; }
  .scene header { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
  .scene p { max-width: 65ch; margin: 8px 0 12px; }
  .n { color: var(--accent); font-weight: 700; } .feat { color: var(--muted); font-size: 14px; }
  .scene img, .scene video { width: 100%; border-radius: 6px; border: 1px solid var(--line); margin-top: 8px; }
  button.play { font: inherit; padding: 6px 12px; border-radius: 8px; border: 1px solid var(--line); background: transparent; color: var(--ink); cursor: pointer; min-height: 32px; }
  button.play:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  h3 { margin-top: 40px; }
  @media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto !important; } }
</style></head>
<body><main>
<h1>Anamnesis demo</h1>
<p class="lead">The agent plays the reader in real Obsidian (the test vault), with real agent calls and your real Anki (Anamnesis deck only). Recorded ${esc(data.recordedAt.slice(0, 16).replace("T", " "))} UTC${data.dry ? " (dry run: Anki grades were faked)" : ""}. Main video ${mmss(data.main.length)}. Pin a comment on any scene or clip with the panel at the bottom right.</p>
<div class="player" data-comments-anchor="player" data-comments-label="Main video"><video id="main" controls preload="metadata" src="${data.main.file}"></video></div>
${sceneHtml}
<h3>Versions to pick from</h3>
<p class="lead">Each pair is a setting under Settings, Anamnesis, Versions. Say which one feels right.</p>
${clipHtml}
</main>
<script>
  const v = document.getElementById("main");
  let stopAt = null;
  document.querySelectorAll("button.play").forEach((b) => b.addEventListener("click", () => {
    v.currentTime = Number(b.dataset.start); stopAt = Number(b.dataset.end); v.play();
    v.scrollIntoView({ block: "nearest" });
  }));
  v.addEventListener("timeupdate", () => { if (stopAt !== null && v.currentTime >= stopAt) { v.pause(); stopAt = null; } });
</script>
<script src="../../docs/presentation/comments.js" data-port="8780"></script>
</body></html>
`,
);
console.log(`wrote index.html: ${data.main.scenes.length} scenes, ${data.clips.length} clips`);
