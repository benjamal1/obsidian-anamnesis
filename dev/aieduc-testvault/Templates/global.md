---
fields:
  - name: title
    id: entry_title
    type: Input
    options:
      required: true
    path: ""
  - name: date
    id: entry_date
    type: Date
    options:
      required: true
    path: ""
  - name: type
    id: entry_type
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": note
        "2": reading
        "3": transcript
        "4": log
        "5": action
      required: true
    path: ""
  - name: note-author
    id: eMSV1d
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": me
        "2": agent
        "3": obsidian-web-clipper
        "4": pdf-extract-agent
        "5": autonotes
      required: true
    path: ""
---
