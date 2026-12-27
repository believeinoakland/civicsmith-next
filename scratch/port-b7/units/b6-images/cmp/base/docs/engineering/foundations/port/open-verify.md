# What the readers left open: blind verification

22 December 2026, branch `claude/readers3-open`, judged against the canon, the contract and the task. The package's tests were not run; every probe below was run on this code with small files made by script. Times are of a shared 4-core machine.

9 defects, 9 gaps, no departure from the standards found. The three worst are V1 to V3: files of a few kilobytes that hold the reader for minutes.

## V1 (defect)

- **Where:** packages/found/formats/src/docx/styles.ts:94 (nearest, asked by listOf for every paragraph at src/docx/index.ts:254)
- **What:** A small hostile Word file holds the reader for minutes. The chain of styles a paragraph's list and level are looked up in is walked again for every paragraph, with a new Set each time; nothing is remembered, though heading() beside it remembers for this very reason. Time is paragraphs times chain length, and no bound applies.
- **Evidence:** Probe: 20,000 one-letter paragraphs in style s0. No styles: 0.4 s. 1,000 styles each based on the next: 2.3 s. 10,000 styles (a 62 KB file): 38.6 s. The part's 8 MB and the 500,000 kept objects allow far more of both. Fix: remember list, level and hiding by style, as ofStyle does.
- **Source:** contract.ts head (every size and count read from the bytes is bounded by a limit); rvqh7x

## V2 (defect)

- **Where:** packages/found/formats/src/docx/numbering.ts:138 (text)
- **What:** A small hostile Word file holds the reader by the text of one list level. The level's text may be as long as a tag (64 KB) and is expanded in full, each %1 formatted, for every paragraph of the list; the 256-character limit is judged only after.
- **Evidence:** Probe: a level text of 30,000 '%1', 1,000 paragraphs: 5.8 s; 4,000 paragraphs (a 2.8 KB file): 21.6 s, linear, so some 45 minutes at the 500,000 paragraphs allowed. Fix: refuse a level text over the limit as it is read, or stop at the limit.
- **Source:** contract.ts head (every size read is bounded); rvqh7x

## V3 (defect)

- **Where:** packages/found/formats/src/odf/hidden.ts:62 (HidingStyles.hides), with src/odt/index.ts:46
- **What:** The same in OpenDocument text: a chain of parent styles is walked for every stretch. Answers are kept by the identity of a paragraph's set, which is shared only where the paragraph rests on one stretch, so a paragraph with two is asked again each time.
- **Evidence:** Probe: 20,000 paragraphs of two spans. Chain of 1,000 styles: 6.9 s; chain of 5,000 (a 37 KB file): 40.7 s. Fix: remember each style's answer.
- **Source:** contract.ts head (every count read is bounded); rvqh7x

## V4 (defect)

- **Where:** packages/found/formats/src/docx/numbering.ts:125-126 (next) and :133 (a level not yet used)
- **What:** A list's stated start (startOverride) is used the first time its level counts and never again. When the level begins again after a higher one, the abstract list's start is used, so a wrong number is given as the paragraph's own. A higher level not yet used is likewise counted from the abstract's start.
- **Evidence:** Probe: num 1 with startOverride 5 on level 2; items A, a, B, b give '1.', '1.5', '2.', '2.1', where the override makes the last '2.5'. A level-2 paragraph first in a list whose level 1 is overridden to 5 gives '1.1', not '5.1'. ECMA-376 17.9.26 (from memory): the override is used when the level first starts and whenever it is restarted. No test has a restarted level with an override.
- **Source:** contract.ts Unit.lead (the number a list gives); 8ghvb1 (a number is never guessed)

## V5 (defect)

- **Where:** packages/found/formats/src/office/graphics.ts:111 (says)
- **What:** Words of a diagram are lost with nothing stated. A line equal to the one before is dropped, meant for a chart's title written twice, and it applies to every graphic.
- **Evidence:** Probe: SmartArt of Director, Vacant, Vacant, Clerk gives 'Director\nVacant\nClerk'. An organisation chart with two vacant posts reads as one. The rule belongs to a title written with and without formatting alone.
- **Source:** x48v7a; contract.ts UnitKind graphic-text

## V6 (defect)

- **Where:** packages/found/formats/src/rows/xlsx.ts:415 (graphicOf)
- **What:** A chart's unit in a workbook has no anchor, and what of it was not read has no place, though the reader has just found the sheet that draws it. Its place is only a part's name (xl/charts/chart1.xml), so nobody reading the workbook can tell which sheet it is on. Word, PowerPoint, OpenDocument and ODS all give the anchor, and this file's own pictures give their cell.
- **Evidence:** Probe: a chart anchored at B5 of sheet S gives anchor null; the picture beside it gives 'S!B5'. A chart cut short gives unread at null, where a deck gives 'slide 1' and Word '¶1'. test/rows-xlsx.test.ts asserts the null.
- **Source:** contract.ts Unit.anchor (null only where the file ties it to no one place), Unread.at; vf3zdg

