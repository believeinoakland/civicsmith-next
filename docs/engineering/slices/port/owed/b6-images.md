# `b6-images`: a PDF is cleaned one object at a time, and a page's content is held once

`found/images` no longer holds a PDF's objects while it cleans it, and the reader of `found/formats-pdf` no longer holds a large stream twice.

## Must act

- `found/formats-pdf` * -> none: `PdfDocument.revision()` stands in place of `objects()`, `PdfObjects` and `pdfRevision`, and `PdfReached` has `lost`; `found/redaction`, `found/images` and `fleet/pdf-worker`, which use them, are changed here.
- `found/images` * -> none: `PdfOpener`'s document gives a revision, as `openPdf` of `found/formats-pdf` does, so who passes that changes nothing. No new code: `document-too-large` is now also said of a PDF that costs too much to read or whose copy would be too large.
- `found/runtime-limits` * -> none: `limit.pdf.page_content` is 24 MiB and was 64, and `limit.pdf.picture_stream` is new, at the 64 that a picture had; `edge/words` has its words here. A page past the first is told as unread, as before.
