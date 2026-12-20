---
extends: material
fields:
  - name: media-status
    id: KSHI60
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-watch
        "2": watching
        "3": watched
        "4": abandoned
        "5": notes-only
      required: true
    path: ""
  - name: channel
    id: youtube_channel
    type: Input
    options: {}
    path: ""
  - name: release-date
    id: youtube_release_date
    type: Date
    options: {}
    path: ""
  - name: date-watched
    id: youtube_date_liked
    type: Date
    options: {}
    path: ""
---

# media
