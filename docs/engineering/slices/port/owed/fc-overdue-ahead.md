# `fc-overdue-ahead`: what is due before the day that sets it running

The mend of the flaw `nptfga6r6` in `substrate/obligations`: a due date can come before its trigger, counted back from it, as a notice three days before a meeting is, or stated as a day by itself; and what is still ahead was looked at only on the trigger's own day.

## Met

- `substrate/obligations`, of [`w11-beneath.md`](w11-beneath.md), "Owed by others": the flaw on `overdueNoticed`. The consumer goes through the triggers still ahead where the due date can come first: by a dependency's lead or a rule that counts backward, from two years before the due date; by a day stated, from two years before the trigger. So such a notice is a live deadline while it can be met, and told overdue at the first pass after its due date, and not again on the trigger's day. Should it stop being overdue, as when its meeting is moved, and come overdue anew, that is told too, as for a trigger of the past. `occurrencesOf` without a last day, `arisingIn` and `everyDutyMet` count it once its due date has come.
- `substrate/obligations` `startObligations`: an occurrence once recorded is derived at each pass for as long as the obligation gives it, wherever its trigger now lies, so that a revision or a move that puts it outside the days looked in leaves no state recorded that no longer holds.
- `substrate/obligations` `withdrawObligation`, `occurrencesOf`, `occurrenceAt`, `startedBy`: what fell due while its obligation stood is still derived after the withdrawal, though its trigger's day is later.
- `substrate/obligations` `liveDeadlines`: an occurrence whose trigger a revision left out, or whose event was merged into another, is listed no more, and one whose trigger moved is counted from where that stands now, where the day recorded first was given.

## Must act

- `substrate/obligations` `liveDeadlines`, `startObligations` -> none: `substrate/calendar` takes the same source by the same type and gets those ahead too; `app/plane` and the tests' worlds start and register as before.
- `substrate/obligations` `occurrencesOf`, `arisingIn` -> none: `ui/subjects` shows what they answer, and an occurrence that is due before its trigger's day comes among the others in the same form.
- `substrate/obligations` `everyDutyMet` -> none: `slice/plans`, its only user, has no code, and its paper asks nothing of which occurrences count.
- `substrate/obligations` `occurrenceAt`, `withdrawObligation` -> none: an occurrence that fell due before the withdrawal is answered in the same form as any other.
- `substrate/obligations` `startedBy` -> none: `slice/action`, its only user, has no code, and what tells it whether the duty stands is `obligationOf`, as before.
- `substrate/obligations` `overdueNow` -> none: it answers more occurrences, in the same form.
