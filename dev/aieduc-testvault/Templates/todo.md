---
fields:
  - name: "subtype"
    id: "todo_subtype"
    type: "Select"
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        1: "todo"
    path: ""
  - name: "due-on"
    id: "todo_due_on"
    type: "Date"
    options:
      required: true
    path: ""
  - name: "status"
    id: "todo_status"
    type: "Select"
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        1: "not-started"
        2: "planned"
        3: "in-progress"
        4: "completed"
        5: "abandoned"
    path: ""
  - name: "completed-on"
    id: "todo_completed_on"
    type: "Date"
    options: {}
    path: ""
---

# todo
