import type { Editor, TFile } from "obsidian";
import { connectionsPrompt } from "../agent/prompts";
import { runCall } from "../agent/run";
import type { ConnectionOption } from "../types";
import type { Ctx } from "./ctx";
import { sourceInfo } from "./source";

/** 4.1: a selection or a typed request becomes 3+ link options with a relation and a reason; the reader picks. */
export async function findConnections(ctx: Ctx, file: TFile, editor: Editor | null, query: string, selection: string) {
  const s = sourceInfo(ctx, file);
  // Where the reader's selection was, so the link lands on it and not on an earlier copy of the same words.
  const selFrom = editor && selection ? editor.posToOffset(editor.getCursor("from")) : -1;
  const id = "connections";
  const base = { id, type: "connections" as const, query, options: [] as ConnectionOption[], error: "" };
  const onSkip = () => ctx.store.remove(id);
  ctx.store.upsert({ ...base, status: "working", onLink: () => {}, onSkip });
  const hits = ctx.index.search(query, 40, file.path);
  if (!hits.length) {
    ctx.store.upsert({ ...base, status: "error", error: "No related notes found in the vault.", onLink: () => {}, onSkip });
    return;
  }
  const candidates = hits.slice(0, 25).map((h) => ({ path: h.path, title: h.path.split("/").pop()!.replace(/\.md$/, ""), heading: h.heading, text: h.text.slice(0, 400) }));
  const work = ctx.busy("Looking for connections…");
  try {
    const p = connectionsPrompt({ query, selection, sourceTitle: s.title, candidates });
    const reply = await runCall(ctx.agent("fast", work.signal), p);
    const known = new Set(candidates.map((c) => c.path));
    const options = reply.filter((o) => known.has(o.path));
    ctx.store.upsert({
      ...base,
      status: options.length ? "done" : "error",
      options,
      error: options.length ? "" : "The agent found no good connection.",
      onLink: (o) => {
        ctx.store.remove(id);
        insertLink(ctx, file, editor, selection, o, selFrom);
      },
      onSkip,
    });
  } catch (e) {
    ctx.store.upsert({ ...base, status: "error", error: work.signal.aborted ? "Cancelled." : (e as Error).message, onLink: () => {}, onSkip });
  } finally {
    work.done();
  }
}

/** Link on the reader's own words when the agent named an anchor inside the selection; else add the link after it. */
function insertLink(ctx: Ctx, file: TFile, editor: Editor | null, selection: string, o: ConnectionOption, selFrom: number) {
  const target = o.path.replace(/\.md$/, "").split("/").pop()!;
  if (!editor) return;
  const text = editor.getValue();
  const nearest = () => {
    let best = -1;
    for (let i = text.indexOf(selection); i >= 0; i = text.indexOf(selection, i + 1)) if (best < 0 || Math.abs(i - selFrom) < Math.abs(best - selFrom)) best = i;
    return best;
  };
  const at = !selection ? -1 : text.startsWith(selection, selFrom) ? selFrom : nearest();
  if (at < 0) {
    // Typed request with no selection: put the link at the cursor.
    const c = editor.getCursor();
    editor.transaction({ changes: [{ from: c, to: c, text: ` [[${target}]]` }] });
    return;
  }
  const anchorAt = o.anchor ? selection.indexOf(o.anchor) : -1;
  if (anchorAt >= 0) {
    const from = editor.offsetToPos(at + anchorAt);
    const to = editor.offsetToPos(at + anchorAt + o.anchor.length);
    editor.transaction({ changes: [{ from, to, text: `[[${target}|${o.anchor}]]` }] });
  } else {
    const end = editor.offsetToPos(at + selection.length);
    editor.transaction({ changes: [{ from: end, to: end, text: ` ([[${target}]])` }] });
  }
  ctx.store.upsert({ id: `linked:${target}`, type: "info", text: `Linked ${target} (${o.relation}). Cmd+Z undoes it.` });
  void file;
}
