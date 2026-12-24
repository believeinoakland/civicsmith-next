# acquisition, reading 1, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/standing/ended.ts:136 (tell), reached from src/reading/end.ts:350 (endWithout)
- Source: contract.ts transcribePages: "the member who asked is told that it stopped short"; ACQUISITION_ITEMS: an item once a reading a member asked for "ends, or stops for good"; ReadingItemCode: "that it finished, or stopped"; canon gfggbf

SERIOUS (a promised telling is missing, and the member is told something false). For any attempt a member asked for, `tell` returns `told(asked.by, "asked")` without looking at `ending.why` or `ending.bound`. `stopped_short` is written only for `what === "first"` with nobody asking. So a transcription cut off when its pictures may already have gone to the model (steps.ts:330-342 isCutOff, then endReading, endWithout with `reader-ended`) puts the item {how the document stands, "asked"} before the member. That is the same item as for a transcription that finished with some pages unread. A whole reading again that failed beside a whole text is told as ["read_whole", "asked"], word for word what a successful one is told (standing.cases.ts:178 and across.cases.ts:158 expect that pair for success). Nothing in the item says that the attempt stopped or gave nothing.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/parts/agenda.ts:139-171 (itemsOf), 189-198 (itemOf), 296-298 (giveFiles)
- Source: The file's own rule, "Only what is certain by its place is given: a link that two items may hold belongs to neither here"; contract.ts InterpretKind `agenda_files` ("read from where they stand on the page"); canon ypddrk, 8ghvb1

SERIOUS (wrong memberships recorded). `giveFiles` looks only at `content.why` and never at `content.ofPart`, and `itemsOf` builds the items' stretches from the read units alone, so pages with missing text are simply absent from the order. Example: a PDF agenda whose page 2 is a scan nobody read, holding items 6 and 7. Page 1 ends in item 5, and page 3 goes on with item 7's attachment links and then item 8. Item 5's stretch runs up to item 8's subject (`to = next.subject`), so item 7's links on page 3 lie in item 5's stretch alone, and those files are given to `recordFileMemberships` as item 5's. The last item read has `to = Infinity`, so every link after a later unread page, or in the text past what the reader was given (KIND_CHARACTERS), becomes the last read item's. The kind is then told as `done`. Found by reading the code; not run.

## H2-3

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/parts/named.ts:78-97 (giveNames)
- Source: contract.ts InterpretStands: could not be done where "the reader of the document's kind gave nothing to go by", and a lack "is never told as none found"; canon ksyp4z, 6wqsfr (a look that found nothing only where the reader ran), 6x5p7p

SERIOUS (text the reader was never given is told as naming nothing). A kind's reader is given at most KIND_CHARACTERS (8,388,608) of the text (kinds/source.ts ownText). Kinds with `readsPart: true` (every built-in kind, financial reports, rosters, charts) then succeed with `why: null, ofPart: true`. `giveNames` checks only `why` and `isReadAt`. For a part that lies past the cut, `namesIn` finds no row and the part is settled `{stands: "done", found: 0, resolved: 0}`, though no reader ever saw it. Neither `ofPart` nor how far the reader got is consulted anywhere in src/parts. The same path calls `givesOnly(..., [])`: when a longer copy of the reading puts the part past the cut, names given earlier are marked at their holder as no longer given by the document. This is reachable for a long document within the 100 MB limit, and then only.

## H2-4

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/names.ts:201-210 (referencesOf), used by src/parts/named.ts:170-185 (giveStated)
- Source: canon vkn739: "No phone number of a person is taken from a source into Civicsmith's own data: not into rows, extracted fields or notes about people"; of a home address only the town, ZIP code and neighborhood are taken

