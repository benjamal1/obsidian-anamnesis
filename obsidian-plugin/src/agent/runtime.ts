import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";

export const DEFAULT_AGENT_DIR = join(homedir(), ".anamnesis", "omp-agent");
export const HOST_AGENT_DIR = join(homedir(), ".omp", "agent");

export interface RuntimeSetupOpts {
  agentDir?: string;
  hostAgentDir?: string;
  skillsDir?: string;
}

export interface RuntimeStatus {
  agentDir: string;
  configPath: string;
  hasAuthDb: boolean;
  copiedFromHost: boolean;
}

/**
 * Prepare Anamnesis's own isolated PI_CODING_AGENT_DIR (outside the vault).
 * Configures Mnemopi memory with per-project scoping and bootstraps auth from
 * the host omp agent.db when no local auth db exists yet.
 */
export function ensureAgentDir(opts: RuntimeSetupOpts = {}): RuntimeStatus {
  const agentDir = opts.agentDir || DEFAULT_AGENT_DIR;
  const hostAgentDir = opts.hostAgentDir || HOST_AGENT_DIR;
  mkdirSync(agentDir, { recursive: true });

  const configPath = join(agentDir, "config.yml");
  const wantConfig = buildConfigYaml(opts.skillsDir);
  if (!existsSync(configPath)) {
    writeFileSync(configPath, wantConfig);
  } else {
    const current = readFileSync(configPath, "utf8");
    if (!/backend:\s*mnemopi/.test(current)) {
      writeFileSync(configPath, `${current.trimEnd()}\n\n${wantConfig}`);
    }
  }

  const localDb = join(agentDir, "agent.db");
  const hostDb = join(hostAgentDir, "agent.db");
  let copiedFromHost = false;
  if (!existsSync(localDb) && existsSync(hostDb)) {
    try {
      copyFileSync(hostDb, localDb);
      copiedFromHost = true;
    } catch {
      // If host db cannot be read, user can still use API key or `omp login`.
    }
  }

  return {
    agentDir,
    configPath,
    hasAuthDb: existsSync(localDb),
    copiedFromHost,
  };
}

/** Force-copy host `~/.omp/agent/agent.db` into Anamnesis's isolated folder. */
export function syncHostAuth(agentDir = DEFAULT_AGENT_DIR, hostAgentDir = HOST_AGENT_DIR): boolean {
  const hostDb = join(hostAgentDir, "agent.db");
  if (!existsSync(hostDb)) return false;
  mkdirSync(agentDir, { recursive: true });
  copyFileSync(hostDb, join(agentDir, "agent.db"));
  return true;
}

function buildConfigYaml(skillsDir?: string): string {
  const lines = [
    "memory:",
    "  backend: mnemopi",
    "mnemopi:",
    "  scoping: per-project",
    "  autoRetain: true",
  ];
  if (skillsDir) {
    lines.push("skills:", "  customDirectories:", `    - ${JSON.stringify(skillsDir)}`);
  }
  return `${lines.join("\n")}\n`;
}

/** Build the child-process environment for Anamnesis's isolated omp instance. */
export function buildAgentEnv(opts: {
  agentDir?: string;
  apiKey?: string;
  baseEnv?: NodeJS.ProcessEnv;
}): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...(opts.baseEnv ?? process.env) };
  env.PI_CODING_AGENT_DIR = opts.agentDir || DEFAULT_AGENT_DIR;
  if (opts.apiKey?.trim()) {
    env.ANTHROPIC_API_KEY = opts.apiKey.trim();
  }
  return env;
}
