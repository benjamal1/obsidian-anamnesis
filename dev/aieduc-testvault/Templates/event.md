---
fields:
  - name: "subtype"
    id: "event_subtype"
    type: "Select"
    options:
      required: true
      sourceType: ValuesList
      valuesList:
        1: "event"
    path: ""
  - name: "starts-on"
    id: "event_starts_on"
    type: "Date"
    options:
      required: true
    path: ""
  - name: "ends-on"
    id: "event_ends_on"
    type: "Date"
    options:
      required: true
    path: ""
  - name: "location"
    id: "event_location"
    type: "Input"
    options: {}
    path: ""
  - name: "participants"
    id: "event_participants"
    type: "MultiInput"
    options: {}
    path: ""
---

# event
