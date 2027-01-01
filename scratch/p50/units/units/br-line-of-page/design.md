# One line of a PDF's page

Read on 1 January 2027: `claude/br-walk-joint` at 77d97c7d62, `claude/br-case`, the canon. No code, no test. Paths are under `packages/`. Reasons, and the ways not taken, in `apart/reasons.md`.

## 0. Corrected by its blind reader (evidence in `blind.md`; where this and the rest differ, this holds)

1. **From the first letter of a line to its last,** without the spaces and the character spacing around them, by both readers (section 2, "Which rectangle").
2. **A line's core** is its rectangle less a quarter of its shorter side all round. It stands in a place that holds its core, and crosses one that its core only meets; one whose core doesn't meet it isn't there. Of a line in the place, what lies in the place is given, so that the words are never told as wider than it.
3. **A blank line** has `null` in the readers' lists (`lines`: one for each line of the page's text, a rectangle or `null`), is no line for the member, and parts none that follow each other. The list is there only where every line with a letter has its rectangle.
4. **Cut to the page's box** in `found/reading`; where nothing of a line lies on the page, the page has no lines.
5. **Only for a page whose text is one unit** (trap 7 was wrong: a run of a page holds no rectangle, so the case checker would find nothing).
6. **At most 2,000 lines a page;** more, and it has none.
7. **Lines of the page's own text are given at a rectangle only where they follow each other;** else the page, by its own place, as today. In `intake/text`, for every caller, and on the screen (trap 3).
8. **No place** in a font that writes downward, nor in a Type 3 font whose measure isn't a thousandth.
9. **app/plane `src/in-text.ts`:** the lines at one rectangle are one piece there, joined by line ends.
10. **The screen asks for the further lines** of a page with more than 200.
11. Lines turned by a quarter that tier 1 joins as one line of text stay one line (trap 5).

## 1. The design

**A line of a page is the rectangle it stands in on that page.** The grammar has that place already: `{ kind: "pdf-page", page, rect, space: "user" }` (found/passages `PdfPageExtent`). Every package can keep, cite, compare, print and check it today. What is missing is only where the lines stand: the readers work it out, or could, and throw it away. So:

1. the two readers of a PDF's own text say of each line of a page where it stands;
2. `intake/text` keeps that beside the page's words, as it keeps the lines that an engine reads on a scan;
3. a rectangle then reads as the lines in it, which `intake/text` does already for scans (`linesAt`, `linesWithin`);
4. the document's page lets a member mark one line, or several that follow each other.

**The grammar stays as it is.** `br-walk-keeping/left.md` proposed a span of lines as a new field of `PdfPageExtent`, "4 to 5 suites". Counted with the canon tool's own reading (`apart/due.mjs`): **125 packages use that type, at some depth, so their suites would all be due.** The rectangle makes **10** due, and it is the better identity as well.

## 2. What a line is

| Asked | Answer |
|---|---|
| Its identity | The page and the rectangle, a place in a file that never changes. The content address is taken over it as for any place (`yvq76s`). Two members who mark the same line get the same rectangle from the same reading, so the same content |
| Which rectangle | From a quarter of an em under the baseline to three quarters above it, from the pen's start to its end, to a thousandth of a point. Both readers reckon it alike from the baseline, the size and the advance, never from a glyph's outline, so lines set close touch and don't overlap |
| Several lines | The rectangle around them, one passage. Its words are its lines, joined by line ends |
| Read again | The rectangle is the same, whoever reads. Readers may differ by a hair, so a line stands in a rectangle that holds its middle height from end to end, each edge with a quarter of the line's height to spare. Today it must lie inside exactly |
| Read again with other words there | The piece keeps the words it was made with (`ymz66d`), and the other reading gives another piece. A fact that holds only the place reads what stands there now. That is so of every place today, and a rectangle can't slide to the next line, as a line's number would |
| A machine's reading | The lines of a scan have their rectangles already, in the page's own space. They can be marked as soon as the screen offers it, labeled as a machine's |
| A scan without text | It has no lines, so nothing is offered but the page, as today |
| Two columns | A line is what the reader gives as one. Where it joins two columns painted on one height, the line holds both, and the member sees that before marking |
| A hyphen at a line's end | The member takes both lines. The words stay as they are in the page's text, hyphen and line end; nothing is joined |
| A table's row | One line, if it stands on one height. It says nothing of cells (`ka4v3v`). A row of several heights: mark its lines |
| A heading, a footer, a page number | Lines like others |

**One rule keeps the words and the places together:** a page's lines are kept only where, joined by line ends, they are exactly the page's text. So one line whose place isn't known (a font without widths), or a page whose text the other reader won, can't leave half a page of lines or the lines of another text. The page is then marked whole, as today.

## 3. Package by package

