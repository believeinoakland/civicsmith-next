# Where a file is opened whole, and what a small hostile one does there (heap of 110 MB, 27 December 2026)

Mended here
- found/images/src/clean/pdf.ts `cleanPdf`: every object held (nka772ee5); an inline picture's entries as one string and a search that ran for minutes; an object stream's header as an array of numbers; the copy's own size unbounded.
- found/images/src/clean/package.ts `cleanPackage`: an ODF manifest with unpaired quotes threw (stack) in place of a refusal.
- found/formats-pdf/src/filters.ts `readInflated`, `keptWithTrailing`, `unpredict`: a stream held twice (n2vyfnx2y).
- found/formats-pdf/src/pages.ts `pageContent`, `decodeContentStreams`; src/values.ts `readLiteral`; src/text.ts, src/images.ts forms: a page's content beside a copy of it: `limit.pdf.page_content` 64 -> 24 MiB.
- found/redaction/src/pdf/redact.ts `contentOf`, src/pdf/graph.ts `plain`: the same, by that limit; one over 16 MB isn't kept.
- found/formats-container/src/zip.ts `inflateRaw`: a member held twice.

Raised
- found/redaction/src/package.ts `openParts`, `setText` (redactFile of office files): njx2k57rv.

Run or read, nothing found
- found/redaction `findPlaces` and found/formats `openDocument` on Word, Excel, OpenDocument (14 files, office.txt here): bounded.
- found/images `cleanDocument` on the same: bounded. PNG and JPEG of 4,500 and 10,000 pixels a side through `decodePng`, `decodeJpeg`, `picturePixels`, `coverAreas`: judged from the header or read by rows (the JPEGs' data was short, so their last step wasn't reached). JPEG 2000 and JBIG2: NOT run; they have limits (limit.image.working_set, retained_objects) that nobody tried here.
- intake/file-safety/src/structure.ts:135 `pdf`: `openPdf` and `readActive`, bounded since 1002 (read only).
- slice/renditions/src/copies.ts:178, covering.ts:317, pictures.ts:61: `cleanDocument`, `redactFile`, `openPdf`: hold the file and its copy, nothing of their own.
- fleet/pdf-worker/src/repair.ts:79,133: `objects()` for a trailer alone, now `revision()`.
