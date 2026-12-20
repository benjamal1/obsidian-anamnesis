# Anamnesis User Journey Map

**Date**: 2026-12-15
**Phase**: Map (Step 1 of `design-help`: `journey-map` → `user-flow-diagram` → `cognitive-walkthrough`)
**Status**: Settled (with 2 scoped open items tracked in Section 6)

## 1. Scope
- **Persona:** A university student who reads across **Source note** types (course readings, papers, lectures, video transcripts) in a Fileclass-structured Obsidian vault and uses Anki (FSRS) for long-term memory.
- **Core rule:** *Sort friction before removing it* — remove executive-function friction (filing, naming, frontmatter, lookup, formatting, card crafting); keep learning friction (deciding what matters, asking questions, synthesizing takeaways, memorizing what needs to be memorized, revisiting what needs to be revisited).
- **Scenario:** Working through **Source notes** of various types from opening them in Obsidian through active reading, **Atomic notes**, takeaways, and long-term retention in Anki.
- **Boundaries:** Starts when a **Source note** is opened or created in Obsidian (capture/import is out of scope); ends with ongoing retention in Anki.

---

## 2. Journey Stages (As-Is vs. Target Anamnesis)

Scale for **Emotional state**: `-2` (stuck / avoidant) · `-1` (annoyed / distracted) · `0` (neutral) · `+1` (engaged / calm) · `+2` (in flow / confident).

| Stage | 1. Open & Setup (Fileclass & Context) | 2. Active Reading & Marking | 3. Pause to Understand (Q&A & Connections) | 4. Wrap Up (Takeaways) | 5. Memory System (Anki) |
|---|---|---|---|---|---|
| **User goal** | Get the **Source note** valid and oriented with quick reading context so I can start reading fast | Decide what matters and capture it without breaking reading flow | Resolve confusion, optionally probe deeper from first principles, and **connect ideas** across notes | Decide what is important to me and what I want to take away from this reading | Retain concepts and ideas over time in a real memory system |
| **Actions & behaviors** | Open a new or existing **Source note**; let the plugin bind `fileClass` in scripted order and let the agent fill evidence-backed properties directly (edit small mistakes if needed); optionally skim quick background research on the reading | Read prose; create **Empty links** (`[[term]]`) and attach a **Kind label** via keyboard shortcut *(visual/storage marker TBD)*; write **Reader footnotes**; Undo if wrong | Trigger the agent with a standard **`/` slash command** (easily typable names) → read structured explanation; optionally answer, dismiss, or request more in the floating first-principles bubble (wrong → *"Explain?"* deepens existing note); connect ideas to existing vault notes | Decide personal takeaways from the reading with agent guidance and confirm what enters **Atomic notes** / Anki | Review cards in Anki *(conceptual card types & memory-system design TBD; keep default FSRS parameters)* |
| **Touchpoints** | Obsidian editor, Fileclass plugin, Anamnesis panel (subtle/non-blocking), brief context card | Obsidian editor (inline link, live agent cursor), keyboard shortcut / inline kind picker, 8 s Undo notice | Obsidian editor (`/` slash command, text selection), Anamnesis explanation view, floating understanding-check bubble, connection picker | Obsidian editor / Anamnesis takeaway view (with agent guidance), **Atomic notes**, AnkiConnect (background) | Anki desktop/mobile |
| **Thoughts & questions** | *"Are the right classes bound in the right order? Don't overwrite fields I already set. Give me quick framing on who wrote this and why it matters before I dive in."* | *"Is the agent actually working on my link? Don't make me type awkward `%` symbols or leave ugly syntax in my prose. Can I undo if it guessed wrong?"* | *"Give me a clear explanation first — don't quiz-gate me. Oh, that floating check actually hits a gap in my mental model — let me expand it. Wait, how does this connect to other notes I have?"* | *"Out of everything I marked and read, what do I actually care about taking away and carrying forward?"* | *"Do these cards actually help me think with the concepts, or am I just memorizing trivia?"* |
| **Emotion (As-Is → Target)** | **-2 → +1** *(Manual frontmatter + reading cold → auto-filled valid properties + quick framing)* | **-1 → +2** *(Passive highlighting or manual note/card creation → stay in text with live agent cursor)* | **-1 → +2** *(Alt-tabbing to chat breaks focus → stay in note, structured answer + optional depth check)* | **0 → +2** *(Reading trails off with no synthesis → guided personal takeaways)* | **-2 → +1** *(No cards or bloated trivia cards → conceptual memory system)* |
| **Pain points & friction** | **Bad friction:** many empty fields; filling properties inconsistently or forgetting makes notes impossible to find later when needed; wrong class order overwriting rules; clobbering user-set properties; blocking modals on open; guessing unsupported values; reading dense texts with zero background context | **Bad friction:** typing `%%kind%%` manually, ugly raw syntax in prose, invisible background work (no cursor), sudden text jumps, fear of irreversible edits. **Good friction:** deciding what to link and what kind of idea it is | **Bad friction:** mandatory quiz gates before getting an answer, cold-start latency (`omp -p`), chat clutter written into the note. **Good friction:** choosing to test first-principles understanding and connecting ideas | **Bad friction:** staring at a blank slate when summarizing takeaways, cards pushed before deciding what matters, silent Anki failures. **Good friction:** deciding what personally matters to take away | **Bad friction:** one-size-fits-all cards for facts vs. concepts, low-quality/wordy cards, mutating studied cards (`reps > 0`). **Good friction:** genuine spaced retrieval — memorizing what needs to be memorized, revisiting what needs to be revisited |
| **Opportunities (`obsidian-plugin-ux` + `adhd-design`)** | Scripted class order + `fileclass.api.explain`/`setValue`/`validate`; `vault-standards` LLM judgment fills evidence-backed properties directly (no confirm gate; leave unsupported blank; preserve user edits; easy to fix small mistakes); optional 1-click reading context brief | Live agent cursor (`SelectionHighlight`) on active mark/paragraph; keyboard shortcut + clean visual marker (e.g., superscript) at cursor (P9); single-transaction edits + 8 s Undo (P4/P7) | Persistent live Pi SDK session for fast streaming; `/` slash commands with easily typable names (P1/P9); structured answer first + dismissible floating bubble (wrong → *"Explain?"* deepens existing note in place); anchor-word connection link with Cmd+Z | Guided takeaway step at end of reading: agent surfaces candidate themes/takeaways from the text and marks, reader decides what matters, **Atomic notes** / cards sync with 8 s Undo | Code-enforced card gate + immutable studied cards; card-type design tuned to conceptual learning and revisiting ideas (informed by Matuschak; leave FSRS parameters alone) |

