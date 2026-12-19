---
fields:
  - name: subtype
    id: reading_subtype
    type: Select
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        "1": book
        "2": paper
        "3": article
        "4": webpage
    path: ""
  - name: status
    id: reading_status
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-read
        "2": reading
        "3": read
        "4": abandoned
    path: ""
  - name: source
    id: 1iz4MP
    type: MultiInput
    options:
      required: true
    path: ""
icon: book
extends:
baseFile:
baseView:
newNotes:
relatedViews:
fileClassNotesFolder:
fileClassNoteTemplate:
mapWithTag: false
tagNames:
filesPaths:
bookmarksGroups:
excludes:
---

# reading
