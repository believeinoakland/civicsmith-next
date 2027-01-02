# The blind reading of paper.md (nyrzdebv5, nhsc7w00f, n3nmrzcw6)

By the reader of Port B #17, 30 December 2026. The notices, the canon and the code were read first (own-view.md), then the paper. Nothing was run, no code changed.

**READY, as amended here.** Parts 1, 3 and 4 are built now, in one pull request. Part 2 waits for `claude/ui-action`. Where this page and paper.md differ, this page governs; what it doesn't name stands as the paper has it.

## Verdicts in short

| Point | Answer |
|---|---|
| nhsc7w00f: table or 15 lines | **The table.** Reasons in part 3. |
| Open point 1, payments | **An error by the canon, mended here**, in the state and not by a refusal (part 4). A withdrawn fact counts today too: same mend. |
| Open point 2, "in February" asked on the 10th | **Pending until it is due, undetermined after that.** The paper's "undetermined at once" is not built. |
| Open point 3 | as the first row |
| Open point 4, Ann keeps her "Overdue" | **Yes.** Nothing counts on its going (part 3). |
| Open point 5, part 2 before the joint | **No.** One rule of part 2 is wrong and is changed below. |

## Part 1: force over several days

Built as the paper says, with `daysAsked` for `over` and `forceBehind`, without `isWhole` and `EACH_MAX`. It holds: `inForceTurns` covers the bounds, the relations, the known-through records and the overrides of every version of the instrument.

1. **A "no" may come of different answers on different days** (overridden on the first, repealed by the last). `over` hands on the first day's read alone, so the change that says "owed no more" keeps the documents of the first answer only, and stays when the other's document goes. `forceBehind` gathers from each different answer of the days asked, for "no" as for "not known". The answer shown stays one.
2. **"Not known" hands on the first undetermined answer, whichever day gave it.** Where every day is told and they differ, the versions named, as now. The day itself is never kept or shown.
3. **`ended.ts`, `lastBefore`: agreed.** Go back through the turns up to `from`; the last day is the one before the latest turn on whose eve it was not over. None found: `null`, as now. `wentOn` stays. The turns are those of the source and of each norm that `answersOn` asks, each for the path it is really asked with (the whole, where it holds no such portion).
4. **`bindingReader`: agreed, for the force alone.** `forceReader` over the band, left out only at `holds === "no"`. The withdrawal and the benchmark are asked of the first day as now: leave them.

## Part 2: an override by a norm that doesn't bind who owes (waits)

1. **Changed: a declared benchmark is not "known not to bind".** The contract of `binds` says that a member's declaration "doesn't settle whether the norm binds the body", and "whoever states an outcome takes it for undetermined" (also jkdhqp). By the paper's rule, a member's word would make a displaced duty read firmly "in force", and so owed. The rule is:

| `binds` of the overriding norm for the obligor, that day | It counts |
|---|---|
| `binds` | displaces |
| `benchmark` whose `restsOn` names an `outside` record | as none |
| `benchmark` by a declaration alone; `undetermined`; a refusal | not known: the duty stands with the doubt |

   On main `benchmark` rests on a declaration alone, so its case (b) can't even arise there. That is one more reason to wait.
2. **What stands of the paper:** several overrides are all asked, not the first; it is asked in `inForceOn`, with the obligor; `ownReading` takes the obligor of the version that stood; `limitsBehind` and `forceBehind` name what the binding turns on. These last two are not optional: without them a duty goes or comes by a paper of A and nobody is told apart.
3. **Case (e) is a wrong case.** `versionAt` returns "not in force" before it asks any override, so a portion repealed by itself never reads overridden. What an override does hide is a portion whose own bounds are undetermined. Case (e) becomes: an override that is as none, over a portion whose end isn't stated: undetermined for that reason, and not by the override.
4. **`without` in `InForceAsk`: agreed**, for the reason in 3. It can't be put together above. It goes into the same change of `norms/contract.ts` as nh6e832yy, which has to shorten that contract anyway.
5. **Also to prove:** a duty of a person (obligor) in `bindingReader`; the declared benchmark (stands, with the doubt); a hidden adoption that displaces the duty for Ann alone.
6. The phrase in `whyUntold` stays (8ghvb1: with its reason). The flaw in `substrate/analysis` is raised there, not mended.
7. **nyrzdebv5 is parted:** a new flaw notice on `occurrencesOf` for (2), with this part's rule; nyrzdebv5 then closes with part 1.

