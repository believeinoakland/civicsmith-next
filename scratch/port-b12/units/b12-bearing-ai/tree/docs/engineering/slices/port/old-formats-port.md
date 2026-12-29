# Word before 6 and Excel before 5

22 December 2026, branch `claude/s-old-formats` (Bob, harvest map §6 item 351; `xycnc7`).

## What was done

- **`found/formats`, Excel 2, 3 and 4** (`src/xls/older.ts`): sheets alone in a file, and Excel 4's workbooks. Each record is given as Excel 5 writes it, so the rest of the reader knows two forms. Cells, formulas beside their values, dates, names, links, notes, text boxes, headers and hidden parts are read.
- **`found/formats`, Word before 6** (`src/doc/former*.ts`): Word for Windows 1 and 2, for the Macintosh 1, 3, 4 and 5, and for DOS. The file is given as Word 6 writes it. Text, headings, tables with their cells and merges, notes, headers, hidden words, files saved in haste, and, for Windows, comments, fields, links, tracked changes (2 only), pictures and properties are read.
- **`found/formats`**: both open with no compound file around them, by their first bytes. DOS's code pages 437, 850, 852, 860, 863 and 865 are read, in every old office file. Excel 5 and 95 gain too: words in text boxes, links to running programs, names of links.
- **`found/redaction`** takes what stands beside a text by `structurePiece`. A Word file of 260,000 links, which one answer refuses, was copied (tried by hand; 24 seconds). `found/reading` already did.
- **`found/reading`** needed no change: the formats are still `doc` and `xls`.

## What a file does not give, and how it is said

| File | Said as |
|---|---|
| Word for DOS saved by its fast save: described nowhere | refused, `format-differs` / `legacy-word` |
| Word under a password | refused, `member-encrypted` |
| Comments of Word 4 and 5 for the Macintosh; figures of a chart before Excel 5 | `part-not-opened` |
| Pictures of Word for the Macintosh | `picture-unread` in place; the list of images is null |
| Style names of Word for DOS and Macintosh 1 (kept in another file); hidden words of Macintosh 1; page numbers and dates a Macintosh prints | told in the contract, `openDocument` |
| Code pages that are not decoded | `part-partly-decoded` / `encoding-undetermined`, never guessed |

## Descriptions worked from

Each was opened. Microsoft published none of the Word forms.

