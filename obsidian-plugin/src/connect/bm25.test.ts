import { describe, expect, test } from "bun:test";
import { Bm25Index, chunkNote } from "./bm25";

const NOTES: Record<string, string> = {
  "Winner1980.md": [
    "---",
    "title: winner",
    "---",
    "# Low bridges",
    "Robert Moses built low bridges over the parkways of Long Island so that buses could not pass.",
    "",
    "Short.",
    "",
    "```",
    "bridges bridges bridges bridges bridges bridges bridges bridges",
    "```",
    "## Inherently political",
    "Some technologies are inherently political and require a particular social order to work.",
  ].join("\n"),
  "Pinhole.md": "# Pinhole\nThe pinhole camera blocks most rays so each scene point projects onto a single image point.",
  "Lens.md": "A lens gathers more light than a pinhole and focuses the rays at a single plane of focus.",
  "Recall.md": "Retrieval practice strengthens memory more than rereading highlights does, even for long texts.",
};

describe("chunkNote", () => {
  test("paragraph chunks under headings; frontmatter, code and short text skipped", () => {
    expect(chunkNote("Winner1980.md", NOTES["Winner1980.md"])).toEqual([
      {
        id: "Winner1980.md#0",
        path: "Winner1980.md",
        heading: "Low bridges",
        text: "Robert Moses built low bridges over the parkways of Long Island so that buses could not pass.",
      },
      {
        id: "Winner1980.md#1",
        path: "Winner1980.md",
        heading: "Inherently political",
        text: "Some technologies are inherently political and require a particular social order to work.",
      },
    ]);
  });
});

describe("Bm25Index", () => {
  const build = () => {
    const index = new Bm25Index();
    for (const [path, content] of Object.entries(NOTES)) index.upsertNote(path, content);
    return index;
  };

  test("query finds the right note", () => {
    const index = build();
    expect(index.search("why were the bridges so low for buses", 3)[0].path).toBe("Winner1980.md");
    expect(index.search("retrieval practice and memory", 3)[0].path).toBe("Recall.md");
    expect(index.search("pinhole rays", 3).map((h) => h.path).sort()).toEqual(["Lens.md", "Pinhole.md"]);
  });

  test("excludePath, stopword-only query, and the per-note cap", () => {
    const index = build();
    expect(index.search("pinhole", 5, "Pinhole.md").map((h) => h.path)).toEqual(["Lens.md"]);
    expect(index.search("the and of", 5)).toEqual([]);
    const many = Array.from({ length: 5 }, (_, i) => `Paragraph ${i} about photography and cameras in depth.`).join("\n\n");
    index.upsertNote("Many.md", many);
    expect(index.search("photography", 10).filter((h) => h.path === "Many.md")).toHaveLength(2);
  });

  test("upsert replaces and remove forgets a note", () => {
    const index = build();
    index.upsertNote("Lens.md", "A lens is now described in terms of glass refraction and curvature.");
    expect(index.search("pinhole", 5).map((h) => h.path)).toEqual(["Pinhole.md"]);
    index.removeNote("Pinhole.md");
    expect(index.search("pinhole", 5)).toEqual([]);
    expect(index.search("refraction", 5)[0].path).toBe("Lens.md");
  });

  test("2,000 notes index in < 2 s and a query takes < 20 ms", () => {
    let seed = 42;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const vocab = Array.from({ length: 5000 }, (_, i) => `w${i.toString(36)}x`);
    const word = () => vocab[Math.floor(rand() ** 2 * vocab.length)];
    const para = () => Array.from({ length: 50 }, word).join(" ");
    const notes = Array.from({ length: 2000 }, (_, i) => [`note${i}.md`, `# N${i}\n${Array.from({ length: 8 }, para).join("\n\n")}`]);

    const index = new Bm25Index();
    const t0 = performance.now();
    for (const [path, content] of notes) index.upsertNote(path, content);
    const indexMs = performance.now() - t0;

    const queries = Array.from({ length: 20 }, () => Array.from({ length: 8 }, word).join(" "));
    const t1 = performance.now();
    for (const q of queries) index.search(q, 20);
    const queryMs = (performance.now() - t1) / queries.length;

    console.log(`bm25: indexed 2000 notes (16000 chunks) in ${indexMs.toFixed(0)} ms; query ${queryMs.toFixed(2)} ms`);
    expect(indexMs).toBeLessThan(2000);
    expect(queryMs).toBeLessThan(20);
  });
});
