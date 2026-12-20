import { expect, test } from "bun:test";
import { SKILLS, skillBody } from "./skills";

test("packaged skills become system prompts without front matter", () => {
  for (const text of Object.values(SKILLS)) expect(text).toStartWith("# ");
  expect(Object.keys(SKILLS).sort()).toEqual(["card-writer", "connection-finder", "feynman-technique", "librarian", "tutor"]);
});

test("skillBody leaves text without front matter unchanged", () => {
  expect(skillBody("# Title\n---\nx")).toBe("# Title\n---\nx");
});
