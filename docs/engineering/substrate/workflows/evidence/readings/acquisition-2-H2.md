# acquisition, reading 2, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/parts/agenda.ts:266-296 (line 271 `key: at ?? line`, line 284 `?? key.from`), with itemAt at 336
- Source: contract.ts InterpretKind ('A link that two items may hold, or that stands between two, is tied to neither'); canon ypddrk

SERIOUS. In a PDF agenda, an item whose own number stands twice on its page, or that has no key, is given the whole page as its stretch. The comment above line 271 says the opposite: 'the item has no stretch of its own'. `onceIn` answers null, so `key` becomes the page from its start to its end, `subject` and `label` are null, and `holds` runs from the start of the page to its end. A link in the part of the page that no other item holds is then held by that item alone, and `itemAt` ties it there. That covers the files of the previous item that run over from the page before, since that item's stretch ends at its own number when the next subject isn't known.
Probe: I ran the file's own functions from `closed` to `itemAt` with stubbed state. Page 1: '... 24-0100 Attachments: View Report'. Page 2: 'View Supplemental Report Subject: Contract amending file 24-0512 with Acme ... 24-0512 Attachments: View Staff Report'. Item 24-0512's stretch came out as the whole of page 2, and 'View Supplemental Report', a file of item 24-0100, was tied to 24-0512. It would go to `recordFileMemberships` as a membership of the wrong item, and the part would say `done`. An item's title that repeats its own file number is ordinary in such agendas.
The existing test has only numbers that stand once, on one page. Look for the same fault wherever `at` is null: the sort by `key.from` and the previous item's `key.to` also use the made-up whole-page line.

## H2-2

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/parts/work.ts:134-137 (agendasAfter) and :164 (isGiven)
- Source: contract.ts InterpretStands (`text_given_in_part`, `links-unread`) and InterpretKind `agenda_files`; canon 6vd4ys

An agenda part that ended `not_done` with `text_given_in_part` has given the files it could place, 'what it found being given all the same'. It is still never looked through again when a file it links to comes into use later. Both the query and `lookAgain` admit only `done` and `links-unread`. So of a long agenda, or one with an unread page, only the files already held when it was opened are ever tied, until somebody opens or cites the part again. Agendas read whole and those with `links-unread` do pick up later files, which the package's own test shows. Nothing shown on the part tells the difference.

## H2-3

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/standing/ended.ts:62-63 and /home/user/wt/p10-acquire/packages/intake/acquisition/src/parts/index.ts:45
- Source: contract.ts InterpretStands (`no_text`: 'no text was read at that place')

A request for pictures changes no part, a part whose place is one of those pictures included. A member opens or asks for a picture nobody has read, and its `names` (and `dates`, for a request) end `not_done: no_text`. When an engine then reads the picture and its words land at that place, `interpretedParts` goes on telling every reader `no_text`, which the contract defines as 'no text was read at that place'. That is now false. The true answer is `no_reader`, and it comes only once somebody opens, cites or asks for the part again.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/reading/transcription.ts:121
- Source: contract.ts transcribePages ('A page the model gave nothing for stays unread'; 'pages whose text was kept stand')

Where a step's pictures go out in more than one call of the transcriber (each about 16 MB) and a later call is answered by another model or version, that later answer is dropped whole: `return answer`. A model did give those pages' text, and the account may have paid for it. The pages are nevertheless left unread, and nobody is told that a text was given and thrown away, so the member can only pay again. The function's own comment says 'nothing paid for is lost'. The contract leaves a page unread only where the model gave nothing for it, or where the transcription was cut off. It is rare: it needs large page pictures and a change of model between two calls. Found by reading, not run.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/calibrating/due.ts:38-39
- Source: contract.ts CalibratedEngine.owedSince and measureEngine ('Until a team does this nothing is owed'); canon aqe6nw

The comment on `dueOf` says 'Nothing is owed from before its measuring was turned on'. Only the cadence is held to `turned_on`; a signal is not. Take a signal given while measuring was on, measuring then turned off (`measureEngine` with a null probe deletes the engine's row and leaves the signal unanswered), and measuring turned on again weeks later at the same version. `owedSince` and `nextDue` then answer the old signal's date, so the engine is told as owed since a time when nothing was owed because its measuring was off. `later(..., turnedOn)` is missing for signals. Found by reading, not run.

## H2-6

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-acquire/packages/intake/acquisition/src/kinds/comparing.ts:429 and :449
- Source: contract.ts ChangeShown ('Two readings made by different readers are said to be so (`readersDiffer`)')

`readersOf` answers an empty text for a side that has no reading: refused whole, still waiting where the bytes are the same, or a register's kept file. `shown` then finds the two unequal and answers `readersDiffer: true`. So two documents of identical bytes, one read and one not read yet, are told as 'made by different readers' although only one reading exists. The same happens where one of the two was refused whole. The flag is defined for two readings and should be false where either side has none.