- Excel: *OpenOffice.org's Documentation of the Microsoft Excel File Format* 1.42 (`apache/openoffice-org`), xlrd 2.0.1, LibreOffice's import.
- Word for Windows: LibreOffice `ww8scan.cxx`, `ww8par2.cxx`, `wwstyles.cxx`, release 4.0's `ww1/w1struct.hxx`; antiword 0.37.
- Word for the Macintosh: libmwaw 0.3.22, antiword. Word for DOS: libwps 0.4.14, antiword.
- Not reached: `www.openoffice.org`, `hwiegman.home.xs4all.nl` (a transcription of Word for DOS 5's form), `archive.org`. To check against them, the environment must allow these hosts.

## Checked, and not checked

- Samples are our own writers' (`test/support/older-xls.ts`, `older-doc.ts`). LibreOffice reads the text of every kind of Word sample as we do, with two exceptions in Word for Windows: tables, which it does not read there and antiword does (it loses the first letter of a later row), and fields, whose table of places our samples leave out. xlrd and LibreOffice agree on the Excel ones.
- By hand, not committed (licences unclear): OpenOffice's own Excel 2 to 5 test documents, in which every formula stands beside its text, and Apache POI's `word2.doc`.
- **Not shown:** no file that Microsoft's Word for DOS, for the Macintosh or for Windows 1 saved was found to read, and none by Word 2 that holds a table. The first real one of each should be looked at.

## Tests

- Old repository: it had no reader of these versions, so none to port, keep or drop.
- Added: 15 (Excel), 20 (Word), 1 (`found/redaction`). Changed: three used code page 850 or 437 as one that is not decoded, and now use 864; one of them also shows 850 decoded.
- Totals: `found/formats` 558 and `found/redaction` 91, all pass; both type-check, and Biome is clean.

## Contract changes (comments only; no type or signature)

| Item | Now says | Used by |
|---|---|---|
| `found/formats`: `UnreadFormat`, `UnreadCode` (`part-not-opened`), `MacroUnreadCode`, `DocumentHead`, `openDocument` | which versions are read and what they don't give | `found/reading`, `found/redaction`, `intake/*` that name the codes: no change |
| `found/redaction`: `too_large` | no longer for a file that holds much beside its text | the edge's words for it, when written |

## Notices taken

`n1kykb6mh` (`xycnc7`: this work); `n4tme6d6v` (`checkExtentBounds`: the call is unchanged), `n0mdkycmr` (`19f91f`: codes only, unchanged), `nhfnhyzeb` (`x48v7a`: registers' rows are not this package's) and `nmcc6syen` (`63h1kb`: the limits it now names are those the contract states), each read against its sites with no change needed.

## Technical questions decided

1. **Old files are turned into the next form, not read by readers of their own.** *Tradeoff:* what the next form has no place for is dropped, against a second reader of every part.
2. **A sheet alone in its file is named `Sheet1`.** The file holds no name, and a file's own name is no evidence (`3tzrdt`). *Tradeoff:* a citation shows a name the member never saw.
3. **A row or column of no height or width in Excel 2 is hidden**, where LibreOffice shows such a row. *Tradeoff:* stated as hidden rather than missed.
4. **The code page is assumed, and stated as assumed**, where a DOS file states none (437), an Excel file none (windows-1252) and for a Macintosh (Roman). *Tradeoff:* wrong letters in a file from elsewhere, though marked.
5. **Word 2's flag of a deletion is the third**, as LibreOffice and Word 6 have it; antiword says the fourth. *Tradeoff:* if wrong, deleted words show as text.
6. **A Word for DOS file's two dates are not told**, since readers differ on which is which.
7. **A date format an old Excel wrote in another language is not told as a date**; the number is given.
8. **A stream of Word or Excel with no compound file is read whatever its version.** *Tradeoff:* none seen.

No question for Bob.

## Fixes

After the blind verifier's findings (`old-formats-verify.md`), each checked against the sources named: 16 fixed, 1 rejected.

| Finding | Answer | Why |
|---|---|---|
| V1 | fixed | A number under 999 is a country's and names no code page: windows-1252, assumed, as LibreOffice's `GetFIBCharset`. |
| V2 | fixed | A font of set 255 has the machine's own DOS page, which is in no file: only ASCII is read and the rest is U+FFFD and counted, as before. |
| V3 | fixed | A name Excel made is one reference: one of more than 64 bytes of tokens, or that names another such name, is `formula-unreadable`. |
| V4 | fixed | Each entry of a page must end after the one before it; a page where one does not is damaged, and stated. |
| V5 | fixed | Text that no page of properties covers is stated `part-malformed`, unless the head says the file has no such pages. |
| V6 | fixed | A table of notes that is past the end, cut or unread is stated `part-malformed`. Its notes still stand in the body: nothing else tells them apart for certain. |
| V7 | fixed | The count is checked before any entry is read; the page is lost, not the document. |
| V8 | fixed | A Word 2 head that ends before 0x146 is refused as `part-malformed`; such a file holds no text. |
| V9 | fixed | The mark 1 of the first Macintosh Word is a picture in any run: `picture-unread` in place, and the images are null. |
| V10 | fixed | Such a code is U+FFFD in place, counted by `part-partly-decoded`; the program's marks are passed over in a run of marks alone. § and ¶ are not guessed. |
| V11 | fixed | The head's `encoding` is told for an `xls` from before Excel 97, assumed where the file states no code page. `readCells` and `readWorkbook` have no field for it. |
| V12 | fixed | Headers of different pages are two. libmwaw parts them by these bits; libwps, which the finding names, joins them. |
| V13 | fixed | Pages and notes' marks are read 64 KB at a time. The limit of a structural part is not added: the table's count is of two bytes, so no more than 512 KB of it is now read. |
| V14 | fixed | Both statements of the contract now match the code. |
| V15 | fixed | The damage test refuses `reader-failed` of the opening, the pieces and the structure; each case named has a test. |
| V16 | rejected, reason written | LibreOffice 4.0's `w1struct.hxx` describes Word 1's own head and has that bit, and the place of Word 2's key, unused. The code now says that it is followed and not antiword, and a test holds it. |
| V17 | fixed | The process is gone from both tests' comments, and the comment on the character set is true again. |

Also fixed: a last paragraph said to end after the text does was dropped, and its header with it; it now ends where the text does (libwps notes that such files exist).

Contract, comments only: `UnreadFormat` (`legacy-word`), `DocumentHead` (`encoding`) and `openDocument`. Used by the contracts of `found/reading` and `intake/acquisition`: no change there.

Tests: 10 added, one made stricter. `found/formats` has 568, all pass; it type-checks, and Biome is clean.

## As recorded in harvest map §6 item 368

> **Word before 6 and Excel before 5: how they are read** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243, carrying out item 351; `../engineering/slices/port/old-formats-port.md`, which holds the sources worked from and what no real file has yet shown). (a) *An old file is turned into the next version's form and read by that reader* (`xycnc7`). *Tradeoff:* what the next form has no place for is dropped, against a second reader of every part. (b) *What a file does not give is stated by its code, never guessed.* Word for DOS saved by its fast save is refused, since its form is described nowhere; the comments of Word 4 and 5 for the Macintosh and the figures of charts before Excel 5 are stated as not opened. *Tradeoff:* such a file, or that part of it, stays unread though held whole. (c) *A sheet alone in its file is named `Sheet1`,* since the file holds no name and its own file name is no evidence (`3tzrdt`). *Tradeoff:* a citation shows a name the member never saw. (d) *A row or column of no height or width in Excel 2 is hidden.* *Tradeoff:* LibreOffice shows such a row; here it is read and marked hidden. (e) *Where a file states no code page, one is assumed and said to be assumed:* 437 for DOS, windows-1252 for Excel, and Roman for a Macintosh. *Tradeoff:* wrong letters in a file from elsewhere, though marked. (f) *Word 2's flag of a deletion is the third,* as LibreOffice and Word 6 have it, where antiword says the fourth. *Tradeoff:* if that is wrong, deleted words show as text. (g) *The two dates of a Word for DOS file are not told, and a date format an old Excel wrote in another language gives its number and no date.* *Tradeoff:* less is told, against telling a wrong date. (h) *A document is copied for redaction by reading what stands beside its text a piece at a time* (`found/redaction`), so one with very many links or notes is no longer refused as too large. *Tradeoff:* a slow copy (24 seconds for 260,000 links) in place of a refusal. No canon change.
