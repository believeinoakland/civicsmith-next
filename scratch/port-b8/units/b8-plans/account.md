# slice/plans, job A (27 December 2026): account, for the blind checker

Branch claude/sm-b8-plans. The job is ccf2387e4; then the merge of main (8a8e93da1, main 10dfaf009) and, for its sake, two commits in the tests alone (81e3eb430, 4b7724ce6). What stood before is in old/account.md; the paper is paper.md. To read: `git diff 15528df69 HEAD -- packages/slice/plans docs/engineering/slices/port/owed/six-plans.md`.

## Built
- **F1** was built by the join already (`effects` in the start, given by app/plane).
- **F2**, words alone: a phase goes back also where the cure it started by stands no more. The code did so.
- **F6**: `startOption` takes neither `claimsBreach` nor `override`. src/starting.ts passes `CLAIMING` ("no" and `null`) to `createFor`, which still asks for them.
- **F7**: `WhereItStands.overridden` is gone, from the closing copy too (item 1046, `e49y3a`).
- **F9**: `PlanShown.removed`, by src/removed.ts (`planRemoved`), asked at each read of the page and kept nowhere:
  - events of options' dates: `eventsRemoved` of substrate/time, asked of the event alone;
  - holders of the offices addressed: `holderNow` (option-shown.ts) now answers `removed` too, once a call for each office;
  - duties waited on: `DutyRead.removed` (phases.ts), of what set each occurrence running and what met it, and of the duty; for a phase that names one occurrence the duty is asked once more, since `occurrenceAt` doesn't say what went of the duty.
  - One note for each letter, with the last day. None that would tell a reader let in by a published case of a source it withholds.
- **Contract:** the above, and comments of `MatterAsked`, `OutcomeUnknown`, `PlanChange`. 94,174 bytes.
- **Tests:** two new cases. (1) reading: three letters lose a passage one after the other; who sees them is told, who doesn't isn't, and `tellsOfSource` holds one back. (2) days: a duty written again whose old occurrence a request set running; the day goes past the member who may not see that request. With the `item` of `changeLimits` ignored in told.ts this case fails; that was tried and put back.
- The tests' world says by hand which documents are letters that stay (`lettersOf`), in place of `sentLetters` of filings, and gives filings `effects`, as main now asks. No case starts an action that claims a breach any more.

- After main's #1076 `oneOfEach` has a rule with a document of its own, so 43 cases failed as their breach was refused (`portion_not_in_text`). deeds.ts now goes through `judged`, as slice/escalation's does; and the case of what a plan points out puts a new version over the second rule, since the first can no longer be superseded as it did.

## Where the paper was departed from
- It has `Event.removed`; `eventsRemoved({ event })` is asked instead. A date goes by the event's attestations alone, and an event that went whole with its letter is still told of. An event that the record holds and the call may not see tells nothing.

## Tradeoffs
- The note doesn't say which option or phase (decision 14 of the paper).
- Notes of every occurrence in the window a phase looks through are told, not of the first alone, since any that moved could have been the first.
- One more derivation of a duty for each duty of which a phase names an occurrence, on the page alone.
- Until job 8 an action started from an option says that it claims no breach, though it rests on one. No member can say otherwise as they start it here; `slice/action` still has an act of its own for that.

## Open points
- Left to B, as true only then: `OutcomeSays` and the head's sentence that no act here takes an outcome, since `MatterShown.outcome` is still the member's.
- Not tested: a date whose event went whole, and one whose event is held and kept from the call (both by reading); notes of a scenario set aside.
