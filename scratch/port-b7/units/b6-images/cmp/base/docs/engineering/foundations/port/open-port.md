# What the readers left open: port report

22 December 2026, branch `claude/readers3-open`. It meets questions 1 to 8 and items 1, 2, 3 and 5 of `integration-found-readers.md`. Packages: `found/formats`, `found/reading`, `found/formats-container`, `found/runtime-limits`. No new dependency.

## What was done

| Asked | Done |
|---|---|
| Q1 | A reader's own defect is `reader-failed`, wherever it throws: opening, a piece, the structure, or while a part passes. `found/reading` takes it as a reader that failed and never as a refused file. |
| Q2 | `symbols-unread`, with a count, for each Word part. |
| Q3 | `picture-text`: titles and descriptions of pictures and drawings in Word (older drawings too), PowerPoint, Excel and all three OpenDocument formats. Each is a unit named apart (`¶3 (picture)`), so no cited name moves. The picture stays unread. |
| Q4 | `Unit.hidden` covers a Word paragraph, note or box whose every word is hidden, by itself or by its styles. The same for ODT. |
| Q5 | Word list numbers are counted from `numbering.xml` and given as a paragraph's `lead`. The words of charts (both forms) and SmartArt are `graphic-text` units, in Word, PowerPoint and Excel; so are embedded OpenDocument charts. |
| Q6 | `readCells` gives the text of a cell a merge covers (ODS). `readWorkbook` lists it too, since both share one walk. |
| Q7 | `office.retained_objects` is 500,000 (was 250,000), measured below. |
| Q8 | `picturePages` takes a page with no glyph, nothing undecoded and a picture, so the OCR worker is asked for it. |
| Item 1 | ODS reads its manifest, properties, embedded files, objects and pictures through `src/odf/package.ts`; its own copies are gone. New for ODS: an absent `meta.xml` is stated; encrypted content is refused; links to files inside the package are `intra`; live data links are listed; an object kept as a folder is `embedded-file`, as in ODT. |
| Item 2 | `readPartPieces` is held to `limit.archive.member_bytes`' standard. |
| Item 5 | `compareProvenance` compares page by page where both readings have pages, whatever stretch each recognizer was given. |

**Measured** (Node 22, 4 cores shared with other work):

- **Sheets:** 1,048,576 rows by 10, 370 MB of XML in a 49 MB file, is read. One walk takes about 24 s of processor and the longest piece 28 s. That is within a configured 300 s, and close to the default 30 s, so whatever hosts the reader needs the longer limit.
- **Item 3:** 75 MB of Word XML with 62 million characters now passes in 128 MB; before this change 69 MB ran out there. The pager makes units as they are given, and a body paragraph is kept by its number.
- **Q7, in 128 MB:** 480,000 paragraphs of 130 characters (DOCX, ODT), 245,000 Word cells of 250, 490,000 ODT cells, 490,000 links and 490,000 slide paragraphs all pass. These figures are V8's heap; the file's own bytes come on top.

## Tests

- **Final runs:** `found/formats` 364 of 365; the one failure was the list of envelope kinds, corrected and its file passed (6 of 6). `found/reading` 131, `found/formats-container` 93, `found/runtime-limits` 25, all passed. Type check of these, `substrate/analysis`, `found/images`, `found/html-capture` and `fleet/file-scanner`, and Biome: clean.
- **Added, 17 in `found/formats`:** `docx-shown` 8, `odf-shown` 4, `long-bodies` 1, and one each in `open`, `pptx`, `rows-xlsx`, `rows-ods`. Cases were added to existing tests of the other three packages.
- **Expectations changed on purpose:** charts and diagrams are read, and what is not is stated after the text; an ODS object's kind and link order; a covered cell's text; a sheet over 256 MB is read; readings over different stretches agree or differ by page; the white-space page is asked for.
- **Old tests:** none ported or run. The old code read none of this: it stated charts and diagrams as unread, which its tests hold. Its three tests of covered cells (`r9-covered`) were ported before; the one that held a covered cell to have no value is reversed, by question 6.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `DocumentCode` | `reader-failed` | `found/reading` (done) |
| `UnreadCode` | `symbols-unread`, `list-numbers-unread` | `found/reading` (done: both count as unread) |
| `UnitKind`, `unitKinds` | `picture-text` (envelope), `graphic-text` (document) | `found/reading` (no change needed) |
| `Unit.lead`, `Unit.hidden`, `openDocument`, `readCells`, `part-not-opened` | wording, for the above | `found/reading`, `substrate/analysis` (datasets may gain covered cells) |
| `readPartPieces` | never answers `over-inline-bound` | `found/formats` |
| `picturePages`, `compareProvenance` | wording and behaviour, Q8 and item 5 | none yet; `intake/acquisition` when built |
| `office.retained_objects` | 500,000 | `found/formats` |

Cursors stored under the earlier form are refused (`cursor-differs`), as `FORM` changed.

**Notices.** On `found/formats`: `n7p3d0qab` (`2nan1z`) was met by the rows reader and needs only closing; `nyyfqfv9s` (`xycnc7`) is the `.doc` and `.xls` workers'. On `found/formats-container`: `n0ngq9sq7` (`bqenb8`), `n1jv0e9yr` (`2nan1z`) and `nc3vx03a5` (`xycnc7`) ask nothing of its code. None was closed here.

## Decisions

