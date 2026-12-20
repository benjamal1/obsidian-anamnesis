# Active-reading annotation

The language of the pipeline that turns a **Source note** into **Atomic notes** and Anki cards through the reader's own **Annotations**.

## Language

**Source note**:
A vault note holding material the reader wants to learn from, such as a lecture, reading, or video transcript.
_Avoid_: input, document

**Annotation**:
A mark the reader adds to a **Source note** while reading, to record a judgment about a passage.
_Avoid_: markup, tag

**Annotation key**:
The fixed set of **Annotations** the reader uses: the **Empty link** with its **Kind label**, the **Question highlight**, and the **Reader footnote**. Claims and arguments are marked as **Empty links** with their own **Kind label**, not as highlights.
_Avoid_: legend, color scheme

**Reader footnote**:
An **Annotation** holding the reader's own thought about a passage, written as a Markdown footnote.
_Avoid_: comment, margin note, in my words

**Empty link**:
A wikilink in a **Source note** whose target note does not exist yet; it marks a phrase the reader wants as an **Atomic note**.
_Avoid_: hyperlink, unresolved link, stub

**Kind label**:
The kind of idea an **Empty link**'s note will hold, such as definition, claim, question, or thoughts. The reader picks it for the link. Every link to an **Atomic note** shows its kind as a small superscript; a link the reader has deferred shows none.
_Avoid_: tag, category, type

**Question highlight**:
An **Annotation** on a passage the reader asked the agent about. It opens a **Chat session**.
_Avoid_: query, comment

**Chat session**:
A conversation with the agent about one **Question highlight**, in its own window. It lasts until the reader exits it or closes the note's tab. The reader keeps what matters by saving it as an **Atomic note**; anything not saved ends with the session.
_Avoid_: thread, popup, explanation view

**Teaching command**:
A command typed inside a **Chat session** that changes how the agent teaches the passage, such as asking for an example or a quiz. It never acts on the note itself.
_Avoid_: slash command, tool

**Standalone title**:
An **Atomic note**'s title that tells what the note is about and why it matters, seen alone in a file list, a backlink, or an Anki card. It adds a field or the work's short title only when the bare subject could belong elsewhere.
_Avoid_: concept name, heading

**Concept name**:
The filename the plugin builds from an Atomic note's **Standalone title** by fixed rules. The link points at it and keeps the reader's original words as its display text.
_Avoid_: title, alias

**Atomic note**:
A note holding one idea that can be understood without its **Source note**, created from an **Empty link** or saved from a **Chat session**. It starts empty and stays empty until the reader opens it; then the reader writes it, or has the agent write it. A formula or diagram note is the exception: it starts with its formula or image and the **Tutor**'s explanation, for the reader to edit.
_Avoid_: card, term note

**Fill properties**:
The reader's command that gives a new note its **Role class** and **Family classes**, then fills the properties the note supports.
_Avoid_: classify, auto-tag

**Class stack**:
The ordered Fileclasses one note carries: global, then its **Role class**, then its **Family classes**.
_Avoid_: chain, binding

**Role class**:
A Fileclass that says what a note is, such as reading, transcript, note, or atomic. Every note has exactly one.
_Avoid_: type, subtype, kind

**Family class**:
A Fileclass that says what a note belongs to, such as a class, a paper, or a YouTube video. A note has zero or more.
_Avoid_: subtype, tag

**Material**:
The **Family classes** for what a note comes from: publications, talks, and media.
_Avoid_: source type, medium

**Group**:
The **Family classes** for what a note is for: a class, a lab, or a project.
_Avoid_: affiliation, area

**Collection**:
All notes that share a **Family class** and its value, such as every note for the course EDUC1485. It needs no note of its own; the reader sees it only through a Base they make.
_Avoid_: object, hub, group

**Field conflict**:
Two classes that can sit in one **Class stack** defining the same field. Classes that never share a stack can reuse a field name.
_Avoid_: duplicate field, overlap

**Rule**:
One behavior the agent carries out in response to one kind of reader action in a note, such as making an **Empty link** or asking a question.
_Avoid_: trigger, automation, feature

**Subagent**:
One of the agent's roles, each with its own instructions: the **Tutor** explains passages, formulas, and diagrams, the **Librarian** classifies, titles, and fills properties, and the **Card writer** writes Anki cards and reading recall lists. (**Connection finder** is deferred for now.)
_Avoid_: skill, anamnesis-* skill

**Memorize card**:
An Anamnesis card for recalling something exactly, such as a definition, a claim, or a formula. Its grade means "I recalled it". It lives in `Anamnesis::<course>` with Anki's normal settings.
_Avoid_: basic card, fact card

**Revisit card**:
An Anamnesis card that brings an idea back to think with: an example to extend, an open question, a reaction, or a reading's next-day recall. Its grade is a reminder, not a recall score, so it has its own subdeck and settings.
_Avoid_: synthesize card, recall card, interest card

**Weak card**:
An Anamnesis card the reader has forgotten at least twice after learning it. A single miss does not make a card weak. Anamnesis offers one new card on the same idea from another angle, once per weak card.
_Avoid_: leech, failed card
