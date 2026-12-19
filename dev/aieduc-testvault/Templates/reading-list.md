---
test:
fields:
  - name: sources
    id: prHxVp
    type: Media
    options: {}
    path: ""
  - name: source-type
    id: 7sm5g0
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": peer-reviewed
        "2": arxiv
        "3": web-article
        "4": book
      required: true
    path: ""
  - name: author
    id: 5f5zPh
    type: MultiInput
    options:
      required: true
    path: ""
  - name: status
    id: A8s7ZQ
    type: Select
    options:
      sourceType: ValuesList
      valuesList:
        "1": to-read
        "2": reading
        "3": read
        "4": interested
    path: ""
---
