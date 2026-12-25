# H2: where a text stands to for what cites a document. Written before the account and the earlier findings were read.

H2-1 defect. src/pieces.ts:95 (halfOf) with src/missing.ts:83 (whyUnread). A page half landed whose record says `noPdfWorker` is told `no-pdf-worker`, not `reader-ended`: halfOf spreads the record and whyUnread asks noPdfWorker first. Probed: 1000 runs, first batch, given up: unreadOf gives why "no-pdf-worker". pagesStand.why and costsWords (ending.ts:101) take the same. Breaks UnreadItem ("so is one of whose words only some have landed (`reader-ended`...)") and the second table ("A page half landed is told as unread (`reader-ended`)").

H2-2 defect. src/missing.ts:334, 342-350 (goesOnPast). Of a text cut short, a place that goes on past what was read is told `whole`, with only part of its words:
 a) a sheet's range that overlaps the last block and is not around it: rows A1:B3 read, the rest cut; passageText of A2:C9 and of B1:B9 give the words of rows 2-3 / 1-3 and read "whole" (A1:Z99 is "in_part", A7 "not_read"). extentRelation says `disjoint` of two that overlap.
 b) a slide that is the last unit: slide 2's own unit landed, its text boxes (units of their own at slide 2, shape n) not come to: "whole", since the relation is `same`.
Breaks PassageText.read (`whole`: nothing that stands there is missing), x48v7a, 8ghvb1. Also `passageParts`.

H2-3 defect. src/missing.ts:337. A place outside the body without words is told `whole` ("the place holds no text") though the reader says words of just that kind may be missing: where the lack names a part (`where.part`) and no `at`, a doc-part or envelope place is judged by equality of part names, even if `apart` is false. Probed: relationships of word/document.xml unread (textLost, apart false): "footnote 3" of word/footnotes.xml and a comment of word/comments.xml give [], "whole", while an empty paragraph gives "not_read". found/formats says notes are named in those relationships. Breaks PassageText.read, 8ghvb1.

H2-4 defect. src/passages.ts:226-227, src/missing.ts:313-320. An envelope item, or a part, of a document whose things of that kind were never looked for is `whole` with no parts. Probed: PDF of one read page: passageText of an envelope comment gives [], "whole"; besideText envelope of it gives lookedFor false. Two answers disagree; only `core-property` is spared. Breaks PassageText.read, 2j973e, 66ax1y (no zero for what was not looked at).

H2-5 defect. src/missing.ts:334. Of a text cut short, a place without words inside what was read is `not_read`, though nothing is missing there: an empty cell B2 of rows A1:B3 read, or an empty paragraph before the last one read, once a `rest` stands (`!hasText ||`). Breaks PassageText.read, "judged ... for the place alone", `whole`.. "where there are no `parts` the place holds no text"; `not_read` needs some missing there.

H2-6 gap. src/missing.ts:114 with src/picture-places.ts:42-55 and src/pieces.ts:95. A page half landed that paints a picture: picturesOf lists it unread, owed and askable, while unreadOf has no count of it and textsHeld says picturesUnread false. Probed. Breaks unreadOf ("every picture unread is here, with the page or the place that shows it") and TextHeld.picturesUnread.

H2-7 gap. src/ending.ts:317-333 (refuseWhole). A first reading refused whole after pieces of it landed writes producers `[]`, and drops who read its pages; readingsOf tells a reading made with nobody. Probed with one page read by OCR. Breaks ReadingPast ("the programs and engines it was made with"), 7kjcr1.

H2-8 gap. src/missing.ts:216-226, 242-243. An office file all of whose pictures were read, one under four-fifths legible, still lists each place as `picture-unread`, while picturesOf says all are read and textsHeld.picturesUnread is false. Probed. Breaks unreadOf ("each place that shows one is listed until all of them are read") and UnreadItem. The contract has no item that says "partly legible" of a document without pages, so the contract needs a word too.

H2-9 gap. src/cells.ts:52-57. A range cut out of a block leaves out the rows that are empty in it and says nothing of it: B1:B9 over rows b / (empty) / f gives "b\nf" at place B1:B3, so f reads as row 2. Breaks cf3tg4 (each row keeps its number), which the function cites.

H2-10 gap. src/stands.ts:70. A scan no engine read (`no-ocr-worker`), and any text given up before words, has noChain `no_text`, "it was read and holds no text", while complete is `partial`. Probed. Breaks NoChain's own words, 6jpmbz, 33jd38. The type has no value for it: the contract's gap.

H2-11 gap. src/passages.ts:97-108, reading.ts:80. readText from a place where no words stand (a cell past or between blocks of the second sheet, a picture an office file ties to a paragraph, a table or part without words) begins at the document's start and doesn't say so. Probed: from Notes!C9 the first unit is of sheet Fees. Breaks readText ("at a place in it").

## After the earlier findings were read (before the account)

H2-12 defect. src/passages.ts:98-107 (beginningAt). readText from a slide or a paragraph that holds only a picture whose words were read begins after those words: probed, slides 1 "First", 2 a picture read "SEAL", 3 "Last": from the start First, SEAL, Last; from slide 2 only Last. unitsAt passes over pictures (atSeq > 0), and the search for the next unit looks at the unit's own place, never at its `anchor`. Breaks readText ("at a place in it") and UnitShown (the picture "stands after the page or the paragraph that shows it"). The like of reading 2-H1's H1-3.
Not the like: machineRead of a page is taken from the chain (1-H1-1); looked for with a page lost (1-H1-3); a reading in place tells its asker, tier and place among readings (1-H1-4); hidden pictures (2-H1-1); a place not read is told (1-H2-9).

## From the account

H2-A1 gap. src/passages.ts:129 (linesWithin). A line that crosses the rectangle's edge is left out and `read` is still `whole`, so words that stand partly in the cited rectangle are missing and nothing says so (the account admits it, "since the line was read"). Breaks PassageText.read (`whole`: "nothing that stands there is missing").
H2-A2 defect. src/cells.ts:54. The account says of a tab inside a cell that "nothing here can tell it" (nse0zh31b). It can be told wherever a row splits into more cells than its block's range has columns (A1:B1 with "a\tx\ty"); the code cuts it all the same and gives B1 as "x", `whole`. rowsOf already answers `null` (the block whole) where lines can't be told apart. Breaks passageText ("returns the text there"), 8ghvb1. By reading, not probed.
