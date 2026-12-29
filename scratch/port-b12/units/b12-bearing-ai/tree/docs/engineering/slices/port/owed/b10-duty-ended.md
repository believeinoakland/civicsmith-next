# `b10-duty-ended`: what is due after its source ended is owed no more

Builds `xpbt1b` and what `0f52ww` says since item 1108.

## Met

- `substrate/obligations`, `substrate/obligation-forms`: an occurrence that would fall due after the last day its norm or order was in force reads `discharged` once that day has passed, and `derivation.sourceEnded` says the day. What was due by then, or was met, stays. Its live deadline ends, "Noticed" doesn't tell it, `overdueNow` leaves it out, and `everyDutyMet` doesn't count it.

## Must act

- `substrate/obligation-forms` `Derivation`, `OccurrenceState`, `Occurrence` -> `ui/subjects`: beside "Nothing is owed any more", where `derivation.sourceEnded` is there, say that what the duty rests on ended and the last day it was in force (`lastDay`); where `exact` is false, that it ended on that day at the latest.
- `substrate/obligations` `startedBy` -> `slice/action-dates`: an occurrence it answers may be `discharged` with `derivation.sourceEnded`. That duty tells nobody of the date any more (`src/teller.ts` names it as the one that does): the date goes, and `sourceEnded.lastDay` is the day that whoever answers for the action is told (`nnct5v8dq`).
- `substrate/obligations` `occurrenceAt` -> `slice/filings`: an occurrence may be `discharged` with `derivation.sourceEnded`: `src/worked-out.ts` still tells its due date as one on which it fell due, which it didn't.
- `substrate/obligations` `occurrenceAt` -> `slice/case-checks`: an occurrence may be `discharged` with `derivation.sourceEnded`: `src/cited.ts` still gives its `due`, which a published case then shows as "Fell due" (`ui/published` `src/findings.ts`, and `ui/case` `src/imported-reasons.ts`), though it didn't. Give no such day, as for a canceled event.
- `substrate/obligation-forms` * -> none: a comment, and types that hold those.
- `substrate/obligations` `Arising`, `arisingIn` -> `ui/subjects`: `src/proceeding.ts` lists an occurrence's day beside "Nothing is owed any more": where `sourceEnded` is there, say that too, and the day.
- `substrate/obligations` `Arising`, `arisingIn` -> `slice/plans`: an occurrence may be `discharged` with `sourceEnded`; its date goes from the plan, with that and the day said.
- `substrate/obligations` * -> none: the reads that answer with an occurrence. Their states are those of before, and whoever goes by "overdue", "pending" or a live deadline is told of none.
