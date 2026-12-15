import { expect, test } from "bun:test";
import { SKILL_FILES, SKILLS, skillBody } from "./skills";

test("system prompts drop the front matter; install files keep it", () => {
  for (const f of SKILL_FILES) {
    expect(f.text).toStartWith(`---\nname: ${f.name}\n`);
    expect(f.path).toBe(`.agents/skills/${f.name}/SKILL.md`);
    expect(SKILLS[f.name]).toStartWith("# ");
  }
  expect(SKILL_FILES.map((f) => f.name).sort()).toEqual([
    "coreader-answer",
    "coreader-cards",
    "coreader-connections",
    "coreader-recall",
    "coreader-vault-standards",
  ]);
});

test("skillBody leaves text without front matter unchanged", () => {
  expect(skillBody("# Title\n---\nx")).toBe("# Title\n---\nx");
});
