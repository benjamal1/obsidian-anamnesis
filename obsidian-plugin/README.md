# AIEDUC Annotate (Obsidian plugin)

Desktop-only plugin for active reading.

- **Link as atomic note**: right-click a selection, or a spot inside `==highlight==`. The text becomes `[[text]]`. No file is created, so the link is an empty note. Refuses selections with `[[`, `]]`, `|`, or a line break.
- **Rename link with agent**: right-click inside a `[[link]]` with no alias. A small omp call picks a vault-style name from the sentence. The link becomes `[[NewName|original text]]`. If a note with the old name exists, it is renamed too, so other links update.

Both are also commands in the command palette.

## Build

```
bun install
bun run check   # tsc
bun test
bun run build   # writes main.js
```

## Install

Copy `manifest.json` and `main.js` into `<vault>/.obsidian/plugins/aieduc-annotate/`, then enable it under Settings > Community plugins.

## Settings

| Setting | Default |
|---|---|
| omp path | `/Users/benjaminjamal/Library/Application Support/Tern/omp/bin/omp` |
| Model | `anthropic/claude-haiku-5-5` |
