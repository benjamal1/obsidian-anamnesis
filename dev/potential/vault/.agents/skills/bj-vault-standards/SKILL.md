---
name: bj-vault-standards
description: Standards for creating notes in BJ's Obsidian vault, setting their frontmatter (type, subtype, fileClass, properties), and writing links. Use when creating a vault note, changing a note's type or subtype, filling a note's properties, or adding links to a note.
---

# BJ vault standards

Every note is bound to Fileclass classes `[global, <type>, <subtype class>]`. The subtype class is the class named after the subtype, else the class whose own `subtype` list includes it (for example `media` covers `youtube`, `podcast` and `tiktok`). The classes in `03 RESOURCES/Templates/Fileclasses/` are the source of truth. The shared script `03 RESOURCES/Templates/Entry/scripts/entry.js` writes notes that match them; use it rather than writing frontmatter by hand. Body formatting follows `obsidian-markdown`.

## Steps

1. **Choose type and subtype.** Read [definitions.md](definitions.md) and pick the pair that fits the material. Confirm both exist with `typeChoices(app)` and `subtypeChoices(app, type)`. When no subtype fits, pass `subtype: null` and say so in your report.
2. **Create or rebind.**
   - New note: `createEntry(app, { path, type, subtype, title, body })`, with `title` in normal form (see Titles). Keep the default `author: "agent"`, so the note gets `note-author: [agent]`. Put it in `00 INBOX/` unless the user or the calling skill names a folder.
   - Existing note: `bind(app, file, { type, subtype })`. It replaces `fileClass` and removes only empty fields of dropped classes.
3. **Fill every field you can support with evidence**, in a new `obsidian eval` call after step 2 (Fileclass reads the note's classes from Obsidian's cache, which updates just after the write; in the same call `allowedValues` returns `[]`). Sources: the source material, the conversation, and related notes (e.g. `course` and `term` from other notes of the same course). Take choice values from `fileclass.api.allowedValues(path, field)` and link targets from `fileclass.api.fileCandidates(path, field)`. Write values with `app.fileManager.processFrontMatter(file, fm => { fm[field] = value })`. Leave a field empty when nothing supports a value.
   - **`tags`**: add topic tags as described in Topic tags.
4. **Validate** with `fileclass.api.validate({ path })`. The note is done when it returns `[]`, or when your report lists every remaining field and where you looked for it.

## Titles

Every note name has three forms. Set all three when you create a note.

- **Filename:** condensed PascalCase with no spaces. Hyphens separate the parts. Drop small words such as "of" and "and". Example: `110926-TopographiesConsciousnessMemory.md`.
- **Date prefix:** action notes (todo, event) start the filename with the due or event date as `MMDDYY`.
- **`title` property:** every word in lowercase kebab-case, with no spaces and no date prefix. Example: `topographies-of-consciousness-and-memory`.
- **H1:** the first body line, written as a normal title. Example: `# Topographies of Consciousness and Memory`.
- `createEntry` writes the `title` property and the H1 from its `title` argument. Do not change either afterwards, and leave the H1 out of `body`.

## Topic tags

Topic tags form a tree in lowercase kebab-case, at most 4 levels. Give a note one to three tags.

1. Name the note's main topic in one to three words, e.g. `neoliberalism`.
2. List the existing tags: `obsidian eval code='Object.keys(app.metadataCache.getTags()).join(" ")'`.
3. Find the closest existing tag. Compare against the deepest tags first, then their parents.
4. Place the topic:
   - Same topic: use that tag.
   - Similar but distinct, under a parent that fits both: add the topic beside it, e.g. `economics/keynesianism`.
   - Similar but distinct, with no such parent: create a parent for both and move the other notes' tag under it.
     If that would pass 4 levels, use the existing tag instead.
   - Nothing close: put the topic under the deepest tag that contains it, or start a new top-level tag.

You are approved to retag other notes in step 4. List every retagged note in your report.

## Links

Link on the words already in the sentence, so the prose reads the same with or without the link.

- **Vault note:** `[[Filename|words in the sentence]]`. The target is the note's filename without `.md`.
- **Outside the vault:** `[words in the sentence](https://...)`.
- Link a source at its first mention only.
- Confirm the target exists with `find . -name "<Filename>.md"`. A target for a new concept note follows the filename form in Titles.

## Running the code

Run everything inside Obsidian with the CLI: `obsidian eval code='(async () => { ... })()'`. Wrap async code in an IIFE; the result prints after `=> `. Load the script like this:

```js
const src = await app.vault.adapter.read("03 RESOURCES/Templates/Entry/scripts/entry.js");
const m = { exports: {} };
new Function("module", "exports", "require", src)(m, m.exports, window.require);
const entry = m.exports; // createEntry, bind, typeChoices, subtypeChoices, classesFor, refreshSchema
const fileclass = app.plugins.plugins.fileclass.api;
```

`createEntry` and `bind` throw, listing the allowed values, when a type or subtype is wrong; `createEntry` checks before creating the file. If `obsidian eval` cannot reach Obsidian, ask the user to open it before writing notes.

## Reference

- Every class's fields, required markers and auto-filled fields: `01 PROJECTS/vault-standardization/Schema Map.md`.
- Full function list and how the templates work: `00 INBOX/Templater.md`.