## V7 (defect)

- **Where:** packages/found/formats/src/docx/story.ts:534 (describe) and src/odt/body.ts:265 (described)
- **What:** What is said of a picture that was deleted with changes tracked is given as an ordinary picture's, in Word and in OpenDocument text. The deletion is not asked about, so nothing on the unit says the document no longer shows it.
- **Evidence:** Probe: a drawing inside w:del gives picture-text '¶1 (picture)' 'deleted picture', hidden false. In ODT one inside text:deletion gives 'document (picture)', anchor null, though the deletion's own unit is '¶1' and anchored there.
- **Source:** contract.ts UnitKind tracked-deletion (in the file, and no longer what the document says); pzyr5w; vkfdk1

## V8 (defect)

- **Where:** packages/found/formats/src/docx/story.ts:534 and :647 (docPr), :663 (boxes); src/odt/index.ts:87 (hides: () => false) and src/odt/body.ts:265; src/pptx/index.ts:149; src/rows/beside.ts:98
- **What:** Hidden things are given as shown wherever the hiding is not the paragraph's own words. Word: a drawing marked hidden (docPr hidden) and a picture in a hidden run. ODT: the pictures and charts of a section the file hides, while its text box is marked. PowerPoint: the chart of a hidden shape. Excel: a hidden shape's words and picture. The same reader marks a hidden picture on a slide.
- **Evidence:** Probes: each case gives hidden false. Word: box 'in hidden shape', picture 'hidden drawing', 'hidden run'. ODT section display none: body and box HIDDEN, picture and chart not. PPTX chart in cNvPr hidden=1: not. XLSX cNvPr hidden=1: 'hidden pic' and 'hidden words' not. The Excel text box and the Word box predate this change; the rest are new units.
- **Source:** contract.ts Unit.hidden (a hidden shape); vkfdk1

## V9 (defect)

- **Where:** packages/found/formats/src/odf/walk.ts:198 (text:hidden-paragraph alone is read); src/odt/body.ts:213 (text:section)
- **What:** OpenDocument text the file states as hidden is given as ordinary: text:hidden-text with is-hidden true is not looked at, nor is a section hidden by a condition, whose state a program writes as is-hidden.
- **Evidence:** Probe: a paragraph of only text:hidden-text is-hidden=true gives hidden false. A section display=condition also gives hidden false; that LibreOffice writes text:is-hidden on it is from memory and not checked against a file.
- **Source:** contract.ts Unit.hidden; vkfdk1

## V10 (gap)

- **Where:** packages/found/formats/src/docx/index.ts:254 (next)
- **What:** A paragraph deleted with changes tracked, its end included, still takes a number, so every number after it is one more than the document's current text gives, and nothing states it.
- **Evidence:** Probe: 'first', a wholly deleted item, 'second' gives leads '1.' and '3.'; with the deletion taken, 'second' is 2. The reader gives inserted text as body and deleted text apart, so the numbers belong to a state the units do not show. Word's own numbering while changes are shown may count it, so either leave it out or state it.
- **Source:** contract.ts UnitKind tracked-deletion, Unit.lead; 8ghvb1

## V11 (gap)

- **Where:** packages/found/formats/contract.ts:591 (Unit.hidden); src/docx/styles.ts:78 (hides); src/odf/hidden.ts
- **What:** Words formatted as hidden inside a paragraph that shows others are given as ordinary text, and neither the unit, unread nor the envelope says so. The contract covers only a paragraph wholly hidden, which is what question 4 recommended, but a quotation can then carry words no reader of the document sees.
- **Evidence:** Probe: 'The bid is ' + hidden 'SECRET 5m' + ' today' gives one body unit with all the words, hidden false, unread empty; the same in ODT. The reader already knows it (Shows). Recommend a stated count, or the hidden words in the envelope.
- **Source:** vkfdk1 (what was hidden is evidence the envelope adds); 8ghvb1

## V12 (gap)

- **Where:** packages/found/formats/contract.ts:628 (list-numbers-unread); src/docx/index.ts:246 (only the body counts); src/odt and src/pptx (nothing states it)
- **What:** List numbers that are not given are not stated in the answer. The code says 'a word-processing document', yet ODT never answers it, and Word does not for its notes, headers, comments and boxes. A caller sees unread empty and takes the reading for whole. The contract's prose alone says so.
- **Evidence:** Probes: an ODT list item gives lead '' and unread []; a numbered paragraph in a Word box and in a footnote gives lead '' and unread []; the same item in a Word body with an undefined list is stated. Two readers, one fault, two answers.
- **Source:** 8ghvb1; x48v7a; contract.ts Unread (stated and never left out silently)

