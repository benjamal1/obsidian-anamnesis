// Build the plugin, copy it into the test vault, and reload it in the isolated Obsidian.
// Run: bun scripts/install.ts   (does not reset notes; use reset-testvault.sh for that)
import { copyFileSync, existsSync, mkdirSync } from "fs";
import { connect, reloadPlugin, VAULT } from "./ob";

const HERE = new URL("../", import.meta.url).pathname;
const build = Bun.spawnSync(["bun", "run", "build"], { cwd: HERE, stdout: "inherit", stderr: "inherit" });
if (build.exitCode !== 0) process.exit(build.exitCode ?? 1);
const dest = `${VAULT}/.obsidian/plugins/aieduc-annotate`;
mkdirSync(dest, { recursive: true });
for (const f of ["manifest.json", "main.js", "styles.css"]) if (existsSync(HERE + f)) copyFileSync(HERE + f, `${dest}/${f}`);
const ob = await connect();
await reloadPlugin(ob);
const errors = await ob.ev<string[]>(`return Object.keys(app.plugins.plugins).includes("aieduc-annotate") ? [] : ["plugin not loaded"];`);
console.log(errors.length ? `FAIL ${errors}` : "installed and reloaded aieduc-annotate");
await ob.close();
