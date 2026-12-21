import { existsSync } from "fs";
import { homedir } from "os";
import { join } from "path";

/**
 * Where omp usually lives, most likely first: the omp.sh installer target, Tern's bundled copy, then Homebrew.
 * Obsidian's GUI process has no shell PATH, so the binary is found by checking files, never by asking a shell.
 */
export function defaultOmpPath(home = homedir(), exists: (path: string) => boolean = existsSync): string {
  const candidates = [
    join(home, ".local/bin/omp"),
    join(home, "Library/Application Support/Tern/omp/bin/omp"),
    "/opt/homebrew/bin/omp",
    "/usr/local/bin/omp",
  ];
  return candidates.find((p) => exists(p)) ?? candidates[0];
}
