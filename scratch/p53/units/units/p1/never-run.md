# The first runs, lowest package first (claude/br-p1-u7, 2 January 2027; every file below exists)
Each is packages/<package>/test/<name>.test.ts, and goes first by `pnpm -w once test/<name>.test.ts` in its package's folder. The number is the package's place by dependencies alone: whatever a package rests on has a smaller one. None has run since its last change. Item 1418's own files aren't here: they are Port B's (section 8). What the sections below say of who traced each still holds, but where this table differs in a name, the table is right.

| Place | Package | Files |
|---|---|---|
| 10 | slice/case-document | words-of-places, duty-ended |
| 11 | slice/case-judging | claim-word, which-words |
| 18 | slice/export | beneath |
| 20 | slice/review-copies | claim-covered, review-copies |
| 21 | slice/renditions | unseen-signs |
| 23 | slice/contradiction | beneath-side |
| 23 | slice/docket | names-nobody |
| 24 | slice/contradiction-acts | year-unfound |
| 24 | slice/docket-signing | borne-out-owed, listed-otherwise, address-told |
| 27 | slice/norm-answers | joined-behind, named-by-papers, joined-lost, joined-word, told-joined, joined-named |
| 29 | slice/case-checks | forbidden, joined-behind-bound, borne-out-told, joined-gone, joined-kept, office-alike, beneath-side, beneath-covered, outcome-over, own-words, email-told, address-kept, author-address |
| 31 | slice/determinations | gone-since, papers-gone, lost-since |
| 32 | slice/breach-effects | act-gone, joined-own, withdrawn-removed |
| 33 | slice/success-records | borne-out-again, gone-unseen, told-until, listed-joined, edition-says, outcomes-over, rules-over, outcome-removed, withdrawn-joined |
| 38 | slice/filing-facts | gone-letter, joined-letter |
| 39 | slice/filings | positions, looked-unknowing |
| 40 | slice/counsel-packets | event-withdrawn |
| 43 | edge/words | bound, say |
| 45 | ui/published | days-told, place-told, by-address |
| 46 | ui/case | borne-out, claim-word, docket-small, way-to-paper, ops, cite-told, duty-ended, docket, docket-word, docket-sent-messages, listed-back, office-apart |
| 46 | ui/matter | act-gone, not-known |
| 46 | ui/projects | entries-untrue |

- slice/review-copies has no covering.test.ts: its cases `covering` run by **review-copies.test.ts**, with `states`, `removing` and `keeping`.
- found/jurisdictions details isn't here, since it passed (section 2), nor are the seven of app/plane that are 1418's.
- **slice/case-facts, slice/case-words and tool/case-checker** have no new file; their suites are due by their changed src. They come before slice/case-document, but for tool/case-checker.

## The joint of P1: who traced each new or changed case file (begun at 94ca01a353)
"Traced": each act held against its op's refusals, each id and each expected answer, by a reader who didn't write it, as their file says. Files: read-*.md here, br-1409/read-*.md. Paths from packages/.

## 1. Never run, P1's own
| File (test/, its cases beside it) | Traced by |
|---|---|
| slice/norm-answers joined-behind | read-u5 |
| named-by-papers | read-u6 |
| joined-lost, joined-word, told-joined | read-u6-3 |
| **joined-named** | its writer (read-u6-3), and now me: read-joint.md, 4 |
| slice/case-checks joined-behind-bound, borne-out-told | read-u6 |
| joined-gone | read-u6, and read-u6-3 in its later form |
| joined-kept | read-u6-3 |
| office-alike, beneath-side, beneath-covered | read-u6-2 |
| outcome-over (its setting moved out) | read-u6, by diff |
| slice/case-document words-of-places; slice/case-judging claim-word, which-words (a name alone) | read-u4 |
| slice/contradiction beneath-side; contradiction-acts year-unfound; export beneath; filings positions | read-u5 |
| slice/docket-signing borne-out-owed, listed-otherwise; docket names-nobody | read-u2 |
| slice/determinations gone-since; breach-effects act-gone; success-records borne-out-again, gone-unseen, told-until, listed-joined (but its last line); filing-facts gone-letter; ui/matter act-gone | read-u1b-2 |
| slice/success-records edition-says, outcomes-over, rules-over, outcome-removed (changed lines); determinations papers-gone (a second more) | read-u1, read-u1b |
| **slice/determinations lost-since; breach-effects joined-own; success-records withdrawn-joined, listed-joined's last line; filing-facts joined-letter** | **by their writer alone** (account-u1b-1418). The reader of claude/br-p1-u1 has them. I read them through once against the contracts and found nothing wrong, but not act by act |
| ui/projects entries-untrue | read-u6, read-u6-2 |
| ui/published days-told, place-told, by-address | read-u7 |
| ui/case borne-out, claim-word, docket-small, way-to-paper, ops | read-u7 |
| ui/case cite-told (its third source), duty-ended (three days) | written by read-u7; **traced by me** |
| ui/case docket, docket-word, docket-sent-messages, listed-back, office-apart (a field `before: null`) | read-u2, by diff |

## 2. Never run, item 1409
| File | Traced by |
|---|---|
| found/jurisdictions details | ran and passed, 7 of 7 (read-5) |
| slice/renditions unseen-signs; review-copies claim-covered; case-checks own-words, email-told | read-6 |
| slice/case-checks address-kept, author-address; docket-signing address-told; review-copies covering (changed lines) | read-1, read-2 |
| app/plane program, ui cases and say.test.ts of edge/words | with 1399 |

