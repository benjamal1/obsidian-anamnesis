# Anamnesis plugin: development

Setup, use and requirements are in the [root README](../README.md).

## Build and check

```
bun install
bun run check   # tsc
bun test
bun run build   # writes main.js
```

## Release

`bun scripts/package-release.ts` builds the plugin and writes the release files to `release/`: `main.js`, `manifest.json`, `styles.css`, and the starter vault zip. Bump `version` in `manifest.json`, `package.json` and `versions.json` first.

## Live check

`scripts/verify-e2e.ts` drives the real app in an isolated Obsidian (CDP port 9333) against `dev/aieduc-testvault` and a running Anki with AnkiConnect. It touches only Anki notes tagged `anamnesis`, and it checks that every other note and card is unchanged.

| Script | What |
|---|---|
| `reset-testvault.sh` | Restores the test vault to its committed state and installs the built plugin, Fileclass and Image Kit |
| `install.ts` | Builds, copies the plugin into the test vault and reloads it |
| `verify-e2e.ts` | The 20-step live check of the whole reading flow |
| `e2e-titles.ts` | Checks every kind's title pattern on real sources |
| `click-test.ts` | Sends real right-clicks to test the editor menu |
| `ob.ts` | Connects to the isolated Obsidian |
