--!strict
-- Draws where each skill and agent of tuan3w/obsidian-vault-agent (a0069c0)
-- sits in its workflow, and how it maps onto this project's reading loop.

local COL_W, COL_GAP = 340, 80
local function colX(i: number): number
	return i * (COL_W + COL_GAP)
end

local function build(): { any }
	local edits: { any } = {}
	local function add(t: string, ref: string, x: number, y: number, w: number, h: number, text: string, color: string?)
		local e: { [string]: any } = { op = "add", type = t, ref = ref, x = x, y = y, w = w, text = text, color = color }
		if t ~= "text" then
			e.h = h
		end
		table.insert(edits, e)
	end
	local function arrow(a: string, b: string)
		table.insert(edits, { op = "add", type = "arrow", from_shape = a, to_shape = b })
	end

	local headers = {
		"0 Setup",
		"1 Capture: makes the source note (inbox)",
		"2 Process: inbox to processed",
		"3 Connect and review: to evergreen",
		"4 Create",
	}
	for i, h in headers do
		add("text", "h" .. i, colX(i - 1), 0, COL_W, 40, h)
	end

	-- A skill box, then its agents stacked under it; returns the next free y.
	local function skill(col: number, y: number, ref: string, text: string, agents: { string }): number
		add("pill", ref, colX(col), y, COL_W, 80, text)
		local ay = y + 100
		for i, a in agents do
			local r = ref .. "_a" .. i
			add("rect", r, colX(col) + 30, ay, COL_W - 30, 60, a)
			arrow(ref, r)
			ay += 75
		end
		return ay + 30
	end

	skill(0, 70, "init", "/init: vault folders, templates, CLAUDE.md rules, hooks", {})

	local y = 70
	y = skill(1, y, "course", "/course: course URL to lecture notes", { "course-noter (sonnet)" })
	y = skill(1, y, "lecture", "/lecture: local video to lecture note", { "lecture-noter (sonnet)" })
	y = skill(1, y, "youtube", "/youtube: video URL to post note", { "video-noter (sonnet)" })
	y = skill(1, y, "book", "/book-analyzer: EPUB or PDF to chapter notes", {
		"chapter-analyst (sonnet)",
		"section-writer (sonnet)",
		"book-synthesizer (opus)",
		"concept-extractor (sonnet): Term notes, dedupe vs vault",
	})
	y = skill(1, y, "papers", "/paper-discover: papers ranked by vault fit", { "paper-writer (sonnet)" })
	y = skill(1, y, "research", "/research: topic to research note", { "research-noter (sonnet)" })
	y = skill(1, y, "deep", "/deep-research: multi-pass cited research", {
		"research-planner (sonnet)",
		"research-explorer (sonnet)",
		"research-critic (opus)",
		"research-synthesizer (opus)",
	})
	local captureBottom = y

	skill(2, 70, "process", "/process (CORE): 3 recall questions first, vault scan, plan, Term notes, links", {})
	add("rect", "templates", colX(2), 190, COL_W, 90, "Templates: Term, Note extraction, Create Anki card (marker only, no exporter)")
	add("text", "standalone_h", colX(2), 330, COL_W, 40, "Standalone agents (no skill calls them)")
	local standalone = {
		"vault-researcher (haiku): read-only search",
		"vault-writer (sonnet): creates notes only",
		"vault-editor (sonnet): edits notes only",
		"vault-synthesizer (sonnet): read-only synthesis",
	}
	for i, a in standalone do
		add("rect", "sa" .. i, colX(2), 380 + (i - 1) * 75, COL_W, 60, a)
	end

	local ry = 70
	ry = skill(3, ry, "recall", "/recall: title-first recall, interleaving, inbox triage, surprise link", {})
	ry = skill(3, ry, "synth", "/synthesize: clusters, contradictions, challenge questions", {})
	skill(3, ry, "graph", "/vault-graph: PageRank, bridges, orphans", { "graph-analyst (sonnet)" })

	skill(4, 70, "slides", "/slide-maker: deck from topic or notes", { "source-researcher (sonnet)", "slide-writer (sonnet)" })

	for _, s in { "course", "lecture", "youtube", "book", "papers", "research", "deep" } do
		arrow(s, "process")
	end
	arrow("process", "recall")
	arrow("process", "synth")
	arrow("synth", "slides")
	arrow("init", "course")

	-- This project's reading loop, under the upstream map.
	local ly = captureBottom + 80
	add("text", "loop_h", 0, ly, 900, 40, "Our reading loop (this project)")
	local loop = {
		{ "src", "Source note" },
		{ "ann", "Annotation (human): claim, fact, empty link, footnote" },
		{ "cn", "Concept name: rename agent" },
		{ "atom", "Atomic note: atomic-note agent" },
		{ "anki", "Anki cards: card agent" },
		{ "rec", "Recall and connections" },
	}
	for i, s in loop do
		add("hexagon", s[1], (i - 1) * 300, ly + 60, 260, 110, s[2], "green")
		if i > 1 then
			arrow(loop[i - 1][1], s[1])
		end
	end
	add("diamond", "gap_ann", 300, ly + 220, 260, 110, "GAP: no annotation format upstream", "red")
	add("diamond", "gap_cn", 600, ly + 220, 260, 110, "GAP: no rename step upstream", "red")
	add("diamond", "gap_anki", 1200, ly + 220, 260, 110, "GAP: no Anki exporter upstream", "red")
	arrow("gap_ann", "ann")
	arrow("gap_cn", "cn")
	arrow("gap_anki", "anki")

	arrow("lecture", "src")
	arrow("process", "ann")
	arrow("process", "atom")
	arrow("book_a4", "atom")
	arrow("recall", "rec")
	arrow("synth", "rec")
	arrow("graph", "rec")
	return edits
end

tern.command({
	id = "draw",
	title = "Draw upstream agent map",
	icon = "workflow",
	run = function(cx)
		cx.whiteboard:open({ how = "beside" }):next(function(pane, err, cx2)
			if err or not cx2 then
				return
			end
			cx2.whiteboard:edit(pane, build())
			cx2:toast("success", "Upstream agent map drawn")
		end)
	end,
})
