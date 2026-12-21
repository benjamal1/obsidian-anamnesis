// Real omp calls, one per prompt builder. Run with: AGENT_LIVE=1 bun test src/agent/live.test.ts
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "fs";
import { join, relative } from "path";
import { filenameFromTitle } from "../core/slug";
import {
  cardsPrompt,
  connectionsPrompt,
  explainPrompt,
  guessPrompt,
  ideaListPrompt,
  kindGuessPrompt,
  newAnglePrompt,
  noteDraftPrompt,
  propertyGuessPrompt,
} from "./prompts";
import { defaultOmpPath } from "./omp-path";
import { runCall, runStream, type AgentOpts, type JsonCall } from "./run";
import { LENSES } from "./schemas";

const VAULT = join(import.meta.dir, "../../../dev/aieduc-testvault");
// Find fixtures by file name so the test survives the vault's folders being reorganized.
const vaultPath = (name: string): string => {
  const hit = (readdirSync(VAULT, { recursive: true }) as string[]).find((p) => p.split("/").pop() === name && !p.startsWith(".obsidian"));
  if (!hit) throw new Error(`fixture ${name} not found in the test vault`);
  return relative(VAULT, join(VAULT, hit));
};
const BERRY_FILE = "HealthisMembership-Berry";
const BERRY_PATH = vaultPath(`${BERRY_FILE}.md`);
const berry = readFileSync(join(VAULT, BERRY_PATH), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
const clean = (s: string) => s.replace(/==/g, "");
const paragraphs = clean(berry).split(/\n\s*\n/);
const paragraphWith = (words: string) => paragraphs.find((p) => p.includes(words))!;
const sentenceWith = (paragraph: string, words: string) => paragraph.split(/(?<=[.?!])\s+/).find((s) => s.includes(words))!;

const SOURCE = "Health is Membership";
const AUTHOR = "Wendell Berry";
const DUALISM = paragraphWith("not complexity or mystery but dualism");
const DUALISM_SENTENCE = sentenceWith(DUALISM, "but dualism");
const POSTMAN = paragraphWith("Neil Postman");
const SHEPHERD = paragraphWith("a shepherd, owning a hundred sheep");
const HAIKU = "anthropic/claude-haiku-5-5";
const SONNET = "anthropic/claude-sonnet-5";
const base = (model: string): Omit<AgentOpts, "system"> => ({
  ompPath: process.env.OMP_PATH ?? defaultOmpPath(),
  model,
  cwd: "/tmp",
  timeoutMs: 170_000,
});

async function timed<T>(label: string, model: string, call: JsonCall<T>): Promise<T> {
  const t0 = performance.now();
  const reply = await runCall(base(model), call);
  console.log(`\n── ${label} (${model}, ${((performance.now() - t0) / 1000).toFixed(1)} s)\n${JSON.stringify(reply, null, 2)}`);
  return reply;
}

const LIVE = { timeout: 180_000 };

describe.skipIf(process.env.AGENT_LIVE !== "1")("live agent calls", () => {
  test("kind guess", async () => {
    const r = await timed("kindGuess", HAIKU, kindGuessPrompt({ term: "Neil Postman", sentence: sentenceWith(POSTMAN, "Neil Postman"), sourceTitle: SOURCE }));
    expect(r.kind).toBeString();
  }, LIVE);

  test("note draft, then cards from it", async () => {
    const draft = await timed(
      "noteDraft",
      HAIKU,
      noteDraftPrompt({
        term: "dualism",
        kind: "definition",
        sentence: DUALISM_SENTENCE,
        paragraph: DUALISM,
        sourceTitle: SOURCE,
        sourceBasename: BERRY_FILE,
        sourceAuthor: AUTHOR,
        heading: "",
        missedPicks: [],
      }),
    );
    expect(draft.body).toContain("[!quote]");
    const cards = await timed(
      "cards",
      SONNET,
      cardsPrompt({
        noteName: filenameFromTitle(draft.h1),
        kind: "definition",
        purpose: "memorize",
        shapes: ["Term Cloze inside a context sentence", "contrast with the nearest neighbour", "optional boundary case"],
        h1: draft.h1,
        body: draft.body,
        sentence: DUALISM_SENTENCE,
        sourceTitle: SOURCE,
        sourceAuthor: AUTHOR,
        missedPicks: ["It means the spirit matters more than the body."],
      }),
    );
    expect(cards.cards.length).toBeGreaterThan(0);
  }, LIVE);

  test("explain streams text", async () => {
    const call = explainPrompt({ question: "Why does Berry call the distinction between the physical and the spiritual false?", paragraph: paragraphWith("I believe, false"), sourceTitle: SOURCE });
    const t0 = performance.now();
    let chunks = 0;
    const text = await runStream({ ...base(SONNET), system: call.system }, call.prompt, () => chunks++);
    console.log(`\n── explain (${SONNET}, ${((performance.now() - t0) / 1000).toFixed(1)} s, ${chunks} chunks)\n${text}`);
    expect(text.trim().length).toBeGreaterThan(0);
  }, LIVE);

  test("guess first: mcq and check question", async () => {
    const mcq = await timed("guess mcq", SONNET, guessPrompt({ question: "What does Berry mean by dualism?", paragraph: DUALISM, sourceTitle: SOURCE }));
    expect(mcq.mode).toBe("mcq");
    const check = await timed("guess check", SONNET, guessPrompt({ question: "So the shepherd goes after the one lost sheep instead of settling for 99 percent?", paragraph: SHEPHERD, sourceTitle: SOURCE }));
    expect(check.mode).toBe("direct");
  }, LIVE);

  test("connections", async () => {
    const files = ["GenioWhyLearningNeedsFrictionAI.md", "ZechnerCodeIsntFree.md", "BalmerAIKillingBrainFightBack.md"].map(vaultPath);
    const candidates = files.map((path) => {
      const longest = readFileSync(join(VAULT, path), "utf8").split(/\n\s*\n/).sort((a, b) => b.length - a.length)[0];
      return { path, title: path.split("/").pop()!.replace(/\.md$/, ""), heading: "", text: longest.slice(0, 800) };
    });
    candidates.push({ path: BERRY_PATH, title: SOURCE, heading: "", text: paragraphWith("world of love meets the world of efficiency").slice(0, 800) });
    const selection = sentenceWith(POSTMAN, "Neil Postman");
    const r = await timed("connections", HAIKU, connectionsPrompt({ query: "", selection, sourceTitle: SOURCE, candidates }));
    expect(r.length).toBeGreaterThan(0);
  }, LIVE);

  test("property guesses", async () => {
    const r = await timed(
      "properties",
      HAIKU,
      propertyGuessPrompt({
        basename: BERRY_FILE,
        fields: [
          { name: "type", allowed: ["note", "reading", "transcript", "log", "action"] },
          { name: "authors", allowed: null },
          { name: "published-on", allowed: null },
          { name: "status", allowed: ["to-read", "reading", "read", "abandoned"] },
        ],
        head: berry.slice(0, 2000),
      }),
    );
    expect(r.guesses.length).toBeGreaterThan(0);
  }, LIVE);

  test("idea list", async () => {
    const text = paragraphs.slice(0, 20).join("\n\n");
    const r = await timed("ideas", HAIKU, ideaListPrompt({ sourceTitle: SOURCE, text, linkedTerms: ["dualism", "Neil Postman"] }));
    expect(r.length).toBeGreaterThanOrEqual(6);
  }, LIVE);

  test("new angle", async () => {
    const r = await timed(
      "newAngle",
      SONNET,
      newAnglePrompt({
        noteName: "SpiritBodyDualism",
        kind: "definition",
        body: `> [!abstract] Definition\n> The view that the Creation divides into spiritual and physical levels that can be peeled apart and judged separately.\n\n> [!quote] Source\n> ${DUALISM_SENTENCE}`,
        existingCards: ["The view that the Creation divides into separable spiritual and physical levels is {{c1::dualism}}."],
        lensOrder: LENSES,
      }),
    );
    expect(r.card.id).toBe(`SpiritBodyDualism.${r.lens.replace(/ /g, "-")}-n`);
  }, LIVE);
});
