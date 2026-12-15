import answer from "../../skills/coreader-answer/SKILL.md" with { type: "text" };
import cards from "../../skills/coreader-cards/SKILL.md" with { type: "text" };
import connections from "../../skills/coreader-connections/SKILL.md" with { type: "text" };
import recall from "../../skills/coreader-recall/SKILL.md" with { type: "text" };
import vaultStandards from "../../skills/coreader-vault-standards/SKILL.md" with { type: "text" };

const FULL = {
  "coreader-answer": answer,
  "coreader-cards": cards,
  "coreader-connections": connections,
  "coreader-recall": recall,
  "coreader-vault-standards": vaultStandards,
} as const;

export type SkillName = keyof typeof FULL;

/** Skill text without its YAML front matter, used as an agent's system prompt. */
export function skillBody(text: string): string {
  return text.replace(/^---\n[\s\S]*?\n---\n+/, "");
}

export const SKILLS = Object.fromEntries(
  Object.entries(FULL).map(([name, text]) => [name, skillBody(text)]),
) as Record<SkillName, string>;

/** Files for the "Install packaged skills" command; `path` is relative to the vault root. */
export const SKILL_FILES: { name: SkillName; path: string; text: string }[] = Object.entries(FULL).map(([name, text]) => ({
  name: name as SkillName,
  path: `.agents/skills/${name}/SKILL.md`,
  text,
}));
