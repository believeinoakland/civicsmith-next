# What of waves 11 to 14 and the six can be written before the docket lands (26 December 2026, 01:20 UTC, main at 811)

Judged by contracts, papers and code, item by item, with scripts (`impx.py` imports, `where.py` names in comments; beside this file). It replaces, for these runs, "The graph, 25 December 2026" of todo-p17.md. No test was run.

## The finding

- **Of the docket the papers of waves 11 to 14 and of the six take one thing that isn't on main: the handle `DocketSigning`,** in two papers alone: slice/reevaluation (field `signing`, for `undisclosedOf`: causes `conflict_found` and `conflict_found_unseen`) and slice/case-checks (field `docketSigning`, for `registerLateDisclosures`). `Docket`, `FilingId`, `PressureKind`, `docketMovedAfter`, `readFiling` are on main, the last two read in the docket's paper as on main.
- So every names job goes with two lines left out of one paper. No unit of wave 10 changes a contract that they change (say-docket-ground.txt (4) leaves slice/determinations, slice/understanding, slice/case-preparation alone).
- **slice/reevaluation's paper takes types alone from slice/understanding,** so its code is written beside slice/understanding's, not after it. It needs neither w9-import-lens nor -arrivals: `importChangesAfter` is slice/import's, on main. slice/project-stances takes nothing of slice/understanding.
- Canon: every piece has its entry and its keys but slice/docket-signing, which gets its own with the docket.

## The order

