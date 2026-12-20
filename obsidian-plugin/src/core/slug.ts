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

/** Lowercase a-z, 0-9 and hyphens, for tags such as `anamnesis::src::<slug>`. */
export function tagSlug(s: string): string {
  return (
    words(s)
      .map((w) => w.replace(/[^a-z0-9]/g, ""))
      .filter(Boolean)
      .join("-") || "untitled"
  );
}

/** Words a filename keeps lowercase, in the vault's style: `LimitationofPinholeCameras`. */
const SMALL_WORDS: Record<string, true> = { of: true, for: true, in: true, on: true, to: true, and: true, as: true, vs: true, over: true, by: true, with: true };
const ARTICLES: Record<string, true> = { a: true, an: true, the: true };

/**
 * An Atomic note's filename, built from its title: `Pinhole Purpose - Image Formation` -> `PinholePurpose-ImageFormation`.
 * Spaces go; small words stay lowercase; articles after the first word, apostrophes, periods and characters a filename
 * cannot hold drop out; a hyphen inside a word joins its pieces (`F-number` -> `FNumber`); ` - ` becomes the context hyphen.
 */
export function filenameFromTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .split(/\s+-\s+/)
    .map((part) =>
      part
        .replace(/['’.?!:;,/\\*"<>|#^[\](){}]/g, "")
        .split(/\s+/)
        .filter((w, i) => w && (i === 0 || !ARTICLES[w.toLowerCase()]))
        .map((w, i) =>
          i > 0 && SMALL_WORDS[w.toLowerCase()]
            ? w.toLowerCase()
            : w
                .split("-")
                .filter(Boolean)
                .map((p) => p[0].toUpperCase() + p.slice(1))
                .join(""),
        )
        .join(""),
    )
    .filter(Boolean)
    .join("-")
    .slice(0, 120);
}

/** Stable card id `<note-slug>.<prompt-slug>`. */
export function cardId(noteName: string, promptSlug: string): string {
  return `${tagSlug(noteName)}.${tagSlug(promptSlug)}`;
}
