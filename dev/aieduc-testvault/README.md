# aieduc-testvault

Test vault for the `aieduc-annotate` plugin. The notes are copies from `~/BJsObsidianVault`, committed so tests do not break when the real vault changes. Open this folder in Obsidian with "Open folder as vault".

| Path | What |
|---|---|
| `02 AREAS/Courses/ImageProcessingCVNotes/` | FPCV01 to FPCV03. FPCV01 has a colored-highlight test line. FPCV03 is the input to `dev/examples/exemplar-1`. |
| `03 RESOURCES/RawFilesAttachments/FPCV/` | Slide images those notes embed |
| `03 RESOURCES/Templates/Fileclasses/` | Fileclass definitions (`atomic`, `global` and others) |
| `02 AREAS/Class/EDUC1485/FinalProject/Sources/` | The 13 project source notes (video and podcast summaries), for manual co-reader demos |
| `02 AREAS/Class/EDUC1485/Readings/md/` | Winner 1980, a highlighted class reading |
| `03 RESOURCES/Reading/` | Berry (essay), Epistemic Laundering (agent-written reading note) and EgoXperience (full-text arXiv paper with equations and HTML tables; figures in `RawFilesAttachments/EgoXperience/`) |
| `03 RESOURCES/RawFilesAttachments/Roddan2024-CalibrationJitterAugmentation.pdf` | A 10-page journal PDF (Healthcare Technology Letters, 2024) for a possible PDF-annotation feature. No highlights or comments yet, only link annotations. |
| `03 RESOURCES/AutoNotes/03-Notes/` | Autonotes: Andrew Beam SIBMI seminar (Jul 22), Coulombe Lab and Surgical Informatics Lab meetings (Nov 18) |

Plugins: `aieduc-annotate`, `fileclass`, `image-kit`. Only `fileclass` settings are committed. Plugin code is installed by the reset script and gitignored.

Reset: `obsidian-plugin/scripts/reset-testvault.sh`. It restores this folder to its committed state and reinstalls the plugins. Commit any change to the test notes before you run it, or the reset deletes the change.

To change the test notes, copy them in from the real vault, check `git diff`, and commit.
