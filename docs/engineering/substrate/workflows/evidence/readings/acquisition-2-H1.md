# acquisition, reading 2, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/reading/pictures.ts:297 (settle); carried on by src/reading/end.ts:196-210 (carry) and src/units.ts unitIndexed/unitShown
- Source: contract.ts UnitShown (`hidden`: 'whether the file hides it, by a hidden slide, one the deck's order leaves out, a hidden shape or sheet'; `false` 'says only that the file was not seen to hide it', but here it was seen); canon vkfdk1 ('What was hidden is a hidden sheet, row, column, slide or shape ... each is read, and is said to be hidden')

SERIOUS. Words an engine read in a picture that stands on a hidden slide are landed with `hidden: false`, written as a constant, although the file says the slide is hidden and this package has read that. Probe: a deck of three slides, the second `show="0"`, with a line of text and one picture. After the picture is read, readText gives ["First slide" hidden false], ["Secret plan" hidden TRUE], [picture-words "PICTURE WORDS" hidden FALSE, anchor slide 2], ["Last slide" hidden false]. The text index is given the same false (`unitIndexed`), so a search shows hidden words as shown. unreadOf lists nothing any more, so nothing else warns of it. The flag is false in every case: a picture in a hidden shape or on a hidden sheet goes the same way, and where several pictures leave the anchor null, nothing says that the words may be hidden ones.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/body.ts:138 (LOSES_NO_TEXT / textLost); effects at src/body.ts judgeComplete/missingOf, src/reading/pages.ts:71, src/kinds/reading.ts `ofPart: others || isCut`, src/kinds/telling.ts entriesOf
- Source: contract.ts UnreadItem ('where `textLost` is `false` all its text was read'), TextComplete ('`whole`: all its text'), KindTold.entries, contentOf.ofPart; found/formats UnreadCode `tag-over-limit` and `links-unread`; canon x48v7a, 602wa6

SERIOUS. A web page whose text was read whole is told as read in part, with text missing and over a limit, because it holds one tag longer than 64 Ki characters. For a web page, found/formats' `tag-over-limit` says only that attributes past the limit did not tell whether the element is furniture, or that a link is not listed; no text is lost. Here every `tag-over-limit` counts as text lost. Probe: the same court page captured twice, once with an extra `<div data-state="...90,000 characters...">`. All eleven units are identical. The first is `complete: whole`. The second is `complete: partial, overLimit: true`, with unreadOf {code: tag-over-limit, textLost: true} and contentOf.ofPart true. An ASP.NET page's __VIEWSTATE input, or a data: background, is such a tag, and both are ordinary on municipal and legislative calendar pages. By the code (not probed), a page watched by membership then answers `entries: in_part`, is compared by its substance alone and is called degraded. `links-unread` ('Links may be missing', among others where one part of a deck makes more links than are held at once) is judged the same way: links missing is told as text missing.

## H1-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/units.ts:307-318 (seqOf), used at src/reading/end.ts:163 and src/reading/land.ts:197
- Source: contract.ts UnitShown ('stands after the page or the paragraph that shows it (`anchor`)'), readText ('units in the document's order', 'at a place in it'), unreadOf ('in the document's order'), picturesOf ('in the document's order')

A picture whose paragraph or slide holds no text of its own is put at the end of the document, not after the place that shows it. seqOf looks for a unit in the anchor's region and, finding none, answers MAX_SAFE_INTEGER. A picture alone in its paragraph is the usual case in a Word file. Probes: (a) DOCX 'Dear Clerk' / picture alone at paragraph 2 / 'Second paragraph' / 'Yours, Ann': the picture's words, anchor paragraph 2, come after 'Yours, Ann'. (b) A deck whose slide 2 is a picture alone: its words come after 'Last slide', and readText from the place slide 2 answers 'Last slide' first, passing over that slide's words. By the same function the `picture-unread` item, whose place is known, is listed by unreadOf at the list's end and not in the document's order.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/kinds/reading.ts:108 with src/kinds/judging.ts:250 (isOlder) and src/kinds/reading.ts readersNewer
- Source: contract.ts TextRepair ('it was read by an earlier version of its readers'), startAcquisition ('A text could be read better for the reasons of `TextRepair`'); canon wcnrqy, twvbj2, vxxwb2

A document whose kind's reader was given up (its reader threw three times, or its file could not be had at three tries) is never listed as readable by newer readers. readKind's `end` branch keeps `madeBy: before?.madeBy ?? null`; on a first reading that is null, since land.ts writes the first profile with madeBy null, and isOlder answers false for null for good. So when a later version of this program mends the reader that threw, or raises UNITS_VERSION, `textOf.better`, `textStatesOf` and the log's repair list never say `readers_newer`. The document stays `reader_failed` and nobody is told that reading it again would help.

## H1-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/queue.ts:152 (turnsDue, LIMIT WEIGHED_MAX) and src/values.ts:51
- Source: contract.ts startAcquisition ('Where more is due than a batch, each takes what serves an objective's open gap first, then an aspiration in force, ... then what has waited longest'); canon pnt2q9

The order by what the work serves is judged only among the 1,000 rows that have waited longest. After an import of, say, 5,000 documents, a document that serves an objective's open gap and came in last is not weighed at all until about 4,000 others have been read, though more than a batch is due and the contract says such work goes first. Neither the contract nor CLAUDE.md states the bound.

## H1-6

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/body.ts:279 (settlePicture)
- Source: contract.ts unreadOf ('answers everything of it that was not read ... every picture unread is here, with the page or the place that shows it')

In an office file with several pictures, unreadOf goes on listing every one as `picture-unread` until the last is read. After nine of ten are read it still answers ten items with textLost true, at places whose picture's words may already stand in the text. The builder's own test asserts it (two items after one of two was read). A reason is given in a code comment (the file reader doesn't say which picture stands where) and the owed file names it for found/formats, but unreadOf's contract does not say that an item may be of a picture already read.

## H1-7

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/kinds/telling.ts:61 (factsShown)
- Source: contract.ts contentOf ('Where the facts are more than one answer to the assistant holds, the longest are not given'), ASSISTANT_READS.characters

For the assistant, the facts of a document whole are cut as soon as they pass half of what an answer holds (15,000 characters) wherever the document names anything; the contract says that they are cut only where they are more than one answer holds (30,000). Facts of 20,000 characters lose their longest on every page of the answer. `notShown` does name them, so nothing false is told, but what is promised is not given.
