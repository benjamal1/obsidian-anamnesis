// One long-lived Pi agent session fed with editor events. Shared by the Obsidian plugin
// (src/main.ts) and the plain-Node harness (node-run.ts).
import {
  createAgentSession,
  createExtensionRuntime,
  defineTool,
  ModelRuntime,
  SessionManager,
  SettingsManager,
  type AgentSession,
  type ResourceLoader,
} from "@earendil-works/pi-coding-agent";
import { registerBunOAuthFlows } from "@earendil-works/pi-ai/bun-oauth";
import { Type } from "typebox";
import { Agent, fetch as nodeFetch } from "undici";

// build.ts points every bundled fetch at this: Node's fetch, which is not subject to the renderer's CORS.
// A private Agent, because undici's default dispatcher lives on globalThis and survives plugin reloads
// (a reloaded plugin would keep using connections built by the previous bundle's code).
const dispatcher = new Agent();
Object.assign(globalThis, {
  __piFetchImpl: (input: Parameters<typeof nodeFetch>[0], init?: Parameters<typeof nodeFetch>[1]) =>
    nodeFetch(input, { ...init, dispatcher }),
});

// pi-ai loads OAuth flows with runtime import() of file:// URLs, which a bundle cannot follow;
// register the statically bundled flows instead (what Pi's standalone binary does).
registerBunOAuthFlows();

export interface Card {
  front: string;
  back: string;
  kind: "person" | "concept" | "place" | "event";
}

export interface EventResult {
  event: string;
  ttftMs: number | null; // first text or tool-call token
  totalMs: number;
  text: string;
  toolCalls: Array<{ name: string; args: unknown }>;
}

export interface Spike {
  session: AgentSession;
  createMs: number;
  model: string;
  cards: Card[];
  send(event: string, log: (line: string) => void): Promise<EventResult>;
  dispose(): void;
}

const SYSTEM = `You are a reading companion inside Obsidian. The reader sends short editor events.
For "mark finished: [[phrase]]%%kind%%", call make_card once with a recall card about that phrase,
using the paragraph for context, then reply with one short sentence. Answer questions in one or two sentences.
You remember earlier events in this conversation.`;

const loader: ResourceLoader = {
  getExtensions: () => ({ extensions: [], errors: [], runtime: createExtensionRuntime() }),
  getSkills: () => ({ skills: [], diagnostics: [] }),
  getPrompts: () => ({ prompts: [], diagnostics: [] }),
  getThemes: () => ({ themes: [], diagnostics: [] }),
  getAgentsFiles: () => ({ agentsFiles: [] }),
  getSystemPrompt: () => SYSTEM,
  getSystemPromptSource: () => undefined,
  getAppendSystemPrompt: () => [],
  getAppendSystemPromptSources: () => [],
  extendResources: () => {},
  reload: async () => {},
};

export async function startSpike(cwd: string, provider = "anthropic", modelId = "claude-haiku-4-5"): Promise<Spike> {
  const t0 = performance.now();
  const cards: Card[] = [];
  const makeCard = defineTool({
    name: "make_card",
    label: "Make card",
    description: "Create one Anki recall card for a phrase the reader marked.",
    parameters: Type.Object({
      front: Type.String({ description: "Question side" }),
      back: Type.String({ description: "Answer side" }),
      kind: Type.Union([Type.Literal("person"), Type.Literal("concept"), Type.Literal("place"), Type.Literal("event")]),
    }),
    async execute(_id, params) {
      cards.push(params);
      return { content: [{ type: "text", text: `card ${cards.length} saved` }], details: undefined };
    },
  });

  const modelRuntime = await ModelRuntime.create(); // ~/.pi/agent/auth.json + models.json
  const model = modelRuntime.getModel(provider, modelId);
  if (!model) throw new Error(`model not found: ${provider}/${modelId}`);
  const { session } = await createAgentSession({
    cwd,
    model,
    thinkingLevel: "off",
    modelRuntime,
    resourceLoader: loader,
    settingsManager: SettingsManager.inMemory({ compaction: { enabled: false }, retry: { enabled: true, maxRetries: 1 } }),
    sessionManager: SessionManager.inMemory(cwd),
    tools: ["make_card"],
    customTools: [makeCard],
  });
  const createMs = performance.now() - t0;

  async function send(event: string, log: (line: string) => void): Promise<EventResult> {
    const start = performance.now();
    let ttft: number | null = null;
    let text = "";
    const toolCalls: EventResult["toolCalls"] = [];
    const unsub = session.subscribe((e) => {
      if (e.type === "message_update") {
        const a = e.assistantMessageEvent;
        if ((a.type === "text_delta" || a.type === "toolcall_start") && ttft === null) ttft = performance.now() - start;
        if (a.type === "text_delta") text += a.delta;
      } else if (e.type === "tool_execution_start") {
        toolCalls.push({ name: e.toolName, args: e.args });
        log(`tool ${e.toolName} ${JSON.stringify(e.args)}`);
      } else if (e.type === "tool_execution_end") {
        log(`tool ${e.toolName} done${e.isError ? " (error)" : ""}`);
      } else if (e.type === "message_end" && e.message.role === "assistant" && e.message.stopReason === "error") {
        log(`error: ${e.message.errorMessage}`);
      }
    });
    try {
      await session.prompt(event);
    } finally {
      unsub();
    }
    log(`text: ${text}`);
    return { event, ttftMs: ttft, totalMs: performance.now() - start, text, toolCalls };
  }

  const dispose = () => {
    session.dispose();
    void dispatcher.close();
  };
  return { session, createMs, model: `${model.provider}/${model.id}`, cards, send, dispose };
}

export const EVENTS = [
  "mark finished: [[Robert Moses]]%%person%% in paragraph: Robert Moses reshaped New York with parkways, bridges and the Cross Bronx Expressway, often over neighborhood objections.",
  "mark finished: [[Cross Bronx Expressway]]%%place%% in paragraph: The Cross Bronx Expressway cut through East Tremont, displacing thousands of residents in the 1950s.",
  "question: Who built the road I marked second, and which person did I mark first? Answer from our conversation.",
];
