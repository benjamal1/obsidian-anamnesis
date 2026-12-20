import { describe, expect, test } from "bun:test";
import type { CardDraft } from "../types";
import { gateCards } from "./gate";

const opts = { maxCards: 3, sourceSlug: "winner-1980", kind: "definition" };
const card = (text: string, extra = "", id = "social-determination.term"): CardDraft => ({ id, text, extra });
const reasonFor = (c: CardDraft, o = opts) => {
  const { ok, blocked } = gateCards([c], o);
  expect(ok.length + blocked.length).toBe(1);
  return blocked[0]?.reason ?? null;
};

describe("gateCards: cards that pass", () => {
  test("a plain sentence cloze", () => {
    expect(reasonFor(card("Winner calls the idea that technology shapes society {{c1::technological determinism}}."))).toBeNull();
  });
  test("a why card with Must mention", () => {
    expect(
      reasonFor(card("Why are bridges political? {{c1::Their height kept buses out}}", "Must mention: buses"), opts),
    ).toBeNull();
  });
  test("a how many card needs no Must mention", () => {
    expect(reasonFor(card("How many bridges did Moses build on Long Island? {{c1::About 200}}"))).toBeNull();
  });
  test("math written with \\( \\)", () => {
    expect(reasonFor(card("If \\(x\\) rises, \\(y\\) {{c1::falls}}."))).toBeNull();
  });
});

describe("gateCards: blocked cards", () => {
  const cases: [string, CardDraft, string][] = [
    ["no deletion", card("Technology shapes society."), "exactly one"],
    ["two deletions", card("{{c1::A}} and {{c1::B}}"), "exactly one"],
    ["a c2 deletion only", card("The term is {{c2::A}}."), "exactly one"],
    ["empty deletion", card("The term is {{c1:: }}."), "empty"],
    ["braces in the deletion", card("Area is {{c1::\\frac{a}{b}}}."), "braces"],
    ["a hint in the deletion", card("Use std::{{c1::vector::list}}."), "::"],
    ["dollar in the deletion", card("The cost is {{c1::$5}}."), "\\( \\)"],
    ["dollar math in the prompt", card("If $x$ rises, y {{c1::falls}}."), "\\( \\)"],
    ["a yes/no answer", card("Is technology neutral? {{c1::No.}}"), "yes or no"],
    ["a true/false answer", card("Technology is neutral: {{c1::false}}"), "yes or no"],
    ["a long prompt", card(`${"word ".repeat(31)}{{c1::x}}`), "prompt is over 30"],
    ["a long answer", card(`The answer is {{c1::${"word ".repeat(21)}}}`), "answer is over 20"],
    ["a why card without Must mention", card("Why are bridges political? {{c1::Their height kept buses out}}"), "Must mention"],
    ["a how card without Must mention", card("How does a bridge exclude riders? {{c1::It is too low for buses}}"), "Must mention"],
    ["extra that gives the answer", card("The term is {{c1::determinism}}.", "Common error: confusing determinism with fate"), "gives away"],
    ["a bad id", card("The term is {{c1::determinism}}.", "", "Social Determination"), "note-slug.prompt-slug"],
    ["an id with no prompt part", card("The term is {{c1::determinism}}.", "", "social-determination"), "note-slug.prompt-slug"],
    // B5: judged on the text Anki shows, so line breaks and formatting tags do not hide a problem.
    ["a second deletion across a line break", card("A lens {{c1::focuses}} and {{c2::alters\nlight}}."), "exactly one"],
    ["a bold yes/no answer", card("Does a diverging lens spread light? {{c1::<b>Yes</b>}}"), "yes or no"],
    ["extra that gives the answer through formatting", card("A diverging lens spreads rays by {{c1::refraction}}.", "Common error: confusing re<b>frac</b>tion with reflection."), "gives away"],
    ["an empty Must mention line", card("Why does a lens bend light? {{c1::Its refractive index differs from air}}", "Must mention:<br>Common error: curved rays"), "Must mention: line is empty"],
    ["a long prompt split by <br>", card(`${"another word<br>".repeat(16)}{{c1::lens}}`), "prompt is over 30"],
  ];
  for (const [name, c, expected] of cases)
    test(name, () => {
      expect(reasonFor(c)).toContain(expected);
    });

  test("a missing source or kind blocks every card", () => {
    const { ok, blocked } = gateCards([card("The term is {{c1::determinism}}.")], { ...opts, sourceSlug: "", kind: "" });
    expect(ok).toEqual([]);
    expect(blocked[0].reason).toContain("source is missing");
    expect(blocked[0].reason).toContain("kind is missing");
  });

  test("duplicate text and duplicate ids are blocked after the first", () => {
    const a = card("The term is {{c1::determinism}}.", "", "n.a");
    const { ok, blocked } = gateCards([a, { ...a, id: "n.b" }, card("Other {{c1::thing}}.", "", "n.a")], opts);
    expect(ok.map((c) => c.id)).toEqual(["n.a"]);
    expect(blocked.map((b) => b.reason)).toEqual(["Same text as another card.", "Same id as another card."]);
  });

  test("unlimited cards pass when maxCards is omitted; explicit maxCards caps when set", () => {
    const bad = card("No deletion here.", "", "n.bad");
    const good = [1, 2, 3, 4, 5].map((i) => card(`Term ${i} is {{c1::thing${i}}}.`, "", `n.c${i}`));
    const unlimited = gateCards([bad, ...good], { sourceSlug: "winner", kind: "definition" });
    expect(unlimited.ok).toHaveLength(5);
    expect(unlimited.blocked.map((b) => b.card.id)).toEqual(["n.bad"]);

    const capped = gateCards([bad, ...good], { ...opts, maxCards: 2 });
    expect(capped.ok.map((c) => c.id)).toEqual(["n.c1", "n.c2"]);
    expect(capped.blocked[1].reason).toBe("More cards than allowed (max 2).");
  });

  test("Revisit gate skips single-answer Memorize rules (Why/Must mention, length) while keeping Cloze check", () => {
    const revisitWhy = card(
      "Why should I watch for hidden architectural constraints when reviewing a system design? {{c1::Because physical and software architecture can quietly lock in power dynamics for decades after launch}}",
      "",
      "n.revisit",
    );
    const res = gateCards([revisitWhy], { purpose: "revisit", notePath: "Atomic/Bridges.md", sourceSlug: "winner", kind: "thoughts" });
    expect(res.ok).toHaveLength(1);
    expect(res.blocked).toEqual([]);
  });
});