## Part 3: a change taken from everybody

**Why the table, against the notice's mend:**
- Recording the answer of whoever sees the least doesn't suffice. Where A's readers and B's come to one state and whoever is in neither doesn't, the least of those told is A's reading, and B's "Overdue" goes with A's paper.
- A paper that was open, then limited, then expunged takes Bo's "Overdue" all the same (the paper's hole 1).
- `Rests.own` sends every reader to today's record, so what was known on the day is lost for those who saw it (ar2gpe, y3fgrd).
- An answer can't be cut out of a row in place: `append` always writes at the end of the order. So it has to have a row of its own from the start.

It is built as the paper has it. For the builder:
1. **The change still has to say that its source had ended.** `restsSeen` tells that today by `sourceEnded` in the derivation. Ask `rests.force.ended` instead, or an "ended" whose answer went reads as plainly "discharged".
2. **The row of `source_said` goes whenever its change goes,** by whichever document or act (`takeRecorded`, `datedBy`, `byFact`), else it is left alone in the table and in an export.
3. **No row in it means "it went", for a change recorded since; for one from before, the derivation has it.** Tell them apart by whether the derivation holds an answer, and never by a missing row alone.
4. **A contract's period and a law with no day** (`force === null`): the least reading and `own` stay as they are. Only their answer and its documents move to the new row. `periodSeen` takes these documents.
5. **`limitsBy`** with `force === null` reads the ids named out of the derivation. Those of an answer in the new table limit nobody.
6. **Changes that owe nothing:** a reading joins a row only where the row's documents are among those that its own answer turned on. Agreed; it is the notice's flaw by its other form. `amounts` count as documents there (`turnedOn` for `outside`).
7. **The order in `takeVersions`** (a duty adopted from an expunged text is noticed again): real, and closed by this for what is recorded from now on. No notice need be raised to be closed at once; pr.md says it, and that rows from before are still written anew.
8. **Open point 4.** The feed's `state_recorded` is read by `slice/reevaluation` alone, as `occurrence_moved`: no state moves here. `changeSeen` and `changeLimits` (slice/plans) only gain. Nothing is told and no pass is due.

## Part 4: what met it before it happened

**One rule.**
> What met a duty counts once it has surely happened. Until then the duty stands as without it. Where it may have happened and that can't be told, the duty is "not due yet" until it is due, and undetermined after that. What was matched is kept and shown beside it all the while.

