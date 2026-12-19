---
fields:
  - name: autonotes-state
    id: dvv3Cq
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": ingested
        "2": transcribed
        "3": note-written
        "4": memo-deleted
        "5": transcript-deleted
        "6": transcript-cleaned-to-md
      required: true
    path: ""
  - name: action-required
    id: nNVyIv
    type: Multi
    options:
      sourceType: ValuesList
      valuesList:
        "1": delete-memo
        "2": delete-transcript
        "3": take-note
        "4": review-note
        "5": rename-speakers
        "6": rename-note
        "7": edit-properties
        "8": none
        "9": retake note
        "10": clean-transcript-to-md
        "11": transcribe
      required: true
    path: ""
  - name: memo-id
    id: j3SXVq
    type: Input
    options: {}
    path: ""
---
