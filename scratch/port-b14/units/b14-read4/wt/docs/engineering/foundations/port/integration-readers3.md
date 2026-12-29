# Integration: `.doc`, `.xls`, and what the first readers left open

22 December 2026, branch `claude/readers3`. Merged, in order: `claude/readers3-open`, `claude/readers3-doc`, `claude/readers3-xls`, then `origin/main`. Each unit's report stands beside this one (`open-port.md`, `doc-port.md`, `xls-port.md`, and their `-verify.md`).

## Conflicts

All in `found/formats`. Both sides are kept. The lockfile and the root `tsconfig.json` did not change: no package is new.

- **`src/ole/`** is one: `.doc`'s later form, in which a code page not known is never read as another. `.xls` needs nothing else of it.
- **One unpacker** (`unpacker` in `src/platform.ts`); `.doc`'s own is gone. A picture that unpacks to more than it states is stopped there.
- **`OtherFormat`** names `doc` where it named `legacy-word`: a sound Word file is now told as one.
- **Not joined:** `src/ole/art.ts` and `src/xls/drawing.ts` read the same drawing records, one by offset and one as they pass, cut anywhere. *Tradeoff:* a change to what a shape says is made twice, against holding a workbook's drawings whole or reading Word's by a slower walk.

## Changed, so that two readers do not answer one question two ways

`.doc` and `.xls` were built from `readers3-open` before its verification was fixed, so what those fixes promise of every office file was not true of them.

| Where | Change |
|---|---|
| `.doc` | Words hidden among others are stated (`hidden-words-kept`). List numbers in notes, headers, comments and boxes are stated. A paragraph whose end is deleted takes no number. A box, a drawing's words and what is said of a picture are hidden with their shape, its group, their mark or a deletion. A symbol font's characters written among the words are counted. What a style says of hiding is found once. |
| `.doc`, a defect | The shape that stands for a whole drawing was taken for a group, so what a file says of a floating picture had no place in the text. LibreOffice's file shows the flag that tells it. |
| `.xls` | A chart is anchored at its cell, and so is one over its limit. A hidden shape's words, picture and chart are hidden, and those of a hidden group. A symbol font's characters are counted beside the cells too. |
| `.docx` | Asked by `doc-port.md`: list 0 is no list, whether or not the file defines any; the words an author writes in a separator above the notes are given; a form's drop-down list gives the entry it shows. |

**Contract changes** beyond the three branches': `OtherFormat` as above. No other package names it.

**Tests.** 7 added in `found/formats`. Changed on purpose: a workbook is told as `xls` and no longer `legacy-excel`; `hidden-words-kept` is stated in four Word files; a chart has its cell; a separator's words are a unit.

## Memory: the units' figures were not measured

`ci` refused the first push: a text of 400,000 paragraphs ran out of a 128 MB heap, though its test had passed here and on each branch. The sessions' shell sets `NODE_OPTIONS=--max-old-space-size=8192`, and that overrides the small heap a test gives its thread. So every figure "in 128 MB" in `open-port.md`, `doc-port.md`, `xls-port.md` and `xls-verify.md` that came from such a run is unproved, and the raised `office.retained_objects` (500,000) let some documents end a Worker that were refused before.

| Changed | |
|---|---|
| The tests' small heap | It refuses to run where the heap is larger than it asked for. |
| Paragraphs of DOCX and DOC | Kept by number, what is alike told once, in blocks let go as they are taken. Cells of DOCX, DOC and ODT are kept as numbers. |
| Copied text | It no longer keeps a second object beside its characters. |
| What counts against the limit | A paragraph and a cell for one; a link, a change or another thing with places and names of its own for two, so for those the limit is what it was. |
| `xls-bounds.test.ts` | Links are held to 128 MB and no longer to 48: the limit they are counted against is itself 64 MB, so 48 was never met. |

**Measured** in a true heap of 128 MB, each beside about 67 million characters: 499,000 paragraphs (DOCX, ODT), 490,000 (DOC), 249,000 cells with their paragraphs (DOCX), 245,000 (ODT), 120,000 deletions (DOCX). A larger number is refused with its figure. 490,000 paragraphs of 100 characters on one slide (ODP) are read too. **Not measured again:** text past U+00FF, which takes two bytes a character while the limit counts one; as before these branches, a very long one may end a Worker.

