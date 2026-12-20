import { describe, expect, test } from "bun:test";
import { AnkiClosedError, AnkiError, makeAnki } from "./connect";

describe("makeAnki", () => {
  test("sends a version 6 request and returns the result", async () => {
    let sent = "";
    const call = makeAnki(async (body) => {
      sent = body;
      return JSON.stringify({ result: [1, 2], error: null });
    });
    expect(await call<number[]>("findNotes", { query: "tag:anamnesis" })).toEqual([1, 2]);
    expect(JSON.parse(sent)).toEqual({ action: "findNotes", version: 6, params: { query: "tag:anamnesis" } });
  });

  test("an AnkiConnect error becomes AnkiError", async () => {
    const call = makeAnki(async () => JSON.stringify({ result: null, error: "model was not found: Clozed" }));
    expect(call("addNote", {})).rejects.toBeInstanceOf(AnkiError);
  });

  test("a network failure becomes AnkiClosedError", async () => {
    const call = makeAnki(() => Promise.reject(new Error("ECONNREFUSED")));
    expect(call("version")).rejects.toBeInstanceOf(AnkiClosedError);
  });
});
