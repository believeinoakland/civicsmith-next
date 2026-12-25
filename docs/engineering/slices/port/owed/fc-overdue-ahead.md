# `fc-overdue-ahead`: what is due before the day that sets it running

The mend of the flaw `nptfga6r6` in `substrate/obligations`: a due date can be counted back from its trigger, as a notice three days before a meeting is, and what is still ahead was looked at only on the trigger's own day.

## Met

- `substrate/obligations`, of [`w11-beneath.md`](w11-beneath.md), "Owed by others": the flaw on `overdueNoticed`. The consumer goes through the triggers up to two years ahead where the due date is counted back, by a dependency's lead or by a rule that counts backward; so such a notice is a live deadline while it can be met, and told overdue at the first pass after its due date, once. `occurrencesOf` without a last day, `arisingIn` and `everyDutyMet` count it once its due date has come.
- `substrate/obligations` `liveDeadlines`: an occurrence whose trigger a revision left out, or whose event was merged into another, is listed no more, and one whose trigger moved is counted from where that stands now, where the day recorded first was given.

## Must act

- `substrate/obligations` `liveDeadlines`, `startObligations` -> none: `substrate/calendar` takes the same source by the same type and gets those ahead too; `app/plane` and the tests' worlds start and register as before.
- `substrate/obligations` `occurrencesOf`, `arisingIn` -> none: `ui/subjects` shows what they answer, and an occurrence that is due before its trigger's day comes among the others in the same form.
- `substrate/obligations` `everyDutyMet` -> none: `slice/plans`, its only user, has no code, and its paper asks nothing of which occurrences count.