Lines are code alone; tests about 300 more, in small files of their own.

- **found/formats-pdf (90).** While a page is read, four numbers for each line, opened and closed where the text breaks its line, and `null` once the pen is unknown; not the glyphs (`wantPlaced` keeps every one, which is costly). They follow the text through what is trimmed at the end (empty lines go). Contract: `PdfRangeReading.text.lines?`, for each page its lines' rectangles. On the range and not on `PageText`, which two more packages use.
- **fleet/pdf-worker (45).** The same from the engine's own items (`transform`, `width`), in `readPage` of `src/engine.ts`. Contract: `PageText.lines?`. **It can't be left out:** tier 1 decodes no simple font without a character map, as many office programs write them, and such a page's text is the worker's. An older worker leaves the field out: no lines. Adopted with the next version of that program.
- **found/reading (45).** The machine carries the rectangles with the page (`FORM` changes), takes the winner's in `mergePdfWorker`, holds them to the rule above, and gives them in `ReadingPiece.lines`, whose type stays (`OcrLine`, confidence `"none"`). `PdfWorkerAnswer.pages[].lines?`. The comments on `lines` say "read on those pages", no longer "an OCR engine".
- **intake/acquisition (0 to 5).** Hands the worker's pages on as they come (`src/workers.ts`). Its suite is due by the types.
- **intake/text (70).** `linesAt` with the tolerance. Lines of a page's own text are kept as rectangles alone and get their words from the page's units (trap 1). `linesOf`, `passageParts`, `passageText`, `readAt` then tell them with no new item. Contract: **99,973 bytes of 100,000**, so comments alone, and shorter than they were: `linesOf` answers "the lines read there, each with its rectangle; none where their places aren't known".
- **slice/content (60).** In `src/surviving.ts` alone. Where a cited rectangle's words are found elsewhere in a newer copy, `at` names the lines there, not the whole page; what is only alike is sought among stretches of as many lines. Both come from `partsAt` with the page's box as the rectangle. Without this, "Move the citation to this copy" would turn a line back into a page. No contract change.
- **slice/citing: nothing.** Moving takes the place given. Narrowing takes a line as narrower than its page already (`extentRelation`).
- **ui/document (150, and 100 for what goes with it, section 5).** The page is drawn as today. What is asked besides is `lines_of` for the page shown.
  - Selecting words in it marks **the line or lines that hold them**: the shell tells the selected words (`choose(key, words)`), which are looked for in the page's text, spacing aside. Found twice: the member chooses among the lines.
  - By keyboard or touch (`zngj89`): a page chosen has "Mark only some lines of it", then "The line before", "The line after", "One line more", "One line less".
  - The page is then shown as up to three passages: before, the lines marked, after. So no new layout, and no change in `ui/shell`.
  - "The whole passage is cited, and not single words of it" stays true, and now stands under the line.
  - `placeOf` says "Part of page 3" for a rectangle, so that two lines of a page aren't both "Page 3".
  - Where a PDF's page has words and no lines: "Its lines can't be marked one by one as it was read. Reading it again may tell them apart." with the way to "Read it again", which the page has.
- **edge/words (20).** Those sentences.

**Due: 10 suites.** By code: found/formats-pdf, fleet/pdf-worker, found/reading, intake/text, slice/content, ui/document, edge/words. By a type they use: intake/acquisition, intake/interpretation, app/plane. None is among those left to `ci`. About 580 lines, more than the 450 of the estimate: the worker and the newer copy weren't in it.

## 4. What holds as it is

- **Kept:** content keeps place, words and digest. Substrate facts keep the place; `substrate/norms` already compares two rectangles of a page.
- **Cited and quoted:** the words of the piece are the line's. `wordsWider` ("some of its words may stand outside it") isn't said, since each part given has its own rectangle.
- **Printed:** a published case writes "page 1, the area from 72, 540 to 410, 552 in the page's own units" beside the quoted words (slice/case-document `placeWords`, ui/published `placeIn`). True, and a stranger can find it. A friendlier name lies on `claude/br-case` and isn't needed.
- **In a letter:** the quoted words, with the document's page as today.
- **Case checker:** the address is recomputed from the rectangle, which its specification has. The words are looked for in the units beside it, and the case's text gives the page whole, so they are found there, spacing aside.
- **Matter's question:** the piece's words are widened to the whole sentences of the page (`wholeSentences`), so nobody can cut a doubt away. "2. The total price of the works is £72,000." is one sentence, the list's own sample, and the page's other lines no longer count. The words that show the document's kind are a second line, its title.
- **Covering and redaction:** both know rectangles. A page's words are covered by its units, which don't change.
- **The assistant:** `lines_of` gives no word that `read_text` doesn't.
- **A narrower place on a scan** is what the canon wants: a region can be checked against the pixels and attested (`takdxa`).