## 3. Never run, item 1418 (Port B's)
substrate/time apart, apart-pairs, apart-told, events-moved, events-undone, known-as, known-by, known-each, sequence-held; money apart, steps-beneath; money-sums detector-sight, waits-unfound; norms kept-events, limit-in-text, undone; norm-binding undone; law undone; office-acts apart-statement, known-statement; datasets said-joined, event-joined; app/plane event-known, event-names, in-units, names, tools. Nothing here says who traced them, nor whether one ran: **ask Port B**. I didn't trace them. **See 8: once 1418 is on main none of them is P1's to run.**

## 4. Item 1399
Its new files ran first by themselves on claude/br-joint-1399 and passed (br-1399/runs/first-progress.txt); its list was still running when I looked. In the joint their packages' src is another, so they fall due again with each package. Held against P1 by reading: read-joint.md, 3.

## 5. First runs by `once`, all of section 1 and 2 but details
And these two, which no list named and which would have failed: **edge/words test/bound.test.ts and test/say.test.ts** (read-joint.md, 1).

## 6. Added with nw8en5kxb (2 January, account-lost.md; traced by their writer alone)
slice/determinations lost-since (a third case); slice/norm-answers told-joined (a new second case, and a parameter); slice/success-records withdrawn-joined 2 (bo is told the same as before now); slice/filing-facts joined-letter (a second case; the first moved into a function, unchanged). Changed src, so these files fall due too: slice/case-checks joined-kept and joined-gone, slice/breach-effects joined-own and withdrawn-removed. Port B's own new files of 1418, which the merge at c07a8d5b03 brings, are Port B's.

## 7. Gone on with by the last reading (2 January, read-lost.md; traced by its writer alone)
slice/filings looked-unknowing (its first case, six lines more); slice/counsel-packets event-withdrawn (its one case, where a hidden paper holds the event). Changed src: slice/filings basis.ts, slice/counsel-packets eyes.ts, slice/filing-facts blanks.ts. slice/counsel-packets had no change of P1's own before.

## 8. By item 1418's newest (2 January, a1602ab30e; read-1418-newest.md)
- **Section 3 falls away once 1418 is on main:** P1 changes nothing of its own in any package beneath the slices but found/jurisdictions, so all of 1418's cases run with its own list. So do its new ones since c07a8d5b03: substrate/analysis event-row-lost, event-lost-since; obligations prohibition, met-lost (a third case); slice/understanding overdue (a case turned).
- **Not one of P1's own never-run files is turned** by what 1418 changed since.
- **First too, if mend B is made:** ui/matter not-known (its case on what a phase can wait for; lines 82 and 88 change), beside act-gone. Mend A (slice/case-checks said.ts, cited.ts) turns no case and has none of its own.
- Both mends are made when main is taken in, before the first run.

## 9. By the label of a prohibition, and 1418's head (2 January, cb7423c347; account-forbidden.md; traced by its writer alone)
- **slice/case-checks forbidden** (new: test/forbidden.test.ts, test/workers/forbidden.cases.ts): first, by `once`.
- slice/case-document duty-ended: one sentence of it changed ("an obligation whose law or order ended").
- **slice/case-facts' whole suite is due now too**, since its contract changed; no other package comes in by that (Arch's count, open.md 8).
- ui/matter not-known: mend B is made (lines 82 and 88). Mend A is taken back, since 1418 itself no longer gives such a connection.
- 1418's new since a1602ab30e, Port B's, due with its own list and not P1's: substrate/obligations prohibition-matched, substrate/organisations event-lost (changed), ui/subjects prohibition.


## 10. By the last reader (2 January, 4b0caa997c; read-forbidden.md)
- slice/case-checks forbidden: its first case traced by me, and changed by me in four lines (`setOff`, one sentence more); its second case, on a prohibition that an event sets off, is mine, traced by its writer alone.
- Changed src, no case turned: slice/case-document, slice/case-judging (accusing.ts), slice/case-words, edge/words, tool/case-checker, ui/published, ui/case. All were due already.


## 11. By the reader of 4b0caa997c (2 January, 7c401a856a; account-excused.md)
- slice/case-checks forbidden: its second case is traced by me now, who didn't write it; its third, on an exception that excused a duty and a prohibition, is mine, traced by its writer alone.
- Changed src: slice/case-facts, case-words, case-check-forms (a comment), case-document, case-judging, case-checks, edge/words, tool/case-checker, ui/published, ui/case. All were due already. An older case to watch: slice/case-checks legs, whose duty excused by an exception reads `due` alone, and holds.


## 12. By the last reader (2 January, 577d836cbc; read-excused.md; first.txt beside this)
- The table above is held against origin/main ea31804a6d and 1418's 7007eb29aa: it names every test file that P1 adds or changes, by itself or by its cases, and each exists. **first.txt** has the same 73 in the form that once-list.mjs reads, in the order of that script, which counts devDependencies too: slice/export comes after slice/contradiction-acts. No package of it is one of ci alone.
- app/plane program is taken out: P1 changes neither it nor app/plane beyond 1418. edge/words bound stays, since its list unmet-types.ts is changed. found/jurisdictions details is P1's too, and has passed.
- slice/case-checks forbidden: its second and third cases are traced by me, who didn't write them; the third has seven lines more, mine, on a match taken back, traced by their writer alone.
- Changed src: slice/case-checks alone. ui/case lost test/said.ts, which nothing used.
