# Anki tools survey for Anamnesis

Checked 2026-12-19. GitHub release dates shown without a year are from 2026 [INFERENCE: GitHub leaves out the year for the current year].

## 1. Summary table

| Tool | What it does | Purposes (M / R / S) | Picks content automatically? | Obsidian + AnkiConnect? | Maintained? (last release) | URL |
|---|---|---|---|---|---|---|
| Anki Flashcard Sync Pro (anki-cloze-sync-pro) | Syncs Q/A, code, multiple choice, image occlusion and cloze cards written inside `<!-- Anki_START -->` blocks | M | No. Only syncs blocks you mark | Yes, desktop only | Yes. 1.7.1, about Nov 2026, 41 downloads | https://community.obsidian.md/plugins/anki-cloze-sync-pro |
| Ankinize | Self-hosted Anki sync server with a REST API and TypeScript SDK | None (infrastructure) | No | Not Obsidian. Replaces the AnkiWeb sync target, so no AnkiConnect needed | Active (docs live, no version shown) | https://ankinize.com/docs |
| Incremento | Anki add-on for SuperMemo-style incremental reading: PDF/EPUB/video/web topics, extracts, priorities, knowledge tree, MCP server | M, R | Partly. Priorities and a session mix pick what comes back. No AI choice of cards | Anki only (has its own MCP, not AnkiConnect) | Yes. AnkiWeb updated 2026-12-08 | https://ankiweb.net/shared/info/1013949798 |
| Yanki | Syncs whole folders. One Markdown note = one Anki note, folder = deck | M | No | Yes. Needs AnkiConnect 26.11.15.0+ | Yes. 1.14.5, 7 Dec 2026 | https://github.com/kitschpatrol/yanki-obsidian |
| Simple Anki Sync | Syncs Markdown tables as Basic cards. Each card has a deep link back to the note row | M (R via backlink) | No | Yes | Yes. 1.7.1, 3 Nov 2026 | https://github.com/lukmay/simple-anki-sync |
| "Anki Sync Simple" | Name from the Gemini summary | n/a | n/a | n/a | No tool with this name found. Probably means Simple Anki Sync | n/a |
| Obsidian_to_Anki | Regex and START/END block sync | M | No | Yes, but broken by the Oct 2026 AnkiConnect update | No. 3.6.0, 24 Jan 2024 | https://github.com/ObsidianToAnki/Obsidian_to_Anki |
| Dynamic Cards | Anki add-on. An LLM (Mistral or Gemini) rewords a card each review | M (pushes toward meaning, not wording) | No | Anki only | Yes. AnkiWeb updated 2026-08-13 | https://ankiweb.net/shared/info/1902186394 |
| AnkiConnect | Local HTTP API into Anki desktop | Infrastructure | No | Yes. Every sync plugin here uses it | Yes. AnkiWeb updated 2026-12-08 | https://ankiweb.net/shared/info/2055492159 |
| Obsidian Spaced Repetition | Flashcards and whole-note review inside Obsidian (FSRS or SM-2) | M, R | No | Obsidian only. Does not use Anki | Yes. 1.15.4, 14 Jun 2026 | https://github.com/st3v3nmw/obsidian-spaced-repetition |
| Ankinator | LLM writes cards from a note, selection or several files and sends them through AnkiConnect | M | Writes yes, picks no. You choose the notes and the card count | Yes, desktop | Yes. 1.0.2, 2026-10-24 per TechLog Lab | https://github.com/theshanto/ankinator |
| Auto Anki | LLM (OpenAI or Claude) writes Anki notes, you tick which to keep, then export | M | Writes yes, picks no | Yes, desktop | Active (2026 docs, Obsidian 1.13.1+). Release date not checked | https://github.com/cadrianxyz/obsidian-auto-anki |
| Cardsmith | LLM writes cards into a block in the note for the SR plugin, with Anki file export | M | Writes yes. Pro "synced folders" flags notes that changed | Exports an Anki import file, no AnkiConnect | Active 2026. Release date not checked | https://github.com/mira-forge/cardsmith |
| Qard | Study workspace in Obsidian. AI drafts cards, practice tests, course maps | M, partly S (tests, guided learning) | Partly. "AI chooses how many cards the material needs" | Obsidian only. Imports and exports .apkg | Yes. 0.6.6, "last month" | https://community.obsidian.md/plugins/qard |
| ObsidianKi | CLI. Samples notes from the vault and turns them into cards in Anki | M | Yes, by heuristics: notes older than N days, weighted by tags and processing history | Yes (Obsidian CLI or Local REST API, plus AnkiConnect) | Release date not checked | https://github.com/ccmdi/obsidianki |
| Orbit (Matuschak) | Prompts embedded in web pages, with email review | M (docs mention reflection as future work) | No | No | Web docs live. Release date not checked | https://docs.withorbit.com/ |
| Memory Machines (research) | Study: can LLMs turn reader highlights into lasting prompts? Includes a dataset and a judge | M | Yes. Highlights pick the target, the LLM writes the prompt | n/a | Report Apr 2026, code on GitHub | https://memory-machines.com/report |

