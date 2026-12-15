import { describe, expect, test } from "bun:test";
import type { Idea } from "../types";
import { cardsPrompt, connectionsPrompt, newAnglePrompt, noteDraftPrompt, propertyGuessPrompt, recallBack } from "./prompts";
import { LENSES } from "./schemas";
import { SKILLS } from "./skills";

const idea = (text: string, linked: boolean): Idea => ({ idea: text, term: "t", kind: "claim", sentence: "s", linked });

test("recallBack lists ideas in order, marks linked ones and escapes HTML", () => {
  expect(recallBack([idea("Bridges <9 ft> & buses", false), idea("Social determination", true)])).toBe(
    "<ol><li>Bridges &lt;9 ft&gt; &amp; buses</li><li>Social determination <b>★ linked</b></li></ol>",
  );
});

describe("reply checks that depend on the request", () => {
  test("connections keep only candidates, at most 6, and blank anchors not in the selection", () => {
    const call = connectionsPrompt({
      query: "",
      selection: "the low bridges on Long Island",
      sourceTitle: "Do Artifacts Have Politics?",
      candidates: [{ path: "a.md", title: "A", heading: "", text: "x" }],
    });
    const opt = (path: string, anchor: string) => ({ path, title: "T", relation: "example of", reason: "r", anchor });
    const out = call.validate({
      options: [opt("a.md", "low bridges"), opt("made-up.md", ""), opt("a.md", "high bridges"), ...Array(6).fill(opt("a.md", ""))],
    });
    expect(out).toHaveLength(6);
    expect(out[0].anchor).toBe("low bridges");
    expect(out[1].anchor).toBe("");
    expect(out.every((o) => o.path === "a.md")).toBe(true);
  });

  test("property guesses drop unasked fields, blank values and values outside the allowed list", () => {
    const call = propertyGuessPrompt({
      basename: "Winner1980",
      fields: [
        { name: "authors", allowed: null },
        { name: "status", allowed: ["to-read", "reading", "read"] },
      ],
      head: "**Authors:** Langdon Winner",
    });
    const g = (field: string, value: string | string[]) => ({ field, value, evidence: "e" });
    const out = call.validate({
      guesses: [g("authors", ["Langdon Winner"]), g("status", "done"), g("rating", "5"), g("authors", "")],
      suggestedType: "",
      suggestedSubtype: "",
    });
    expect(out.guesses).toEqual([g("authors", ["Langdon Winner"])]);
  });

  test("card ids get the note slug prefix the gate accepts", () => {
    const call = cardsPrompt({
      noteName: "SocialDeterminationTechnology",
      kind: "definition",
      minCards: 1,
      maxCards: 3,
      shapes: ["term cloze"],
      h1: "Social Determination of Technology",
      body: "b",
      sentence: "s",
      sourceTitle: "S",
      sourceAuthor: "Langdon Winner",
      missedPicks: [],
    });
    const out = call.validate({
      cards: [
        { id: "SocialDeterminationTechnology.term", text: "t", extra: "" },
        { id: "contrast", text: "t", extra: "" },
      ],
      imageOcclusionHint: "",
    });
    expect(out.cards.map((c) => c.id)).toEqual(["social-determination-technology.term", "social-determination-technology.contrast"]);
  });

  test("new-angle card id is <note>.<lens>-n", () => {
    const call = newAnglePrompt({ noteName: "Moses-LowBridges", kind: "claim", body: "b", existingCards: [], lensOrder: LENSES });
    const out = call.validate({ card: { id: "whatever", text: "t", extra: "" }, lens: "new case" });
    expect(out.card.id).toBe("moses-low-bridges.new-case-n");
  });

  test("note draft prompt gives the source link with heading", () => {
    const call = noteDraftPrompt({
      term: "low bridges",
      kind: "claim",
      sentence: "s",
      paragraph: "p",
      sourceTitle: "Do Artifacts Have Politics?",
      sourceBasename: "111026-Winner1980",
      sourceAuthor: "Langdon Winner",
      heading: "Technical Arrangements as Forms of Order",
      missedPicks: [],
      titleFormat: "<Subject>-<Predicate>",
      titleExample: "Moses-LowBridges",
    });
    expect(call.prompt).toContain("[[111026-Winner1980#Technical Arrangements as Forms of Order]]");
    expect(call.system).toBe(SKILLS["coreader-vault-standards"]);
  });
});
