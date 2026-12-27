# `b6-images`: a PDF is cleaned one object at a time, and a page's content is held once

`found/images` no longer holds a PDF's objects while it cleans it, and the reader of `found/formats-pdf` no longer holds a large stream twice.

## Must act

- `found/formats-pdf` * -> none: `PdfDocument.revision()` stands in place of `objects()`, `PdfObjects` and `pdfRevision`, `PdfReached` has `lost`, and `PdfRevision` says by `isOver()` that a stream was past its ceiling; `found/redaction`, `found/images` and `fleet/pdf-worker`, which use them, are changed here.
- `found/images` * -> none: `PdfOpener`'s document gives a revision, as `openPdf` of `found/formats-pdf` does, so who passes that changes nothing. No new code: `document-too-large` is now also said of a PDF that costs too much to read or whose copy, or one content of a page, would be too large. `decodeJbig2` and `decodeJpx` refuse, by `image-too-large` or `corrupt`, small files made to hold or to do more than a Worker can.
- `found/runtime-limits` * -> none: `limit.pdf.page_content` is 24 MiB and was 64, and `limit.pdf.picture_stream` is new, at the 64 that a picture had, as is `limit.image.bitmaps`, what a JBIG2 picture's bitmaps come to at once; `edge/words` has its words here. A page past the first is told as unread, as before.
