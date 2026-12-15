import { describe, expect, test } from "bun:test";
import type { Idea, PanelItem } from "../types";
import { PanelStore, editGuesses, gradeWord, openIdeas, optionLetter, percent, plural } from "./store";

const info = (id: string, text = id): PanelItem => ({ id, type: "info", text });
const ideaOf = (idea: string, linked = false): Idea => ({ idea, term: idea, kind: "claim", sentence: `${idea}.`, linked });

describe("PanelStore", () => {
  test("starts with an empty header merged with what is given", () => {
    const s = new PanelStore({ depth: "guess" });
    expect(s.header).toEqual({
      sourcePath: null,
      sourceTitle: "",
      depth: "guess",
      statusLine: "",
      next: null,
      busy: null,
      finished: false,
    });
  });

  test("upsert puts new ids first and replaces existing ones in place", () => {
    const s = new PanelStore();
    s.upsert(info("a"));
    s.upsert(info("b"));
    s.upsert(info("a", "changed"));
    expect(s.items.map((x) => x.id)).toEqual(["b", "a"]);
    expect(s.get("a")).toEqual(info("a", "changed"));
  });

  test("only the 3 newest info lines stay", () => {
    const s = new PanelStore();
    for (const id of ["a", "b", "c", "d"]) s.upsert(info(id));
    expect(s.items.map((x) => x.id)).toEqual(["d", "c", "b"]);
  });

  test("rev changes on every upsert, even of the same object", () => {
    const s = new PanelStore();
    const item = info("a");
    s.upsert(item);
    const first = s.rev("a");
    s.upsert(item);
    expect(s.rev("a")).not.toBe(first);
  });

  test("remove and removeType drop items", () => {
    const s = new PanelStore();
    s.upsert(info("a"));
    s.upsert({ id: "c", type: "blocked-cards", noteName: "N", blocked: [], hint: null });
    s.upsert(info("b"));
    s.removeType("info");
    expect(s.items.map((x) => x.id)).toEqual(["c"]);
    s.remove("c");
    expect(s.items).toEqual([]);
    expect(s.get("c")).toBeUndefined();
  });

  test("notifies on every change and stops after unsubscribe", () => {
    const s = new PanelStore();
    let calls = 0;
    const off = s.subscribe(() => calls++);
    s.setHeader({ busy: "Naming x" });
    s.upsert(info("a"));
    s.remove("a");
    s.removeType("info");
    expect(calls).toBe(4);
    off();
    s.upsert(info("b"));
    expect(calls).toBe(4);
  });

  test("setHeader merges and makes a new header object", () => {
    const s = new PanelStore({ sourceTitle: "Winner" });
    const before = s.header;
    s.setHeader({ finished: true });
    expect(s.header).not.toBe(before);
    expect(s.header.sourceTitle).toBe("Winner");
    expect(s.header.finished).toBe(true);
  });
});

describe("editGuesses", () => {
  const guesses = [
    { field: "authors", value: ["Langdon Winner"], evidence: "byline" },
    { field: "year", value: "1980", evidence: "file name" },
  ];

  test("splits array fields on commas, trimming and dropping blanks", () => {
    expect(editGuesses(guesses, ["Winner ,  Moses,", " 1986 "]).map((g) => g.value)).toEqual([
      ["Winner", "Moses"],
      "1986",
    ]);
  });

  test("keeps the guess when no draft exists", () => {
    expect(editGuesses(guesses, []).map((g) => g.value)).toEqual([["Langdon Winner"], "1980"]);
  });
});

describe("openIdeas", () => {
  const ideas = [ideaOf("a"), ideaOf("done", true), ideaOf("b"), ideaOf("c")];

  test("counts only unlinked ideas and skips handled ones", () => {
    expect(openIdeas(ideas, new Set())).toMatchObject({ position: 1, total: 3, idea: { idea: "a" } });
    expect(openIdeas(ideas, new Set(["a"]))).toMatchObject({ position: 2, total: 3, idea: { idea: "b" } });
  });

  test("returns null when every idea is handled", () => {
    expect(openIdeas(ideas, new Set(["a", "b", "c"]))).toBeNull();
  });
});

describe("words", () => {
  test("labels, grades, percentages, plurals", () => {
    expect([0, 3].map(optionLetter)).toEqual(["A", "D"]);
    expect(gradeWord(2)).toBe("Hard");
    expect(gradeWord(null)).toBe("Not reviewed");
    expect(percent(0.876)).toBe("88%");
    expect(percent(null)).toBe("Too few reviews");
    expect(plural(1, "card", "cards")).toBe("1 card");
    expect(plural(3, "card", "cards")).toBe("3 cards");
  });
});
