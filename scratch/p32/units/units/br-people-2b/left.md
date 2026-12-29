# br-people-2b: stopped on the coordinator's word, 29 December 2026
No blind reader has read any of it. No pull request, no notice closed, `pnpm check` and package-keys not run.

## Commits, on claude/br-people-1 (a816c74f7 merged in, c9650ee03; the paper's conflict kept ours)
- a716afa24 found/redaction: where each cell of a table stands (`CellPlace`), `hidden`, `refuse_others`, `followed`.
- e095120f4 slice/renditions: tables told, lists covered; HomeDetail `person_fact` with its labels, checker text and words; the new title of 6mfsp9 in every citation.
- 516a39275 the black over a name in a PDF widened (whole inches, at least two, up to letters that stay); links of a covered row (`CoveredCopy.links`).
- fdfddce7d slice/case-drafts: `person_facts`, `DraftPerson.beside` (an owner's alone).
- Last commit, WORK IN PROGRESS, DOES NOT COMPILE: slice/case-evidence.
Passed by `pnpm once`, each file at its last change: redaction pdf, find, may-stand (find and may-stand before the merge and the wider box); renditions renditions, listed; case-drafts writing, case-drafts. Written without a run since: case-document, case-checks/calculations.ts, case-checker, edge/words.

## Exactly where it stopped: slice/case-evidence
Done in src: `ofOccurrence` (njgrz556e, reach.ts: needs imports of `OccurrenceRead` and `json`; no test), `LOOK_TABLE` with `fact_gone` (standing.ts), `listsSaid`, `factKeys`, `listedBy`, `saidBefore` with `lists` (said.ts), lists given to `carry` (material.ts), the parser of `ListsSaid` (declare.ts: `LISTED_WORDS_MAX` isn't defined yet).
Not done:
- limits.ts and contract.ts: `LISTED_WORDS_MAX` 1,000; `ListsSaid` as the paper has it; `HomeDetailsShown` with readsHeadings, tables, tablesMore, hidden, hiddenMore, lists (what was last said, also where it counts no more); `ListUncovered` with its causes. The contract still says the old forms.
- look.ts: `NOTHING_READ` with the new fields; `listedBy` given to `coverDocument`, also where no place is covered; the causes marked_though_none, table_unsaid (with its place), nobody_covered, fact_unsaid; `detail_unknown` for an unknown table, column, fact or word (`CoverUnmade` by "list"); facts asked again in the writing transaction (`shown_moved`). `ownerOf` takes no "list".
- tests of all that, and of njgrz556e; the old tests' `lists: { is: "covered" }`.

## Not begun
- slice/review-copies src/parts.ts: `person_facts` in the order. Its types fail till then, and those of every package above it.
- comments of case-check-forms and case-judging; edge/words (the part, `fact`, `beside`, the causes, screens); ui/case (the whole screen of §8, drawn and looked at; case-home.ts:276 fails on "list_unknown").
- the paper: my changes below; ids.txt is there; account-build.md and body.md aren't written.

## What serves lists alone, and what doesn't
Lists of private persons alone: renditions src/listed.ts, src/named.ts, their part of covering.ts (`listIn`, `Covering.listed`), `ListedCover`, `PrintedTable`, `CoveredCopy.elsewhere/links`, columns `listed` and `beside` of COVERED; `CellPlace` and `hidden` of found/redaction; case-evidence's `ListsSaid`, `fact_gone`; `person_fact` of HomeDetail, its labels and words; test/listed.test.ts and three cases of covering.cases.ts.
Serves more: `refuse_others`, `followed` and the wider black (home addresses found by words are helped too, but tests name lists); `person_facts` and `beside` (the case's own words, 1180 and 1185); `ofOccurrence` (njgrz556e, no bearing on lists: can go alone).
The migration of COVERED (step 3) deletes all kept covered copies, to be made anew; it goes if lists go.

## To put into the paper, if it stands
1. A heading's row stays only where a heading says something of a person; else the first row goes too. Titles above it stay and are told (`above`).
2. In a workbook and a delimited file a cell goes whole, so a "Name/Race" column keeps no race there; in any format a cell of it in which no name is found goes whole.
3. `elsewhere` tells each word once, with the first five places and a count; a number of five digits counts as a whole name.
4. `followed` gives the rest of the line, not an index. Addresses and facts are told so too, telephone numbers not.
5. A plain text whose lines are parted alike tells columns too.
6. The wider black, and the links of a covered row (coordinator's points 1 and 2). Links on a PDF's page aren't told by row.
7. A name in a picture that a machine read, or in a web page's menus, refuses the copy unless the member marked something on that page.
8. A contributor may take an owner's reason out, but not put another name or basis beside it.
Limit known: a name of a list with a word more ("Doe, Jane Marie") isn't covered where the text says "Jane Doe"; its single words are told.
