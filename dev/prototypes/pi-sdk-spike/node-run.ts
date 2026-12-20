// Plain-Node baseline: `node node-run.ts` (Node strips types). Same session code as the plugin.
import { EVENTS, startSpike } from "./src/spike.ts";
const s = await startSpike(process.cwd(), process.argv[2], process.argv[3]);
console.log(`model ${s.model} createMs ${s.createMs.toFixed(0)}`);
for (const ev of EVENTS) {
  const r = await s.send(ev, (l) => console.log("  ", l));
  console.log(JSON.stringify({ ttftMs: Math.round(r.ttftMs ?? -1), totalMs: Math.round(r.totalMs), tools: r.toolCalls.length }));
}
console.log(JSON.stringify(s.session.getSessionStats().tokens), "cost", s.session.getSessionStats().cost);
console.log(JSON.stringify(s.cards, null, 1));
s.dispose();