| | Run | Starts from | When | Leaves out until the docket is in | Its landing waits for |
|---|---|---|---|---|---|
| 1 | wave11-pieces-2-names | origin/main | **now** | two lines of slice/reevaluation's start | nothing |
| 2 | six-pieces-9-answer-check (then run-kinds) | origin/main | **now**, into a free place; on no other's way | nothing (`InterviewQuestion` from slice/projects until slice/project-journal stands) | nothing |
| 3 | wave12-pieces-2-names-users | claude/w11-names | once 1 has committed its contracts | nothing | 1 |
| 4 | wave11-pieces-5-reevaluation | claude/w11-names | likewise; **needs a SAY and `after`, not yet written** (below) | the two causes of `undisclosedOf` | the docket (or see "A choice") |
| 5 | wave11-pieces-3-understanding | claude/w11-names | likewise | nothing | 1 |
| 6 | wave13-pieces-2-names | claude/w12-users | once 3 has committed | the import of `DocketSigning` and `docketSigning` of slice/case-checks' start | 3 |
| 7 | six-pieces-2b-names | claude/w13-names | once 6 has committed | nothing | 6 |
| 8 | wave14-pieces-1-names-contracts | claude/w12-users for its first; its second merges claude/six-names in | first once 3, second once 7 has committed | nothing | 7 |
| 9 | six-pieces-2c (two units) | claude/w14-contracts | once 8 has committed | nothing | 8 |
| 10 | wave11-pieces-4-aspirations | claude/w11-understanding | 5 checked (`decisionsBy`, a real start) | nothing | 5 |
| 11 | wave12-pieces-3-project-stances | claude/w12-users, with claude/w11-reevaluation and claude/w9-import-lens merged in | 3 and 4 written, `w9-import-lens` written | nothing of its own | 4, w9-import-lens |
| 12 | wave12-pieces-4-project-journal | claude/w12-project-stances | 11 and 5 written | nothing | 11, 5 |
| 13 | six-pieces-3-determinations | claude/w12-project-stances with claude/six-names | 11 and 7 written | nothing (slice/case-preparation's three functions are stood in for, as its script has it) | 11, 7 |

The longest way is 1, 3 and 4, 11, 12, wave12-5, wave13-3 to -5: so where places are short, 3 and 4 go before 5, and 6 to 9 fill places: they are short, mechanical, and nobody's code needs 8 or 9 before wave 14.

## Item by item: what each needs that is on neither main nor a finished branch

- **wave11-2:** `DocketSigning`. Nothing else.
- **wave11-3:** its own contract (wave11-2). All that its imports name is on main.
- **wave12-2:** the contract of slice/reevaluation (`Cause`, `Reevaluating`, `Unread`) and slice/aspirations: wave11-2. `ProjectsReader` and `ProjectFactsReader` stand on main in small contracts.
- **wave12-3:** its contract (wave12-2); the code of slice/reevaluation (`causesOn`, `reevaluationChangedAfter`), since a value of a contract that is only declared can't be imported in a test that runs; `registerProjects` of slice/import-lens for app/plane. Its first part (the ground) needs neither: if places stand empty it may start on claude/w12-users and stop with "WAITS: " at its second part.
- **wave13-2:** `ProjectStances` and `OpenedTo` (wave12-2); `DocketSigning`. `Registers` is on main.
- **six-2b:** the contracts of wave12-2, wave13-2 (`DeterminationsForCases`) and wave11-2. Bob's rule on figures is in the papers (801).
- **wave14-1:** first unit: wave12-2 (it changes the same three contracts). Second: six-2b, wave13-2, wave11-2.
- **six-2c:** wave14-1, six-2b, wave12-2.
- **six-9:** `InterviewQuestion` of slice/project-journal, which slice/projects has on main with the same six.
- **six-3:** the code of slice/project-stances (`gate`, `tellsOfSource`, tools/world-stances) and slice/reevaluation; its contract. Not claude/w9-import-arrivals: `movesOf` and `acceptedWork` are on main in slice/import.

**What truly waits for the docket:** the two causes of slice/reevaluation (`undisclosedOf`); slice/case-checks' code (wave13-4), then 13-5, six-4 and wave14-2 after it; and the landing of whatever stands on slice/reevaluation (11, 12, 13 above).

## For the SAY of runs not yet prepared

- **wave11-5 (reevaluation), the next to prepare.** `after` in its .json is claude/w11-understanding: make it claude/w10-docket-family, `base` claude/w11-names. Say: beside slice/understanding, not after it. Written whole but for `conflict_found` and `conflict_found_unseen`, with `signing`; both come back once claude/w10-docket-signing is written, by a short build before the landing. World: tools/world-contradiction, -published and -docket as on main; the docket's starter changes with its family, and the lander follows. It takes `obligations`. The note of `recordReevaluation` is not refused for a web address (`settleFlag` keeps an id alone; OWED.md's row is met by 788). Words of `flag_moved`: w8-question-family.md.
- **wave11-4 (aspirations):** fills `registerFollowOrder` of slice/follow-readings (w8-following-family.md, "Owed by others"); `progressionsHolding` takes a context (w11-beneath.md).
- **wave12-3 (stances):** `conclude` passes `question_earlier` on, and calls `armCiting` once its transaction has committed.
- **wave12-5 (projects):** closes `nwzv1bjhs`, `n2xjgvr41`: `Watched.sources` asked anew at each read.
- **wave13-2 (names):** as wave11-2: leave out `DocketSigning`'s import and `docketSigning` of `CaseChecksStart`. `qr37stc50` is answered (772). A reason that nothing could cut later (769 (e)): the act that expunges, in each of the three; look through the papers for others.
- **All later names jobs:** the same sentence on the reason, act by act.

## A choice, the session's and no question for Bob

Once slice/reevaluation is written, its landing may either wait for the docket, or land before it: its contract has a way to say that something couldn't be read (`Unread` can name an edition, where `undisclosedOf` answers `whole: false`), so until slice/docket-signing is there every published finding could say so of itself, truthfully. That lands stances, journal and determinations hours earlier, for a few lines written twice. Recommended only if the docket is still far off when 4 and 11 are ready.

## Prepared, each tried dry, nothing started

`SAY="$(cat say-w11-names.txt)" python3 start.py wave11-pieces-2-names`; `say-answer-check.txt` with six-pieces-9-answer-check; `say-w12-names.txt` with wave12-pieces-2-names-users; `say-w11-understanding.txt` with wave11-pieces-3-understanding. Run start.py again right before each start, since it takes later.md as it then is.
Changed in the .json: `base` claude/w11-names in wave11-3 and wave12-2 (`BASE=origin/main` before start.py once w11-names has merged); `after` claude/w11-names in wave12-2; `after` empty in six-9 (its second still lands after its first). As they were: `before/`.
