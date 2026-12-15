import { describe, expect, test } from "bun:test";
import { EventEmitter } from "events";
import { AgentError, killAll, parseEvents, runJson, runStream, type AgentOpts, type SpawnImpl } from "./run";

class FakeChild extends EventEmitter {
  stdout = new EventEmitter();
  stderr = new EventEmitter();
  killed = false;
  kill() {
    this.killed = true;
    queueMicrotask(() => this.emit("close", null));
  }
}

function fake(script: (c: FakeChild) => void) {
  const calls: { command: string; args: string[]; child: FakeChild }[] = [];
  const spawnImpl: SpawnImpl = (command, args) => {
    const child = new FakeChild();
    calls.push({ command, args, child });
    queueMicrotask(() => script(child));
    return child;
  };
  return { calls, spawnImpl };
}

const opts = (spawnImpl: SpawnImpl, extra: Partial<AgentOpts> = {}): AgentOpts => ({
  ompPath: "/bin/omp",
  model: "anthropic/claude-haiku-5-5",
  system: "SKILL TEXT",
  cwd: "/tmp",
  spawnImpl,
  ...extra,
});

const SCHEMA = { type: "object" };
const asObj = (x: unknown) => x as { kind: string };

async function rejection(p: Promise<unknown>): Promise<AgentError> {
  const e = await p.then(
    () => null,
    (e) => e,
  );
  expect(e).toBeInstanceOf(AgentError);
  return e as AgentError;
}

describe("runJson", () => {
  test("passes system, model, schema and prompt; parses chunked stdout", async () => {
    const { calls, spawnImpl } = fake((c) => {
      c.stdout.emit("data", '{"kind":');
      c.stdout.emit("data", Buffer.from('"claim"}\n'));
      c.emit("close", 0);
    });
    const reply = await runJson(opts(spawnImpl), "the prompt", SCHEMA, asObj);
    expect(reply).toEqual({ kind: "claim" });
    const { command, args } = calls[0];
    expect(command).toBe("/bin/omp");
    expect(args[args.indexOf("--system-prompt") + 1]).toBe("SKILL TEXT");
    expect(args[args.indexOf("--model") + 1]).toBe("anthropic/claude-haiku-5-5");
    expect(args[args.indexOf("--output-schema") + 1]).toBe(JSON.stringify(SCHEMA));
    expect(args).toContain("--no-tools");
    expect(args[args.length - 1]).toBe("the prompt");
  });

  test("non-zero exit reports the end of stderr", async () => {
    const { spawnImpl } = fake((c) => {
      c.stderr.emit("data", 'Working...\nModel "x" not found\n');
      c.emit("close", 1);
    });
    const e = await rejection(runJson(opts(spawnImpl), "p", SCHEMA, asObj));
    expect(e.code).toBe("failed");
    expect(e.message).toContain('Model "x" not found');
  });

  test("missing binary says to set the path", async () => {
    const { spawnImpl } = fake((c) => c.emit("error", Object.assign(new Error("spawn ENOENT"), { code: "ENOENT" })));
    const e = await rejection(runJson(opts(spawnImpl), "p", SCHEMA, asObj));
    expect(e.code).toBe("not-found");
    expect(e.message).toBe("omp not found. Set its path in settings.");
  });

  test("timeout kills the child", async () => {
    const { calls, spawnImpl } = fake(() => {});
    const e = await rejection(runJson(opts(spawnImpl, { timeoutMs: 20 }), "p", SCHEMA, asObj));
    expect(e.code).toBe("timeout");
    expect(e.message).toStartWith("timed out after");
    expect(calls[0].child.killed).toBe(true);
  });

  test("abort kills the child", async () => {
    const ac = new AbortController();
    const { calls, spawnImpl } = fake(() => ac.abort());
    const e = await rejection(runJson(opts(spawnImpl, { signal: ac.signal }), "p", SCHEMA, asObj));
    expect(e.code).toBe("cancelled");
    expect(calls[0].child.killed).toBe(true);
  });

  test("an already aborted signal spawns nothing", async () => {
    const ac = new AbortController();
    ac.abort();
    const { calls, spawnImpl } = fake(() => {});
    expect((await rejection(runJson(opts(spawnImpl, { signal: ac.signal }), "p", SCHEMA, asObj))).code).toBe("cancelled");
    expect(calls).toHaveLength(0);
  });

  test("bad JSON and failed validation are bad-reply errors", async () => {
    const reply = (out: string) =>
      fake((c) => {
        c.stdout.emit("data", out);
        c.emit("close", 0);
      }).spawnImpl;
    const notJson = await rejection(runJson(opts(reply("Sure! Here")), "p", SCHEMA, asObj));
    expect(notJson.code).toBe("bad-reply");
    expect(notJson.message).toStartWith("agent reply did not match the expected shape");
    const invalid = await rejection(
      runJson(opts(reply("{}")), "p", SCHEMA, () => {
        throw new Error("kind is not a string");
      }),
    );
    expect(invalid.code).toBe("bad-reply");
    expect(invalid.message).toContain("kind is not a string");
  });

  test("killAll kills running children", async () => {
    const { calls, spawnImpl } = fake(() => {});
    const pending = runJson(opts(spawnImpl), "p", SCHEMA, asObj).catch((e) => e);
    await Promise.resolve();
    killAll();
    expect(calls[0].child.killed).toBe(true);
    expect(await pending).toBeInstanceOf(AgentError);
  });
});