SERIOUS (a person's telephone number or home street can be copied into another package's rows). For a stated or accepted name, the whole `quote` (up to 2,000 characters) is given to `substrate/entities` as the reference's `text`: `const text = quote ?? label ?? key`. Example: a `person` with label "Jane Doe" and quote "Jane Doe, 12 Elm Street, (510) 555-0134" passes `judgeNames`, since the quote is not judged. The number and street are then written to this package's `given.value` and handed to entities, which holds the reference with its text. For names read here the text is the cleaned label, so only this path does it. The contract says that the quote is not judged when a statement is refused or not. It does not say that the quote is passed on as a reference's text. The coordinator may want this one ruled on.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/calibrating/measured.ts:92-108 (worseOf)
- Source: contract.ts RestsOnWorse ("rests on a calibration a worse one took the place of") and restingOnWorse (a document is no longer one when it is "read again, or whose engine is measured better again"); canon hpv385

An obligation raised by a worse measurement disappears when a later measurement cannot be compared. Each superseded calibration is compared only with the engine's live one. Example: calibration 1 has letter A by probe P. Calibration 2 has letter C by probe P, which is worse, so the documents are listed and the to-do is raised. Calibration 3 has letter C by probe Q, so `driftOf(1, 3)` is `incomparable`. `restingOnWorse`, the to-do of `engineItems` and the repair reason `calibration_worse` then all drop those documents, though nothing was read again and the engine was not measured better.

## H2-6

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/calibrating/due.ts:31-40 (dueOf), with src/calibrating/acts.ts:44-49 (turnOn)
- Source: contract.ts CalibratedEngine ("its version; ... at once for one never measured"); canon cpp0gx, 23q1dy, 8yraw6 (a measurement is of a named engine and version)

An engine turned on at a version that was never measured is not owed at once. `dueOf` takes `liveOf(engine)`, whatever version that calibration is of. After `measureEngine({engine, version: "2", probe})`, where the live calibration is of version 1 and recent, the answer names version 2 with `owedSince: null` and `nextDue` up to thirty days after version 1's measurement. Meanwhile `liveCalibration(engine, "2")` answers null, and all that version 2 reads is undetermined. The contract's words ("at once for one never measured") are said of an engine shown with its version, so this may instead need a clearer sentence there.

## H2-7

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/proposing/acts.ts:227-232 (statedReadings) and :218 (withdrawStated)
- Source: contract.ts statedReadings ("answers the readings members stated of it ... those withdrawn included"); StatedReading `still` ("`null` where nothing is read there now"); StatedWithdrawn (`null` "while the document is out of use")

Where a document is in use but has no text now, `statedReadings` answers an empty list, which says that nobody stated anything of it. This happens for a public register's kept file, whose statements are deliberately kept (standing/leaving.ts: "What members stated of it is theirs, and stays"). It also happens after a copy is put back, for a document whose first reading had not ended, until its first piece lands again. `withdrawStated` likewise gives `holds: null` in those cases, though the document is in use. The code for showing them already exists: `stillThere` and `sourceStands` answer `null` there.

## H2-8

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/parts/cells.ts:205-231 (answered)
- Source: contract.ts ASSISTANT_READS ("of `cellsIn`, `cells`; ... no more than `characters` ... one item at least") and cellsIn ("at most `limit.reading.answer_cells`"); canon g4r999

The first row of an answer is always given whole (`if (i > 0 && ...)`), however many cells or characters it has. So one row of a wide sheet (an .xlsx row may hold 16,384 cells) goes to the assistant in one answer, against its bounds of 2,000 cells and 30,000 characters. A delimited row of more than 20,000 fields passes a member's `limit.reading.answer_cells` too. The contract allows "one item at least" and an item here is a cell, but `nextRow` cannot name a place inside a row. So either the row must be cut with a way to read on, or the contract must say that a row is never divided.

## H2-9

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/showing/cited.ts:58-83 (passageText)
- Source: contract.ts passageText ("returns the text there ... or refuses"); canon 8ghvb1, 6jpmbz, x48v7a

For a place inside the document where nothing was read, such as a scanned page still owed in a PDF whose other pages have text, `textAt` yields nothing and `passageText` answers `{ok: true, parts: [], cap: <from the document's chain>, machineRead: false}`. That is the same answer as for a page with nothing on it. A package that shows or keeps the passage cannot tell "not read" from "empty" without also asking `unreadOf`. Only a picture beside the text whose words were not read is refused (`place_not_text`). The contract doesn't say what is answered here, so the mend may be a sentence there or a code.
