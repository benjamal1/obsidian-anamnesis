# aieduc-testvault

Test vault for the `aieduc-annotate` plugin. The notes are copies from `~/BJsObsidianVault`, committed so tests do not break when the real vault changes. Open this folder in Obsidian with "Open folder as vault".


| Path | What |
|---|---|
| `ImageProcessingCV/` | FPCV01 to FPCV03. FPCV01 has a colored-highlight test line. FPCV03 is the input to `dev/examples/exemplar-1`. |
| `EDUC1485/` | Winner 1980 and the 13 project source notes |
| `Papers/` | Berry, Epistemic Laundering, and EgoXperience |
| `Meetings/` | Andrew Beam SIBMI seminar and the Coulombe and Surgical Informatics lab meetings |
| `Templates/` | Fileclass definitions |
| `Attachments/` | Slides, figures, and the Roddan 2024 PDF |
| `Atomic Notes/` | Notes generated during a test or demo |

Plugins: `aieduc-annotate`, `fileclass`, `image-kit`. Only `fileclass` settings are committed. Plugin code is installed by the reset script and gitignored.

Reset: `obsidian-plugin/scripts/reset-testvault.sh`. It restores this folder to its committed state and reinstalls the plugins. Commit any change to the test notes before you run it, or the reset deletes the change.

To change the test notes, copy them in from the real vault, check `git diff`, and commit.
