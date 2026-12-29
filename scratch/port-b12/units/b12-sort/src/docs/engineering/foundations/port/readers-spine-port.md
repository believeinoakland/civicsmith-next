# Unit S, the spine of the document readers: port report

22 December 2026, branch `claude/readers-spine`. Package `found/formats`. Every item of the contract is bound; the analysis half (`readCells`, `readWorkbook`, `writeSpreadsheet`) is untouched. The eleven document formats open as far as their reader and are refused there as `reader-absent`.

## What was done

- `src/registry.ts`: one row a format, declared types, signatures, recognized types with no reader, image extensions.
- `src/detect.ts`, `src/open.ts`, `src/source.ts`: detection and opening from bytes or ranges.
- `src/reader.ts`: what a folder's `index.ts` exports. `src/pager.ts`: pieces of an office file from its sections. `src/cursor.ts`, `src/units.ts` (runs, words, places, budget), `src/windows.ts` (text windows cut between characters).
- `src/office/`: tolerant scanner, one branch of `mc:AlternateContent`, parts in pieces, relationships, links and embedded hashes, core properties, active parts.
- Stubs: `docx`, `pptx`, `odt`, `odp`, `rows` (two exports), `html`, `text`. `src/xml.ts` and `package.json` needed no change. New files beyond the notes' list: `reader.ts`, `pager.ts`, `source.ts`, `windows.ts`, all the spine's.

## Tests: 123 pass (77 before, 46 new)

| Old files | Kept, rewritten to the contract | Dropped, and why |
|---|---|---|
| `format-registry` (7 files, 51 tests) | 13: pictures as polyglots, HTML roots and mentions, the PDF header's window, ZIP and office before PDF, large containers by ranges, bytes over type, failing sources | 38: run-time registration and its slots, signals and English, the file-name pass (`3tzrdt`), the emitted dialect's projection, trapped globals |
| `office-readers`: `scan-bounds`, `chars-decode`, `mce`, `active` (shared parts only) | 14 | the rest prove whole DOCX, PPTX or XLSX answers: units W, D and T triage them |
| `reading-pipeline`: `r10-refusals`, `r10-declared-kind`, chunk rules | 3 | sentences, repair notes |

New: `detect` 16, `open` 5, `units` 5, `spine` 20. `spine.test.ts` tests `src/` directly, since no reader answers through it yet; a unit whose own tests prove one of its cases may drop that case. `open.test.ts` holds the list `ABSENT`: **each unit takes its formats out of it**, the one shared test edit.

## Contract changes (users: `found/reading`, by type only; `substrate/analysis` uses none of them; both type-check)

1. `DocumentCode` gains `reader-absent` (`ksyp4z`). No code said it, and a stub may not throw. The last unit to land removes it with `readerAbsent`.
2. `DetectedBy` `content`, comment only: also bytes declared as a type whose files carry a signature these lack (a CSV declared as Excel, an error page declared as PDF).
3. `Unit`, comment only: `doc-part` has no `run`, so a long note's runs are named in its `element`, `footnote 3, part 2`; without this two units would share a place.

Notices on `found/formats` (`canon notices 6w1c8a`, three open): `bqenb8` is met by the unit kinds, cited at `unitKinds`, and owed text by each office reader; `2nan1z` is met for bytes opened as `delimited`, and a CSV declared `text/plain` is question 1 under Fixes; `xycnc7` (.doc and .xls are read) needs readers no unit of this port has.

## Changes other units must make

- **`found/formats-container`:** nothing is owed. `src/source.ts` hands `readContainer` a directory and its end records alone, ZIP64 included, tested equal to the whole read. Exporting its `readContainerFrom` would replace about 60 lines there.
- **T:** `src/package.ts` is in no unit's list; T needs `Opened.bytes` widened to `Source`. Recommend T own it.

## For the units

- An office reader's `structure` and `sections` may share what they read; keep one `Gathered` and one `PartPlaces` a document. A side part goes through `scanSidePart`; a refusal it gives back refuses the document.
- Give every element, blank ones too: `unitsOf` leaves out what shows nothing. Paragraph numbers are the reader's; `paragraphs` counts blank ones.
- X and H: `encodingOf` is told by its last argument whether the file goes on after the window. It judges the first window only. A file whose first window is plain ASCII and whose later bytes are windows-1252 is read as UTF-8, each such byte replaced and counted. State it, or judge by fixed blocks of the file, never by where a piece happens to begin, or pieces would differ by budget.
- H: `titleOf` is in `src/office/properties.ts`.

## Decisions

1. **A type claims bytes only for formats with no signature** (HTML, delimited, JSON, XML, text). The old code called noise declared as PDF a PDF. *Cost:* a PDF whose header stands after byte 1,024 is undetermined.
2. **Bytes that are no text are not claimed as text, HTML, JSON or XML** whatever is declared: a NUL, or more than 1 character in 200 that no text holds. Servers call unknown files `text/plain`. Delimited is claimed all the same, as its grid is kept (`mnhdeq`).
3. **Mail needs a header only mail has.** The old rule, four of the usual headers, took a memorandum (To, From, Date, Subject) for mail and left it unread.
4. **Text declared as Word is text**, where the old code named it legacy Word, unread. Bytes that are neither text nor a compound file are still named by a declared legacy type.
5. **Among text formats, the one asked for stands**; `format-differs` is for a signature of something else.
6. **A cursor is JSON behind a checksum** taken with the file's own mark (a container's directory; a text's size, charset and two ends). *Cost:* a text changed only in its middle, its size kept, is not noticed; captures are named by hash upstream.
7. **A section is read whole and kept for the next piece.** Resuming in a new process reads that section again, none before it. *Cost:* memory is one section's text, held to `office.decoded_chars`.
8. **Every part is read in pieces**, so there is one path and no whole-read bound; text over `office.streamed_text_bytes` (its published 100 MB) is refused. The old code refused at 32 MiB.
9. **Unclosed markup ends the part**, and what follows it is dropped and stated; the old code took it as text. A tag over its limit is still text.
10. **`seq` counts elements that show something.**

