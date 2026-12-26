# The order of waves 11 to 14 and the six (26 December 2026, 01:45 UTC, main at 811)

Judged by contracts, papers and code, item by item, with scripts (`impx.py` imports, `where.py` names in comments; beside this file). It replaces, for these runs, "The graph, 25 December 2026" of todo-p17.md. No test was run. Every script named here was tried dry with its SAY where it has one.

## The finding

- **Of the docket the papers of waves 11 to 14 and of the six take one thing that isn't on main: the handle `DocketSigning`,** in two papers alone: slice/reevaluation (field `signing`, for `undisclosedOf`: causes `conflict_found` and `conflict_found_unseen`) and slice/case-checks (field `docketSigning`, for `registerLateDisclosures`). `Docket`, `FilingId`, `PressureKind`, `docketMovedAfter`, `readFiling` are on main, the last two read in the docket's paper as on main.
- So every names job goes with two lines left out of one paper. No unit of wave 10 changes a contract that they change (say-docket-ground.txt (4) leaves slice/determinations, slice/understanding, slice/case-preparation alone).
- **slice/reevaluation's paper takes types alone from slice/understanding,** so its code is written beside slice/understanding's, not after it. It needs neither w9-import-lens nor -arrivals: `importChangesAfter` is slice/import's, on main. slice/project-stances takes nothing of slice/understanding.
- Canon: every piece has its entry and its keys but slice/docket-signing, which gets its own with the docket.

## The order, with the start command of every run

In /tmp/claude-0/s/053059964164/scratchpad/p18/runs. **`R <run> [<say>]`** stands for: `SAY="$(cat <say>.txt)" python3 start.py <run>` (without a say: `python3 start.py <run>`), then Workflow with `scriptPath` runs/<run>.js. Run start.py right before each start, since it takes later.md as it then is. The `base` stands in the .json; **where that branch has merged by then, put `BASE=origin/main` before.** "Written" is: the branch is finished and pushed.

**The names (contracts alone; none waits for the docket)**

| | Command | Base | Start when | Lands after |
|---|---|---|---|---|
| 1 | `R wave11-pieces-2-names say-w11-names` | origin/main | started | at once |
| 2 | `R six-pieces-9-answer-check say-answer-check` | origin/main | started | at once |
| 3 | `R wave12-pieces-2-names-users say-w12-names` | claude/w11-names | 1 has committed its contracts | 1 |
| 4 | `R wave13-pieces-2-names say-w13-names` | claude/w12-users | 3 written | 3 |
| 5 | `R six-pieces-2b-names say-six-names` | claude/w13-names | 4 has committed | 4 |
| 6 | `R wave14-pieces-1-names-contracts say-w14-names` | claude/six-names | 5 has committed | 5 |
| 7 | `R six-pieces-2c-names-filings-plans say-six-names-2` | claude/w14-contracts | 6 written | 6 |

**The code, beside the names** (8 goes before 9 where places are short: it is on the longest way)

| | Command | Base | Start when | Lands after |
|---|---|---|---|---|
| 8 | `R wave11-pieces-5-reevaluation say-w11-reevaluation` | claude/w11-names | 1 has committed its contracts | never by itself: 10 lands it |
| 9 | `R wave11-pieces-3-understanding say-w11-understanding` | claude/w11-names | the same | 1 |
| 10 | `R wave11-pieces-5b-undisclosed` | its branch, claude/w11-reevaluation | 8 written, **and claude/w10-docket-family on main** | at once |
| 11 | `R wave11-pieces-4-aspirations` | claude/w11-understanding | 9 written | 9 |
| 12 | `R wave12-pieces-3-project-stances` | claude/w12-users | 3, 8 and claude/w9-import-lens written | 10, claude/w9-import-lens |
| 13 | `BASE=claude/w12-project-stances R wave12-pieces-4-project-journal` | | 9 and 12 written | 12, 9 |
| 14 | `BASE=claude/w12-project-stances R six-pieces-3-determinations` | | 5 and 12 written | 5, 12 |
| 15 | `BASE=claude/six-determinations R six-pieces-3b-success-records` | | 14 written | 14 |
| 16 | `BASE=claude/w12-project-stances R wave13-pieces-3-case-evidence` | | 4, 12 and claude/w9-registers-family written | 4, 12, claude/w9-registers-family |
| 17 | `BASE=claude/six-answer-check R six-pieces-9b-run-web` | | 2 and 12 written | 2, 12 |
| 18 | `BASE=claude/w12-project-journal R wave12-pieces-5-projects` | | 13, 11 and claude/w9-registers-family written | 13, 11, claude/w9-registers-family |
| 19 | `BASE=claude/w9-import-arrivals R six-pieces-2d-owed-import` | | claude/w9-import-arrivals written | claude/w9-import-arrivals |

**After the docket** (wave10-pieces-6-docket-family on main)

