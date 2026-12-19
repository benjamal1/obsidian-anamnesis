---
fields:
  - name: type
    id: action_type
    type: Select
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        "1": action
    path: ""
  - name: subtype
    id: action_subtype
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": todo
        "2": event
        "3": shopping-list
        "4": reading-list
      required: true
    path: ""
---

# action