`main` had gained `readSheets` meanwhile; it reads an XLS too, each sheet once.

## Checks

- Type check: the whole tree, 66 of 66 tasks, after `main` was merged.
- Tests, of the packages that two branches or this integration changed: `found/formats` 486 of 486; `found/formats-container` 95 of 96, one skipped as before. Every other package is left to `ci`.
- Biome: clean on what was changed. No citation of `found/formats` is stale.
- **Not checked:** no file written by Microsoft Word or Excel was at hand, for either reader. That a shape's flags hide it is from the published format as I know it.

## Canon

Folded as `cjzyhttsg`, in the architecture role: `6zw72x`, `66ax1y`, `t6wzfm`, `vkfdk1`, `bqenb8`, and half of `x48v7a`. No title changed.

**Not folded,** since each would narrow a ruling of Bob's:

- `qna2sa`: that one encoding and a count of replaced characters are evidence enough for a plain text or a web page. Item 260 names the disagreeing windows as evidence too.
- `x48v7a`: that a PDF page read in part, its pictures' words unread, still counts as read.
- `xycnc7`: that Word before 6 and Excel before 5 are held whole and named, and not read.

### Text for a harvest map §6 item

> **The readers of `.doc` and `.xls`, and what office files say beside their text** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/foundations/port/integration-readers3.md`; change `cjzyhttsg`). (a) Word 6 to 2003 and Excel 5 to 2003 are read as their newer formats are, with no new dependency (`xycnc7`). *Tradeoff:* some 8,000 lines of our own over old formats, checked against LibreOffice and not yet against a file of Microsoft's. (b) A list's number is given beside a paragraph and not in its text, so quotations stay true. *Tradeoff:* a search for "3(a)" must read both. (c) What a file says of its pictures is the envelope's; the words and figures of charts and diagrams are the document's (`bqenb8`). *Tradeoff:* a chart's figures may repeat a sheet's cells. (d) A number, symbol or picture that is not read is stated, and makes the reading partial (`x48v7a`). *Tradeoff:* many forms and decks never read as whole. (e) What was hidden includes a slide the deck's order leaves out (`vkfdk1`). (f) The furniture of a web page is told by stated rules, and a page too large to judge is read whole (`6zw72x`). *Tradeoff:* its menus are then among its text. (g) An embedded file is known by its hash, and OpenDocument's properties are read (`66ax1y`); ODT and DOC are addressed by paragraph (`t6wzfm`). (h) A workbook locked with the password every spreadsheet program tries by itself is read, as they open it. *Tradeoff:* 230 lines of old ciphers, against refusing files that open anywhere with no question.

## Left open

1. **`substrate/analysis`** keeps a formula that could not be read (`formula-unreadable`) as an empty one, as it drops every undetermined cell of a workbook. It needs a kind of lint for it, which its contract must name. Until then such a workbook's inputs may go unnoticed as unbound.
2. **`fleet/sheet-worker`** recomputes XLSX alone, so an `.xls` is recorded "not recomputed here", with the worker's code.
3. **List numbers** of ODT and of decks are stated and not given (`open-port.md`, question 1).
4. **`63h1kb`:** a text over 67 million characters, or over 500,000 paragraphs and cells, is refused though its file is within 100 MB (`open-port.md`, question 2). This departs from the entry, which says a file within its limit is never refused.
5. **Dates among a chart's figures in an `.xls`** are given as the numbers the file keeps: which field states their form could not be checked here.
6. **Word 6's macros** are stated and their names are not read. Excel 5's text boxes are stated and not read.
7. **Two-byte text** in a Word document is counted as one byte a character (see Memory).
8. A few real files from Word and Excel should be read before this is relied on.

## Notices

Closed by this pull request, each read first: `nyyfqfv9s` and `nc3vx03a5` (`xycnc7`), met here; `n7p3d0qab` and `n1jv0e9yr` (`2nan1z`), met by the delimited reader (`openDelimited` cites it); `n0ngq9sq7` (`bqenb8`), met by the readers and asking nothing of `found/formats-container`.
