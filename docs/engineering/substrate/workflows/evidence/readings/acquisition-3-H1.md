# acquisition, reading 3, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/acquisition/src/reading/end.ts:392 (stoppedAt: hasLanded), with end.ts:332-365 (endWithout) and src/reading/begin.ts:140-187 (begun, put)
- Source: contract.ts:467-471, the state table: 'what landed stands until the first new piece lands', and 'its reader fails for good after a piece landed' leads to `read`; canon ksyp4z (a document is never emptied); canon x48v7a

SERIOUS. A document whose first reading had already landed text is emptied and told as refused whole, if its saved state is lost and the reading begun again then fails for good before its first new piece. hasLanded looks only at the new ladder (landed >= 0 or batch > 0), which starts at -1, and not at the text that still stands from before (ladder.input.held, documentRow.body). So stoppedAt states a refusal, endWithout calls standsNow(not_read, body null), the index is told null, and clearOld owes the clearing of the body that stood. Shown by a probe (scratchpad p10-acquire/check-H1/r3/a.cases.ts, 'again fails'): a PDF of one text page and two scans stood at `reading`, its first page landed and searched. The ladder rows were then removed (as after a change of this program, or in a copy put back) and the storage gave no file for three tries. The answer became {text: not_read, why: reader-failed, code: files_unavailable}, and the search found nothing. A day after the file was back it was still not_read. The same storage failure with the ladder kept ends as `read` in part with the text kept. The text comes back only if a member asks for a reading again. The likely ways to meet it are an update that no longer reads the saved state together with a file its reader fails on, or a copy put back whose files arrive after its rows.

## H1-2

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/kinds/built-in.ts:50 (mayName only for the staff directory), used by src/kinds/reading.ts:183-190
- Source: contract.ts:1194-1199 (`Named`: a street is left out of a line that may name a person) and 1224-1225 (`contentOf`); canon vkn739; harvest ruling 407 (a)

A home street beside a person's name is taken into rows from agendas, minutes and staff reports, because only a directory, rosters, charts, registers and three Legistar lists are marked as naming persons. A probe with the shipped Oakland profile, using the same cleaner with mayName false (check-H1/r3/d.ts), gave these. Minutes: the legislation entity has label 'Appeal by Jane Doe, 1234 Elm Street' and fact from 'Jane Doe of 1234 Elm Street, Oakland CA'. Agenda: label '... Settlement With Jane Doe Of 1234 Elm Street'. These land in `name`, are found by documentsNaming, and travel in exports, with no `leftOut` fact. Telephone numbers are removed there. The contract's own examples ('as of a directory, a roster, a chart or a register') don't mention these kinds, so this may be a choice, since an agenda needs the address of a planning item. If it is one, nothing in the contract says that such a line keeps the street of a person it names. It needs either a mend or a stated limit.

## H1-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/requests.ts:149-152 (progressOf)
- Source: contract.ts:484-487 (`Progress.about`: null until enough has been read to measure by); canon gfggbf

The estimate of when a first reading ends is given as soon as one page has landed. It multiplies the time that page took by the pages left, though the page may have been read by this program in no time and the rest are for the OCR worker. It also ignores a step that is known to wait. A probe (check-H1/r3/a.cases.ts) of one text page and two scans, with the OCR worker unreachable, answered progress {read 1, total 3, about 09:30:00}, which was the instant it was asked, beside stalled.next 09:35:00. A member is told that it ends about now, while two of three pages are unread and the next try is five minutes away. For a request of pages or pictures the measured speed of each worker is used (secondsFor); a first or whole reading does not use it.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/acquisition/src/kinds/judging.ts:207-212 (formatTold)
- Source: contract.ts:604-610 (`DocumentProfile.format`); canon z4kz1j (strict TypeScript, a contract the compiler checks) and 19f91f

For a document whose format could not be told, textOf answers profile.format with `by: null` and `declared: null`, forced past the compiler by `as unknown as FormatHeld`. The contract's type for these is DetectedBy and DeclaredAgrees, neither of which has null, and its comment does not say that they may be missing. A probe (check-H1/r3/e.cases.ts, 'unknown') on bytes of no known type returned {"format":null,"unread":null,"variant":null,"by":null,"declared":null}. A user that maps every code of `by` or `declared` to words, as the edge does, compiles and then meets a value it was promised could not come. Either the contract states the null or the profile gives no such field.

## H1-5

- Marked serious by the checker: no (severity given: standard)
- File: packages/intake/acquisition/src/parts/index.ts:22-27
- Source: The commenting standard t0er24 (253mer: a comment says how the code it stands at meets its purpose)

Two doc comments stand one after the other above one export. The first ('Whether the row of a member's request is held, and its document and all it was for are seen: the record's resolver of PART_ASK_ID') is about partAskSeen, but it is followed by the comment on askForParts and is attached to nothing. A reader or an editor shows the wrong comment, or none, for partAskSeen.
