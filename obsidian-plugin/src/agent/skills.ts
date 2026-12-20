import answer from "../../skills/tutor/SKILL.md" with { type: "text" };
import cards from "../../skills/card-writer/SKILL.md" with { type: "text" };
import connections from "../../skills/connection-finder/SKILL.md" with { type: "text" };
import feynman from "../../skills/feynman-technique/SKILL.md" with { type: "text" };
import vaultStandards from "../../skills/librarian/SKILL.md" with { type: "text" };

const FULL = {
  "tutor": answer,
  "card-writer": cards,
  "connection-finder": connections,
  "feynman-technique": feynman,
  "librarian": vaultStandards,
} as const;

export type SkillName = keyof typeof FULL;

/** Skill text without its YAML front matter, used as an agent's system prompt. */
export function skillBody(text: string): string {
  return text.replace(/^---\n[\s\S]*?\n---\n+/, "");
}

export const SKILLS = Object.fromEntries(
  Object.entries(FULL).map(([name, text]) => [name, skillBody(text)]),
) as Record<SkillName, string>;