## 2. Per-tool notes

### Anki Flashcard Sync Pro
- Forked from joeyyu123/obsidian-anki-cloze-sync and extended "with AI assistance". https://community.obsidian.md/plugins/anki-cloze-sync-pro
- Cards outside `Anki_START`/`Anki_END` blocks are ignored. It writes an `<!-- Anki-ID: ... -->` line after the block. (same URL)
- Five card types: Q/A, code practice, single and multiple choice, image occlusion, native cloze. (same URL)
- Deleting a card in Markdown pauses it in Anki by default and keeps its history. Permanent delete needs confirmation. (same URL)
- No content selection and no AI generation. Version 1.7.1, one release, 41 downloads, desktop only. (same URL)

### Ankinize
- A sync server for Anki with a REST API on the same collection. https://ankinize.com/docs
- A note added through the API shows up in Anki on its next sync. A write during a sync gets `423 Locked` with a retry header. (same URL)
- Publishes agent skills and an OpenAPI document for AI agents. (same URL)
- It replaces AnkiWeb as the sync target in Anki preferences. That is a big change to how the user syncs. (same URL)
- Nothing about choosing or generating cards.

### Incremento
- Brings SuperMemo-style incremental reading into Anki. PDFs, EPUBs, video and web pages become "topic cards" mixed with normal cards. https://github.com/BaskovicP/Incremento
- Has priorities, so important material comes back sooner, plus a knowledge tree and an extract-to-card workflow. https://ankiweb.net/shared/info/1013949798
- An opt-in local MCP endpoint (97 tools) lets Claude or Codex search, read and create cards. https://github.com/BaskovicP/Incremento
- Sessions use a filtered deck. Cards are not moved for good (author reply in AnkiWeb reviews). https://ankiweb.net/shared/info/1013949798
- Gemini's claim is confirmed: it is an Anki incremental reading add-on. Topic cards fit the Revisit purpose. Choosing what to extract is still manual.

