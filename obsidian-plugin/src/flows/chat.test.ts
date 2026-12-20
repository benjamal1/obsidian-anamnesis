import { describe, expect, test } from "bun:test";
import { makeCtx } from "./testkit";
const { ChatPool, parseChatInput, saveChatToAtomic, teachingCommandPrompt } = await import("./chat");

describe("parseChatInput and teachingCommandPrompt", () => {
  test("parses all 6 teaching commands, /save, /exit, and plain messages", () => {
    expect(parseChatInput("/check-understanding")).toEqual({ type: "teaching", command: "check-understanding", arg: "" });
    expect(parseChatInput("/example lenses")).toEqual({ type: "teaching", command: "example", arg: "lenses" });
    expect(parseChatInput("/simpler")).toEqual({ type: "teaching", command: "simpler", arg: "" });
    expect(parseChatInput("/analogy")).toEqual({ type: "teaching", command: "analogy", arg: "" });
    expect(parseChatInput("/why")).toEqual({ type: "teaching", command: "why", arg: "" });
    expect(parseChatInput("/feynman blur circle")).toEqual({ type: "teaching", command: "feynman", arg: "blur circle" });
    expect(parseChatInput("/save focal length tradeoff")).toEqual({ type: "save", focus: "focal length tradeoff" });
    expect(parseChatInput("/exit")).toEqual({ type: "exit" });
    expect(parseChatInput("Wait why does that happen?")).toEqual({ type: "message", text: "Wait why does that happen?" });
  });

  test("/feynman injects the bundled feynman-technique skill and forbids writing files", () => {
    const prompt = teachingCommandPrompt("feynman", "aperture");
    expect(prompt).toContain("feynman-technique-skill");
    expect(prompt).toContain("write no file");
    expect(prompt).toContain("aperture");
  });
});

describe("ChatPool resource cap and lifecycle", () => {
  test("enforces maxParallelChats, queues excess, drains FIFO on close, and closes per source tab", () => {
    const opened: string[] = [];
    const closers = new Map<string, () => void>();
    const pool = new ChatPool(
      () => 2,
      (req, onClosed) => {
        opened.push(req.id);
        const close = () => onClosed();
        closers.set(req.id, close);
        return { id: req.id, req, close };
      },
    );
    const req = (id: string, path = "EDUC1485/Winner.md") => ({
      id,
      sourceFile: { path, basename: "Winner" } as never,
      passage: id,
      paragraph: id,
      heading: null,
    });

    expect(pool.request(req("c1"))).toBe("opened");
    expect(pool.request(req("c2"))).toBe("opened");
    expect(pool.request(req("c3"))).toBe("queued");
    expect(pool.activeCount).toBe(2);
    expect(pool.queuedCount).toBe(1);

    // Closing c1 immediately opens c3
    closers.get("c1")!();
    expect(opened).toEqual(["c1", "c2", "c3"]);
    expect(pool.activeCount).toBe(2);
    expect(pool.queuedCount).toBe(0);

    // Closing the source tab closes all chats for that source
    pool.closeForTab("EDUC1485/Winner.md");
    expect(pool.activeCount).toBe(0);
  });

  test("a Discuss-first chat belongs to its Atomic note's tab, not to the source's", () => {
    const pool = new ChatPool(
      () => 3,
      (req, onClosed) => ({ id: req.id, req, close: onClosed }),
    );
    pool.request({
      id: "discuss",
      sourceFile: { path: "EDUC1485/Winner.md" } as never,
      targetAtomicFile: { path: "Atomic Notes/Lens.md" } as never,
      passage: "Lens",
      paragraph: "Lens",
      heading: null,
    });
    pool.closeForTab("EDUC1485/Winner.md");
    expect(pool.activeCount).toBe(1);
    pool.closeForTab("Atomic Notes/Lens.md");
    expect(pool.activeCount).toBe(0);
  });
});

describe("saveChatToAtomic", () => {
  test("creates a Revisit-tagged question Atomic note when /save picks kind question", async () => {
    const S = "EDUC1485/Winner.md";
    const t = makeCtx({
      files: { [S]: "---\nfileClass: [reading, article, class]\ncourse: EDUC1485\nterm: Fall 2026\n---\n# Do Artifacts Have Politics?" },
      reply: () => ({
        kind: "question",
        parts: { subject: "When Does Infrastructure Lock In Politics", secondSubject: "", concept: "", person: "", context: "" },
        body: "> [!abstract] Question\n> How durable must an artifact be before its politics harden?",
      }),
    });
    const created = await saveChatToAtomic(
      t.ctx,
      { id: "q1", sourceFile: t.tf(S), passage: "low bridges", paragraph: "low bridges paragraph", heading: "Order" },
      [{ role: "agent", text: "Bridges last decades." }],
      "durability of political artifacts",
    );
    expect(created?.path).toBe("Atomic/WhenDoesInfrastructureLockinPolitics.md");
    const content = t.files.get("Atomic/WhenDoesInfrastructureLockinPolitics.md") ?? "";
    expect(content).toContain("# When Does Infrastructure Lock In Politics?");
    expect(content).toContain("anamnesis-revisit");
    expect(content).toContain('course: "EDUC1485"');
  });
});
