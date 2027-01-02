# fc-overdue-ahead: account

Branch claude/fc-overdue-ahead, commit 23e5de469, on origin/claude/w11-beneath at 11cb490b4. Not pushed; no pull request. `claude/w11-beneath` (pull request 660) isn't merged, so the landing waits for it; it has one commit more, 52710202b, not taken in.
`pnpm check packages/substrate/obligations` passes (run twice: `liveDeadlines` changed after the first); biome clean; `canon stale --local` finds none; the key list is up to date. contract.ts is 98,183 bytes.

## Done
- (a) `src/how-far.ts`, new, is the one place: `lastAhead` says how far (two years on where the due date is counted back, else the day asked), and `lastDayBy` with what it counts by moved there from `overdue-now.ts`. The consumer, `overdueNow`, the reads of (d) and the search for a recurrence's occurrence by its key (`named.ts`) all ask it. "Counted back": a dependency's lead before an event, or a rule whose `direction`, or its amended text's, is `backward`.
- (b) The consumer goes to `lastAhead`, its first day unchanged. A recurrence is expanded apart up to today and after it, in pieces of 480 days.
- (c) Put off, canceled, merged or moved while ahead: recorded as for a past trigger, nothing rewritten. Seen by a throwaway probe for an event put off, canceled and merged, and in a test for one moved. An overdue once told isn't told again on the meeting's day. A meeting moved later after its notice was told overdue gets a new due date, and is told again if that passes too, as a past trigger's is.
- (d) As decided; none contradicts the canon. The due date has come when its day has, the earliest day where it is uncertain. `arisingIn` and `everyDutyMet` judge each occurrence; `occurrencesOf` answers all up to `to`.
- (e) From the code: a firing still takes at most 200 instances and its budget. An event trigger's ids were all listed before too; a recurrence is expanded two or three times more a firing.
- (f) `occurrenceAt`, `matchOccurrence` and `startedBy` aren't bound by the present day; nothing else was.
- (g) Three tests: the notice's case through the consumer, and the vote moved (`transitions.cases.ts`); `everyDutyMet`, with `arisingIn` and `occurrencesOf` in the same case (`slots.cases.ts`).
- The reads over days moved to `src/occurrence-reads.ts`, so that no file imports in a circle.

## Mended beside it
`liveDeadlines` listed occurrences the obligation no longer gives (trigger revised, event merged into another), and counted from the trigger's day as first recorded though it had moved. Recording ahead would have made both common. It now reads the trigger as it stands (`givenNow`, `named.ts`). Seen by probe for a merge, a revision and a source's item moved; no test was added, since the task allowed no more than three.

## Contract
Comments alone, no signature: `startObligations`, `liveDeadlines`, `occurrencesOf`, `arisingIn`, `everyDutyMet`. Must act: none for each (docs/engineering/slices/port/owed/fc-overdue-ahead.md); `canon merged --dry-run` would raise no notice.

## Notices
`nptfga6r6` is met and still open: `canon notices-done nptfga6r6 --by <number>` once there is a pull request. Its row in faults-now.md is the coordinator's. `n41zqmz2g` (`kernel/record`) isn't of this unit and is untouched.

## Technical decisions
- A due date stated as a day, with its trigger still to come, isn't looked for ahead, as `overdueNow` had it: it isn't counted from the trigger, and every later instance would share the one day. Cost: such a duty is told only on its trigger's day.
- What is ahead and can't be counted yet (a calendar that doesn't reach that year) is recorded undetermined, as it stands. Cost: in the probe, a duty on every weekday with a rule counted back on court days got 525 such records, each also a live deadline until it is counted.
- A rule with an amended text is looked through to the full two years by the reads of (d), since a later trigger may be due earlier. Cost: more due dates counted for such a rule alone.
- After an obligation's withdrawal, a trigger later than it still starts nothing, though its due date came before, as `startedBy` promises.
- `liveDeadlines` reads each trigger again. Cost: one more read of an event or a source's item for each deadline.

## Questions for Bob
None.
