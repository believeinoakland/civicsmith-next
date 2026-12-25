# Account: p16-order-day

Committed on claude/p16-order-day (worktree /home/user/p16-order-day), one commit, not pushed, no pull request. `pnpm check` of the five packages passes on the commit (142 tasks, 0 failed), biome is clean, the five key lists are current. slice/following, slice/action, slice/filings, slice/plans, slice/inquiry, substrate/analysis and app/plane type-check unchanged.

## Done
- A day that a law or an order states itself is asked, answered and held as kind `rule`, `lawSet` true, `statedBy` `law`, with a stated date's trace and its citation: no count, no skipped days, no calendar. A day a report recommends is `commitment`, `lawSet` false, `statedBy` `report`. The four kinds stay four.
- `lawSet` is worked out in one place, `setBy` of found/civil-time. Calendar's and obligations' own answers (nothing owed, put off, undated) take it, and `Derivation` copies the due date's.
- Every place that asked by kind takes the new case: passages cited (so hiding, limiting, and what a search says cites a passage), `askOf`, `dueOf`, `timedFromTrigger`, `factsDue`, `rulesDue`, the parsers, a search, both model-uses. A copy put back carries the version's fields whole, so nothing changes there; no new test of it.
- ui/subjects: only src/due-working.ts and src/due-date.ts, so that a stated law's day is not laid out as counted, says what sets it, and shows its passage. No new choice, no act.
- Mended on the way: a dependency's lead given as `{ amount, count }` was refused `amount_held` as if it were money; a test holds it.

## Contract changes (bytes: civil-time 39,164; calendar 63,057; obligations 91,338, from 89,472)
- found/civil-time: new `StatedBy`, `DueSetBy`, `setBy`; `DueQuery`, `StatedTrace`, `DueAnswer` changed; `due` comment.
- substrate/calendar: `DueAsk`, `NothingOwed`; comments of `dueDate`, `proposeDeadline`, `factsDue`.
- substrate/obligations: `DueBasis`, `Derivation` (`statedBy?`), new `StatedDayRefused` (`stated_day_refused`) on declare, revise, accept and propose.
- Must act (docs/engineering/slices/port/owed/p16-order-day.md): ui/subjects (three lines, exact) and slice/action (`ClockBasis`); others none. `canon merged --dry-run` gives exactly those four notices.

## Notices
`n5jmgdzwd` and `n1f8brdc2` are mended here and still open: once the pull request has its number, `canon notices-done n5jmgdzwd,n1f8brdc2 --by <number>`. substrate/calendar had none.

## Technical decisions, each with its tradeoff
- `law` means a law or an order (f1g411), so a statute's own stated day is held so too, not only a court's. Wider than the task's "order"; the canon's words.
- What the source must be: for law, a held norm of kind statute, regulation, ordinance, court or agency; for a report, a recommendation. Never a clause, policy, practice or dependency. That the cited passage states the day, and lies in that same order or report, is not checked: it is the member's word, as for every citation. calendar holds no source, so `propose_deadline` takes the asker's word, and says so.
- A proposal on a norm still proposed is judged by the kind proposed, and by the norm itself at uptake; no kind proposed waits for uptake.
- In `DueAsk` alone the law's day is named `anchor: { at }`, not `date`: slice/following takes `["anchor"]` of every `rule` ask and could not compile otherwise. The name is less plain; the comment says nothing is counted from it.
- `statedBy` is absent on what is counted, so counted answers and existing tests are as they were; readers tell the two by `"statedBy" in`.
- `null` as the date means the trigger's own, as for the other stated kinds. Trigger canceled: nothing owed. Put off: undetermined if the date is `null`, else the day stands. An order no longer in force changes neither day nor `lawSet`; `InForceRead` says it beside.
- Search: `basis` keeps four values and a field `stated_by` is new, so a report's day isn't shown as the body's own.

## Question for Bob (whoever lands raises it on f1g411; not raised yet)
Under which basis does a day that a report recommends stand? The canon's Commitment is "the body's own stated date", which it isn't, and no other of the four fits. (a) Commitment, told as the report's: a member reads "A report recommends this day. It is no deadline the law sets." No other change. (b) A kind of its own for duties: 3x3dej's four become five, and every reader changes. (c) No due date: the day is only in the quoted passage, and nothing is ever overdue. Recommended and built: (a), with Commitment's words widened (the wording is in the unit's page).

## For whoever lands it
- Not before claude/p14-subjects-3 (pull request 533) and claude/w3-member-sign-ins are both on main: `git fetch`, then see that `git branch -r --merged origin/main` lists both, or that their pull requests are merged. Then merge main in. Likely conflicts: ui/subjects src/due-date.ts and src/due-working.ts, edge/words refusals.ts; edge/words codes/substrate-obligations.ts looks large only because it was re-indented. Run `pnpm check` again on what the merge changed.
- faults-now.md section 7 still says "Holds" for both rows, and p14-subjects-2.md still lists the lack: the records worker's.
- One comment in obligations src/proposals.ts (`proposedNorm`) breaks its lines unevenly; left, since touching it reruns the package's tests.
