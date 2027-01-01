# `b6-redact`: a PDF is redacted with its objects read as they are asked for

`found/redaction` no longer holds every object of a PDF as a parsed value, and what it holds for a use has a bound, past which a page is said to be unread and a copy is refused.

## Must act

- `found/formats-pdf` * -> none: `pdfRevision`, `PdfRevision`, `PdfReached` and `pdfWeight` are new, and only `found/redaction` uses them; nothing else changed.
- `found/redaction` * -> none: no new code. `too_large` is now also said of a PDF that would take too much memory or reading, and more pages are said to be unread.