### Yanki
- One Obsidian note = one Anki note. The parent folder = the deck. Markdown structure sets the note type. https://github.com/kitschpatrol/yanki-obsidian
- Supports only Anki's Basic, Basic (and reversed card with extra), Basic (type in the answer) and Cloze note types. (same URL)
- Turns `[[WikiLinks]]` into `obsidian://` deep links, so you can jump from a card back to the note. (same URL)
- Removing a folder from the watched list deletes its notes from Anki, review history included (TechLog Lab's summary of the README warning). https://techloglab.com/blog/obsidian-anki-renkei/
- 1.14.5 (7 Dec) fixed extra AnkiWeb resyncs. Needs AnkiConnect 26.11.15.0+. https://github.com/kitschpatrol/yanki-obsidian/releases
- Gemini's claim is confirmed.

### Simple Anki Sync
- Cards are minimal Markdown tables. The deck comes from an `#anki/Deck/Subdeck` tag. https://github.com/lukmay/simple-anki-sync
- "Precise backlinks": each card has a URL that opens Obsidian at the exact card row. (same URL)
- Deleting a row deletes the Anki card on the next sync. An "Unsync current file" command exists. (same URL)
- 1.7.0 added a configurable note type, which must have Front and Back fields. 1.7.1 is dated 3 Nov. https://github.com/lukmay/simple-anki-sync/releases
- The Gemini name "Anki Sync Simple" matches nothing I found. This plugin is the likely match.

### Obsidian_to_Anki
- The last release is 3.6.0, dated 24 Jan 2024. https://github.com/ObsidianToAnki/Obsidian_to_Anki/releases
- AnkiWeb reviews from 2026-10-12 and 13 say the AnkiConnect update "made Obsidian-to-Anki stop working" and broke it with a tags schema error. https://ankiweb.net/shared/info/2055492159
- Workaround from issues #696 and #697: put a non-empty `FILE TAGS:` line at the top of each file (TechLog Lab summary). https://techloglab.com/blog/obsidian-anki-renkei/
- Gemini's claim that it exists is confirmed. It is not a good base.

### Dynamic Cards
- An LLM "slightly change[s] the content of your cards each time you review them" so you stop memorizing the wording. https://github.com/Petronian/dynamic-cards
- Uses only Mistral AI or Google Gemini keys. Default is 3 stored rewordings per card. (same URL)
- Works with Basic, Cloze and note types whose question is in the first field. (same URL)
- Not the same as "Anki AI Dynamic Cards Add-on", which makes example sentences. https://ankiweb.net/shared/info/1902186394
- Gemini's claim is confirmed. It does not pick content.

### AnkiConnect
- AnkiWeb code 2055492159, updated 2026-12-08. https://ankiweb.net/shared/info/2055492159
- Its sourcehut page now says the project moved back to GitHub because of SourceHut's terms. https://git.sr.ht/~foosoft/anki-connect/blob/master/README.md
- The October 2026 releases changed validation and added a v1 API (for example `scheduling.repositionNewCards`). Many reviews report breakage in Obsidian_to_Anki and Yanki. https://ankiweb.net/shared/info/2055492159
- Gemini's claim is confirmed. Anamnesis already depends on it, so pin and test against its version.

### Obsidian Spaced Repetition
- Reviews flashcards and whole notes using FSRS or SM-2. https://github.com/st3v3nmw/obsidian-spaced-repetition
- Note review: tag a note `#review`. It joins a Note Review Queue. After reading, you rate it Easy, Good or Hard "depend[ing] on how well you comprehend the material". https://raw.githubusercontent.com/st3v3nmw/obsidian-spaced-repetition/master/docs/docs/en/notes.md
- You can have several review decks with different tags. (same URL)
- Latest release 1.15.4, 14 Jun. https://github.com/st3v3nmw/obsidian-spaced-repetition/releases
- Gemini's claim is confirmed. It is the only tool found with built-in note-level Revisit.

### Ankinator
- Note or selection or several files → LLM → cards → AnkiConnect. https://github.com/theshanto/ankinator
- Works with a local LLM (Ollama) or cloud providers. You set the card count and there is a total limit. (same URL)
- Retries uncertain sends without generating again. (same URL)
- Version 1.0.2, 128 downloads, desktop only. https://community.obsidian.md/plugins/ankinator
- The user still decides which notes to use.

### Auto Anki
- Commands generate cards from the current file or highlighted text. Steps: Generate, Review (tick to keep), Export to a deck. https://github.com/cadrianxyz/obsidian-auto-anki
- OpenAI or Claude API key. Only adds notes and never edits existing ones. (same URL)
- Needs Anki and AnkiConnect, desktop only. (same URL)

### Cardsmith
- Generates cards into a marked block, and nothing is saved until you approve. https://github.com/mira-forge/cardsmith
- Keeps SR review history for cards whose question stays the same. (same URL)
- Pro "synced folders" finds notes that changed since their cards were made. (same URL)
- Exports an Anki import file, with no AnkiConnect. Paid Pro tier. Code written by AI agents. (same URL)

### Qard
- AI drafts cards from notes and PDFs. "AI chooses how many cards the material needs." https://community.obsidian.md/plugins/qard
- Has practice tests, course topic maps, guided lessons, and "Needs fixing" repair for often-forgotten cards. (same URL)
- Target retention and new-card limits per deck. Fits FSRS after 400 ratings. (same URL)
- Imports and exports .apkg, but reviews happen inside Obsidian. (same URL)

### ObsidianKi
- In standard mode it finds notes older than `days_old`, weights them by tags and processing history, then generates cards. https://raw.githubusercontent.com/ccmdi/obsidianki/master/docs/how-it-works.md
- Settings include `sampling_mode: weighted`, `density_bias_strength` (avoids notes that were processed too often), `approve_notes`, `approve_cards`, and embedding dedup `vector_threshold 0.7`. https://github.com/ccmdi/obsidianki
- It is the only tool found that picks which notes to card, and it does so by heuristics.

### Orbit and Matuschak's notes
- Orbit embeds `<orbit-prompt>` tags in web pages. "The current prompt type is meant for memory practice." Reflection is listed as a possible extension. https://docs.withorbit.com/
- "Choosing reinforcement targets and writing prompts for those targets are two separate problems". Choosing is harder for LLMs. A highlighter "mostly does the job". https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq
- Models write better prompts from personal notes that already distilled what you care about. (same URL)
- With enough samples a good prompt often appears. Generating and then filtering is one approach. https://notes.andymatuschak.org/zH8aesAjdej6KjCrPA8cAMi
- "Salience prompts" aim to make an idea come to mind when a relevant situation arises. With them, "the scheduling is probably all wrong" in an SRS. https://notes.andymatuschak.org/zF8pCkzLVarNsaFyBxF9Aib
- His personal system scans Markdown for embedded `Q.`/`A.` and cloze prompts and syncs them to Anki. A prompt's identity is a hash of its text. https://notes.andymatuschak.org/My_implementation_of_a_personal_mnemonic_medium

### Memory Machines (Kirkby and Matuschak, April 2026)
- 42 experienced users: readers agreed on what to keep only 39% of the time. A one-size deck would make the average reader delete over a third of prompts. https://memory-machines.com/report
- Intersecting a reader's highlights with interests mapped in advance cut unwanted prompts in half. (same URL)
- Models rarely miss the target (T0 about 10%). The main failure is construction: the prompt looks fine but drifts in review. The best model (GPT-5.2) was 64% usable. (same URL)
- An LLM judge given labeled examples from the same passage raised precision from 56% to 78%. Rubric items like "lacks context" are easy for models to catch. "Wordy" and "many valid answers" are hard. (same URL)
- The dataset `laddermedia/srs-prompts` (about 1,500 rated prompts) and the code are public. https://github.com/laddermedia/memory-machines

### Other research (2023 to 2025)
- An et al., arXiv 2507.05629 (2025): LLM-written multiple-choice retrieval questions raised retention to 89% vs 73% in two data science courses. Authors say instructors must still check the questions. https://arxiv.org/abs/2507.05629
- Anki Tagger (JMIR 2023): mapped existing AnKing cards to curriculum learning questions. This is relevance selection, not writing. Only the search snippet was read. https://jopm.jmir.org/2023/1/e48780

## 3. Could Anamnesis reuse it instead of building?

| Tool | Verdict |
|---|---|
| AnkiConnect | **Keep using.** It is the only practical bridge. Test against the October 2026+ API, which broke other plugins. |
| Yanki | **No as a plugin.** One note = one card and folder = deck do not fit an Atomic-note vault, and unwatching a folder deletes history. **Borrow** the `obsidian://` deep-link idea. Its TS library (https://github.com/kitschpatrol/yanki) may be reusable for the sync layer [INFERENCE, not inspected]. |
| Simple Anki Sync | **No.** The table format does not fit. **Borrow** the "open the exact source row" backlink. That is the core of a Revisit card. |
| Anki Flashcard Sync Pro | **No.** Manual blocks are the opposite of a lighter wrap-up. **Borrow** "pause, don't delete" when a card leaves the note. |
| Obsidian_to_Anki | **No.** Unmaintained and broken with current AnkiConnect. |
| Ankinize | **Not now.** It changes where the user syncs. It does not help with selection. |
| Incremento | **Not as Anamnesis's core** (it lives in Anki, not Obsidian). **Possible companion** for Revisit if Benjamin reads PDFs in Anki. Its priority idea is worth copying. |
| Dynamic Cards | **Yes, as an optional add-on** for Memorize cards. No build needed. It needs a Mistral or Gemini key. |
| Obsidian Spaced Repetition | **Maybe for Revisit only.** `#review` note scheduling already does "look at this note again". It reviews in Obsidian, not Anki. Otherwise copy the pattern: a Revisit card = note title + link + an Easy/Good/Hard choice. |
| Ankinator / Auto Anki / Cardsmith | **No.** They write cards from whatever note you give them. None uses your marks, chat questions or note kind. **Borrow** Auto Anki's tick-to-keep and Cardsmith's "keep history when the question is unchanged". |
| Qard | **No.** It is a separate study app inside Obsidian. Its "Needs fixing" repair loop is a good idea for the card gate. |
| ObsidianKi | **No, but borrow its selector.** Weighting by tags, age and how often a note was processed is a cheap first-pass ranker. |
| Orbit | **No.** It is a web medium. Use its writing guidance (https://andymatuschak.org/prompts). |
| Memory Machines | **Reuse the method, not code.** Treat Benjamin's marks as highlights, which is the strongest selection signal found. Let the agent write. Use the srs-prompts rubric and grounded judging for the card gate. |

**Bottom line:** no existing tool decides which Atomic notes deserve cards from reader marks. The evidence (Matuschak's notes; Memory Machines) suggests the marks already do most of the selection. The agent's hard job is writing cards that last, not choosing them [INFERENCE from those sources].

## 4. FSRS settings for non-memorization decks

What primary sources say:
- **Parameters and desired retention are set per preset**, and the manual says you "can create multiple presets with different settings". Recent Anki also allows different desired retention for decks within one preset. https://docs.ankiweb.net/deck-options.html
- **Allowed range:** 0.70 to 0.99 since Anki 23.10.1. The FSRS tutorial calls "80-95%" reasonable and "90%" fine for most people. https://github.com/open-spaced-repetition/fsrs4anki/blob/main/docs/tutorial.md
- **Below the computed minimum is "not recommended"** because more forgetting means more total study. This was the "Compute minimum recommended retention" feature, removed in 25.07. https://docs.ankiweb.net/deck-options.html
- **Going below 0.70** is not supported. The FSRS maintainer suggests a filtered deck with `prop:r<0.7` instead. https://github.com/open-spaced-repetition/fsrs4anki/issues/718
- **Optimizing:** the docs say to optimize about monthly. They recommend separate presets for material that differs a lot. Parameters are learned from the review history of decks on that preset. https://docs.ankiweb.net/faqs/frequently-asked-questions-about-fsrs and https://docs.ankiweb.net/deck-options.html
- **Grades must mean recall.** "FSRS can adapt to almost any habit, except for one: pressing 'Hard' instead of 'Again' when you forget." Using only Again and Good is fine. https://docs.ankiweb.net/deck-options.html and https://docs.ankiweb.net/faqs/frequently-asked-questions-about-fsrs

The Gemini claims, checked:

| Claim | Status |
|---|---|
| Separate preset for idea decks | **Supported.** Presets isolate parameters and retention. |
| Desired retention 0.70 to 0.75 | **Allowed** (0.70 is the floor) but **not recommended** for memory work by any primary source. For Revisit, where forgetting is not a failure, a low value is a reasonable choice [INFERENCE]. |
| Do not optimize parameters | **Contradicts the docs** for normal decks. It only holds if that preset's grades no longer mean recall. Then optimizing would fit noise [INFERENCE]. Benjamin already uses default parameters. Keeping Revisit and Synthesize on their own preset keeps those grades out of the Memorize parameters. |
| Buttons as an interest signal | **No primary source found.** It conflicts with FSRS's assumption that the buttons rate recall. Obsidian SR's note review uses Easy/Good/Hard for comprehension, not interest. https://raw.githubusercontent.com/st3v3nmw/obsidian-spaced-repetition/master/docs/docs/en/notes.md |

Suggested setup [INFERENCE from the sources above]:
- **Memorize preset:** FSRS default parameters, desired retention 0.90, optimize once there are enough reviews.
- **Revisit / Synthesize preset:** its own preset, desired retention about 0.70 to 0.80, no optimizing.
- **Interest signal:** for "not interested", use suspend, a flag or a tag (readable through AnkiConnect) rather than a grade button.

## Claims I could not confirm
- "Anki Sync Simple": no such tool found.
- "Do not optimize" and "buttons as interest signal": no primary source; both conflict with the Anki docs as noted above.
- Release dates for Orbit, Auto Anki, Cardsmith and ObsidianKi were not checked.
- The Ankinator date (2026-10-24) comes from TechLog Lab, not the listing page, which says "2 months ago".
- Anki Tagger: I read only the search snippet.