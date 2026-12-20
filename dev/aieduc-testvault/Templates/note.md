---
fields:
  - name: subtype
    id: note_subtype
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": class
        "2": meeting
        "3": seminar
        "4": youtube
        "5": paper
        "6": book
        "7": atomic
        "8": synthesis
        "9": working
        "10": reference
        "11": index
        "12": quick-research
        "13": braindump
        "14": output
        "15": raw
        "16": podcast
      required: true
    path: ""
  - name: source
    id: note_source
    type: MultiInput
    options: {}
    path: ""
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