const event = (delta: string) =>
  JSON.stringify({ type: "message_update", assistantMessageEvent: { type: "text_delta", delta } }) + "\n";

describe("runStream", () => {
  test("concatenates text deltas across split lines and ignores other events", async () => {
    const lines = '{"type":"agent_start"}\n' + event("The core: ") + event("power.\n") + '{"type":"agent_end"}\n';
    const { calls, spawnImpl } = fake((c) => {
      c.stdout.emit("data", lines.slice(0, 50));
      c.stdout.emit("data", lines.slice(50, 120));
      c.stdout.emit("data", lines.slice(120));
      c.emit("close", 0);
    });
    const seen: string[] = [];
    const text = await runStream(opts(spawnImpl), "q", (d) => seen.push(d));
    expect(text).toBe("The core: power.\n");
    expect(seen).toEqual(["The core: ", "power.\n"]);
    expect(calls[0].args).toContain("--mode");
    expect(calls[0].args).not.toContain("--output-schema");
  });

  test("parseEvents keeps the unfinished line", () => {
    const full = event("a");
    expect(parseEvents(full + full.slice(0, 10))).toEqual({ deltas: ["a"], rest: full.slice(0, 10) });
  });
});

describe("process output", () => {
  test("a character split across two chunks comes through whole (B43)", async () => {
    const bytes = Buffer.from(JSON.stringify({ kind: "José’s café" }));
    const cut = bytes.indexOf(Buffer.from("é")) + 1; // inside the two bytes of é
    const { spawnImpl } = fake((c) => {
      c.stdout.emit("data", bytes.subarray(0, cut));
      c.stdout.emit("data", bytes.subarray(cut));
      c.emit("close", 0);
    });
    expect(await runJson(opts(spawnImpl), "p", SCHEMA, asObj)).toEqual({ kind: "José’s café" });
  });

  test("a missing model falls back once to fallbackModel (B42)", async () => {
    const { calls, spawnImpl } = fake((c) => {
      const { args } = calls.find((x) => x.child === c)!;
      const model = args[args.indexOf("--model") + 1];
      if (model === "missing-model") {
        c.stderr.emit("data", "Model not found: missing-model");
        c.emit("close", 1);
      } else {
        c.stdout.emit("data", '{"kind":"ok"}');
        c.emit("close", 0);
      }
    });
    expect(await runJson(opts(spawnImpl, { model: "missing-model", fallbackModel: "available-model" }), "p", SCHEMA, asObj)).toEqual({ kind: "ok" });
    expect(calls.length).toBe(2);
  });

  test("other failures do not retry on the fallback model", async () => {
    const { calls, spawnImpl } = fake((c) => {
      c.stderr.emit("data", "rate limited");
      c.emit("close", 1);
    });
    await rejection(runJson(opts(spawnImpl, { fallbackModel: "available-model" }), "p", SCHEMA, asObj));
    expect(calls.length).toBe(1);
  });
});