1. **A list number is the `lead`, not the text.** Quotations and imported snapshots stay true. *Cost:* a search must read `lead` to find "3(a)". Numbers in notes, headers and boxes, whose paragraphs are one unit, are not given.
2. **A number in a form not read (Thai letters, ordinals in words) is stated and never guessed.** Read: decimal, zero-filled, letters, Roman, none.
3. **`picture-text` is the envelope's:** no reader of the document sees it, and programs write much of it. *Cost:* it is never classified as the document's words.
4. **A chart's figures are given with its words, as a table**, from what the chart itself keeps. *Cost:* they repeat a sheet's cells in a workbook.
5. **`symbols-unread` makes a reading partial.** A form's check boxes carry meaning. *Cost:* such forms never read as whole.
6. **A chart or diagram is placed by its part**, anchored where the body, slide or sheet draws it; the structure states what of it went unread, as the units do.

## Canon folds asked for, not folded

Questions 9 to 14: `6zw72x` (web furniture rules, and a page of too many tags read whole); `66ax1y` (properties and embedded files are opened; now an embedded chart's words too); `t6wzfm` (DOCX and ODT); `qna2sa` (one encoding and a count is enough for a text or web page); `x48v7a` (a page read in part, and an unread picture in an office document); `vkfdk1` (a slide the order leaves out is hidden). Arising here: `bqenb8` should name what is said of pictures, and the words of charts and diagrams.

## Still open (technical; recommendations)

1. `x48v7a`: ODT and PowerPoint count list numbers too, and these are stated and not given (V12 below). *Recommend* ODT as Word's; a slide is one unit, so its numbers need a place decided first.
2. `63h1kb`: a text past 500,000 paragraphs and cells, or 67 million characters, is still refused though within 100 MB. *Recommend* reading a long body by windows, as sheets are.
3. The integration report's item 4 (skipping a piece the platform keeps ending) and item 8 (duplicate cases in `spine.test.ts`) are untouched: the task did not name them.

## Fixes

22 December 2026, after `open-verify.md`. All 18 findings were checked in the code and are real: 18 fixed, none rejected.

| Id | | Why, and what was done |
|---|---|---|
| V1 | fixed | A chain of styles is followed once and its answer kept (`src/office/nearest.ts`), for lists, levels and hiding. |
| V2 | fixed | A level text over 256 characters is no number and is stated. A custom form of zeros had the same fault and is held to nine figures. |
| V3 | fixed | The same for OpenDocument. Nested spans were kept as joined names, so their memory grew with the square of their depth; each stretch is now held once. |
| V4 | fixed | A stated start holds each time its level begins, and for a level not yet used. |
| V5 | fixed | Only a title written with and without formatting is given once; equal neighbours are kept. |
| V6 | fixed | A workbook's chart is anchored at its cell, and so is what of it was not read. The test's `null` was kept where the drawing gives no cell. |
| V7 | fixed | What is said of a deleted picture is hidden, and so is a deleted chart's text; in ODT both stand at the deletion's mark. |
| V8 | fixed | A picture, box or chart is hidden with its shape, run, section, paragraph or outer box, in Word (older drawings too), ODT, PowerPoint, ODP, Excel and ODS. |
| V9 | fixed | `text:hidden-text` and a section with `is-hidden` true are hidden. A condition with no stated outcome is given as shown. |
| V10 | fixed | A paragraph whose end is deleted takes no number; one that still shows words is counted as not given. |
| V11 | fixed | New code `hidden-words-kept`, at each paragraph, note or box that hides some of its words. |
| V12 | fixed | `list-numbers-unread` is stated for ODT, ODP, PowerPoint, and Word's notes, headers, comments and boxes; a bullet is none. |
| V13 | fixed | Private-use characters in the text of any office file are counted as `symbols-unread`, and stay in the text so that no quotation changes. |
| V14 | fixed | Every format's structure states what of a chart was not read, ODS's too. List numbers and hidden words are stated with the units alone, and the contract says so. |
| V15 | fixed | Figures whose stated form is a date's are given as dates, in either date system. |
| V16 | fixed | A value without a paragraph is given; repeated and covered cells and repeated rows are followed, and an endless repeat is refused with the chart. |
| V17 | fixed | A table's caption and description are one `picture-text` unit, `table 2 (description)`, in Word; the same of an ODT table's title and description. |
| V18 | fixed | Tests for each, and for all of the above. |

**Contract changes**, all in `found/formats`; the one contract that uses this package is `found/reading`'s:

| Item | Change | Reason |
|---|---|---|
| `UnreadCode` | `hidden-words-kept` added; wording of `list-numbers-unread` and `symbols-unread` | V11; V10, V12, V13 |
| `UnitKind` `picture-text` | covers a table | V17 |
| `Unit.hidden`, `Unit.lead`, `openDocument`, `DocumentStructure` | wording | V7, V8, V10, V12, V14 |

`found/reading` maps the new code to no loss, as it does `furniture-kept`: every word was read.

**Tests.** 22 added in `found/formats`, one widened in `found/reading`. Four expectations changed on purpose: the DOCX and ODS structures state charts and objects not read (V14), an ODT list item's number is stated (V12), and `hidden-words-kept` joins the codes that lose no text. Final run: `found/formats` 387, `found/reading` 131, all passed; type check of both, `substrate/analysis` and `fleet/sheet-worker`, and Biome, clean. In a 128 MB heap, 300,000 paragraphs each in a style of its own (Word, ODT), 330,000 run-styled Word paragraphs and 400,000 ODT paragraphs with a span are still read.

**Consequences and limits**

- `list-numbers-unread` makes a reading partial, so every ODT and deck with a numbered list now reads as partial until its numbers are given.
- A deck's numbering that comes only from its master or layout is not looked up, so it is not stated.
- LibreOffice, from memory, may keep the words of a hidden conditional text in an attribute alone (`text:string-value`). They are not read; no file was at hand to check it.
- That a paragraph with a deleted end yields its number to the next, and that a stated start applies at every restart, are from knowledge of Word and ECMA-376, not checked against a file Word made.
