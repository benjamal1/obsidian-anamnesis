// Bundle for Obsidian's renderer (Electron, Node CJS). Three fixes a plain `bun build` misses:
// 1. `import.meta.resolve` survives CJS output and is a SyntaxError outside a module.
// 2. pi-ai's runtime `import()` calls (node:fs/os/crypto, file:// URLs) go through Chromium's ESM
//    loader in the renderer and fail (CORS / "Not allowed to load local resource"). Route them to `require`.
// 3. `fetch`/`globalThis.fetch` in the renderer is Chromium's, so provider calls hit CORS
//    (chatgpt.com, api.anthropic.com send no Access-Control-Allow-Origin). Point every bundled use at
//    Node's undici fetch, installed by src/spike.ts as globalThis.__piFetchImpl. Obsidian's own fetch is untouched.
// 4. undici hands bodies to Node stream APIs, which reject Chromium's ReadableStream/Blob
//    ("must be an instance of ReadableStream. Received an instance of ReadableStream"). Bind the
//    bundle's web-stream and Blob globals to Node's classes so everything stays in one realm.
//    Same for timers: DOM setTimeout returns a number, undici calls `.unref()` on it.
const nodeRealm: Record<string, string> = {
  ReadableStream: "stream/web", WritableStream: "stream/web", TransformStream: "stream/web",
  TextDecoderStream: "stream/web", TextEncoderStream: "stream/web", Blob: "buffer", File: "buffer",
  setTimeout: "timers", setInterval: "timers", clearTimeout: "timers", clearInterval: "timers",
};
const banner = [
  `const __piImportMetaResolve = (s) => require("url").pathToFileURL(require.resolve(s)).href;`,
  `const __piImport = async (s) => require(s.startsWith("file:") ? require("url").fileURLToPath(s) : s);`,
  `const __piFetch = (...a) => globalThis.__piFetchImpl(...a);`,
  ...Object.entries(nodeRealm).map(([name, mod]) => `const __node${name} = require("${mod}").${name};`),
].join("\n");
const realmDefines = Object.fromEntries(
  Object.keys(nodeRealm).flatMap((name) => [[name, `__node${name}`], [`globalThis.${name}`, `__node${name}`]]),
);

const out = await Bun.build({
  entrypoints: ["src/main.ts"],
  format: "cjs",
  target: "node",
  external: ["obsidian", "electron", "@codemirror/*"],
  define: { "import.meta.resolve": "__piImportMetaResolve", "globalThis.fetch": "__piFetch", fetch: "__piFetch", ...realmDefines },
  banner,
});
if (!out.success) throw new AggregateError(out.logs, "build failed");
const patched = (await out.outputs[0].text())
  .replace(/([=>(]\s*|return |\n\s*)import\((__rewriteRelativeImportExtension|"node:)/g, "$1__piImport($2");
const left = patched.match(/[^.\w"'`]import\((__rewrite|"node:)/g)?.length ?? 0;
await Bun.write("main.js", patched);
console.log(`main.js ${(patched.length / 1e6).toFixed(1)} MB, runtime import() left: ${left}`);
