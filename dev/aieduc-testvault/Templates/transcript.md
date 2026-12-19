---
fields:
  - name: "subtype"
    id: "transcript_subtype"
    type: "Select"
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        1: "youtube"
        2: "class"
        3: "meeting"
        4: "seminar"
    path: ""
  - name: "status"
    id: "transcript_status"
    type: "Select"
    options:
      sourceType: ValuesList
      valuesList:
        1: "to-process"
        2: "processed"
    path: ""
---

# transcript
