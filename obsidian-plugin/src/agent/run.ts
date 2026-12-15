import { spawn } from "child_process";

interface DataStream {
  on(event: "data", listener: (chunk: Buffer | string) => void): unknown;
}

/** The part of a child process the runner uses, so tests can pass a fake. */
export interface ChildLike {
  stdout: DataStream;
  stderr: DataStream;
  on(event: "error", listener: (err: NodeJS.ErrnoException) => void): unknown;
  on(event: "close", listener: (code: number | null) => void): unknown;
  kill(): unknown;
}

export type SpawnImpl = (command: string, args: string[], cwd: string) => ChildLike;

export interface AgentOpts {
  ompPath: string;
  model: string;
  system: string;
  cwd: string;
  signal?: AbortSignal;
  timeoutMs?: number;
  spawnImpl?: SpawnImpl;
  /** Model to try once when omp reports that `model` does not exist. */
  fallbackModel?: string;
}

/** A prompt builder's output for a JSON call. */
export interface JsonCall<T> {
  system: string;
  prompt: string;
  schema: object;
  validate: (x: unknown) => T;
}

export type AgentErrorCode = "not-found" | "timeout" | "cancelled" | "failed" | "bad-reply";

export class AgentError extends Error {
  constructor(
    readonly code: AgentErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AgentError";
  }
}

const DEFAULT_TIMEOUT_MS = 60_000;
const live = new Set<ChildLike>();

const nodeSpawn: SpawnImpl = (command, args, cwd) => spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });

/** Kills every running agent process. Call on plugin unload. */
export function killAll(): void {
  for (const child of live) child.kill();
  live.clear();
}

export function baseArgs(opts: AgentOpts): string[] {
  return [
    "-p",
    "--no-session",
    "--no-tools",
    "--no-context-files",
    "--no-skills",
    "--no-rules",
    "--system-prompt",
    opts.system,
    "--model",
    opts.model,
    "--thinking",
    "off",
  ];
}

function exec(opts: AgentOpts, args: string[], onStdout?: (chunk: string) => void): Promise<string> {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  return new Promise((resolve, reject) => {
    if (opts.signal?.aborted) return reject(new AgentError("cancelled", "cancelled"));
    const child = (opts.spawnImpl ?? nodeSpawn)(opts.ompPath, args, opts.cwd);
    live.add(child);
    let out = "";
    let err = "";
    let stopped: AgentError | null = null;
    const stop = (e: AgentError) => {
      stopped = e;
      child.kill();
    };
    const onAbort = () => stop(new AgentError("cancelled", "cancelled"));
    const timer = setTimeout(
      () => stop(new AgentError("timeout", `timed out after ${Math.round(timeoutMs / 1000)} s`)),
      timeoutMs,
    );
    opts.signal?.addEventListener("abort", onAbort, { once: true });
    const finish = () => {
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onAbort);
      live.delete(child);
    };
    // A multi-byte character can be split across chunks; stream decoding joins it back.
    const outText = new TextDecoder();
    const errText = new TextDecoder();
    const text = (dec: TextDecoder, d: Buffer | string) => (typeof d === "string" ? d : dec.decode(d, { stream: true }));
    child.stdout.on("data", (d) => {
      const s = text(outText, d);
      out += s;
      onStdout?.(s);
    });
    child.stderr.on("data", (d) => (err += text(errText, d)));
    child.on("error", (e) => {
      finish();
      reject(
        e.code === "ENOENT"
          ? new AgentError("not-found", "omp not found. Set its path in settings.")
          : new AgentError("failed", `omp could not start: ${e.message}`),
      );
    });
    child.on("close", (code) => {
      finish();
      if (stopped) reject(stopped);
      else if (code !== 0) {
        const tail = err.trim().split("\n").slice(-3).join(" ").slice(0, 300);
        reject(new AgentError("failed", `omp failed: ${tail || `exit code ${code}`}`));
      } else resolve(out);
    });
  });
}

const MISSING_MODEL = /model\b.*\b(not found|unknown|unavailable|does not exist)|(unknown|no such) model/i;

/** Runs omp; when the model is missing, runs once more on `fallbackModel`. */
async function execModel(opts: AgentOpts, extra: string[], onStdout?: (chunk: string) => void): Promise<string> {
  try {
    return await exec(opts, [...baseArgs(opts), ...extra], onStdout);
  } catch (e) {
    if (!opts.fallbackModel || !(e instanceof AgentError) || e.code !== "failed" || !MISSING_MODEL.test(e.message)) throw e;
    const fallback = { ...opts, model: opts.fallbackModel, fallbackModel: undefined };
    return exec(fallback, [...baseArgs(fallback), ...extra], onStdout);
  }
}

/** Runs one agent call whose reply must be a JSON object matching `schema`. */
export async function runJson<T>(
  opts: AgentOpts,
  prompt: string,
  schema: object,
  validate: (x: unknown) => T,
): Promise<T> {
  const out = await execModel(opts, ["--output-schema", JSON.stringify(schema), prompt]);
  let parsed: unknown;
  try {
    parsed = JSON.parse(out);
  } catch {
    throw new AgentError("bad-reply", "agent reply did not match the expected shape: not JSON");
  }
  try {
    return validate(parsed);
  } catch (e) {
    throw new AgentError("bad-reply", `agent reply did not match the expected shape: ${(e as Error).message}`);
  }
}

/** Runs a prompt builder's call; `base` supplies everything but the system prompt. */
export function runCall<T>(base: Omit<AgentOpts, "system">, call: JsonCall<T>): Promise<T> {
  return runJson({ ...base, system: call.system }, call.prompt, call.schema, call.validate);
}

/** Pulls text deltas out of omp `--mode json` lines. Returns the deltas and the unfinished last line. */
export function parseEvents(buffer: string): { deltas: string[]; rest: string } {
  const lines = buffer.split("\n");
  const rest = lines.pop() ?? "";
  const deltas: string[] = [];
  for (const line of lines) {
    if (!line.startsWith("{")) continue;
    const ev = JSON.parse(line);
    if (ev.type === "message_update" && ev.assistantMessageEvent?.type === "text_delta") {
      deltas.push(ev.assistantMessageEvent.delta);
    }
  }
  return { deltas, rest };
}

/** Streams a plain-text reply; calls `onDelta` with each chunk and resolves with the whole text. */
export async function runStream(opts: AgentOpts, prompt: string, onDelta: (chunk: string) => void): Promise<string> {
  let buffer = "";
  let text = "";
  const take = (chunk: string) => {
    const { deltas, rest } = parseEvents(buffer + chunk);
    buffer = rest;
    for (const d of deltas) {
      text += d;
      onDelta(d);
    }
  };
  await execModel(opts, ["--mode", "json", prompt], take);
  take("\n");
  return text;
}