## V13 (gap)

- **Where:** packages/found/formats/contract.ts:630 (symbols-unread); src/docx/story.ts:624 (sym); src/odf/walk.ts; src/pptx/slide.ts
- **What:** A symbol font's own characters are stated only where Word writes a sym element. Written as private-use characters in ordinary text, as every deck and OpenDocument file has them, they are given as text, count as words and make a unit of their own.
- **Evidence:** Probes: ODT paragraph U+F0FE is a body unit of that character, unread []; the same in a slide and in Word's own w:t; the same box as w:sym is counted and left out.
- **Source:** 8ghvb1; contract.ts symbols-unread (characters that stand for no text)

## V14 (gap)

- **Where:** packages/found/formats/src/docx/index.ts:327 (graphicSection), src/pptx/structure.ts, src/rows/xlsx.ts (structure) against src/odf/document.ts:228
- **What:** A chart that could not be read is in the structure's unread for ODT and ODP and in none of the others', so two formats state one fault differently. The contract does not say that the structure leaves it to the units.
- **Evidence:** Probe: a chart cut short. DOCX, PPTX and XLSX: units say markup-unterminated, structure.unread []. ODT: both say it.
- **Source:** contract.ts DocumentStructure.unread; 8ghvb1

## V15 (gap)

- **Where:** packages/found/formats/src/office/graphics.ts:124 (keeps; formatCode is never read)
- **What:** Dates among a chart's categories are given as serial numbers, and nothing says so. The cache states their format, which is passed over.
- **Evidence:** Probe: a category cache with format m/d/yyyy and value 45292 gives the line '45292\t0.123', where the chart shows 1/1/2024. The same date in the workbook's cell is read as a date.
- **Source:** m7p351 (its reason: a serial number means nothing to a reader); contract.ts openDocument (dates as dates); 8ghvb1

## V16 (gap)

- **Where:** packages/found/formats/src/odf/chart.ts:27 and :41 (table cells)
- **What:** Figures in an OpenDocument chart's table are lost or moved a column with nothing stated: a cell with a value and no paragraph is read as empty, and number-columns-repeated is not followed.
- **Evidence:** Probe: cells value 7 without a paragraph, then 'z' repeated 3 times, then a, b gives '\tz\ta\tb'. LibreOffice, from memory, writes neither, so the case should be rare.
- **Source:** x48v7a; cf3tg4 (an empty cell keeps its column); 8ghvb1

## V17 (gap)

- **Where:** packages/found/formats/src/docx/story.ts:586 (openedInText)
- **What:** What a Word file says of a table for those who cannot see it (tblCaption, tblDescription) is neither read nor stated, though the same is read of pictures, and of a table's frame in a deck.
- **Evidence:** Probe: a table with caption 'Cap' and description 'Desc' gives only its cell; unread [].
- **Source:** x48v7a; 8ghvb1

## V18 (gap)

- **Where:** packages/found/formats/test/docx-shown.test.ts; test/odf-shown.test.ts; packages/found/reading/test/machine-document.test.ts:267
- **What:** New promises are untested: a restarted level with a startOverride (V4); a numbering part over its limit; a chain of styles as long as a file may hold (V1, V3); equal neighbouring words in a diagram (V5); an OpenDocument chart over its limit or encrypted; and, in found/reading, that list-numbers-unread makes a reading partial, where only symbols-unread is tried.
- **Evidence:** Read against the tests of the change; the first, third and fourth hide the defects above.
- **Source:** gjgwft; 2nzkzj (a test proves a promise of the contract)

## Held under probe

- **Memory:** in a 128 MB heap, 400,000 plain, 395,000 numbered and 330,000 run-styled Word paragraphs, 240,000 table cells (Word, ODT), 300,000 paragraphs each in a style of its own (Word, ODT) and 400,000 ODT paragraphs with a span were all read, at 37 to 63 million characters. A larger one was refused with its figure.
- **Faults stated:** an undefined list, a number form not read, a damaged chart, an object that is no chart, an absent `meta.xml` in ODS.
- **Read and found sound:** `readPartPieces` and its bound; `reader-failed` in `found/formats` and `found/reading`; `picturePages`; `compareProvenance`; the pager's cursor; covered cells in `readCells`. No module state, clock, randomness, old id or TODO came with the change, and no citation is stale. The folds of questions 9 to 14 are listed in the builder's report.
