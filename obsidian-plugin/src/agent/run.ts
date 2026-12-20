import { spawn, type ChildProcess } from "child_process";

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

export type SpawnImpl = (command: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv) => ChildLike;

export interface AgentOpts {
  ompPath: string;
  model: string;
  system: string;
  cwd: string;
  env?: NodeJS.ProcessEnv;
  /** Optional local file/image paths attached via `@<path>` arguments. */
  images?: string[];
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

const nodeSpawn: SpawnImpl = (command, args, cwd, env) =>
  spawn(command, args, { cwd, env: env ?? process.env, stdio: ["ignore", "pipe", "pipe"] });

/** Kills every running agent process. Call on plugin unload. */
export function killAll(): void {
  for (const child of live) child.kill();
  live.clear();
}

export function baseArgs(opts: AgentOpts): string[] {
  const useJudge = opts.model === "omp-judge";
  return [
    "-p",
    "--no-session",
    ...(useJudge ? ["--tools", "eval"] : ["--no-tools"]),
    "--no-context-files",
    "--no-skills",
    "--no-rules",
    "--system-prompt",
    opts.system,
    ...(useJudge ? [] : ["--model", opts.model]),
    "--thinking",
    "off",
  ];
}

function exec(opts: AgentOpts, args: string[], onStdout?: (chunk: string) => void): Promise<string> {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  return new Promise((resolve, reject) => {
    if (opts.signal?.aborted) return reject(new AgentError("cancelled", "cancelled"));
    const child = (opts.spawnImpl ?? nodeSpawn)(opts.ompPath, args, opts.cwd, opts.env);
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
  const imageArgs = (opts.images ?? []).map((p) => `@${p}`);
  try {
    return await exec(opts, [...baseArgs(opts), ...imageArgs, ...extra], onStdout);
  } catch (e) {
    if (!opts.fallbackModel || !(e instanceof AgentError) || e.code !== "failed" || !MISSING_MODEL.test(e.message)) throw e;
    const fallback = { ...opts, model: opts.fallbackModel, fallbackModel: undefined };
    return exec(fallback, [...baseArgs(fallback), ...imageArgs, ...extra], onStdout);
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
    try {
      const ev = JSON.parse(line);
      if (ev.type === "message_update" && ev.assistantMessageEvent?.type === "text_delta") {
        deltas.push(ev.assistantMessageEvent.delta);
      }
    } catch {
      // Ignore partial or non-JSON log lines.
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

/**
 * Persistent RPC chat session with Mnemopi memory enabled (`--tools read`, no bash/edit/write).
 * Stays alive across turns until closed, then closes stdin gracefully so Mnemopi flushes memory.
 */
export class OmpChatSession {
  private child: ChildProcess | null = null;
  private readyPromise: Promise<void> | null = null;
  private buffer = "";
  private activeResolve: ((text: string) => void) | null = null;
  private activeReject: ((err: Error) => void) | null = null;
  private activeDelta: ((d: string) => void) | null = null;
  private activeText = "";
  private closed = false;

  constructor(
    private opts: {
      ompPath: string;
      model: string;
      system: string;
      cwd: string;
      env?: NodeJS.ProcessEnv;
    },
  ) {}

  private start(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = new Promise((resolve, reject) => {
      const args = [
        "--mode",
        "rpc",
        "--tools",
        "read",
        "--no-extensions",
        "--no-skills",
        "--no-rules",
        "--no-context-files",
        "--system-prompt",
        this.opts.system,
        "--model",
        this.opts.model,
        "--thinking",
        "off",
      ];
      const child = spawn(this.opts.ompPath, args, {
        cwd: this.opts.cwd,
        env: this.opts.env ?? process.env,
        stdio: ["pipe", "pipe", "pipe"],
      });
      this.child = child;
      live.add(child as unknown as ChildLike);
      const dec = new TextDecoder();
      let ready = false;
      const readyTimer = setTimeout(() => {
        if (!ready) {
          ready = true;
          resolve();
        }
      }, 4000);

      child.stdout?.on("data", (chunk: Buffer | string) => {
        const str = typeof chunk === "string" ? chunk : dec.decode(chunk, { stream: true });
        this.buffer += str;
        const lines = this.buffer.split("\n");
        this.buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("{")) continue;
          let ev: Record<string, unknown>;
          try {
            ev = JSON.parse(line);
          } catch {
            continue;
          }
          if (!ready && ev.type === "ready") {
            ready = true;
            clearTimeout(readyTimer);
            resolve();
          }
          if (ev.type === "message_update") {
            const ame = ev.assistantMessageEvent as { type?: string; delta?: string } | undefined;
            if (ame?.type === "text_delta" && typeof ame.delta === "string") {
              this.activeText += ame.delta;
              this.activeDelta?.(ame.delta);
            }
          } else if (ev.type === "agent_end" && this.activeResolve) {
            const done = this.activeResolve;
            const text = this.activeText;
            this.activeResolve = null;
            this.activeReject = null;
            this.activeDelta = null;
            this.activeText = "";
            done(text);
          } else if (ev.type === "response" && ev.success === false && this.activeReject) {
            const fail = this.activeReject;
            this.activeResolve = null;
            this.activeReject = null;
            this.activeDelta = null;
            fail(new AgentError("failed", String(ev.error ?? "omp rpc error")));
          }
        }
      });

      child.on("error", (e: NodeJS.ErrnoException) => {
        clearTimeout(readyTimer);
        live.delete(child as unknown as ChildLike);
        const err = new AgentError(e.code === "ENOENT" ? "not-found" : "failed", `omp chat failed: ${e.message}`);
        if (!ready) reject(err);
        this.activeReject?.(err);
      });

      child.on("close", () => {
        clearTimeout(readyTimer);
        live.delete(child as unknown as ChildLike);
        this.child = null;
        if (this.activeReject) {
          const fail = this.activeReject;
          this.activeResolve = null;
          this.activeReject = null;
          fail(new AgentError("cancelled", "chat session ended"));
        }
      });
    });
    return this.readyPromise;
  }

  async send(message: string, onDelta: (chunk: string) => void, signal?: AbortSignal): Promise<string> {
    if (this.closed) throw new AgentError("cancelled", "chat session closed");
    await this.start();
    if (!this.child?.stdin) throw new AgentError("failed", "omp chat process is not running");
    return new Promise<string>((resolve, reject) => {
      this.activeText = "";
      this.activeDelta = onDelta;
      this.activeResolve = resolve;
      this.activeReject = reject;
      const onAbort = () => {
        this.abort();
        reject(new AgentError("cancelled", "cancelled"));
      };
      signal?.addEventListener("abort", onAbort, { once: true });
      const origResolve = resolve;
      this.activeResolve = (t) => {
        signal?.removeEventListener("abort", onAbort);
        origResolve(t);
      };
      this.child!.stdin!.write(`${JSON.stringify({ type: "prompt", message })}\n`);
    });
  }

  abort(): void {
    try {
      this.child?.stdin?.write(`${JSON.stringify({ type: "abort" })}\n`);
    } catch {
      // ignore
    }
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    const c = this.child;
    if (!c) return;
    try {
      c.stdin?.end();
    } catch {
      // ignore
    }
    setTimeout(() => {
      if (this.child === c) c.kill();
    }, 1500);
  }
}
