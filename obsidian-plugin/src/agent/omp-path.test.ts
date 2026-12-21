import { describe, expect, test } from "bun:test";
import { defaultOmpPath } from "./omp-path";

describe("defaultOmpPath", () => {
  // Pretend exactly these files exist.
  const only = (...present: string[]) => (p: string) => present.includes(p);

  test("prefers the omp.sh install over Tern and Homebrew", () => {
    expect(defaultOmpPath("/h", only("/h/.local/bin/omp", "/h/Library/Application Support/Tern/omp/bin/omp", "/opt/homebrew/bin/omp"))).toBe("/h/.local/bin/omp");
  });

  test("falls through Tern, then Homebrew, then /usr/local", () => {
    expect(defaultOmpPath("/h", only("/h/Library/Application Support/Tern/omp/bin/omp", "/opt/homebrew/bin/omp"))).toBe("/h/Library/Application Support/Tern/omp/bin/omp");
    expect(defaultOmpPath("/h", only("/opt/homebrew/bin/omp", "/usr/local/bin/omp"))).toBe("/opt/homebrew/bin/omp");
    expect(defaultOmpPath("/h", only("/usr/local/bin/omp"))).toBe("/usr/local/bin/omp");
  });

  test("with no omp installed, points at the omp.sh install target", () => {
    expect(defaultOmpPath("/h", only())).toBe("/h/.local/bin/omp");
  });
});
