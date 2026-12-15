// Real omp calls, one per prompt builder. Run with: AGENT_LIVE=1 bun test src/agent/live.test.ts
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "fs";
import { join, relative } from "path";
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
import { runCall, runStream, type AgentOpts, type JsonCall } from "./run";
import { LENSES } from "./schemas";

const VAULT = join(import.meta.dir, "../../../dev/aieduc-testvault");
// Find fixtures by file name so the test survives the vault's folders being reorganized.
const vaultPath = (name: string): string => {
  const hit = (readdirSync(VAULT, { recursive: true }) as string[]).find((p) => p.split("/").pop() === name && !p.startsWith(".obsidian"));
  if (!hit) throw new Error(`fixture ${name} not found in the test vault`);
  return relative(VAULT, join(VAULT, hit));
};
const WINNER_FILE = "111026-Winner1980-DoArtifactsHavePolitics-FullText";
const WINNER_PATH = vaultPath(`${WINNER_FILE}.md`);
const winner = readFileSync(join(VAULT, WINNER_PATH), "utf8");
const clean = (s: string) => s.replace(/==/g, "");
const paragraphs = clean(winner).split(/\n\s*\n/);
const paragraphWith = (words: string) => paragraphs.find((p) => p.includes(words))!;
const sentenceWith = (paragraph: string, words: string) => paragraph.split(/(?<=[.?!])\s+/).find((s) => s.includes(words))!;

const SOURCE = "Do Artifacts Have Politics?";
const AUTHOR = "Langdon Winner";
const SDT = paragraphWith("social determination of technology");
const SDT_SENTENCE = sentenceWith(SDT, "social determination of technology");
const MOSES = paragraphWith("Robert Moses, the master builder");
const HAIKU = "anthropic/claude-haiku-5-5";
const SONNET = "anthropic/claude-sonnet-5";
const base = (model: string): Omit<AgentOpts, "system"> => ({
  ompPath: process.env.OMP_PATH ?? "/Users/benjaminjamal/Library/Application Support/Tern/omp/bin/omp",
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
    const r = await timed("kindGuess", HAIKU, kindGuessPrompt({ term: "Robert Moses", sentence: sentenceWith(MOSES, "Robert Moses"), sourceTitle: SOURCE }));
    expect(r.kind).toBeString();
  }, LIVE);

  test("note draft, then cards from it", async () => {
    const draft = await timed(
      "noteDraft",
      HAIKU,
      noteDraftPrompt({
        term: "social determination of technology",
        kind: "definition",
        sentence: SDT_SENTENCE,
        paragraph: SDT,
        sourceTitle: SOURCE,
        sourceBasename: WINNER_FILE,
        sourceAuthor: AUTHOR,
        heading: "",
        missedPicks: [],
        titleFormat: "<Term>",
        titleExample: "SocialDeterminationTechnology",
      }),
    );
    expect(draft.body).toContain("[!quote]");
    const cards = await timed(
      "cards",
      SONNET,
      cardsPrompt({
        noteName: draft.name,
        kind: "definition",
        minCards: 1,
        maxCards: 3,
        shapes: ["Term Cloze inside a context sentence", "contrast with the nearest neighbour", "optional boundary case"],
        h1: draft.h1,
        body: draft.body,
        sentence: SDT_SENTENCE,
        sourceTitle: SOURCE,
        sourceAuthor: AUTHOR,
        missedPicks: ["It means technology shapes society on its own."],
      }),
    );
    expect(cards.cards.length).toBeGreaterThan(0);
  }, LIVE);

  test("explain streams text", async () => {
    const call = explainPrompt({ question: "Why does Winner say the corrective has its own shortcomings?", paragraph: paragraphWith("its own shortcomings"), sourceTitle: SOURCE });
    const t0 = performance.now();
    let chunks = 0;
    const text = await runStream({ ...base(SONNET), system: call.system }, call.prompt, () => chunks++);
    console.log(`\n── explain (${SONNET}, ${((performance.now() - t0) / 1000).toFixed(1)} s, ${chunks} chunks)\n${text}`);
    expect(text.trim().length).toBeGreaterThan(0);
  }, LIVE);

  test("guess first: mcq and check question", async () => {
    const mcq = await timed("guess mcq", SONNET, guessPrompt({ question: "What does Winner mean by the social determination of technology?", paragraph: SDT, sourceTitle: SOURCE }));
    expect(mcq.mode).toBe("mcq");
    const check = await timed("guess check", SONNET, guessPrompt({ question: "So the low bridges were built to keep buses off the parkways?", paragraph: MOSES, sourceTitle: SOURCE }));
    expect(check.mode).toBe("direct");
  }, LIVE);

  test("connections", async () => {
    const files = ["EpistemicLaundering.md", "GenioWhyLearningNeedsFrictionAI.md", "HealthisMembership-Berry.md"].map(vaultPath);
    const candidates = files.map((path) => {
      const longest = readFileSync(join(VAULT, path), "utf8").split(/\n\s*\n/).sort((a, b) => b.length - a.length)[0];
      return { path, title: path.split("/").pop()!.replace(/\.md$/, ""), heading: "", text: longest.slice(0, 800) };
    });
    candidates.push({ path: WINNER_PATH, title: SOURCE, heading: "", text: paragraphWith("Baron Haussmann").slice(0, 800) });
    const selection = sentenceWith(MOSES, "Robert Moses");
    const r = await timed("connections", HAIKU, connectionsPrompt({ query: "", selection, sourceTitle: SOURCE, candidates }));
    expect(r.length).toBeGreaterThan(0);
  }, LIVE);

  test("property guesses", async () => {
    const r = await timed(
      "properties",
      HAIKU,
      propertyGuessPrompt({
        basename: WINNER_FILE,
        fields: [
          { name: "type", allowed: ["note", "reading", "transcript", "log", "action"] },
          { name: "authors", allowed: null },
          { name: "published-on", allowed: null },
          { name: "status", allowed: ["to-read", "reading", "read", "abandoned"] },
        ],
        head: winner.slice(0, 2000),
      }),
    );
    expect(r.guesses.length).toBeGreaterThan(0);
  }, LIVE);

  test("idea list", async () => {
    const text = paragraphs.slice(0, 20).join("\n\n");
    const r = await timed("ideas", HAIKU, ideaListPrompt({ sourceTitle: SOURCE, text, linkedTerms: ["social determination of technology", "Robert Moses"] }));
    expect(r.length).toBeGreaterThanOrEqual(6);
  }, LIVE);

  test("new angle", async () => {
    const r = await timed(
      "newAngle",
      SONNET,
      newAnglePrompt({
        noteName: "SocialDeterminationTechnology",
        kind: "definition",
        body: `> [!abstract] Definition\n> The view that what matters is not technology itself but the social or economic system in which it is embedded.\n\n> [!quote] Source\n> ${SDT_SENTENCE}`,
        existingCards: ["The theory that what matters is the social system a technology is embedded in, not the technology itself, is the {{c1::social determination of technology}}."],
        lensOrder: LENSES,
      }),
    );
    expect(r.card.id).toBe(`SocialDeterminationTechnology.${r.lens.replace(/ /g, "-")}-n`);
  }, LIVE);
});
