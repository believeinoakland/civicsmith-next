# Reasons, and the ways not taken

**Counting.** `node apart/due.mjs <checkout> "found/passages#PdfPageExtent" ...` asks `usesOf` of `tools/canon/cli/contracts.mjs`, which the test cache asks too: a package's suite is due when an item it uses, or one that refers to, changes its declaration (comments apart). At 77d97c7d62:

| Item | Packages that use it |
|---|---|
| found/passages `PdfPageExtent`, `Extent` | 125 |
| found/formats-pdf `PageText` | 7 (pdf-worker, reading, redaction, acquisition, interpretation, text, renditions) |
| found/formats-pdf `PdfRangeReading` | 5 (pdf-worker, reading, acquisition, interpretation, text) |
| fleet/pdf-worker `PageText` | 4 (app/plane, edge/words, acquisition, ui/document) |
| found/reading `PdfWorkerAnswer` | 2 (acquisition, text) |
| found/reading `ReadingPiece`, `OcrLine` | 11: so their types stay |
| slice/content `Survival` | 16: so its type stays |

**A. A span of lines in the grammar** (`lines: [12, 13]`, with a digest of the words). It needs no reader and works at once on PDFs read before. Against it: 125 suites; a line's number changes with the reader, so a digest must go with it; the page has no hash of its own to make one with, so an op must; the digest of a short line can be guessed, and a place is kept in many tables and printed in published cases; where the digest no longer fits, a rule is needed for looking elsewhere on the page. And the grammar would have two names for one spot.

**B. Each line or paragraph a unit** in `found/reading` (the 80 lines of `left.md`), as `run`s of the page. The address of a whole page would in fact stay, since runs joined are the page. Against it: a search for words that stand across a line's end would no longer find them in one unit; names over two lines are lost to the recognizers; every read by units has forty times as many; a PDF states no paragraphs; `run` means a chunk made for length; and runs are numbers again.

**C. The quote beside the page** (the member's words kept with what is laid to a question). Only Matter would gain; a case, a letter and a leg would still cite the page; contracts of norm-answers and case-facts change, both on `claude/br-case`.

**D. The rectangle, drawn by the member on a picture of the page** (as `ui/case` marks a detail by its area). It needs no reader, but a line on a page of text then still reads as the whole page, since no line has a place.

**E. Tier 1's places for the worker's text.** Tier 1 knows where undecodable text stands where the font states widths. But its lines and the worker's aren't the same lines, and nothing matches them without the words.

**Why both readers.** `found/formats-pdf` marks text in a font without `/ToUnicode` as undecoded (`no-tounicode`), and `needsPdfWorker` then asks the worker for the range. Its CLAUDE.md says that the worker "decodes the simple fonts that state no character map, by their encoding". I didn't count how common such files are in teams' records: nobody measured it, and the design doesn't rest on a number.

**Why all or nothing for a page.** Half a page of lines would make a rectangle read as less than stands in it, and `read: "in_part"` would say so of every passage there. One rule that is a comparison of two texts can't drift from what the screen shows.

**Why no reading again by itself.** A reading costs the team's machine time, writes a feed entry that the notices on newer readings rest on, and the page's words are the same.

**Why the tolerance.** Exact containment (`extentRelation`) was right while lines and rectangles came from one engine. With two readers a thousandth of a point would drop a line, and the fallback would give the whole page: the flaw again, unseen.

**Row 12, F12, D31:** each is in `ui/document`, whose suite is due anyway; none needs a contract.