## Questions

None for Bob. Technical, on `qxcxec`: which declared types beyond the registry's claim JSON or XML (`+json`, `+xml` suffixes)? Recommend leaving them to `text` by content, as now: the words are read the same way.

## Fixes

22 December 2026, after the blind verification (`readers-spine-verify.md`, V1-V23). 21 fixed, 1 rejected, 1 left for the coordinator. Each fix has a test unless it says otherwise.

- **V1 fixed.** `embeddedLinks` refuses with `source-unreadable`, whenever the source is lost.
- **V2 fixed.** `scanPart` gives the container's limit, figure and size as `over-limit`; a side part stays `part-unreadable`, `over-limit`.
- **V3 fixed.** `activeParts` finds a part by its relationship's type, its content type, or its name in any case, percent-encoded targets included.
- **V4 fixed.** The last word before a seam is carried forward, so white space is passed over once.
- **V5 fixed.** A run outside the body is named `, part 2`, so a deletion keeps `¶3 run 2`; `PartPlaces` also keeps apart a name a file writes in that form.
- **V6 fixed.** A page's root and an XML declaration are asked of the head's characters, whether or not it is text throughout.
- **V7 fixed.** `encodingOf` is told that the window is cut, and judges whole characters.
- **V8 fixed.** Core properties are read from the part the package's relationship names; an absent part, or an unread root relationships part, is `properties-unread`.
- **V9 fixed** in `src/source.ts`, with no change to `found/formats-container`: ZIP64 records are read by ranges, a malformed directory too, and nothing but a file of under 22 bytes is read whole. Tested equal to the whole read, a sentinel in each field alone included.
- **V10 fixed.** The scheme is read as a browser reads it; a Windows share is refused.
- **V11 fixed.** An office opening of bytes that are no ZIP says what the head names. The test that fixed the lesser answer for `xlsx` now expects `legacy-office`.
- **V12 fixed.** Leading zeros are allowed, and an unfinished reference is carried at any length up to a tag's limit; one over it is text wherever pieces end.
- **V13 fixed.** A U+FFFD the bytes spell is not counted: exactly in a window; in a part, by passing its bytes once more, only when it would otherwise be stated as partly decoded.
- **V14 fixed.** A branch is taken once it holds an element or a visible character.
- **V15 fixed** in the contract's words: a run that shows nothing is no unit, and the gap in the numbers tells it. A unit must show something, so joining yields. Tested as it stood.
- **V16 fixed.** `openerOf(readers)` in `src/open.ts` lets the opened document be tested with test readers: cursors against real marks, a lost tail, the head, a yield that throws. A directory over its limit is tested through `openDocument`.
- **V17 fixed.** `UnreadFormat` names TAR, bzip2, XZ, Zstandard, SQLite and the binary workbook; a ZIP with no members is `zip`.
- **V18 fixed.** In a head that is text throughout, `%PDF-` inside a line of words is a mention unless a PDF's object follows.
- **V19 fixed** in this report (Notices); what `2nan1z` leaves open is question 1.
- **V20 fixed.** Every signature is a row of the registry; `src/openings.ts` (new) holds how a page, a PDF or a letter opens; `detect.ts` names no format. `BINARY_SIGNATURES` is taken from `SIGNATURES`, with PNG by 4 bytes and GZIP by 2 in both. A delimited file is now refused for each signature sure by its leading bytes, TIFF or 7z too. No new test: the existing ones cover it.
- **V21 fixed.** The comments say what is, not what is owed. No test.
- **V22 rejected for now.** With no reader there is no contract path that proves these cases, and each proves a promise the contract makes (`2nzkzj`). Owed, by each unit that lands a reader: remove from `spine.test.ts` the cases its own contract tests prove.
- **V23 not changed**; question 2.

### Contract changes (users: `found/reading` alone, by type)

1. `UnreadFormat` gains `tar`, `bzip2`, `xz`, `zstd`, `sqlite`, `xlsb` (V17): the record must name a held file's type (`xjdx5a`).
2. `Unit`, comment only: a run outside the body is `footnote 3, part 2` (V5), and a run that shows nothing is no unit (V15).

### For the units: helpers whose shape changed

`embeddedLinks` answers `{ ok, links }` or a refusal; `readProperties(file, relationships)`; `encodingOf(first, charset, kind, cut)`; `activeParts` may refuse for the content-types part; `scanPart` may answer `over-limit`.

### Questions for the coordinator

1. `2nan1z` against `k7fhyb`: a CSV declared `text/plain` cannot be told from prose by its bytes, which `k7fhyb` says are never sniffed. *Recommend:* it stays `text`, whose words are all read, and `2nan1z` is worded "however it was declared, once it is claimed as a CSV".
2. V23: an exception in a reader's own code is answered `part-malformed`, as if the file were damaged; `19f91f` says it is a defect, and the contract that no method rejects. *Recommend:* a `DocumentCode` `reader-failed`, given for any exception a reader throws and refusing the document, so a defect is recorded as ours and read again once mended (`ksyp4z`). *Cost:* a defect on a side part refuses a document that is read today with that part missing.
