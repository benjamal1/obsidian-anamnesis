import type { TFile } from "obsidian";
import { explainPrompt, guessPrompt } from "../agent/prompts";
import { runCall, runStream } from "../agent/run";
import type { Depth, PanelItem, QuestionMark } from "../types";
import type { Ctx } from "./ctx";
import { depthOf, sourceInfo } from "./source";

type AnswerItem = Extract<PanelItem, { type: "answer" }>;

interface Job {
  file: TFile;
  q: QuestionMark;
  paragraph: string;
}

/** One question at a time; a newer question replaces the one waiting (goal UI rule). */
export class QuestionQueue {
  private running = false;
  private waiting: Job | null = null;

  constructor(private ctx: Ctx) {}

  ask(job: Job) {
    if (this.running) {
      this.waiting = job;
      this.ctx.store.setHeader({ next: job.q.text });
      return;
    }
    void this.run(job);
  }

  private async run(job: Job) {
    this.running = true;
    try {
      await answer(this.ctx, job);
    } finally {
      this.running = false;
      const next = this.waiting;
      this.waiting = null;
      this.ctx.store.setHeader({ next: null });
      if (next) void this.run(next);
    }
  }
}

async function answer(ctx: Ctx, { file, q, paragraph }: Job) {
  const s = sourceInfo(ctx, file);
  const depth: Depth = q.forceExplain ? "explain" : depthOf(ctx, s);
  const id = `answer:${file.path}:${q.text}`;
  // Only the newest answer stays in the panel: one question at a time.
  ctx.store.removeType("answer");
  const item: AnswerItem = {
    id,
    type: "answer",
    question: q.text,
    depth,
    status: "waiting",
    text: "",
    mcq: null,
    picked: null,
    why: "",
    onPick: (index, why) => {
      const cur = ctx.store.get(id) as AnswerItem | undefined;
      if (!cur?.mcq || cur.picked !== null) return;
      ctx.store.upsert({ ...cur, picked: index, why });
      const chosen = cur.mcq.options[index];
      if (!chosen.correct) {
        const right = cur.mcq.options.find((o) => o.correct)?.text ?? "";
        (ctx.data.picks[file.path] ??= []).push(`Q: ${q.text} | picked: ${chosen.text} | answer: ${right}${why ? ` | reader's why: ${why}` : ""}`);
        void ctx.save();
      }
    },
  };
  ctx.store.upsert(item);
  const work = ctx.busy(`Answering “${q.text.slice(0, 40)}”…`);
  try {
    if (depth === "explain") {
      const p = explainPrompt({ question: q.text, paragraph, sourceTitle: s.title });
      let text = "";
      await runStream({ ...ctx.agent("strong", work.signal), system: p.system }, p.prompt, (d) => {
        text += d;
        ctx.store.upsert({ ...(ctx.store.get(id) as AnswerItem), status: "streaming", text });
      });
      ctx.store.upsert({ ...(ctx.store.get(id) as AnswerItem), status: "done", text });
    } else {
      const p = guessPrompt({ question: q.text, paragraph, sourceTitle: s.title });
      const reply = await runCall(ctx.agent("strong", work.signal), p);
      const cur = ctx.store.get(id) as AnswerItem;
      ctx.store.upsert(reply.mode === "direct" ? { ...cur, status: "done", text: reply.answer } : { ...cur, status: "done", mcq: reply });
    }
  } catch (e) {
    const cur = ctx.store.get(id) as AnswerItem | undefined;
    if (cur) ctx.store.upsert({ ...cur, status: "error", text: work.signal.aborted ? "Cancelled." : (e as Error).message });
  } finally {
    work.done();
  }
}
