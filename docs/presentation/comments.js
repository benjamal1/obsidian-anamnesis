/* Review panel for workspace pages. Include with <script src="comments.js"></script>.
   Pins anchor to the nearest [data-comments-anchor] (or <body>). Give each slide or section its own
   data-comments-anchor="<id>" (plus optional data-comments-label) and its pins stay on it.
   "Edit text" makes text inside anchors editable; edits save to <page>.edits and reapply on load.
   Comments, edits and "respond" requests save through commentd on port 8779 (override with
   data-port on the script tag); the agent answers requests from <page>.request.json. */
(() => {
  const page = location.pathname.split("/").pop() || "index.html";
  const port = document.currentScript?.dataset.port || "8779";
  const base = `${location.protocol}//${location.hostname}:${port}`;
  const api = `${base}/comments/${encodeURIComponent(page)}`;
  const reqApi = `${api}.request`;
  const editApi = `${api}.edits`;
  const anchors = [...document.querySelectorAll("[data-comments-anchor]")];
  if (!anchors.length) anchors.push(document.body);
  const anchorId = (a) => a.dataset?.commentsAnchor || "";
  const anchorOf = (c) => anchors.find((a) => anchorId(a) === (c.anchor || "")) || anchors[0];
  const labelOf = (id) => {
    const a = anchors.find((x) => anchorId(x) === id);
    return a?.dataset.commentsLabel || id;
  };
  let comments = [];
  let requests = [];
  let commenting = false;
  let editing = false;
  let edits = [];

  const icon = (d) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
    send: icon('<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'),
    check: icon('<path d="M20 6 9 17l-5-5"/>'),
    undo: icon('<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>'),
    trash: icon('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
    pen: icon('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    min: icon('<path d="M5 12h14"/>'),
    chat: icon('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  };

  const css = document.createElement("style");
  css.textContent = `
  .cm :where(span,p,div,b,label),.cm-pop :where(span,p,div){color:inherit;font-weight:inherit}
  .cm{--cm-bg:#fff;--cm-ink:#0f172a;--cm-muted:#475569;--cm-line:#e2e8f0;--cm-soft:#f1f5f9;--cm-primary:#1d4ed8;--cm-primary-ink:#fff;--cm-ok:#15803d;--cm-ok-bg:#f0fdf4;--cm-danger:#b91c1c;--cm-pin:#ea580c;
    position:fixed;right:16px;bottom:16px;width:360px;max-height:min(70vh,640px);display:flex;flex-direction:column;background:var(--cm-bg);color:var(--cm-ink);
    border:1px solid var(--cm-line);border-radius:12px;box-shadow:0 10px 30px rgba(15,23,42,.18);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;z-index:1000}
  .cm *{box-sizing:border-box}
  .cm button{font:inherit;cursor:pointer;border-radius:8px;border:1px solid transparent;display:inline-flex;align-items:center;gap:6px;justify-content:center;transition:background .15s,border-color .15s,color .15s}
  .cm button:focus-visible{outline:2px solid var(--cm-primary);outline-offset:2px}
  .cm button:disabled{opacity:.45;cursor:not-allowed}
  .cm-head{display:flex;align-items:center;gap:8px;padding:12px 12px 8px 16px}
  .cm-title{font-weight:700;font-size:15px}
  .cm-count{background:var(--cm-soft);color:var(--cm-muted);border-radius:999px;padding:1px 8px;font-size:12px;font-weight:600}
  .cm-icon{width:32px;height:32px;background:transparent;color:var(--cm-muted);margin-left:auto}
  .cm-icon:hover{background:var(--cm-soft);color:var(--cm-ink)}
  .cm-actions{display:flex;gap:8px;padding:0 16px 10px}
  .cm-primary{flex:1;height:38px;background:var(--cm-primary);color:var(--cm-primary-ink);font-weight:600}
  .cm-primary:hover:not(:disabled){background:#1e40af}
  .cm-secondary{height:38px;padding:0 12px;background:#fff;border-color:var(--cm-line)!important;color:var(--cm-ink)}
  .cm-secondary:hover{background:var(--cm-soft)}
  .cm-secondary.on{background:#fff7ed;border-color:var(--cm-pin)!important;color:#9a3412}
  .cm-status{padding:0 16px 8px;font-size:12px;color:var(--cm-muted);min-height:18px}
  .cm-list{overflow:auto;border-top:1px solid var(--cm-line);padding:4px 0}
  .cm-sec{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--cm-muted);padding:10px 16px 4px}
  .cm-empty{padding:12px 16px;color:var(--cm-muted);font-size:13px}
  .cm-item{padding:10px 16px;border-bottom:1px solid var(--cm-soft)}
  .cm-item:last-child{border-bottom:0}
  .cm-row{display:flex;gap:10px;align-items:flex-start}
  .cm-num{flex:none;width:22px;height:22px;border-radius:50%;background:var(--cm-pin);color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}
  .cm-item.done .cm-num{background:#94a3b8}
  .cm-body{flex:1;min-width:0}
  .cm-text{white-space:pre-wrap;word-wrap:break-word}
  .cm-item.done .cm-text{color:var(--cm-muted)}
  .cm-on{font-size:12px;color:var(--cm-muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cm-on.go{cursor:pointer;text-decoration:underline dotted}
  .cm-img{display:block;max-width:100%;max-height:150px;margin-top:6px;border-radius:6px;border:1px solid var(--cm-line);cursor:zoom-in}
  .cm-reply{margin-top:6px;padding:6px 8px;border-radius:8px;background:var(--cm-soft);font-size:13px}
  .cm-reply b{font-weight:600}
  .cm-item.done .cm-reply{background:var(--cm-ok-bg);color:var(--cm-ok)}
  .cm-pending{margin-top:6px;font-size:12px;color:var(--cm-primary);display:flex;align-items:center;gap:6px}
  .cm-dot{width:8px;height:8px;border-radius:50%;background:var(--cm-primary);animation:cm-pulse 1.2s ease-in-out infinite}
  @keyframes cm-pulse{50%{opacity:.25}}
  @media (prefers-reduced-motion:reduce){.cm-dot{animation:none}}
  .cm-btns{display:flex;gap:4px;margin-top:6px}
  .cm-btns button{height:30px;padding:0 8px;background:transparent;color:var(--cm-muted);font-size:13px}
  .cm-btns button:hover:not(:disabled){background:var(--cm-soft);color:var(--cm-ink)}
  .cm-btns .cm-respond{color:var(--cm-primary);font-weight:600}
  .cm-btns .cm-del{margin-left:auto}
  .cm-btns .cm-del:hover{color:var(--cm-danger);background:#fef2f2}
  .cm-foot{border-top:1px solid var(--cm-line);padding:8px 12px;display:flex;align-items:center;gap:8px;font-size:12px;color:var(--cm-muted)}
  .cm-close{margin-left:auto;height:32px;padding:0 10px;background:transparent;border-color:var(--cm-line)!important;color:var(--cm-ink)}
  .cm-close:hover{background:var(--cm-soft)}
  .cm.min{width:auto;max-height:none}
  .cm.min>:not(.cm-pill){display:none}
  .cm .cm-pill{display:none;height:40px;padding:0 14px;background:#fff;color:var(--cm-ink);font-weight:600;border-radius:12px!important}
  .cm.min .cm-pill{display:inline-flex;border:0}
  .cm-pin{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#ea580c;color:#fff;font:700 12px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:999;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.3)}
  .cm-pop{position:absolute;z-index:1001;width:280px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 10px 30px rgba(15,23,42,.2);padding:10px;font:14px system-ui,sans-serif}
  .cm-pop textarea{width:100%;min-height:72px;resize:vertical;border:1px solid #cbd5e1;border-radius:8px;padding:8px;font:inherit}
  .cm-pop textarea:focus{outline:2px solid #1d4ed8;outline-offset:0;border-color:transparent}
  .cm-pop .cm-pop-btns{display:flex;justify-content:flex-end;gap:6px;margin-top:8px}
  .cm-pop button{font:inherit;height:32px;padding:0 12px;border-radius:8px;cursor:pointer;border:1px solid #e2e8f0;background:#fff}
  .cm-pop button.go{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
  .cm-commenting [data-comments-anchor],.cm-commenting{cursor:crosshair}
  .cm-editing [contenteditable="true"]{outline:1px dashed rgba(234,88,12,.55);outline-offset:3px;border-radius:2px;cursor:text}
  .cm-editing [contenteditable="true"]:focus{outline:2px solid #ea580c;background:rgba(234,88,12,.06)}
  [data-cm-edited]{box-shadow:inset 3px 0 0 rgba(234,88,12,.5)}`;
  document.head.append(css);
  anchors.forEach((a) => { if (getComputedStyle(a).position === "static") a.style.position = "relative"; });

  const bar = document.createElement("aside");
  bar.className = "cm";
  bar.setAttribute("aria-label", "Review comments");
  bar.innerHTML = `
    <button class="cm-pill" aria-label="Show comments">${I.chat}<span class="cm-pill-n"></span></button>
    <div class="cm-head"><span class="cm-title">Comments</span><span class="cm-count"></span>
      <button class="cm-icon cm-min" aria-label="Minimize panel" title="Minimize">${I.min}</button></div>
    <div class="cm-actions">
      <button class="cm-primary cm-all">${I.send}<span>Respond to all</span></button>
      <button class="cm-secondary cm-add" aria-pressed="false">${I.plus}<span>Comment</span></button>
      <button class="cm-secondary cm-edit" aria-pressed="false" title="Edit slide text">${I.pen}<span>Edit</span></button></div>
    <div class="cm-status" role="status" aria-live="polite"></div>
    <div class="cm-list"></div>
    <div class="cm-foot"><span>Ctrl+V pastes an image</span><button class="cm-close">Close mockup</button></div>`;
  document.body.append(bar);
  const $ = (s) => bar.querySelector(s);
  const status = $(".cm-status");
  const say = (t) => { status.textContent = t; };

  const getJSON = async (url) => (await fetch(url, { cache: "no-store" })).json();
  /* Apply one change to the latest list on disk, so the agent's replies are never overwritten. */
  const update = async (url, mutate) => {
    const latest = await getJSON(url);
    mutate(latest);
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(latest) });
    if (!res.ok) throw new Error(`save failed (${res.status})`);
    return latest;
  };
  const changeComments = async (mutate) => {
    try { comments = await update(api, mutate); say(""); } catch (e) { say(e.message.includes("save") ? e.message : "Comment server is down; changes won't save"); }
    render();
  };
  const ask = async (scope, time) => {
    try {
      requests = await update(reqApi, (list) => list.push({ scope, time: time || null, at: new Date().toISOString(), done: false }));
      say(scope === "all" ? "Sent: Claude will answer every open comment" : "Sent: Claude will answer this comment");
    } catch { say("Comment server is down; request not sent"); }
    render();
  };

  const pendingAll = () => requests.some((r) => !r.done && r.scope === "all");
  const isPending = (c) => !c.resolved && (pendingAll() || requests.some((r) => !r.done && r.scope === "one" && r.time === c.time));

  const render = () => {
    document.querySelectorAll(".cm-pin").forEach((p) => p.remove());
    const open = comments.filter((c) => !c.resolved);
    $(".cm-count").textContent = `${open.length} open`;
    $(".cm-pill-n").textContent = `Comments · ${open.length} open`;
    const all = $(".cm-all");
    all.disabled = open.length === 0 || pendingAll();
    all.querySelector("span").textContent = pendingAll() ? "Claude is responding…" : `Respond to all${open.length ? ` (${open.length})` : ""}`;

    const list = $(".cm-list");
    list.innerHTML = "";
    const section = (title, items) => {
      const h = document.createElement("div");
      h.className = "cm-sec";
      h.textContent = `${title} (${items.length})`;
      list.append(h);
      if (!items.length) {
        const e = document.createElement("div");
        e.className = "cm-empty";
        e.textContent = title === "Open" ? "No open comments. Click Comment, then click the page." : "Nothing resolved yet.";
        list.append(e);
      }
      items.forEach((c) => list.append(item(c)));
    };
    section("Open", open);
    section("Resolved", comments.filter((c) => c.resolved));

    comments.forEach((c, i) => {
      if (c.resolved || c.x == null) return;
      const pin = document.createElement("div");
      pin.className = "cm-pin";
      pin.textContent = i + 1;
      pin.title = c.text;
      pin.style.left = `${c.x}%`;
      pin.style.top = `${c.y}%`;
      anchorOf(c).append(pin);
    });
    if (bar.classList.contains("min")) $(".cm-pill-n").textContent = `Comments · ${open.length} open`;
  };

  const item = (c) => {
    const n = comments.indexOf(c) + 1;
    const el = document.createElement("div");
    el.className = `cm-item${c.resolved ? " done" : ""}`;
    el.innerHTML = `<div class="cm-row"><span class="cm-num">${n}</span><div class="cm-body"><div class="cm-text"></div></div></div>`;
    const body = el.querySelector(".cm-body");
    el.querySelector(".cm-text").textContent = c.text;
    if (c.target || c.anchor) {
      const on = document.createElement("div");
      on.className = `cm-on${c.anchor ? " go" : ""}`;
      on.textContent = `${c.anchor ? `${labelOf(c.anchor)} · ` : ""}on: ${c.target || ""}`;
      /* The page decides how to show an anchor (a deck switches slides); default scrolls to it. */
      if (c.anchor) on.onclick = () => {
        const ev = new CustomEvent("comments:goto", { detail: { anchor: c.anchor }, cancelable: true });
        if (document.dispatchEvent(ev)) anchorOf(c).scrollIntoView({ behavior: "smooth", block: "center" });
      };
      body.append(on);
    }
    if (c.image) {
      const img = document.createElement("img");
      img.className = "cm-img";
      img.alt = `Image attached to comment ${n}`;
      img.src = `${base}/uploads/${encodeURIComponent(c.image)}`;
      img.onclick = () => window.open(img.src, "_blank");
      body.append(img);
    }
    if (c.reply) {
      const r = document.createElement("div");
      r.className = "cm-reply";
      r.innerHTML = `<b>${c.resolved ? "Resolved" : "Claude"}:</b> <span></span>`;
      r.querySelector("span").textContent = c.reply;
      body.append(r);
    }
    if (isPending(c)) {
      const p = document.createElement("div");
      p.className = "cm-pending";
      p.innerHTML = `<span class="cm-dot"></span>Claude is working on this`;
      body.append(p);
    }
    const btns = document.createElement("div");
    btns.className = "cm-btns";
    if (!c.resolved) btns.innerHTML += `<button class="cm-respond" ${isPending(c) ? "disabled" : ""}>${I.send}Respond</button>`;
    btns.innerHTML += `<button class="cm-res">${c.resolved ? I.undo + "Reopen" : I.check + "Resolve"}</button><button class="cm-del" aria-label="Delete comment ${n}" title="Delete">${I.trash}</button>`;
    body.append(btns);
    const same = (list) => list.findIndex((x) => x.time === c.time);
    btns.querySelector(".cm-respond")?.addEventListener("click", () => ask("one", c.time));
    btns.querySelector(".cm-res").addEventListener("click", () => changeComments((list) => { const j = same(list); if (j >= 0) list[j].resolved = !list[j].resolved; }));
    btns.querySelector(".cm-del").addEventListener("click", () => {
      if (confirm(`Delete comment ${n}?`)) changeComments((list) => { const j = same(list); if (j >= 0) list.splice(j, 1); });
    });
    return el;
  };

  /* Inline composer instead of a browser prompt. */
  const compose = ({ left, top, onSave }) => {
    document.querySelector(".cm-pop")?.remove();
    const pop = document.createElement("div");
    pop.className = "cm-pop";
    pop.innerHTML = `<textarea aria-label="Comment text" placeholder="Write a comment"></textarea><div class="cm-pop-btns"><button class="no">Cancel</button><button class="go">Save</button></div>`;
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    document.body.append(pop);
    const ta = pop.querySelector("textarea");
    ta.focus();
    const done = (save) => { if (save && ta.value.trim()) onSave(ta.value.trim()); pop.remove(); };
    pop.querySelector(".go").onclick = () => done(true);
    pop.querySelector(".no").onclick = () => done(false);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Escape") done(false);
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) done(true);
    });
  };

  const setCommenting = (on) => {
    if (on) setEditing(false);
    commenting = on;
    const b = $(".cm-add");
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span").textContent = on ? "Click the page" : "Comment";
    document.body.classList.toggle("cm-commenting", on);
  };
  $(".cm-add").onclick = () => setCommenting(!commenting);
  $(".cm-all").onclick = () => ask("all");

  document.addEventListener("click", (e) => {
    if (!commenting || e.target.closest(".cm-pin, .cm, .cm-pop")) return;
    const a = e.target.closest("[data-comments-anchor]") || (anchors[0] === document.body ? document.body : null);
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const box = a.getBoundingClientRect();
    const x = +(((e.clientX - box.left) / box.width) * 100).toFixed(2);
    const y = +(((e.clientY - box.top) / box.height) * 100).toFixed(2);
    const target = (e.target.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80);
    const anchor = anchorId(a) || undefined;
    setCommenting(false);
    compose({ left: e.pageX + 8, top: e.pageY + 8, onSave: (text) =>
      changeComments((list) => list.push({ x, y, anchor, text, target, time: new Date().toISOString(), resolved: false })) });
  }, true);

  /* Text editing. Each editable element gets a key "<anchor>|<n>" from its order inside its anchor.
     An edit stores the text it replaced ("before"); it reapplies only while the page still shows that
     text, so once the agent folds an edit into the source, the stale entry is skipped. */
  const EDITABLE = "h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,td,th,dt,dd,[data-editable]";
  const editables = () => anchors.flatMap((a) =>
    [...a.querySelectorAll(EDITABLE)]
      .filter((el) => !el.closest(".cm, .cm-pin, .cm-pop, [data-no-edit]") && !el.parentElement.closest(EDITABLE))
      .map((el, n) => ({ el, key: `${anchorId(a)}|${n}` })));
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const applyEdits = () => {
    editables().forEach(({ el, key }) => {
      const ed = edits.find((x) => x.key === key);
      if (ed && norm(el.textContent) === norm(ed.before)) {
        el.innerHTML = ed.html;
        el.dataset.cmEdited = "";
      }
    });
  };
  const saveEdit = async (el, key, before) => {
    try {
      edits = await update(editApi, (list) => {
        const j = list.findIndex((x) => x.key === key);
        const entry = { key, anchor: key.split("|")[0], before: j >= 0 ? list[j].before : before, text: norm(el.textContent), html: el.innerHTML.trim(), time: new Date().toISOString() };
        if (j >= 0) list[j] = entry; else list.push(entry);
      });
      el.dataset.cmEdited = "";
      say("Edit saved");
    } catch { say("Comment server is down; edit not saved"); }
  };
  const setEditing = (on) => {
    if (on) setCommenting(false);
    editing = on;
    const b = $(".cm-edit");
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span").textContent = on ? "Done" : "Edit";
    document.body.classList.toggle("cm-editing", on);
    editables().forEach(({ el, key }) => {
      if (!on) { el.removeAttribute("contenteditable"); return; }
      el.contentEditable = "true";
      el.dataset.cmKey = key;
    });
  };
  $(".cm-edit").onclick = () => setEditing(!editing);
  const originals = new Map();
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest?.("[data-cm-key]");
    if (el && editing && !originals.has(el)) originals.set(el, el.textContent);
  });
  document.addEventListener("focusout", (e) => {
    const el = e.target.closest?.("[data-cm-key]");
    if (!el || !originals.has(el)) return;
    const before = originals.get(el);
    originals.delete(el);
    if (norm(before) !== norm(el.textContent)) saveEdit(el, el.dataset.cmKey, before);
  });

  const sendImage = async (file) => {
    const ext = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" }[file.type];
    if (!ext) { say("Only PNG, JPG, GIF or WebP images"); return; }
    const name = `${page.replace(/[^A-Za-z0-9._-]/g, "_")}-${Date.now()}.${ext}`;
    try {
      const res = await fetch(`${base}/uploads/${name}`, { method: "POST", body: file });
      if (!res.ok) { say(`Upload failed (${res.status})`); return; }
    } catch { say("Comment server is down; image not sent"); return; }
    const r = bar.getBoundingClientRect();
    compose({ left: r.left + scrollX, top: r.top + scrollY - 150, onSave: (text) =>
      changeComments((list) => list.push({ x: null, y: null, text, image: name, target: "", time: new Date().toISOString(), resolved: false })) });
  };
  document.addEventListener("paste", (e) => {
    if (e.target.closest?.("[contenteditable='true']")) {
      /* Paste plain text only, so slide markup stays clean. */
      e.preventDefault();
      document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
      return;
    }
    if (e.target.closest?.("textarea, input")) return;
    const f = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
    if (f) { e.preventDefault(); sendImage(f.getAsFile()); }
  });

  const setMin = (min) => {
    bar.classList.toggle("min", min);
    try { localStorage.setItem("cm-min", min ? "1" : ""); } catch {}
  };
  $(".cm-min").onclick = () => setMin(true);
  $(".cm-pill").onclick = () => setMin(false);

  $(".cm-close").onclick = async (e) => {
    if (!confirm("Done reviewing? This marks the mockup as closed.")) return;
    try {
      const res = await fetch(`${api}.closed`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify([{ closed: new Date().toISOString() }]) });
      if (!res.ok) { say(`Close failed (${res.status})`); return; }
      window.close();
      /* A tab the browser won't close goes to about:blank, which drops every poll and connection. */
      setTimeout(() => location.replace("about:blank"), 150);
    } catch { say("Comment server is down; not closed"); }
  };

  const refresh = async () => {
    try {
      const [c, r] = await Promise.all([getJSON(api), getJSON(reqApi)]);
      if (JSON.stringify(c) !== JSON.stringify(comments) || JSON.stringify(r) !== JSON.stringify(requests)) {
        comments = c; requests = r; render();
      }
      if (status.textContent.startsWith("Comment server is down")) say("");
    } catch { say("Comment server is down; comments won't save"); }
  };
  try { setMin(localStorage.getItem("cm-min") === "1"); } catch {}
  render();
  refresh();
  getJSON(editApi).then((list) => { edits = list; applyEdits(); }).catch(() => {});
  setInterval(refresh, 3000);
})();
