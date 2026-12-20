// Throwaway spike: one long-lived Pi agent session inside Obsidian, fed editor-style events.
import { FileSystemAdapter, Notice, Plugin } from "obsidian";
import { EVENTS, startSpike, type EventResult, type Spike } from "./spike";

// Anthropic OAuth in ~/.pi/agent/auth.json had an expired refresh token on 2026-12-15, so default to
// the smallest openai-codex model; override with localStorage "pi-spike-model" = "provider/id".
const DEFAULT_MODEL = "openai-codex/gpt-6-luna";

export default class PiSdkSpike extends Plugin {
  spike: Spike | null = null;
  ready: Promise<Spike> | null = null;
  error: string | null = null;
  results: EventResult[] = [];
  private next = 0;

  onload() {
    const [provider, modelId] = (window.localStorage.getItem("pi-spike-model") ?? DEFAULT_MODEL).split("/");
    const cwd = (this.app.vault.adapter as FileSystemAdapter).getBasePath();
    this.ready = startSpike(cwd, provider, modelId);
    this.ready.then(
      (s) => {
        this.spike = s;
        console.log(`[pi-spike] session ${s.model} created in ${s.createMs.toFixed(0)} ms`);
      },
      (e) => {
        this.error = String(e?.stack ?? e);
        console.error("[pi-spike] createAgentSession failed", e);
        new Notice(`Pi spike: session failed: ${e}`);
      },
    );

    this.addCommand({
      id: "send-mark-event",
      name: "Send mark event",
      callback: () => void this.send(EVENTS[this.next++ % EVENTS.length]),
    });
  }

  /** Send one event to the same session; also callable over CDP. */
  async send(event: string): Promise<EventResult> {
    const s = await this.ready!;
    const r = await s.send(event, (line) => console.log(`[pi-spike] ${line}`));
    this.results.push(r);
    const tools = r.toolCalls.map((t) => `${t.name}(${JSON.stringify(t.args)})`).join("\n");
    new Notice(`Pi: ${r.text}${tools ? `\n${tools}` : ""}\n(${Math.round(r.totalMs)} ms)`, 8000);
    return r;
  }

  onunload() {
    this.spike?.dispose();
  }
}
