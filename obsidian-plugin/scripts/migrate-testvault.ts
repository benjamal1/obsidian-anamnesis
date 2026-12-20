// Deterministic Fileclass migration for dev/aieduc-testvault/ per
// .agents/state/plans/2026-12-19-fileclass-migration-plan.md and docs/diagrams/fileclass-maps.html Part 2.
// Never touches ~/BJsObsidianVault.
import { readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { join } from "path";

const REPO = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
const VAULT = `${REPO}/dev/aieduc-testvault`;
const TEMPLATES = `${VAULT}/Templates`;

const TEMPLATE_FILES: Record<string, string> = {
  "global.md": `---
fields:
  - name: title
    id: entry_title
    type: Input
    options:
      required: true
    path: ""
  - name: date
    id: entry_date
    type: Date
    options:
      required: true
    path: ""
  - name: note-author
    id: eMSV1d
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": me
        "2": agent
        "3": obsidian-web-clipper
        "4": pdf-extract-agent
        "5": autonotes
      required: true
    path: ""
  - name: source
    id: global_source
    type: MultiInput
    options: {}
    path: ""
---
`,
  "role.md": `---
fields: []
---

# role
`,
  "reading.md": `---
extends: role
icon: book
fields:
  - name: status
    id: reading_status
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-read
        "2": reading
        "3": read
        "4": abandoned
    path: ""
---

# reading
`,
  "transcript.md": `---
extends: role
fields:
  - name: status
    id: transcript_status
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-process
        "2": processed
    path: ""
---

# transcript
`,
  "note.md": `---
extends: role
fields:
  - name: status
    id: note_status
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": draft
        "2": needs-review
        "3": done
        "4": in-progress
        "5": blank
        "6": needs-anki
        "7": reviewed
    path: ""
  - name: tags
    id: qnM4nl
    type: MultiInput
    options:
      required: true
    path: ""
---

# note
`,
  "atomic.md": `---
extends: note
fields:
  - name: kind
    id: atomic_kind
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": definition
        "2": claim
        "3": procedure
        "4": comparison
        "5": example
        "6": formula
        "7": diagram
        "8": question
        "9": argument
        "10": person
        "11": thoughts
      required: true
    path: ""
---

# atomic
`,
  "synthesis.md": `---
extends: note
fields: []
---

# synthesis
`,
  "working.md": `---
extends: note
fields: []
---

# working
`,
  "reference.md": `---
extends: note
fields: []
---

# reference
`,
  "index.md": `---
extends: note
fields: []
---

# index
`,
  "quick-research.md": `---
extends: note
fields: []
---

# quick-research
`,
  "braindump.md": `---
extends: note
fields: []
---

# braindump
`,
  "family.md": `---
fields: []
---

# family
`,
  "material.md": `---
extends: family
fields: []
---

# material
`,
  "publication.md": `---
extends: material
fields:
  - name: authors
    id: publication_authors
    type: MultiInput
    options:
      required: true
    path: ""
  - name: published-on
    id: publication_published_on
    type: Date
    options: {}
    path: ""
---

# publication
`,
  "paper.md": `---
extends: publication
fields: []
---

# paper
`,
  "book.md": `---
extends: publication
fields:
  - name: chapter-number
    id: book_chapter_number
    type: Number
    options: {}
    path: ""
  - name: total-pages
    id: book_total_pages
    type: Number
    options: {}
    path: ""
  - name: format
    id: book_format
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": physical
        "2": kindle
        "3": epub
    path: ""
  - name: started-on
    id: book_started_on
    type: Date
    options: {}
    path: ""
  - name: finished-on
    id: book_finished_on
    type: Date
    options: {}
    path: ""
---

# book
`,
  "article.md": `---
extends: publication
fields: []
---

# article
`,
  "webpage.md": `---
extends: publication
fields:
  - name: url
    id: webpage_url
    type: Input
    options:
      required: true
    path: ""
  - name: authors
    id: webpage_authors
    type: MultiInput
    options:
      required: false
    path: ""
---

# webpage
`,
  "talk.md": `---
extends: material
fields:
  - name: speakers
    id: talk_speakers
    type: MultiInput
    options: {}
    path: ""
---

# talk
`,
  "meeting.md": `---
extends: talk
fields:
  - name: meeting-type
    id: meeting_type
    type: Input
    options: {}
    path: ""
---

# meeting
`,
  "seminar.md": `---
extends: talk
fields:
  - name: context
    id: eRd2YG
    type: Input
    options: {}
    path: ""
---

# seminar
`,
  "media.md": `---
extends: material
fields:
  - name: media-status
    id: KSHI60
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-watch
        "2": watching
        "3": watched
        "4": abandoned
        "5": notes-only
      required: true
    path: ""
  - name: channel
    id: youtube_channel
    type: Input
    options: {}
    path: ""
  - name: release-date
    id: youtube_release_date
    type: Date
    options: {}
    path: ""
  - name: date-watched
    id: youtube_date_liked
    type: Date
    options: {}
    path: ""
---

# media
`,
  "youtube.md": `---
extends: media
fields: []
---

# youtube
`,
  "podcast.md": `---
extends: media
fields: []
---

# podcast
`,
  "tiktok.md": `---
extends: media
fields: []
---

# tiktok
`,
  "group.md": `---
extends: family
fields: []
---

# group
`,
  "class.md": `---
extends: group
fields:
  - name: course
    id: class_course
    type: Input
    options:
      required: true
    path: ""
  - name: term
    id: class_term
    type: Input
    options:
      required: true
    path: ""
---

# class
`,
  "lab.md": `---
extends: group
fields:
  - name: lab
    id: lab_name
    type: Input
    options:
      required: true
    path: ""
---

# lab
`,
  "project.md": `---
extends: group
fields:
  - name: project
    id: project_name
    type: Input
    options:
      required: true
    path: ""
---

# project
`,
};

for (const [name, content] of Object.entries(TEMPLATE_FILES)) {
  writeFileSync(join(TEMPLATES, name), content);
}
console.log(`Wrote ${Object.keys(TEMPLATE_FILES).length} Fileclass templates.`);

const NOTE_KINDS = new Set(["atomic", "synthesis", "working", "reference", "index", "quick-research", "braindump"]);
const MATERIAL_AND_GROUP = new Set([
  "class", "meeting", "seminar", "youtube", "podcast", "tiktok",
  "paper", "book", "article", "webpage", "lab", "project",
]);
const EXTRAS = new Set(["Anki", "autonotes", "Agent", "watchcase"]);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith(".") || entry === "Templates") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith(".md") && entry !== "README.md") out.push(full);
  }
  return out;
}