---

## 3. Emotional Curve (As-Is vs. Target)

```
+2 |            ●────●────●                   Target Anamnesis (●)
+1 |   ●────────┘         └────●
 0 |                      ○                   As-Is without Anamnesis (○)
-1 |         ○────○
-2 |   ○───────────────────────○
     ──────────────────────────────────
       S1    S2   S3   S4   S5
      Setup Read  Q&A Wrap Memory
```

---

## 4. Moments of Truth (Make-or-Break Points)
1. **First 15 seconds on a Source note (Stage 1):** Fileclass binding respects class order, preserves existing user properties, fills evidence-backed fields directly without a confirm dialog or hallucinating unsupported values, and optionally orients the reader with quick context — so notes stay findable later.
2. **First Empty link while reading (Stage 2):** Creating a link and assigning its **Kind label** via shortcut (no awkward `%%` typing), watching the live agent cursor handle the **Concept name** and **Atomic note** cleanly, and trusting 8 s Undo.
3. **First `/` explanation + floating bubble (Stage 3):** Fast structured explanation first, then an optional first-principles bubble that respects attention (easy to dismiss, and *"Explain?"* deepens the existing note in place when wrong).
4. **Wrap-up → Memory handoff (Stages 4 → 5):** Deciding what genuinely matters to take away from the reading — with agent guidance — and turning those ideas into durable conceptual cards rather than disposable trivia.

---

## 5. Top Design Opportunities (Ranked by Impact & Feasibility)

| Rank | Opportunity | Stage | Impact | Feasibility |
|---|---|---|---|---|
| 1 | **Scripted Fileclass binding + `vault-standards` direct auto-fill + optional reading-context brief** | Stage 1 & 2 | Very High (keeps notes findable, removes frontmatter busywork, orients reading) | High (Fileclass API verified, schemas in `Templates/`) |
| 2 | **Frictionless in-note marking & presence** (keyboard shortcut + clean kind marker + live agent cursor via `SelectionHighlight`) | Stage 2 | Very High (removes main reading-flow friction) | High (`SelectionHighlight` ~70 LOC; syntax/shortcut design next) |
| 3 | **Live `/` explanation + optional floating first-principles bubble** (powered by persistent Pi SDK session) | Stage 3 | Very High (core active-reading differentiator without quiz-gate friction) | Medium (Pi SDK spike passed; bubble UX to design) |
| 4 | **Agent-guided takeaways → conceptual Anki memory system** | Stage 4 & 5 | High (aligns Anki with memorizing what needs memorizing & revisiting what needs revisiting) | Medium (needs Matuschak + card-type design discussion) |

---

## 6. Open Items to Resolve Later
1. **Kind label input & marker:** Keyboard shortcut + visual/storage form (e.g., custom superscript instead of typing `%%kind%%`), plus updating **Kind label** in `GLOSSARY.md`.
2. **Memory system & conceptual Anki card types:** Reviewing Andy Matuschak's note (`z2D1qPwddPktBjpNuwYFVva`, *"Prefer 'memory system' to 'spaced repetition system'"*) and designing card types for memorizing what needs to be memorized and revisiting what needs to be revisited (keeping default FSRS parameters).
