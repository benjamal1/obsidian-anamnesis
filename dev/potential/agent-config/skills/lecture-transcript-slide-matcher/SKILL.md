---
name: lecture-transcript-slide-matcher
description: "Converts a lecture slide deck to images and aligns relevant slides with concepts in a transcript for inline Obsidian embedding."
disable-model-invocation: false
---

# Lecture Transcript and Slide Matcher

Use with a transcript, a PDF/PPTX/PPT slide deck, and the vault attachments directory. Produce an Obsidian Markdown lecture note with discussed slides embedded inline at the point each concept is covered. Conversion is deterministic; matching and note writing use judgment. Do not create a mapping JSON or helper pipeline.

## Convert the deck

1. For PPTX/PPT, convert to PDF:

   ```sh
   soffice --headless --convert-to pdf --outdir <work_dir> <deck.pptx>
   ```

2. Rasterize the PDF into one PNG per page:

   ```sh
   pdftoppm -png <deck.pdf> <work_dir>/slide
   ```

   Use `-r 150` or similar for dense slides. This produces `slide-1.png`, `slide-2.png`, etc. Copy/move only the images you embed into the vault attachments directory, with stable note-scoped names to avoid collisions.

## Match concepts to slides

- Read the full transcript and inspect slide images.
- Identify concepts in the order taught and embed only slides actually discussed.
- A concept may map to multiple non-contiguous slides or none; a slide may support more than one concept.
- For large decks, cap the embedded slides to those useful to the reader. Prefer omitting a slide to mis-attaching it.
- Timestamps are optional; use them only as ordering hints.

## Write the note

- Use one `##`/`###` heading per concept, in lecture order.
- Embed relevant images inline with Obsidian syntax such as `![[Attachments/slides/<title-slug>/slide-N.png]]`.
- Under each embed, include the corresponding transcript substance. Lightly remove filler and bracketed artifacts, collapse excess whitespace, and make long text readable without summarizing away content.
- For a concept without a matching slide, write its transcript section without an image.
- Do not fabricate slide content or fail the note merely because conversion/matching fails; state plainly when no images could be embedded.

Tools: `soffice --headless --convert-to pdf` and `pdftoppm -png`.
