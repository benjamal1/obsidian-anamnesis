# Fileclass property filling in Anamnesis (2026-12-15)

Read-only survey of `~/BJsObsidianVault` (definitions, plugin settings, frontmatter) and `dev/aieduc-testvault/`.

## 1. His system as it is

| Part | Fact |
|---|---|
| Plugin | Fileclass 0.2.15 (mdelobelle, successor to Metadata Menu), in both vaults. |
| Definitions | `03 RESOURCES/Templates/Fileclasses/*.md`, one per class. Test vault copies are identical. |
| Binding | A note lists `fileClass: [global, note, <subtype class>]`. `global` applies to every note anyway. |
| Merge | A field defined in two classes: the later class wins (read in `main.js`). So `atomic` can make `source` required. |
| Field types used | Input, Select, Multi, MultiInput, Date, Number. Select and Multi carry value lists. Only option used: `required`. No plugin defaults. |
| Auto-fill today | His Templater script `Templates/Entry/scripts/entry.js`: picks classes from type and subtype, inserts empty fields, fills `title` (kebab-case), `date`, `note-author`. Not in the test vault. |
| API | `app.plugins.plugins.fileclass.api`: `getSchema`, `allowedValues`, `insertMissing`, `setValue` (rejects invalid values), `validate`. |

### Classes that matter here

| Note | `fileClass` | Fields Anamnesis touches |
|---|---|---|
| Lecture | global, note, class (+ autonotes) | `course`, `term` (required), `source` |
| Paper | global, **note or reading**, paper | `source`, `authors` (required), `published-on` |
| Article | reading, article | `authors` (required) |
| Book | note, book | `source`, `authors` (required), `chapter-number` |
| Video | note, media | `source` URL, `channel`, `release-date`, `media-status` (required) |
| Meeting, seminar | note, meeting or seminar | `speakers`, `context` |
| Atomic | global, note, atomic | `kind` (required, 8 values), `source`, `status` |
| Any | + Anki | `anki-status`: needs-anki, anki-made, anki-mature, needs-annotations, annotations-* |

`note.status` is Multi (draft, needs-review, done, in-progress, blank, needs-anki, reviewed). `reading.status` is Select (to-read, reading, read, abandoned). There is no depth field, and no `course` outside `class`.

### 12-01 audit gaps: none fixed

| Gap | Now |
|---|---|
| No `anki-ids` field; `Anki` not bound to atomic | Same. 25 notes carry `anki-ids` anyway. |
| No kind for people or dates; `documentation` used | Same. Also missing now: `argument` (decided in 4.0). |
| `kind` mostly empty | 13 of 105 atomic notes. |
| `source` optional, free text | Same. |
| New: stale schema comments | `meeting` lists `context`, `meeting-format`; `media` omits `notes-only`. |

## 2. Fill design

Split: **plugin code** fills what it can compute. The **agent** fills what needs reading the text. The **reader** confirms guesses. Each note gets one `processFrontMatter` write with `fileClass` and every field, so Fileclass's insert-on-bind finds nothing missing, then `api.validate({path})`; errors show in the panel. Value lists come live from the API. The plugin ports `entry.js` `bind` logic (no Templater needed).

### Source notes (first open in Anamnesis, or import)

| Field | Who | From | Required |
|---|---|---|---|
| `fileClass`, `type`, `subtype` | Plugin keeps existing. If missing, agent guesses (youtube.com is video, DOI or arXiv is paper); reader confirms | URL, text | yes |
| `title`, `date`, `note-author` | Plugin, `entry.js` rules | file name, today | yes |
| `source` | Plugin if a URL or attachment link exists, else agent | text, attachments | paper, book |
| `authors`, `channel`, `speakers`, `published-on` | Agent, blank when unsure | text | `authors` on paper, book |
| `course`, `term` | Plugin | folder (`Class/EDUC1485` gives `educ1485`) | lecture |
| depth (new) | Plugin default: Guess first in a course folder, else Explain; reader changes | folder | no |
| `anki-status: annotations-inprogress` | Plugin | first Kind label | no |

### Atomic notes (created from an Empty link)

| Field | Who | From |
|---|---|---|
| `fileClass: [global, note, atomic, Anki]` | Plugin | creation |
| `kind` | Plugin parses `%%kind%%`. No label: agent infers, reader confirms before the note is written | Kind label |
| `source` | Plugin: `[[Source#Heading]]` | link position |
| Source sentence | Agent quotes it in the body. No property: too long for frontmatter, and a block ID would mark the source | paragraph |
| `title`, `date`, `note-author: [agent]` | Plugin; adds `me` when the reader edits | creation |
| `status` | Plugin: `draft` while writing, `needs-review` when done. Reader sets `done` | pipeline step |
| `tags` (required) | Plugin copies the source's topic tags | source note |
| `anki-status: needs-anki` | Plugin | creation |

Card tags are not properties. At push the plugin builds `anamnesis::src::<source>` and `anamnesis::kind::<kind>` from `source` and `kind`. Push is blocked until both validate.

### Later updates (AnkiConnect, at most once per Anki day)

| Field | Note | Rule |
|---|---|---|
| `anki-ids` (needs adding to `Anki`) | atomic | `addNotes` return value |
| `anki-status: anki-made` | atomic | after push |
| `anki-status: anki-mature` | atomic | interval of 21 days or more |
| weak flag (proposed `weak` value in `anki-status`) | atomic | 2+ lapses, or last review Again |
| `anki-status: annotations-done` | source | recall card pushed |
| recall grade, 30-day retention, ideas left | source | computed live for the one-line display, not stored, so notes do not change daily |

### When a kind has no fileClass yet

1. Kind not in `atomic.kind` (now `argument`, `fact`): the plugin writes the note with `kind` blank and `status: needs-review`. The panel offers "add `argument` to atomic.md", which runs only after the reader says yes. No cards until it validates.
2. Extra fields per kind: same convention `entry.js` uses for subtypes. If a class named after the kind exists (say `claim.md`), the plugin appends it to `fileClass`. If not, the note gets the `atomic` fields only. Nothing breaks.

### Definition changes this needs

`atomic.md`: add `argument` (and `fact` if kept); add required `source`. `Anki.md`: add `anki-ids` (MultiInput) and `weak`. A depth field somewhere (question 2).

## 3. Questions only Benjamin can answer

1. **Which source fields do you use?** `date-watched`, `release-date` and `rating` are often empty. Should Anamnesis fill them or leave them alone?
2. **Is depth a property?** A property is visible per note and filterable in Bases. A folder-based plugin setting keeps frontmatter shorter.
3. **Do fileClass definitions ship with the plugin, like the skills?** If yes, the plugin installs them only when missing. Separately: may the plugin add values to your `atomic.md` and `Anki.md` after you confirm in the panel?
4. **Is a paper `type: note` or `type: reading`?** Both exist (`SternHalamish2023FreeRecallADHD` is note, `EpistemicLaundering` is reading). Their `status` lists differ.
5. **Stats in frontmatter or live only?** Stored values make Bases tables possible but rewrite notes daily, which shows up in git and sync.
