import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { buildAgentEnv, ensureAgentDir, syncHostAuth } from "./runtime";

describe("isolated omp runtime", () => {
  test("creates isolated agent dir with mnemopi config and copies host agent.db when present", () => {
    const root = mkdtempSync(join(tmpdir(), "anamnesis-rt-"));
    try {
      const host = join(root, "host");
      const local = join(root, "local");
      ensureAgentDir({ agentDir: host, hostAgentDir: join(root, "none") });
      writeFileSync(join(host, "agent.db"), "fake-oauth-db");

      const status = ensureAgentDir({ agentDir: local, hostAgentDir: host, skillsDir: "/tmp/skills" });
      expect(status.hasAuthDb).toBe(true);
      expect(status.copiedFromHost).toBe(true);
      expect(readFileSync(join(local, "agent.db"), "utf8")).toBe("fake-oauth-db");
      const cfg = readFileSync(status.configPath, "utf8");
      expect(cfg).toContain("backend: mnemopi");
      expect(cfg).toContain("scoping: per-project");
      expect(cfg).toContain("/tmp/skills");

      // Re-running is idempotent and does not re-copy over an existing local agent.db
      writeFileSync(join(local, "agent.db"), "updated-local-db");
      const second = ensureAgentDir({ agentDir: local, hostAgentDir: host });
      expect(second.copiedFromHost).toBe(false);
      expect(readFileSync(join(local, "agent.db"), "utf8")).toBe("updated-local-db");

      // Explicit sync overwrites local with host
      expect(syncHostAuth(local, host)).toBe(true);
      expect(readFileSync(join(local, "agent.db"), "utf8")).toBe("fake-oauth-db");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("buildAgentEnv sets PI_CODING_AGENT_DIR and optional ANTHROPIC_API_KEY", () => {
    const env1 = buildAgentEnv({ agentDir: "/tmp/a", baseEnv: { PATH: "/usr/bin" } });
    expect(env1.PI_CODING_AGENT_DIR).toBe("/tmp/a");
    expect(env1.ANTHROPIC_API_KEY).toBeUndefined();

    const env2 = buildAgentEnv({ agentDir: "/tmp/a", apiKey: "sk-ant-test", baseEnv: { PATH: "/usr/bin" } });
    expect(env2.PI_CODING_AGENT_DIR).toBe("/tmp/a");
    expect(env2.ANTHROPIC_API_KEY).toBe("sk-ant-test");
  });

  test("works cleanly when host agent.db does not exist", () => {
    const root = mkdtempSync(join(tmpdir(), "anamnesis-rt-empty-"));
    try {
      const local = join(root, "local");
      const status = ensureAgentDir({ agentDir: local, hostAgentDir: join(root, "missing") });
      expect(status.hasAuthDb).toBe(false);
      expect(status.copiedFromHost).toBe(false);
      expect(existsSync(status.configPath)).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
