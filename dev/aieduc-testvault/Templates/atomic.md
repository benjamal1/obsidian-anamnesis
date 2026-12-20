---
extends: note
fields:
  - name: kind
    id: atomic_kind
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": definition
        "2": claim
        "3": procedure
        "4": comparison
        "5": example
        "6": formula
        "7": diagram
        "8": question
        "9": argument
        "10": person
        "11": thoughts
      required: true
    path: ""
---

# atomic