| | Command | Start when | Lands after |
|---|---|---|---|
| 20 | `BASE=claude/w13-case-evidence R wave13-pieces-4-case-checks` | 16 written, the docket on main | 16 |
| 21 | `BASE=claude/w13-case-checks R wave13-pieces-5-case-preparation` | 20 written | 20 |
| 22 | `BASE=claude/w13-case-preparation R six-pieces-4-case-signing` | 21, 18 and 6 written | 21, 18, 6 |
| 23 | `BASE=claude/w13-case-preparation R wave14-pieces-2-action-keeping` (makes tools/world-actions) | 21, 18, 6 and 15 written | 21, 18, 6, 15 |
| 24 | `BASE=claude/w14-action-keeping R wave14-pieces-3-action` | 23 written | 23 |
| 25 | `BASE=claude/w14-action R wave14-pieces-4-litigation-holds` (tell Arch that `8tgk19` is retired) | 24 written | 24 |
| 26 | `BASE=claude/w14-litigation-holds R wave14-pieces-5-action-dates` | 25 written | 25 |
| 27 | `BASE=claude/w14-action-dates R six-pieces-5-filings` | 26, 7, 19 written | 26, 7, 19 |
| 28 | `BASE=claude/w14-action-dates R six-pieces-6-escalation`, beside 27 | 26, 7 written | 26, 7 |
| 29 | `BASE=claude/six-filings R six-pieces-5b-counsel-packets` | 27 written | 27 |
| 30 | `BASE=claude/six-filings R six-pieces-7-plans` | 27, 28, 7 written | 27, 28, 7 |
| 31 | `BASE=claude/six-plans R six-pieces-8-plan-replies` | 30 written | 30 |
| 32 | `BASE=claude/six-plan-replies R six-pieces-10-assistant` | 31, 17, 2, 18 written | 31, 17, 2, 18 |

With `BASE=<x> R ...` the variable stands before `python3 start.py`. A run whose row names more branches than its base merges the others in itself (its notes say so). Rows 10 and from 11 on have no SAY: what they lacked is in their tasks, and later.md carries the state. Before each, look whether what merged since asks one; most of all before 18, 20 and 23, and before 27 and 30, whose contracts stand at their limit.

The longest way: 1, 3 and 8, 12, 16, 20, 21, 23 to 26, 27, 30 to 32. The docket has to be on main by the time 16 is written, or it is what everything waits for.

## What is left out for the docket, and who puts it in

| Left out | By | Put in by |
|---|---|---|
| `DocketSigning` and `signing` of `ReevaluationStart` (contract) | 1 | **10**, a new run: wave11-pieces-5b-undisclosed (build, blind check, fix, land on 8's branch) |
| the causes `conflict_found`, `conflict_found_unseen` (code) | 8 | 10 |
| the same in tools/world-stances | 12 | whoever lands 12, by its task (f) |
| `DocketSigning` and `docketSigning` of `CaseChecksStart` (contract), `registerLateDisclosures` (code) | 4 | **20**, whose task (d) says it now, and whose `after` names the docket |
| `pressureOf` of slice/docket, a comment that names it before it is there | 6 | 25, by its task |

`InterviewQuestion` in slice/answer-check goes from slice/projects to slice/project-journal by whichever of 2 and 3 lands second.

## Added to prepared runs (originals in `before/`, made by `amend.py`)

- 11 (wave11-4): `registerFollowOrder`; `progressionsHolding` with a context.
- 12 (wave12-3): `question_earlier`, `armCiting`; its true bases, without slice/understanding.
- 18 (wave12-5): `Watched.sources` asked anew at each read; closes `nwzv1bjhs`, `n2xjgvr41`.
- 20 (wave13-4): the docket's two lines; five notices of slice/case-preparation, Bob's rule on figures among them; the reasons that the refusal reaches.
- 25 (wave14-4): `pressureOf`; the two feeds of authority (`n0kawkytq`).
- 31 (six-8): `newRequestId` (`n4y7ew6m4`).
- `base` and `after` in 3 to 8, 11, 12, 20; `after` empty in 2.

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

**What truly waits for the docket:** the two causes of slice/reevaluation (`undisclosedOf`); slice/case-checks' code (wave13-4), then 13-5, six-4 and wave14-2 after it; and the landing of whatever stands on slice/reevaluation (12 to 16 and 18 above).

## A choice, the session's and no question for Bob

Once slice/reevaluation is written, its landing may either wait for the docket, or land before it: its contract has a way to say that something couldn't be read (`Unread` can name an edition, where `undisclosedOf` answers `whole: false`), so until slice/docket-signing is there every published finding could say so of itself, truthfully. That lands stances, journal and determinations hours earlier, for a few lines written twice. Recommended only if the docket is still far off when 8 and 12 are ready.

## Folds

None before any of these: every piece has its entry and its keys but slice/docket-signing, which gets its own right before the docket lands. After the landings, to number: which reasons are refused where they begin with a web address (why something is expunged, in each package; and `acknowledgeForCase`, whose reason a case states in public).
