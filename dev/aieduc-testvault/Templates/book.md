---
fields:
  - name: "source"
    id: "book_source"
    type: "MultiInput"
    options:
      required: true
    path: ""
  - name: "chapter-number"
    id: "book_chapter_number"
    type: "Number"
    options: {}
    path: ""
  - name: "authors"
    id: "book_authors"
    type: "MultiInput"
    options:
      required: true
    path: ""
  - name: "total-pages"
    id: "book_total_pages"
    type: "Number"
    options: {}
    path: ""
  - name: "format"
    id: "book_format"
    type: "Select"
    options:
      sourceType: ValuesList
      valuesList:
        1: "physical"
        2: "kindle"
        3: "epub"
    path: ""
  - name: "started-on"
    id: "book_started_on"
    type: "Date"
    options: {}
    path: ""
  - name: "finished-on"
    id: "book_finished_on"
    type: "Date"
    options: {}
    path: ""
---

# book