**Older passages stay as they are.** A whole page is still a place, with the same address. Whoever wants the line narrows the leg (`narrow_leg`) or marks anew. PDFs read before have no lines until they are read again, one at a time and at a member's word. Nothing is read again by itself, since that costs and tells nobody anything new. A rectangle cited before on a page that later has lines reads as the lines in it, where it read as the page; its piece keeps its words.

## 5. What goes with it, in ui/document

- **Row 12** (`src/tied.ts:217`; `connections-none` in words): "The record has found no connection to another document." Where no part of the document was looked through for names, it adds: "Nobody has had names looked for in it, so there may be one." Asked of the same reading as `lookedFor` of `src/naming.ts`, taken out as one function for both.
- **F12's part:** a list "Figures read in it", by `factsFromPassage` of the whole document and `factLabelsOf`, each leading to its own page, where it can be withdrawn. Where `more` is true, it says that there are more. Figures from a table's rows aren't among them, so it says "read from its words" and never "all". No contract change. Port B changes `substrate/money`, not these two ops: take money in first.
- **D31's choice** (`src/tied.ts:304`): each theme offered with its test after its name. Find's theme filter (`ui/find`) has the same flaw and goes with what Port B raises there.

## 6. Traps and answers

1. **Size.** A thousand pages have some 45,000 lines. With their words they would be kept twice, about 8 MB in the team's store. Kept as rectangles alone, about 1 MB. On reading they are split from the units by line ends; the rule of section 2 makes that exact.
2. **The reading's state between steps** is stored: rectangles only, never glyphs.
3. **A rectangle that catches a line not meant,** between two columns. The screen draws as marked what the rectangle holds, not what was pressed. Where those lines don't follow each other in the text, it says that they can't be marked together: `sentencesRead` of norm-answers finds the words only as they stand in the text.
4. **Duplicate lines at one place** (bold made by painting twice): both stand in the rectangle, and both are shown.
5. **Turned pages.** The rectangle is in the page's own space, whatever its `/Rotate`; turned text has the box around it. A box that holds other lines is trap 3.
6. **The worker reads a page cut out of a large file:** its box and space are the page's own. Its text is normalized after it is joined (`normalizeUnicode`), which adds no line end: rectangles are matched by the line's number before, and held to the count after.
7. **Lines and runs.** A very long page has several units. Lines are of the page, and its units joined are its text.
8. **"Not found" told of a changed line.** £72,000 that reads £80,000 at the same place is C there. Moved and changed, it is sought among stretches of as many lines. Without that it would be told as gone.
9. **`lines_of` says "none where no engine read"** in its contract today. Nobody in `src` of any package asks it yet, so nothing rests on that.
10. **Interpretation looks through a cited part by itself** where the document wasn't read whole for it: each line marked may be one more part, as a Word paragraph is. Not new.
11. **Tests.** The case "nor is one that crosses the edge given" (intake/text `passages.cases.ts:189`) holds with the tolerance: that line sticks out by half its length. The worker's and tier 1's answers in older cases have no `lines`, which reads as none.
12. **The reader's build** is part of no address by this; the chain's steps stay, since where a line stands changes no word.

## 7. Canon, order, Bob

**Canon** (for Arch, as one fold):
- `ka4v3v`: "... a table on a PDF page is a rectangle whose text is that of the lines in it, where their places are known, and else the page's, with no claim about its structure."
- New, under Extent (`3sz03j`): "A line of a PDF's page is cited by the rectangle it stands in." With why: a line's number changes with its reader, and the rectangle doesn't.
- `8k2bkb`, the row "Structure": "Page, line of a page, paragraph, cell, shape".
- `yvq76s`, `azfgsa`, `t8dwf6`, `mvv1h5`, `jp2ka4` hold as they stand.

**Notices closed:** item 5 of `nmp7rp071` and F12's part there; D29 of `n1w2k56g9` can then be built in `ui/find`; `n4shwp5br` keeps Find's half.

**Nothing waits for `claude/br-case`.** It changes `keeping.ts` of ui/document and some files of edge/words, none of what is changed here. Only the friendlier words for an area in a published case would, and they aren't proposed.

**In one unit,** after the joint and money. Inside it: formats-pdf, pdf-worker, reading; then text and content; then the screen. If it must be halved: the screen with `intake/text` first (scans at once), the readers second. I advise against it, since edge/words, ui/document and intake/text would run twice.

**For Bob: nothing.** The session decided that a line can be marked, as a technical matter (the notice says so), and no principle is in conflict.

**Not shown yet:** that the walk's contract was read by tier 1 or by the worker. It doesn't change the design, since both are built; the writer's first new case should be a page of each kind.
