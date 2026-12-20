---
extends: role
icon: book
fields:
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
---

# reading