| At the instant asked | Not due yet | Once overdue |
|---|---|---|
| its first moment is still to come | pending | overdue |
| it may have happened (its days are running and not over; or a sum that doesn't say it was paid) | pending | undetermined, `match_unsure` |
| it has happened: the last day is today or past, and a time of day has come | met or met late, as now | the same |
| no day at all; an exception | as now | as now |

**Why pending and not undetermined before the due day.** The page says "Not due yet", which is true whichever it is. The code has the same rule for a figure that isn't judged (`measure_not_judged`: "until then it is pending with it or without it"). And no change is recorded that only says that a month is running.

1. **A new reason, `match_unsure`.** `match_undated` reads "what may have met it has no date": false of a match that has one, and of a planned sum. In `edge/words`: "because it isn't known whether what may have met it has happened". `UndeterminedReason` in `obligation-forms` gets it, with its line in the comment. So a type does change: `edge/words` is checked too.
2. **Payments.** The contract says that the facts matched "discharge it" (`Match`); a proposed or adopted figure is a plan (s1c80z), encumbered and incurred come before paid (dt0tv0), and a withdrawn fact is never counted (mhm35y). So a payment has happened only where **every** fact stands (`withdrawn === null`), is `actual`, and is `paid` or `collected`. Else the second row of the table, for good, whatever its dates. Never "as without it": a member said that it was paid, and the figure doesn't deny it. Where all say so: dated by an event, it goes by the event's day; dated by its period, it counts from the period's first moment, as the paper has it.
   No refusal in `matchOccurrence`: a fact can be withdrawn after the match, so the state has to hold it anyway. It stands in the same unit and closes nothing else; pr.md tells it.
3. **Calculations.** One whose first moment is to come is passed over before `countedOf` chooses. One whose days are running is taken as `meets: null`: the present rule for an unjudged figure then gives the table's second row, with its reason and its cause. No new code. One function gives this list to `datesBy`, `lateStands` and `stands-on.ts`.
4. **While a match doesn't surely count, a calculation that does meet the duty counts.** The corrected earlier match doesn't come back (nee22w).
5. **What the change rests on.** A match still to come: none, in the row for what is pending or overdue. An unsure one is named only where it makes the state undetermined, and marked (`isUnsure`, as `isTakenBack` is): "met" on the day that its month ends then has the cause `matched`, and not "What it rests on changed", which would be false. From pending to undetermined the cause is `due_passed`, as for `bare`. The sight rules read the event or the facts as they do now.
6. **`lateStands`** judges the match and the calculations **as of the row's `as_of`**, never as of today: else an "Overdue" rightly recorded is taken away on the day that the meeting is held.
7. **`overdue-now.ts:154`:** go on past a match only where it is still to come; any other is passed over as now, for speed.
8. **`stands-on.ts`:** names the match always (the answer turns on its day), and the calculation too where the match doesn't count.
9. **The instant** is `asOf`, for past and for future reads alike, and not the withdrawal's.
10. **The page** (`metBy`). The paper's "Matched to something still to come" is false of a running month and of a planned sum. Instead: where `met` is `null` and the match names no exception, the line is headed "Matched to", in place of "What met it". One phrase. An unjudged calculation is shown where `meets !== false` and nothing met it (now `=== null`). The builder's prompt has to name `ui/subjects`.

## Taken out

- "Undetermined" for a running month before the due day, and the wider meaning of `match_undated`.
- The phrase "still to come".
- A notice on `overdueNoticed` that this unit would raise and close itself.

## Cases to prove

New files `ahead.cases.ts` and `source-said.cases.ts`, each first and alone by `pnpm once`; the part 1 cases stand in `force.cases.ts`, with a word on why. Read each through against the code before it runs.

**Part 1.** The paper's (a) to (f); and (g) overridden on the first day and repealed by the last: none, and both documents are named by `standsOn`.

**Part 3.** The paper's (a) to (h); (c) as: papers of A and of B, nobody else told, A's expunged, B's reading keeps its "Overdue" and nothing is noticed again. And (i) an "ended" change whose trigger's paper goes leaves no row in `source_said`.

**Part 4.** The paper's (a) to (c), (e) to (j), and in place of (d):
- "In February", due 31 March: pending on the 10th with no change recorded; met on 1 March, cause `matched`.
- "In February", due 31 January: undetermined on 10 February, `match_unsure`; met late on 1 March, cause `matched`.
- A payment proposed, one encumbered, one paid and then withdrawn, and one of two facts not paid: pending, then undetermined once due. One paid, by its fiscal year still running: counts from its first day.
- A calculation of a quarter still running: pending, then `measure_not_judged`; and beside one of a past day that meets it: met.
- Case (b) also for a call in five projects (`lateStands`), read again after the meeting was held: the recorded "Overdue" is still told.
- Page: "Matched to" beside a pending duty, "What met it" beside a met one.

Tests that match an event after the clock, or a sum not paid, expect "met" today: find them by reading (`matchOccurrence` in the seven packages that the paper names) and mend them before the first run.

## Now, and what waits

| Now, one pull request | Waits for `claude/ui-action` on main |
|---|---|
| Parts 1, 3, 4; `obligation-forms` (`match_unsure`, comments), `edge/words` (two phrases), `ui/subjects` (`due-met.ts`) | Part 2 whole, with `without` in `substrate/norms` (with nh6e832yy) and norm-binding's part of n98e54kzd |
| Closes nyrzdebv5 once (2) has its own notice; nhsc7w00f; n3nmrzcw6 | |

**For Arch:** a ruling for part 4's rule (nee22w, kqg8pf, rqr2w3: what counts, and what a payment is), and for part 2's when it is built (q8750j with m2h4y2). Nothing here is Bob's. nw2fjvpk8: not judged here.
