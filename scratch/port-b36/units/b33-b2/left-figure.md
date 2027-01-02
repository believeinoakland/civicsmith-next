# Unit 1 (a row's figure, since when): what stands
Branch claude/sm-b34-figure, head 913eff540a, pushed. Built whole.

## Where the code differed from the paper
- `matchSeen`, `limitsOfMatches`, `metSeen` and the rest stood as read. 1418 had brought the obligations contract to 99,814; nothing was taken of it.
- money: a member can record a fact of a table's row by hand (`recordFact` with `tableRow`), with concerns and an inquiry. The reading says no fact from a table concerns anything by its own recording: true of the machine's alone. So `isOfBefore` goes by `machine`.
- money: a figure read after `since` from one read before it would have named a fact that isn't there. The chain is walked, only for facts of a table.
- Find's position is plain text with the record's place, so it did tell when a row was written. Mended (`place`, `facts` of find.ts).
- The pass: a change recorded before matches kept their time has the old name among its projects; `isOld` in transitions.ts reads it as before, or each would be recorded anew once.

## For unit B2's judge (judge-read.md, 3b)
`matchSeen(state, ctx, { event: null, payment, at })` and money's `factSeenSince(money, ctx, fact)` (`{ since } | null`) are there as asked; `factWasSeen` (event-keys.ts) answers of one fact. `takePayment` isn't touched.

## Where a second reader should look first
1. money facts.ts `isOfBefore`, `tiesHeld`, `factsNamedTo`: what is hidden, and that Ann loses nothing.
2. datasets ingest.ts `boundSince`: every way Ann keeps her first day (expunged, gave way, two projects, a crosswalk).
3. obligations whom.ts `namedIn`/`matchIn` with transitions.ts `asks`: three or more names of one payment past the four places (`APART_MAX`).
4. money figures.ts `#gather`: a late act makes `unseen` true for Bo, so detectors withhold from him, as with any hidden act (accepted in the reading).

## Not followed
- `MoneyFact.adjusts` is told though the call can't see the fact adjusted: so before this unit for any hidden fact. A document's fact that adjusts a row's figure, recorded before Bo could read the row, still tells him its own day.
- `standingsPlaced` with the whole record's sight gives Ann's word on a standing, by which analysis judges what each reads: to Bo it may say that a standing moved which he never read.

## Old cases
Searched for made-up bindings: money (1 December, clock 21 December), obligations (1 January 2026, cases from March), organisations (1 December, clock 21 December), contradiction (its first instant; the same instant isn't late), contradiction-acts (none). analysis and slices use the real resolver and adopt once. None becomes untrue by reading.

## Owed page
docs/engineering/slices/port/owed/b33-b2-figure.md. `canon merged --dry-run` names one "who must act is not stated" for substrate/obligation-forms: it is 1418's `MeasuredEvidence` (`withheld`, dc9d4565f2), not this unit's; its line belongs on a page of 1418.

## Runs
Four, all green: bound-since (1), late-to (2), payment-since (1). One needless: late-to's second, started in one command with its types, which then failed on two implicit types in the test file. They were mended after it, so **the file as committed has not run**: its types pass and the change is a helper for the same call. It runs with the suite.

## To run at the joint
datasets, money, obligations; money-sums, analysis (use changed behavior of money and obligations). edge/words and the key lists: `package-keys --check` passed; biome ci without errors. Types were run by folder for datasets, money, obligations; not wide (the contracts only gained one function and comments).
