const CONCEPT_RE = /^[A-Z0-9][A-Za-z0-9]*(-([A-Z0-9][A-Za-z0-9]*|vs))*$/;

/** Words of a title: splits camelCase and PascalCase, drops apostrophes and accents. */
function words(s: string): string[] {
  return (
    s
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .replace(/['’]/g, "")
      .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2")
      .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

/** Lowercase kebab-case with no punctuation, for the vault `title` property. */
export function kebabTitle(s: string): string {
  return words(s).join("-");
}

/** Lowercase a-z, 0-9 and hyphens, for tags such as `coreader::src::<slug>`. */
export function tagSlug(s: string): string {
  return (
    words(s)
      .map((w) => w.replace(/[^a-z0-9]/g, ""))
      .filter(Boolean)
      .join("-") || "untitled"
  );
}

/** A Concept name: condensed PascalCase parts joined by hyphens, at most 80 characters. */
export function isConceptName(name: string): boolean {
  return name.length <= 80 && CONCEPT_RE.test(name);
}

/** Stable card id `<note-slug>.<prompt-slug>`. */
export function cardId(noteName: string, promptSlug: string): string {
  return `${tagSlug(noteName)}.${tagSlug(promptSlug)}`;
}
