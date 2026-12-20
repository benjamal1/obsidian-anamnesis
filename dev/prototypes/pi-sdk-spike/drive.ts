// Drive the spike in the isolated test Obsidian (CDP port 9333, own profile): `bun drive.ts`.
// Enables the plugin without saving community-plugins.json, sends 3 events to the same session.
import { connect, sleep } from "../../../obsidian-plugin/scripts/ob.ts";

const ob = await connect();
const logs: string[] = [];
ob.page.on("console", (m) => {
  const t = m.text();
  if (t.includes("pi-spike") || m.type() === "error") logs.push(`${m.type()}: ${t}`);
});

const load = await ob.ev<{ enableMs: number; restricted: boolean }>(`
  await app.plugins.loadManifests();
  const t0 = performance.now();
  if (app.plugins.plugins["pi-sdk-spike"]) await app.plugins.disablePlugin("pi-sdk-spike");
  await app.plugins.enablePlugin("pi-sdk-spike");
  return { enableMs: performance.now() - t0, restricted: !app.plugins.isEnabled?.() };`);
console.log("enable", load);

const created = await ob.ev<{ createMs?: number; model?: string; error?: string | null; readyMs: number }>(`
  const p = app.plugins.plugins["pi-sdk-spike"]; const t0 = performance.now();
  if (!p) return { error: "plugin did not load", readyMs: 0 };
  try { const s = await p.ready; return { createMs: s.createMs, model: s.model, readyMs: performance.now() - t0 }; }
  catch (e) { return { error: p.error ?? String(e), readyMs: performance.now() - t0 }; }`);
console.log("session", created);
if (created.error) console.log(logs.join("\n"));

if (!created.error) {
  for (let i = 0; i < 3; i++) {
    // Same path as the command palette entry "Pi SDK spike: Send mark event".
    const ok = await ob.ev<boolean>(`return app.commands.executeCommandById("pi-sdk-spike:send-mark-event");`);
    const r = await ob.ev(`
      const p = app.plugins.plugins["pi-sdk-spike"];
      while (p.results.length < ${i + 1}) await new Promise(r => setTimeout(r, 100));
      return p.results[${i}];`);
    console.log(`event ${i + 1} (command ok=${ok})`, JSON.stringify(r));
  }
  const stats = await ob.ev(`
    const p = app.plugins.plugins["pi-sdk-spike"]; const st = p.spike.session.getSessionStats();
    return { tokens: st.tokens, cost: st.cost, toolCalls: st.toolCalls, messages: st.totalMessages, cards: p.spike.cards,
             notices: [...document.querySelectorAll(".notice")].map(n => n.textContent) };`);
  console.log("stats", JSON.stringify(stats, null, 1));
}
await sleep(300);
console.log("console:\n" + logs.join("\n"));
await ob.close();
