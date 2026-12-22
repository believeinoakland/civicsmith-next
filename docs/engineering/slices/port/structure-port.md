# A document's structure in pieces, and what a case says of a calculation

22 December 2026, branch `claude/s-structure`. Two tasks: (1) `found/formats` gives a document's structure in pieces, so a document of very many things is read and not refused (`8gthb9`, `63h1kb`; harvest map §6 item 331 (i)); (2) a published case states a calculation's kind, its method note and a workbook's second checks.

## 1. `found/formats`

**How it works.** A part that holds more than may be held at once is read by stretches (`src/office/stretch.ts`): read once to find how far there is room, and once more for what stands before that. What a stretch needs of the rest (where a note is marked, what a link names, how many alike came before) is looked for by reading again for those names. A document that fits is one stretch and is read as before.

| Format | What may now be of any number |
|---|---|
| `docx` | changes, links, bookmarks, boxes, tables, notes, comments, descriptions of pictures |
| `doc` | changes, links, tables; notes, comments and boxes by their number |
| `odt`, `odp` | changes, links, boxes, tables, notes, comments; slides |
| `pptx` | links and comments over all the deck's parts. Before, a part past the limit was left out and stated |
| `xlsx`, `ods` | links, notes, boxes, descriptions of pictures; an `xlsx`'s shared strings |
| `xls` | links and notes over all its sheets, a sheet at a time |

**Measured** in a true heap of 128 MB (`test/many.test.ts`), each past the old limit: 40,000 paragraphs each with two changes, a link, a box, a table and a comment (`docx`); 105,000 deletions and links (`doc`); 20,000 paragraphs each with two changes, a link, a note, a comment, a box and a table (`odt`); 40,000 slides with notes and comments (`odp`); 140,000 links and 140,000 notes on one sheet (`xlsx`, `ods`); 327,650 links (`xls`); 84 million characters of shared strings. `pptx` was tested past its limit, but not in the small heap. A stretch costs two to four readings of its part: one run took 85 seconds for text and structure of a `docx` of 100,000 such paragraphs.

**Still refused, with the figure,** as a protective limit past what programs make (`rvqh7x`): one paragraph, note, slide or header with more than may be held; one part of a deck; what stands beside the rows of one `xls` sheet; an OpenDocument file's headers and footers together. `63h1kb` says a file is *never* refused for its size, so this is a narrow departure.

**Not covered:** `readCells`, `readSheets` and `readWorkbook`, which analysis uses, still hold a workbook's strings and envelope whole. An OPC relationships part over 8 MB (some 40,000 links by address) is stated as not read by `found/formats-container`.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `OpenedDocument.structurePiece`, `StructurePiece`, `StructureCursor`, `StructureLists`, `StructureEnd` | new | `found/reading` (`src/local.ts`, `PieceAnswer.structure`, `FirstFacts.structure`), `found/redaction` (`src/reading.ts`), `intake/acquisition` (contract) should move to it. Until they do, they refuse such a document's structure as today |
| `OpenedDocument.structure` | unchanged in shape; refuses what is more than one answer may hold | the same |
| `openDocument`, `UnreadCode` `links-unread` | comments: what the limits refuse now | none |
| Cursors | a new form, so a cursor stored under the old one is refused | `found/reading` |
| `slice/case-document`: `CalculationKind`, `WorkbookMethodNote`, `WorkbookCheck`; `kind`, `methodNote`, `workbook.checks`; words `kind.*`, `second_check.*`, `label.method_note*` | new, all required in a case | `slice/publication` (changed here), `slice/case-preparation` (when written), `slice/export`, `slice/import` |

`slice/publication` was not among the packages named. Its table of the fields that hold somebody's words does not compile without the five new ones, and one test's calculation needed the new fields; nothing else there changed.

## 2. The case

A calculation states its kind (`null` where none is recorded); its method note, one text for a recipe and four parts for a workbook, as the record holds them (`pn8y9a`, `zwwx4j`); and every check a second member made of a workbook, or that none was made (`9aeeeh`). A blank note or part is `calculation_incomplete`; the want of any of the three is no fault. The specification, the complete edition and `calculation_misstated`'s meaning say the same. Nothing in the canon or in Bob's rulings says otherwise: `9aeeeh` calls the check "disclosed", `2cw2bn` asks for the methodology.

`slice/case-preparation` must fill them, and must show the note to its author before it is signed, as `integration-slices-pub.md` recommends.

## Tests

- `found/formats`: 508 pass (506 of 507 in one run of the package; the one failure was `spine.test.ts` on the old form of a cursor's state; it was then corrected and run by itself). Added: 9 in `many.test.ts`, 1 in `spine.test.ts`. Changed on purpose, since each asserted a refusal that is gone: in `docx.test.ts` two (many tables, names and addresses), in `odt.test.ts` two cases of one, in `pptx.test.ts` one. None dropped, and no assertion of a promise that stands was loosened. The old code has no test of this: it held each part whole.
- `slice/case-document` 146 (2 added, 2 extended), `tool/case-checker` 112, `slice/publication` 72, all passing. Every package that uses either contract type-checks (59 tasks).

## Notice taken

`n6b10r2em` (`8gthb9`). It is for the coordinator to close with the pull request.

## Technical decisions

1. **`structure()` stays beside `structurePiece()`.** *Tradeoff:* two ways to one answer, against breaking three packages in this change.
2. **A stretch holds half of what may be held at once.** *Tradeoff:* more readings, against memory for what is made of it.
3. **In a document read by stretches, a list's order is by stretch** (a paragraph range's deletions, then its boxes), not by kind over the whole. *Tradeoff:* such a document's units come in another order than a smaller one's. None was read before, so no address moves.
4. **There an envelope item's number (`n`) runs on from the stretch before.** *Tradeoff:* it is unique but not always the ordinal among items at one anchor that `found/passages` describes, against counting every earlier anchor again.
5. **An OpenDocument piece counts for three, a tracked change for five, a slide for four.** The old count let a file within its limit pass 128 MB. *Tradeoff:* more documents are read by stretches.
6. **Shared strings past the limit are known by their sizes,** and a window's rows walked three times. *Tradeoff:* slower, against holding them all. A sheet's text is now allowed what the strings part holds besides its own markup.
7. **A second check is stated without the member's name or note.** *Tradeoff:* a reader can't ask who disagreed, against naming a member who did not choose it (credit is each member's choice).
8. **No sentence of a case may rest on a method note.** *Tradeoff:* a figure found only there is unsupported, against a team's own words proving its claim.

## Questions

1. `63h1kb`, technical: should the entry say what "Still refused" above says? *Recommend:* yes, one sentence, since `rvqh7x` already allows a protective limit.
2. `9aeeeh`, technical: should a case say in words why a second member disagreed? *Recommend:* leave it to the publisher's `disclosed`. If Bob wants the check's note published, the format must gain it before the first case is.

No question for Bob is raised.
