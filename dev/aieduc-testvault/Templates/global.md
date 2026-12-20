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
  - name: source
    id: global_source
    type: MultiInput
    options: {}
    path: ""
---
