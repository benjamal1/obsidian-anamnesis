# Active-reading annotation

The language of the pipeline that turns a **Source note** into **Atomic notes** and Anki cards through the reader's own **Annotations**.

## Language

**Source note**:
A vault note holding material the reader wants to learn from, such as a lecture, reading, or video transcript.
_Avoid_: input, document

**Annotation**:
A mark the reader adds to a **Source note** while reading, to record a judgment about a passage.
_Avoid_: markup, tag

**Highlight**:
An **Annotation** that marks a passage's role with a color, as a step toward **Atomic notes** and cards rather than something to reread.
_Avoid_: emphasis, underline

**Claim highlight**:
A **Highlight** on a statement the author asks the reader to accept.
_Avoid_: main idea, argument

**Reader footnote**:
An **Annotation** holding the reader's own thought about a passage, written as a Markdown footnote.
_Avoid_: comment, margin note, in my words

**Empty link**:
A wikilink in a **Source note** whose target note does not exist yet; it marks a phrase the reader wants as an **Atomic note**.
_Avoid_: hyperlink, unresolved link, stub

**Concept name**:
The vault-style name an **Empty link** gets when renamed, with the reader's original words kept as the link's display text.
_Avoid_: title, alias

**Atomic note**:
A note holding one idea that can be understood without its **Source note**, created from an **Empty link**.
_Avoid_: card, term note
