# Reader D: lateness, "undetermined", and who never saw the event (1 January 2027)
Branch claude/sm-b26-withdraw-late, from edec5c830. Head 3ebdf636b, pushed. **One thing stands against it: finding 1, in substrate/time (reader C's).** The rest is mended or sound.

## Found
| | What | Outcome |
|---|---|---|
| 1 | **A duty turns overdue through a withdrawal, where the landing's joined events meet this unit.** The event that sets a duty off was two, E1 by paper D1 and E2 by D2, and a member matched what met the duty before they were joined, under E2. Bea, who sees D2 alone, withdraws it. time's `idsSeenBy` (src/ids-seen.ts) counts only attestations that stand, so to whoever sees both papers, and to the whole record, E2 is now theirs only since the joining; `rowsFor` (obligations src/event-keys.ts) leaves the older match out, and the duty reads and is recorded "overdue" where it was "met". Against ruling 4 ("for what met it"). Read from the code, not run | **Not mended: time isn't mine.** The mend is U/from-d-ids-seen.patch (4 lines, `git apply --check` passes, not compiled or run). Only obligations asks `eventIdsSeen`. It needs a case: join, withdraw by who sees D2 alone, the duty still "met" for who sees both |
| 2 | Row 7, the memo: `turnsFor` does NOT cover every day on which `forceBehind` can change. Left out: an adoption may begin to hold on a day it doesn't list (norm-binding src/binding.ts says so itself), and overrides of norms outside the source's instrument (its superseder's, or those a reason names) are asked by the day | Mended, 4ecb24708. The answers themselves are in the key, with the turns of each such norm. Why that is all: with `withEnd` true the function reads by the day only the answers, `overridesAt` of those norms, and `versionInForce`, whose later versions are among the norms anyway |
| 3 | obligations `ruleStandsRead`: its `on` left a withdrawn event out, so analysis `limitsUnder` didn't count that event's papers, and a target's doubt could be marked for the wrong readers or for none | Mended, 94126607e. otherwise.ts drops event ids from what a mark names, so nothing is named to anybody |
| 4 | money-sums `dueOf`: an amount of a debt was put on the day of a later event once the first was withdrawn, against ruling 12 | Mended, 10f3b1339, with a case, and a comment in substrate/contracts `DebtService`. **Neither package is among my nine**; no one else was given them |
| 5 | Row 5 had no case | 42bd85d1b: a calculation made after the withdrawal, stale by something else, is no doubt |

## Rows 1 to 7 against the code
1. Sound. `isByWithdrawn` asks as the mark's own reading, or as the caller; who never saw the event gets no withdrawal from `concernsWithdrawn`, so "figures", as before. `figuresMarked` is unchanged where nothing was withdrawn (`kindOf` gives what the old comparison did). `limitsUnder` counts the papers by `eventAttestedOnce`. Known: where one mark concerned both kinds of reader, it lapses and each gets its own, so who never saw the event reads a later instant of marking, never another state. The limit of a target has done the same before this unit.
2, 3, 4. Sound. Ids are compared as the fact holds them, on both sides.
5. Sound, now with a case. 6. Sound. 7. Finding 2.

## from-a.md, rests.ts:723
Closed, no change. Such rows exist: those recorded before the withdrawal; none is written after it. But whoever withdrew what they saw reads none in either case: with no hidden paper the line says nobody; with one, that paper's limit is among those to be met, and they don't meet it (and `triggerSeen` refuses them too).

## The packages that read events by themselves
- **patterns, office-acts, judgments, interest-checks, like-cases: right as they are.** The act isn't there; a stay or a start reads no day; a line's end with no day makes no claim; an act taken back by a withdrawn one isn't counted as taken back.
- **money-sums, left:** once an award or a change order is withdrawn, its amounts leave "committed", so "paid" may read as more than was committed. They are told apart (`untied`). No lateness, and the same as for an event removed. To say "undetermined" there is a unit of its own.

## The landing's code and this unit in the same functions
`occurrenceEvidence`: agree (a figure not found in its passage gives `null`, and a withdrawal leaves it `null`). `factDate`, `matchCame`, `lateStands`, `standsOnRead`, overdue-now `step`, calendar `workOutDeadline`: agree. `idsSeenBy` with `rowsFor`: finding 1.

## Old cases
Searched in the nine packages for the reasons, for lists of them, for made-up time handles and for casts: none made untrue, none to change. By search, not by running the suites.

## Tests, all on 3ebdf636b
`pnpm once`, each once, all green at the first run: event-withdrawn.test.ts of norms, norm-binding, organisations, calendar, analysis, datasets, obligations, and money-sums (new). **Needless runs: none.** Types: 227 tasks, 0 failed, at 10f3b1339 (after it, one page of docs). `biome ci --changed` since edec5c830: no fault.

## Sizes, in bytes of 100,000
money 99,988; norms 99,991; obligations 99,323. Also analysis 99,994, which nobody had named.

## Not reached
Whole suites; `package-keys --check`; `canon merged --dry-run`; origin/main, 8 commits on, isn't taken in. No case proves finding 2 (a law overridden by another whose own override begins mid-stretch) or finding 3. calendar's scan (src/observed.ts) was read in the diff only.
