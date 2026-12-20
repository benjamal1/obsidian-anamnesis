# Live anamnesis: walkthrough prototype

Status: prototype for the Dec 3 presentation. Throwaway; not the plugin.

## Question it answers

What does it look and feel like when an agent watches your reading edits live, and shows its work with a visible cursor?

## Scope

A scripted, self-playing web page that imitates Obsidian and Anki. Nothing calls a real agent, vault, or Anki. One run takes about two minutes.

## Walkthrough (scenes)

1. **Read.** The reader scrolls the source note *Image Formation Using Lenses*.
2. **Link.** The reader wraps "focal length" in `[[ ]]` and moves to the next line.
3. **Notice.** The agent's status pill changes to "New link noticed". The agent's vim cursor jumps to the link with a search (`/focal`).
4. **Classify.** A small checklist ticks off: existing note? none; kind: definition; name: `FocalLength-Lens`.
5. **Suggest.** A suggestion box floats next to the link with Confirm, Deny, and Discuss. The reader clicks Confirm.
6. **Edit.** The link shows its raw Markdown. The agent caret types `FocalLength-Lens|` inside it, character by character. A toast says "Renamed · ⌘Z to undo".
7. **Open.** The reader clicks the link. The new atomic note opens with its properties (`kind: definition`, `source`).
8. **Define.** The agent writes a definition built from the sentence around the link, then quotes that sentence from the reading.
9. **Ask.** The reader types a question in an Obsidian comment under the definition: `%% Why is bending power measured as a distance? … %%`.
10. **Answer.** The agent notices the comment by itself and writes a Feynman-style answer under it, streaming like a chat reply.
11. **Highlight.** The reader highlights two phrases in the answer.
12. **Cards.** In the side panel, the reader clicks "Create Anki cards". Three cards appear in the panel.
13. **Anki.** The view switches to Anki. The deck shows 3 new cards; one card is studied (question, then answer).
14. **Return.** Back in Obsidian, the reader clicks the back arrow and lands on the source note. The link is now resolved. Reading continues.

## Visual rules

- Agent color: orange (`#ff8a3d`), used only for agent things: cursor, flag, pill, edits. The reader's accent stays Obsidian purple.
- The agent cursor is a vim cursor: a block in normal mode, a bar in insert mode, and an orange selection in visual mode. It moves only by vim commands (`/search`, `0`, `H`, `gg`, `G`, `o`, `i`, `v`, `e`), and its flag shows the mode and the last keys. When idle, it rests at the start of a paragraph and moves only when scrolling takes that paragraph out of view (`H`).
- The agent edits only after the reader leaves the line. It never edits the line the reader's caret is on.
- A caption bar at the bottom names each scene, for the presentation.

## Files

- `dev/prototypes/live-anamnesis/index.html`: the walkthrough. Open it in a browser. Space pauses, arrow keys jump scenes, R restarts.
- `dev/prototypes/live-anamnesis/record.ts`: renders the walkthrough frame by frame to `walkthrough.mp4`.
- `FEYNMAN/2026-12-02/focal-length-1702.md`: the explanation the agent "writes". Deleted Dec 14; it is in git history.

## Out of scope

Real agent calls, real Obsidian plugin code, Esc-to-panel and Discuss chat flows, highlights and footnotes as triggers, naming rules beyond definition.
