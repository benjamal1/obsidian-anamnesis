---
extends: role
fields:
  - name: status
    id: note_status
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": draft
        "2": needs-review
        "3": done
        "4": in-progress
        "5": blank
        "6": needs-anki
        "7": reviewed
    path: ""
  - name: tags
    id: qnM4nl
    type: MultiInput
    options:
      required: true
    path: ""
---

# note
