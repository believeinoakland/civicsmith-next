# Third reading of claude/sm-b19-versions: 1dddd7d6d0, mended

## Verdict
SOUND after one mend. Nothing it answers firmly is false. One firmness that a project's own paper bears was taken away; given back.

## 1. Firm falsely, or a firmness taken
| What of the law whose letter counts and whose text doesn't | At 1dddd7d6d0 | Now |
|---|---|---|
| **its own end, in the visible letter** ("until 2015"), and it overrides | norms: always "undetermined" (inforce.ts `overridesOn`), so every rule that the displaced section imposes read `in_force_undetermined` for good; before that commit "binds" | not in force, so it displaces nothing |
| **its start day, cited to the visible letter**, its repeal at an event nobody dates | `startOfActing` null, so `ended` "not_known" on every day, though the letter says that it began later | "no" until that day |
| its start or its end at an event | norms: unknown. norm-answers (`standingOver`, by `aloneOn`): not in force by an event that only the hidden text ties to it, so an override fell away by what is hidden | unknown in both: norm-answers takes the owner's answer (`own` of `overridesAt`) for such a norm |
| a day cited to a hidden paper | unknown (`readBound`) | the same |
| its enacting vote, taken back | not told; the repeal stands by its letter | the same, by ruling 6: the link cites no paper |
| a relation that ended it, by a visible letter | norms unknown | not in force |
| its later versions | "undetermined", never an end | the same |
| its override of others | never `overridden` firmly: `own` is at most undetermined | the same |

## 2. What is newly learned, and by whom
- `mayEndBy`, `overridesAt`: internal, by the whole record's sight; the ids go into sets alone (`uncountedOf`).
- `forceOn` gives the owner's answer only where every id in its reason and version counts (`answerCounts`); so `overriddenBy` of a hidden norm never leaves it, and `displacedOn` names the rule itself. `movedBy`, `partChanged` name a relation whose letter counts. `why` is a code alone.
- `overridden`, and the citations of `overridingOn`, need `is: "on"`, which a hidden norm never is.
- Documents listed (`ruleDocuments`): each is filtered by `allCount`; the letter is new, and is the project's own.
- `removed` of an answer is not filtered by what counts, before this branch either. `stoodFor.by` is its one way out, and its one caller, slice/success-records, reads `reason` and `restsOn` alone (ruling.ts, rests.ts): it leaks nothing now.
- slice/case-checks reads `bindsWithout` only: undetermined where it was firm, no id. slice/escalation reads none of these. ui/* shows a norm by the reader's own sight (`normTold`, `inForceAt`), which the commit doesn't touch.
- So a project learns that a law which its own paper names exists, and that how it stood isn't known.

## 3. The override, and `NormThen`
Right but for the two rows above. One case is worth it: added to norm-answers' uncounted.cases (`by` of the overridden section: `noVersionDecides` with the section's own law).

## 4. The new case, and old ones
The new case by hand: right. None of the old cases of the three packages is untrue: in each, an overriding or a repealing norm rests on one document, so its letter and its text count together, or the test names no norm in `uncounted` that overrides. Its title now says "by an event at which that law started".

## Runs
norms uncounted-versions: failed once by my own made-up data (`relation_uncited`: an override must cite its own norm's text), an avoidable run; mended, passed. norm-binding uncounted-ends and norm-answers uncounted: once each, passed. Types of the three pass. No whole suite.
After the runs one comment of norm-binding's contract was put right.
