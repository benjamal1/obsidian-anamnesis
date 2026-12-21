// Build the plugin and assemble a GitHub release in release/: main.js, manifest.json, styles.css and the
// starter vault zip. Run from obsidian-plugin/: bun scripts/package-release.ts
// Fileclass and Image Kit code comes from the plugins installed in ~/BJsObsidianVault (read only);
// their MIT licenses are fetched from their repos. Rerunning gives the same files.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "fs";
import { homedir, tmpdir } from "os";
import { dirname, join } from "path";

const HERE = new URL("../", import.meta.url).pathname;
const REPO = join(HERE, "..");
const TEST_VAULT = join(REPO, "dev/aieduc-testvault");
const INSTALLED = join(homedir(), "BJsObsidianVault/.obsidian/plugins");
const OUT = join(HERE, "release");
const PLUGIN_FILES = ["main.js", "manifest.json", "styles.css"];
const SAMPLE = "ImageProcessingCV/FPCV02-PinholePerspectiveProjection.md";
/** Third-party plugins the starter vault ships, with the license each one's repo publishes. */
const BUNDLED = [
  { id: "fileclass", license: "https://raw.githubusercontent.com/mdelobelle/fileclass/main/LICENSE", data: true },
  // The sample's embeds use Image Kit's `|wrap-left|` and `|center|` layout.
  { id: "image-kit", license: "https://raw.githubusercontent.com/haivri/obsidian-image-kit/main/LICENSE", data: false },
];
/** Every staged file gets this mtime, so the zip's bytes depend only on the files' contents. */
const FIXED_TIME = new Date("2026-01-01T00:00:00Z");

const run = (cmd: string[], cwd: string) => {
  const r = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "inherit" });
  if (r.exitCode !== 0) throw new Error(`${cmd.join(" ")} exited ${r.exitCode}`);
  return r.stdout.toString();
};

run(["bun", "run", "build"], HERE);
const version: string = JSON.parse(readFileSync(join(HERE, "manifest.json"), "utf8")).version;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of PLUGIN_FILES) copyFileSync(join(HERE, f), join(OUT, f));

const stage = mkdtempSync(join(tmpdir(), "anamnesis-release-"));
const root = join(stage, "Anamnesis Starter");
const put = (rel: string, content: string | Buffer) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), content);
};

try {
  // Fileclass classes: only the committed ones, so a stray local template never ships.
  for (const rel of run(["git", "ls-files", "Templates"], TEST_VAULT).split("\n").filter(Boolean)) {
    put(rel, readFileSync(join(TEST_VAULT, rel)));
  }

  // Obsidian settings.
  for (const f of ["app.json", "appearance.json", "core-plugins.json"]) put(`.obsidian/${f}`, readFileSync(join(TEST_VAULT, ".obsidian", f)));
  put(".obsidian/community-plugins.json", `${JSON.stringify(["anamnesis", ...BUNDLED.map((p) => p.id)], null, 2)}\n`);

  // Anamnesis itself.
  for (const f of PLUGIN_FILES) put(`.obsidian/plugins/anamnesis/${f}`, readFileSync(join(HERE, f)));
  put(".obsidian/plugins/anamnesis/data.json", `${JSON.stringify({ settings: { atomicFolder: "Atomic Notes" } })}\n`);

  // Third-party plugins: code from the installed copy, settings from the test vault, license from the repo.
  for (const p of BUNDLED) {
    const src = join(INSTALLED, p.id);
    if (!existsSync(join(src, "main.js"))) throw new Error(`${p.id} is not installed at ${src}`);
    for (const f of PLUGIN_FILES) if (existsSync(join(src, f))) put(`.obsidian/plugins/${p.id}/${f}`, readFileSync(join(src, f)));
    if (p.data) put(`.obsidian/plugins/${p.id}/data.json`, readFileSync(join(TEST_VAULT, ".obsidian/plugins", p.id, "data.json")));
    const res = await fetch(p.license);
    if (!res.ok) throw new Error(`${p.license}: HTTP ${res.status}`);
    put(`.obsidian/plugins/${p.id}/LICENSE`, await res.text());
  }

  // The sample source, without its properties so Fill properties has work to do, plus only the images it embeds.
  const sample = readFileSync(join(TEST_VAULT, SAMPLE), "utf8");
  put(SAMPLE.split("/").pop()!, sample.replace(/^---\n[\s\S]*?\n---\n/, ""));
  for (const [, name] of sample.matchAll(/!\[\[([^|\]]+)(?:\|[^\]]*)?\]\]/g)) {
    put(`Attachments/${name}`, readFileSync(join(TEST_VAULT, "Attachments", name)));
  }

  put("Start here.md", readFileSync(join(import.meta.dir, "starter/Start here.md")));

  const files = run(["find", "Anamnesis Starter", "-type", "f"], stage).split("\n").filter(Boolean).sort();
  for (const f of [...files, ...run(["find", "Anamnesis Starter", "-type", "d"], stage).split("\n").filter(Boolean)]) {
    utimesSync(join(stage, f), FIXED_TIME, FIXED_TIME);
  }
  const zip = join(OUT, `anamnesis-starter-vault-${version}.zip`);
  const z = Bun.spawnSync(["zip", "-q", "-X", "-D", zip, "-@"], { cwd: stage, stdin: new TextEncoder().encode(files.join("\n")), stderr: "inherit", env: { ...process.env, TZ: "UTC" } });
  if (z.exitCode !== 0) throw new Error(`zip exited ${z.exitCode}`);
  console.log(`release/ for ${version}: ${[...PLUGIN_FILES, zip.split("/").pop()].join(", ")} (${files.length} files in the starter vault)`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
