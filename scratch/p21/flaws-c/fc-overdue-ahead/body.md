A due date can come before the day that sets it running: a notice due three days before a meeting, or a day that a clause states by itself. `substrate/obligations` looked only at triggers whose own day had come, so such a duty was told overdue on the day of the meeting, days late, and was no live deadline while it could still be met. This mends that flaw, `nptfga6r6`. What is owed and who must act stand in `docs/engineering/slices/port/owed/fc-overdue-ahead.md`.

## What it does

- **How far ahead triggers are looked for is said in one place**, `src/how-far.ts`. A due date counted back from its trigger is looked for from two years before it falls; one stated by itself, from two years before its trigger. All other duties are read as before.
- **The consumer that records changes of state** goes through those triggers too, so such a duty is a live deadline in time (`liveDeadlines`), is told overdue at the first pass after its due date (`overdueNoticed`), and isn't told again on the trigger's day. A firing still takes at most 200 instances, within its budget.
- **`occurrencesOf` with no last day, `arisingIn` and `everyDutyMet`** count an occurrence once its due date has come, though its trigger's day hasn't. `overdueNow` looks as far ahead as the consumer.
- **What was recorded is kept true:** an occurrence once recorded is derived at each pass for as long as the obligation gives it, so a revision, or a meeting moved far off, leaves no state standing that no longer holds. Nothing recorded is rewritten.
- **`liveDeadlines`** leaves out an occurrence whose trigger a revision dropped, or whose event was merged into another, and counts one that moved from where it stands now.
- **`occurrenceAt` and `startedBy`** still answer what fell due before its obligation was withdrawn, though its trigger's day is later.

## How it was checked

An independent checker made eight findings. Seven are mended, those of behavior each with a test: a day stated by itself, a revision that moves what was recorded, a lead longer than two years, and a withdrawal after the due date. The eighth, that a duty which comes overdue anew is told again, is what the package did before and what an earlier test asserts; it is put to Bob as `q7q96sef1`.

`pnpm check packages/substrate/obligations` passed whole on the unit's last bytes, six new tests included. `main` was then merged in without a conflict; it brought documents alone, so nothing was run again. The key list agrees with the canon.

## Contract changes

Comments alone; no signature changes. `canon merged --dry-run`: the merge would raise no contract notice.

**Must act**

- `substrate/obligations` `liveDeadlines`, `startObligations` -> none: `substrate/calendar` takes the same source by the same type and gets those ahead too; `app/plane` and the tests' worlds start and register as before.
- `substrate/obligations` `occurrencesOf`, `arisingIn` -> none: `ui/subjects` shows what they answer, in the same form.
- `substrate/obligations` `everyDutyMet` -> none: `slice/plans`, its only user, has no code, and its paper asks nothing of which occurrences count.
- `substrate/obligations` `occurrenceAt`, `withdrawObligation` -> none: an occurrence that fell due before the withdrawal is answered in the same form as any other.
- `substrate/obligations` `startedBy` -> none: `slice/action`, its only user, has no code, and `obligationOf` tells it whether the duty stands, as before.
- `substrate/obligations` `overdueNow` -> none: it answers more occurrences, in the same form.

## Technical decisions (the text of a harvest map §6 item)

**What falls due before its trigger is looked for two years ahead** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). For `6t0dsw` and `c6qy4p`. (1) A due date counted back is looked for from two years before it falls, its lead added; one stated by itself, from two years before its trigger. *Tradeoff:* all that one stated day covers within those years comes overdue together, a record for each. (2) What is ahead and can't be counted yet, as where a court calendar doesn't reach that year, is recorded undetermined. *Tradeoff:* many records: 525 for one weekday duty in a probe. (3) A rule whose text changes on a day is gone through to the end by the reads as of an instant, since a later trigger may be due earlier. (4) Business days are taken at their longest, one a week. *Tradeoff:* such a rule is looked for further than it needs. (5) `liveDeadlines` reads each trigger again. *Tradeoff:* one more read for each deadline, so that none is counted from a day since changed. (6) *Reading:* what fell due while its obligation stood is still owed an answer after the withdrawal. (7) *Reading:* "once" in `6t0dsw` is once each time a duty comes overdue, so one missed again after its meeting moved is told again (`q7q96sef1`).

## What is left open

- `q7q96sef1`, raised for Bob on `6t0dsw`: is a duty that comes overdue again told again? Decided meanwhile by its recommendation: yes, as until now.

## Known faults

None in what this branch adds or changes. It meets `nptfga6r6`. By item 533 it lands past these open notices, each on a package it only uses:

- `n49dy1pnm` (flaw, `eventsConcerning` of `substrate/time`): a window of days costs by all of an entity's events. The mend is an index inside `substrate/time`; no answer is wrong, and this branch changes nothing there.
- `nxztk9rnq` (requirement `vkn739`, `substrate/entities`): home addresses and phone numbers in imports. This branch handles neither.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
