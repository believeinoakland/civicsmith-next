# acquisition, reading 3, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/parts/agenda.ts:326-337 (lastBefore, `close.lastIndexOf(words, until)`), used at :313-315 (itemsOf, `next.subject` as the end of the item before)
- Source: contract.ts InterpretKind `agenda_files` (a link that two items may hold, or that stands between two, is tied to neither); InterpretStands; canon ypddrk

SERIOUS. A file that stands in one agenda item is recorded as belonging to the item before it. An item's stretch ends where the next item's subject begins, and that place is taken as the LAST paragraph before the next item's number that contains the subject's words. Where the words stand again between the subject line and the number (a recommendation or 'From' line that repeats the title, which is common), the end falls after the next item's real subject line. A link on that subject line, or on any line before the repetition, then lies wholly in the earlier item's stretch and in no other, so itemAt gives it to the earlier item. Shown by a probe over the real docx reader and the real agenda reader, nothing landed by hand. Paragraphs: 'Matter: Resurfacing of Quay Street' / 'Submitted by: Harbour Office' / 'Proposal: Approve it' / 'M120/27' / link paving / 'Matter: Lease of the shed' (itself the link lease.pdf) / 'Submitted by: Harbour Office' / 'Proposal: Approve the Lease of the shed' / 'M121/27' / link leasereport. contentOf gave subject 'Lease of the shed' for M121/27. After openPart of the whole, GIVEN held [paving, para 5, given], [lease, para 5, given], [leasereport, para 10, given]: the lease file was given to substrate/ties as a membership of M120/27 (para 5), and the part reads `done, found 3`. The same function serves PDF, office and web agendas. Its like: `Items.from` (:297) uses the first item's last occurrence too, so a web link on the first item's real subject line may not be told as `links-unread`. Probe: /tmp/claude-0/s/763095083516/scratchpad/p10-acquire/check-H2/probe3/probe.cases.ts, case 'agenda'.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/kinds/comparing.ts:434-445 (pagesDiffering)
- Source: contract.ts ChangeShown (`pages`: null where the documents have none or that cannot be said) and compareCaptures; canon 8ghvb1, ksyp4z

SERIOUS. compareCaptures names pages as pages whose text differs when they were only not read. The function answers `null` only where a page that has a record is unread, partly legible or undecoded. It never asks whether text is missing that no page record tells: the `rest` items of unreadOf, such as `pages-missing`, `structure-reconstructed`, or `reader-ended` where a first reading stopped after some pages had landed (stoppedAt writes no records for the pages left). Pages with no record in one of the two are then listed as differing or gone. Shown by a probe through the real PDF reader. Of two PDFs of one address, the first has 3 pages read whole. The second has the same first page and declares 3, two of whose page objects are missing: textOf says `partial`, reading.pages 1, and unreadOf lists `structure-reconstructed` and `pages-missing`. compareCaptures answered `pages: [1,2]` in both directions, though nobody read pages 2 and 3 of the damaged one and nobody can say whether they differ. Nothing in the answer says that text was missing. `lacksText` in the same file already knows it (row.complete === 'partial'). Probe: same file, case 'pages'.

## H2-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/calibrating/acts.ts:44-49 and :103
- Source: contract.ts recordCalibration ('it turns its measuring on where it was off'), CalibratedEngine.owedSince (at once for one with no live calibration of that version); canon cpp0gx, aqe6nw

Recording a calibration overwrites the engine's measuring where it was already on. turnOn's ON CONFLICT sets `version` and `probe` to those of the measurement. If the team has turned measuring on for version 2 (owed at once, with no live calibration of it) and a member then records a measurement of version 1, or one by another probe, the engine row becomes version 1 (or the other probe), `owed_since` is cleared, and the next measurement is due in thirty days. What was owed for version 2 is gone and nobody is told. The contract says only that recording turns measuring on where it was off. Following a newer version may be meant, so the contract should say which. Found by reading, not probed.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/proposing/acts.ts:90 and :99
- Source: contract.ts NamesRefused `quote_not_there`, acceptReading, TextWaiting; canon 8ghvb1

acceptReading answers `quote_not_there` when the document's text cannot be read at that moment, as while it waits to be read from its start after its bytes were altered (textInUse refuses `text_waiting`), and while a first reading is still landing (the judge's own `text_waiting` is turned into it). That code tells the member that the proposal's words are not the document's own at the place, which nobody has judged. proposeReading and stateReading tell `text_waiting` apart; acceptReading's refusals in the contract list no such code, so the contract lacks one too. Found by reading, not probed.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/parts/cells.ts:45 and :50-55
- Source: contract.ts cellsIn, InterpretKind `cells`; canon 63h1kb, 2qbz34

The cells of a delimited file with more than 1,000,000 cells can never be read, not even a small range of it. The delimited branch always reads the whole file (`{ whole: 'delimited' }`), and readCells refuses it `over-limit`, so the part reads `not_done: over-limit` and every cellsIn answers `cells_unreadable`. The sheet branch meets the same refusal by reading as many whole rows as fit. Any table file over 20 MB (readBounds.table.bytes, wholeFile at :45) is refused in the same way, while members are told that spreadsheets up to 50 MB or about 1 million rows are read whole. The refusal is stated, so nothing false is told, but the act does nothing for documents within the published limit. Found by reading, with the figures from found/runtime-limits; not probed.

## H2-6

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/parts/work.ts:128-158 (fileCame, agendasAfter, oweAgendas), with queue.ts turnsDue
- Source: contract.ts startAcquisition (`text-asked` is a consumer of its own so that what somebody waits for is not held up); canon pnt2q9

Each document that comes into use has every interpreted agenda looked through again that has a link with no file held, or reads `links-unread` or `text_given_in_part`. No address is compared first, so each such agenda's file is opened and parsed anew. These rows go in `text-asked`, the lane of what members wait for. They carry no asker and an earlier `since`, so they go before a member's later request to read a page, a picture or a part (20 rows a run, one minute). While many files are brought in, a team with many interpreted agendas has its members' requests wait behind this background work. The contract says that lane exists so that what somebody waits for is not held up by a long backlog. Found by reading, not measured.

## H2-7

- Marked serious by the checker: no (severity given: standard)
- File: packages/intake/acquisition/src/parts/index.ts:22-27
- Source: canon 253mer, n51h7f (a comment stands above what it is about)

Two doc comments stand one above the other over a single export statement. The first (on the record's resolver of PART_ASK_ID) is about `partAskSeen` and the second about `askForParts`, so the first is attached to nothing and a reader takes it for a leftover.
