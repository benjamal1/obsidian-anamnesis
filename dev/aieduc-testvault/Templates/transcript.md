---
extends: role
fields:
  - name: status
    id: transcript_status
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-process
        "2": processed
    path: ""
---

# transcript