function parseListField(fmText: string, key: string): string[] {
  const m = fmText.match(new RegExp(`^${key}:[ \\t]*(.*)$`, "m"));
  if (!m) return [];
  const rest = m[1].trim();
  if (rest.startsWith("[")) {
    return rest.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "").replace(/^\[\[|\]\]$/g, "")).filter(Boolean);
  }
  if (rest && rest !== '""' && rest !== "''") {
    return [rest.replace(/^["']|["']$/g, "").replace(/^\[\[|\]\]$/g, "")];
  }
  const idx = (m.index ?? 0) + m[0].length;
  const after = fmText.slice(idx);
  const items: string[] = [];
  for (const line of after.split("\n").slice(1)) {
    const im = line.match(/^\s+-\s+(.+)$/);
    if (!im) break;
    const val = im[1].trim().replace(/^["']|["']$/g, "").replace(/^\[\[|\]\]$/g, "");
    if (val) items.push(val);
  }
  return items;
}

function removeKey(fmText: string, key: string): string {
  const lines = fmText.split("\n");
  const out: string[] = [];
  let skipping = false;
  for (const line of lines) {
    if (new RegExp(`^${key}:`).test(line)) {
      skipping = true;
      continue;
    }
    if (skipping) {
      if (/^\s+-\s+/.test(line) || /^\s+$/.test(line)) continue;
      skipping = false;
    }
    out.push(line);
  }
  return out.join("\n");
}

function setListKey(fmText: string, key: string, values: string[]): string {
  const cleaned = removeKey(fmText, key).replace(/\n+$/, "");
  const block = `${key}:\n${values.map((v) => `  - ${v}`).join("\n")}`;
  return `${block}\n${cleaned}`;
}

function setScalarKey(fmText: string, key: string, value: string): string {
  if (new RegExp(`^${key}:`, "m").test(fmText)) return fmText;
  return `${fmText.replace(/\n+$/, "")}\n${key}: ${value}`;
}

let migrated = 0;
for (const file of walk(VAULT)) {
  const raw = readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---(\n[\s\S]*)?$/);
  if (!m) continue;
  let fm = m[1];
  const body = m[2] ?? "";
  const type = parseListField(fm, "type")[0] ?? "";
  const sub = parseListField(fm, "subtype")[0] ?? "";
  const existing = parseListField(fm, "fileClass");
  if (type === "log" || type === "action") continue;

  const stack: string[] = [];
  if (type === "note") {
    if (sub === "thoughts") stack.push("braindump");
    else if (NOTE_KINDS.has(sub)) stack.push(sub);
    else if (sub === "raw" || sub === "output" || !sub) stack.push("note");
    else {
      stack.push("note");
      if (MATERIAL_AND_GROUP.has(sub)) stack.push(sub);
    }
  } else if (type === "reading" || type === "transcript") {
    stack.push(type);
    if (sub && MATERIAL_AND_GROUP.has(sub)) stack.push(sub);
  } else if (existing.length) {
    for (const c of existing) if (c !== "global" && !EXTRAS.has(c) && !stack.includes(c)) stack.push(c);
  }
  if (!stack.length) continue;

  // Add class + course + term to key test sources before extras so extras stay last.
  const rel = file.slice(VAULT.length + 1);
  if (rel.startsWith("EDUC1485/")) {
    if (!stack.includes("class")) stack.push("class");
    fm = setScalarKey(fm, "course", "EDUC1485");
    fm = setScalarKey(fm, "term", "Fall 2026");
  } else if (rel.startsWith("ImageProcessingCV/")) {
    if (!stack.includes("class")) stack.push("class");
    fm = setScalarKey(fm, "course", "ImageProcessingCV");
    fm = setScalarKey(fm, "term", "Fall 2026");
  }

  for (const c of existing) {
    if (EXTRAS.has(c) && !stack.includes(c)) stack.push(c);
  }
  if (/^anki-(?:status|ids):/m.test(fm) && !stack.includes("Anki")) stack.push("Anki");

  fm = removeKey(fm, "type");
  fm = removeKey(fm, "subtype");
  fm = setListKey(fm, "fileClass", stack);

  writeFileSync(file, `---\n${fm.trim()}\n---${body}`);
  migrated++;
}
console.log(`Migrated ${migrated} vault notes.`);
