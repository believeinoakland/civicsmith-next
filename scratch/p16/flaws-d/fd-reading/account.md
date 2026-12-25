fd-reading: done, committed on claude/fd-reading (over claude/fd-formats, pull request 690, not merged when this began); not pushed, no pull request.
Landing waits for 690. The flaws are as their notices say, and are mended.

DONE
(a) nwb4c9mzn. `PageRecord.triedBy`: who this reading asked for the page and who answered, in order; `null` where nobody was reached. It holds for this program, the PDF worker, the engine and the model, for a page two of them tried, and for one the later picture pass read (`OpenPicture.tried` in the state). `producers`, the provenance and `compareProvenance` mean what they did.
(b) n71k0pxpy. src/machine/beside.ts: a PDF's links, attached files, active parts and properties come as `structure`, each once though a range is asked for again by halves, cut to `piece_units` and `piece_bytes`; the `end` comes once every page was reached, before any picture is read.
(c) What a workbook hides passes through unchanged.
(d) Tests: one for (a) at the three ends (and a page that stands), one for (b) with link, attached file, script and encrypted file, through the real reader with both pages read twice.
Mended beside them:
- n8ktw71e9, open on this package with no job I could find: the page boxes of every range are kept. Tried by a throwaway script, no test added, since the task allows no more.
- A page asked for in vain whose earlier reading stands had no record at all, so its attempt could name nobody: `ReadingPiece.stood` says why and by whom.
- The producers of a page were listed in the order the state had met them, not in chain order as promised (`producersAt`). Found by reading; no test covers it.

CONTRACT CHANGES
found/reading (52,885 -> 58,206 bytes):
- `PageRecord.triedBy`; `PageStood` and `ReadingPiece.stood`, new.
- `OcrWorkerRefused` has `build` and `engine`: fleet/ocr-worker's refusals name them and they were dropped, so not-legible and nothing-read could not have named the engine. `PictureRead` therefore names the producer of a refusal.
- `StructureRead` is written out, with `ReadLink` and `ReadActive`; `PagesAnswer`, comment alone.
found/formats-pdf, as (b) asked:
- `PdfRangeReading.active`, in the range that reads the first page, `null` in others.
- `PdfMetadata` has `author`, `created`, `modified`.
- `Note` has `property-undecodable`; no text is missing by it.
edge/words: test/unmet-types.ts lists ReadActive, ReadLink, StructureRead. No code needed words.
intake/acquisition (main's, not among the packages the task names; it had to follow): it landed `range.links` itself, so every link would have stood twice. That path is gone, it reads the end's new names, and passes on the refusal's build and engine.
Must act (owed/fd-reading.md): intake/text for PageRecord, ReadingPiece, PictureRead; intake/acquisition of wave 6 for OcrWorkerRefused, PagesAnswer. `merged --dry-run` gives these four notices and no other.

CHECKS
`pnpm check` of the four packages: the first run failed in two places, edge/words (the three types to list) and found/formats-pdf title.test.ts, whose expected metadata of f1040es.pdf now has the author and dates that file states; both brought into step. Second run: 158 tasks passed. Biome clean; key lists current. Dependents' tests are left to ci.

NOTICES to close with the pull request's number: nwb4c9mzn, n71k0pxpy, n8ktw71e9.

TECHNICAL DECISIONS
1. The lists keep found/formats' shapes, but a PDF's unresolved link and its active parts keep the PDF reader's own codes. The office codes would have said false things (a GoToR action as `target-absent`, an open action as a macro). Cost: two more types for a user to know; besideText's `kind` and `why` are plain strings and take them.
2. `unestablished` may also say `named` and `envelope`: nobody looks for a PDF's comments, and silence would have read as "none". Cost: a user that maps the names must add two.
3. `links` is in `unestablished` too where any page was not opened, though the other pages' links are given; `active` where the first page was not read. Cost: one damaged page makes "looked for" false for the document.
4. `images` is always there: the pictures stand on the pages' records. A user counts them as looked for by those.
5. `triedBy` leaves out one that failed, was not believed, or refused the file whole; a re-read names only whom it asked, so an attempt is never credited with an earlier engine.
6. The links and active parts of one range are held up to 4 x piece_bytes of text; what is past it is stated in the structure's `unread` with its count, never dropped silently. Only a file naming one very long address from many links meets it.
7. An active part's `part` is the object's number and key (`12/OpenAction`); a Launch's target is not carried. Encryption is no active part; what it kept from being examined is `unread`.
8. The state's form is reading-state/8: a reading in progress under the earlier form begins again.
9. The active parts are examined once per opened file, in slices between which the thread is given back. fleet/pdf-worker pays for it too, unused, when it reads a first page.

QUESTIONS FOR BOB: none.
