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
The fixed set of **Annotations** the reader uses: the **Empty link** with its **Kind label**, and the **Reader footnote**. Claims and arguments are marked as **Empty links** with their own **Kind label**, not as highlights.
_Avoid_: legend, color scheme

**Reader footnote**:
An **Annotation** holding the reader's own thought about a passage, written as a Markdown footnote.
_Avoid_: comment, margin note, in my words

**Empty link**:
A wikilink in a **Source note** whose target note does not exist yet; it marks a phrase the reader wants as an **Atomic note**.
_Avoid_: hyperlink, unresolved link, stub

**Kind label**:
An Obsidian comment placed right after an **Empty link** that names the kind of idea the linked note will hold, as in `[[term]]%%definition%%`.
_Avoid_: tag, category, type

**Concept name**:
The vault-style name an **Empty link** gets when renamed, with the reader's original words kept as the link's display text.
_Avoid_: title, alias

**Atomic note**:
A note holding one idea that can be understood without its **Source note**, created from an **Empty link**.
_Avoid_: card, term note

**Fill properties**:
The reader's command that gives a new note its type, subtype, and **Class stack**, then fills the properties the note supports.
_Avoid_: classify, auto-tag

**Class stack**:
The ordered Fileclasses one note carries: global, then its **Type class**, then its **Subtype class** if one exists.
_Avoid_: chain, binding

**Type class**:
The Fileclass named after a note's type (note, transcript, or reading). It owns the subtype choices for that type.
_Avoid_: parent class

**Subtype class**:
The Fileclass for a note's subtype, when one exists. It adds only that subtype's own fields.
_Avoid_: child class

**Field conflict**:
Two classes that can sit in one **Class stack** defining the same field. Classes that never share a stack can reuse a field name.
_Avoid_: duplicate field, overlap

**Rule**:
One behavior the agent carries out in response to one kind of reader action in a note, such as making an **Empty link** or asking a question.
_Avoid_: trigger, automation, feature
