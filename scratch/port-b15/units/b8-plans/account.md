# slice/plans, job B (29 December 2026, Port B #11): account, for the blind readers

Branch claude/sm-b11-plans, from claude/sm-b8-plans at 986167730; origin/main with 1194 and 1196 is in it. To read A and B together: `git diff origin/main HEAD -- packages/slice/plans packages/substrate/obligations packages/app/plane packages/edge/words docs/engineering/slices/port/owed/six-plans.md`. Job A's own account follows below.

## The merge
- 10 conflicts, both sides kept. `limitsOf` (obligations, src/rests.ts): a change told to all isn't limited by the word on its source, since whoever can't see that reads their own; one told to `seers`, or that both answers give again since they parted, counts all of `by` and `events`, of what had parted them (`parted`) and of what the record's answer turned on (`whole`, of pull request 1196); one told to `others` answers "nobody", as no limit says "who doesn't see it". A scheduler's sight never meets that one.
- app/plane: `slice/basis` was no dependency there any more on main; src/planning.ts needs it, so it is named again.
- **substrate/obligations, the four files that Port #31's claude/br-law-ended also changes:** this branch differs from main in two, contract.ts (+34 lines: `changeSeen`, `ChangeLimits`, `changeLimits`, one import each side) and src/handle.ts (+15: the two behind them). Both were there before; job B adds nothing to them. src/occurrence-at.ts and test/workers/force.cases.ts are untouched. src/behind.ts exports `factIn`.

## Built
- F3 to F5, F8 of paper.md: `Eyes.tellsReading`, `tellsOfBreach`, `escalations`, `cure` (sight.ts); done.ts by `pursues` and `cures`; matters.ts by `reads`, `part`, `had`; a kind `answers` in rows.ts, told.ts, marks.ts; stands.ts (`escalationFor`: no ending told where `breach` is `null`).
- starting.ts `statements`: asks `judgeStated` with a blank kind and name, and drops one refused as `no_statement` or `statement_unknown`.
- phases.ts `ended`; no due day of a discharged occurrence counts.
- The notices: see pr.md, each with why.

## Departed from the paper
- `part` beside each outcome and on recognition (items 1114, 1154), which are newer. So `infraction` looks at the parts once broken (`isKept`), as `broken` of `NormHeld` does, by what the call sees of `had` alone.
- The word reads `undetermined` only where how the norm reads now is withheld; where only an earlier outcome or a paper left out is, the escalation alone is untold, and only if there is one.
- Statements wait for a case (items 1107, 1155).

## To look at hardest
- `isKept`: an earlier `not_followed` hidden from the call isn't counted, so that nothing hints at it.
- matters.ts notes `withheld` for any part of a norm's answers, one that changed nothing too.

## Built since the readers' copies (a1989cea8): `1b41t1`
- Finding 4(b) of h2.md: verified in the code, then built. `dateNow` (option-dates.ts) answers `over` too, an entry of the action's clock whose law ended; `dateShown`, `remindOf`, checks.ts `isBefore` and items.ts `reminded` go by it. One case in options.cases.ts. `datesCompared` doesn't: an end is no reply's doing, so no mark is put.
- src/items.ts `endedUnder`, `endedItem`, `sourcesEnded`; one kind in the contract, its words, one case in days.cases.ts (deeds.ts: a rule may end by an event). Alike `lawsEnded` of `slice/action-dates` (1201). `daysDue` now shares its loop over plans (`plansFrom`), and `daySubject` its subject of a scenario.

---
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
