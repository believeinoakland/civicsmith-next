# A duty whose source has ended is owed no more

Builds `xpbt1b`, and what `0f52ww` says since Bob's item 1108 ("if a law really does expire, then the law expired"). It overturns item 1064 (3) alone.

## What changed

- `substrate/obligations`: an occurrence due after the last day its law or order was in force reads `discharged` once that day has passed, and its derivation says so with the day (`Derivation.sourceEnded: { lastDay, exact }`; `Arising.sourceEnded` in a matter). It is no live deadline, is not in "Noticed" or `overdueNow`, and doesn't stand in the way of `everyDutyMet`. What was due by the last day stays, overdue too; what was met stays met.
- The change is recorded like any other. Whoever may not see what tells of the end keeps the deadline, and nothing hints at it. A recorded change, too, tells the last day only by what its reader may see. If the end was entered wrongly and is corrected, the deadline comes back and is noticed again.
- `substrate/obligation-forms`: the type `SourceEnded`; the comments of `OccurrenceState`, `Derivation` and `Occurrence`.
- The titles of `72kdx3` and `vf1wqe` are brought up to date in `substrate/obligations`; their notices ask nothing else of it.
- `src/ended.ts` is new. `rests.ts` and `transitions.ts` changed little, since `claude/sm-b8-plans` changes them too.

## Decided (technical, by the session that built it; none of it Bob's words)

1. **No new state.** `tkkqcg` is a closed list, and `discharged` already means that nothing is owed. The derivation says why and on what day.
2. **The day told is the last day in force.** A duty due on that very day is owed. A law repealed from 1 April ended on 31 March. Where the end is known only as a month or a range, the latest day that may be is told, marked `exact: false`: what is due after that is surely owed no more.
3. **Nothing goes before the end has come.** Read as of a day on which the source is still in force, what is due after its known end still reads pending: it may be renewed until then.
4. **A doubt takes no duty away.** With an end of unknown day, a due date that may fall by the end, or an amendment whose day isn't known, the occurrence stands.
5. **Not ended:** one amended, renumbered or recodified (even where the later text isn't held), one with a later version, one superseded by a norm that hasn't ended itself, and one in force again on the day of the read, though it had lapsed on the due date. An override of a portion by another norm is no end either.
6. **What was matched:** "met" stays, whenever it was. "Met late" goes with the end, since nothing was owed by then, and so does an undetermined state; the member's match stays beside it.
7. **Contract clauses, practice, dependencies and recommendations are left out.** The last three hold no end. A contract's period does hold a stated end and a longest extension, but `smaexf` never gives a clause an "in force" answer, many clauses (a final report, say) fall due after the term, and a renewal or a termination is an event beside the period. So this is narrower than the letter of `xpbt1b` ("the law or other source"), until the text below is folded. Its period stays beside the occurrence. *Tradeoff:* a duty under a contract that did end stays until a member withdraws it.

## For the canon

- `xpbt1b`: add "What was due on its last day in force is owed. This is asked of a law or an order. That a contract's period is over doesn't by itself end a duty under its clause: a clause may ask for something after the term, and the period doesn't say whether the contract was renewed."
- `tkkqcg`: add "An occurrence that is no longer owed because its source ended is discharged, and says so."

## Tests

Four new cases and two changed ones in `test/workers/force.cases.ts`. `pnpm check` passed for `substrate/obligations`, `substrate/obligation-forms`, `edge/words`, `ui/subjects`, `slice/action-dates` and `slice/understanding`.

## Notices

Closes `nkxep7nw2`, `nt5yd1g01`, `nmxvc5jc6`, `ngw26r1s6`, `n9hjw9sg2`.

Who must act (`docs/engineering/slices/port/owed/b10-duty-ended.md`; the merge raises the notices): `ui/subjects` (say that the source ended, and the day, on the duty's page and among a proceeding's), `slice/case-checks` (a case must not say "Fell due" of such an occurrence; until it is mended, one resting on it does), `slice/action-dates` (the date goes; the day to tell), `slice/filings` (no "fell due" for such an occurrence), `slice/plans`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
