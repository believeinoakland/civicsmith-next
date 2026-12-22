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
3. `Unit`, comment only: `doc-part` has no `run`, so a long note's runs are named in its `element`, `footnote 3 run 2`; without this two units would share a place.

Notices taken: none are open on `found/formats` or on a package it uses.

## Changes other units must make

- **`found/formats-container`:** `readContainer` takes bytes only, though its source already has `readContainerFrom`. Recommend exporting it. Until then `src/source.ts` hands `readContainer` the directory and its end record alone (30 lines, tested equal to the whole read); a ZIP64 end record makes it read the file whole, within its limit.
- **T:** `src/package.ts` is in no unit's list; T needs `Opened.bytes` widened to `Source`. Recommend T own it.

## For the units

- An office reader's `structure` and `sections` may share what they read; keep one `Gathered` and one `PartPlaces` a document. A side part goes through `scanSidePart`; a refusal it gives back refuses the document.
- Give every element, blank ones too: `unitsOf` leaves out what shows nothing. Paragraph numbers are the reader's; `paragraphs` counts blank ones.
- X and H: `encodingOf` judges the first window only. A file whose first window is plain ASCII and whose later bytes are windows-1252 is read as UTF-8, each such byte replaced and counted. State it, or judge by fixed blocks of the file, never by where a piece happens to begin, or pieces would differ by budget.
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
