# w9-contradiction: `slice/contradiction` with its own code, the lower piece (both parts)
Commits a0ee99d27 (part 1) and fae8843ba (part 2), pushed on claude/w9-contradiction; origin/main merged in up to #797.
`pnpm check packages/slice/contradiction` passes (101 tasks), as does biome. `slice/contradiction-acts` doesn't compile on this
branch yet: its files were moved there and are the next unit's. No file of `app/plane`, `edge/words` or `tools/` was changed.
Contract: 89,741 bytes (under 90,000). Worktree /home/user/w9-contradiction.

## Done
- Part 1: the hold `CandidatesHold`, an object of its own, for `slice/contradiction-acts` alone; the table of `CandidateState` as
  data (`src/ways.ts`); which questions rest on a side, asked of the record and `basesHeld` once a call; `standing`, no
  `superseded`; `firstActOpens`, `takingOpens`; facts in the hold's refusals.
- Part 2: the consumer reads seven feeds (`FEEDS` in `src/consumer.ts`: documents gone, observations, questions, drawings, money
  facts, norms, use of files), each naming what changed. What a purge cleared alone is looked for daily.
- `np4yqcjs2`: an observation expunged goes as a document does. Mended with it, for both: `contradictionsChangedAfter` and
  `restingReader` still told of a candidate whose side was gone while its removal waited for a hold.
- Questions to hand back are listed in the commit that hears of the expunging, under a hold too, and as a purge's rest goes.
- `over`: a hold is asked of the project where all words named are one project's own exchange. Kept in `UNDER_HOLD`, whose
  bundle it now is, so that a purged project's id goes too.
- What a difference rested on, once expunged, is told of once, at the turn that hears of it, and only where the state changes.
- Facts `words`, `field`, `size`, `bound` in `expungeFromCandidate`, `askToResolve`, `respondToConflict`.
- Tests: projects, telling, leaving moved to the hold; new `standing.cases.ts` walks the table, each state with its marks and
  the acts that it has no way for; one for an observation expunged. Weakened: none. What proves the upper's acts goes up (below).
- CLAUDE.md rewritten for the lower piece; key lists are as the canon has them; `intake/capture` is a test's dependency alone;
  `kernel/members` stays, since it owns the op `ownFacts`.

## Contract changes against the paper
- `SideShown.standing.passage`: `{document, extent} | null`, not `PieceNamed`: money and interpretation give a place, and only a
  write gives it an address. Users: `ui/document`, at the landing; `slice/contradiction-acts` passes it on.
- Two comments reflowed. Every promise of the paper that is this package's is kept.

## Notices met, to close at the landing
n0febwv3y n8r6sp0a0 np4yqcjs2 necg8rna7 n2atpcpzj n0fcppb25 nqn2wz9ev n3qjgaqkj nmvekp1jh n5xvwpzyh. With the upper, which asks `statesOf`
as it forms pairs and gives the judge no side without words: nc85fdcgd nvp06gxkf nwaqt42ed nrhpegsbs nvjy63jwf.

## Decisions, with tradeoffs
- `CandidatesHold` is no handle, so neither can be given for the other. Tradeoff: one more class.
- `DifferenceSaid.undone` of a difference a question concluded is true once that question is reopened, aside, divided or concluded
  anew. Tradeoff: `contradictionQuestion` above decides whether it shows one undone.
- A `HAND_BACK` row stays once noted, so none is listed twice, in a copy put back too. Tradeoff: one small row a question.
- Questions concluded or set aside before are listed as well. Tradeoff: the upper meets some that `handBack` has nothing to do for.
- The daily look reads only candidates whose state a purge may move; one whose own side went is found by `STANDS_ON`.
  Tradeoff: while any candidate is held, one wake a day.
- `row_says_other` of an amount's standing reads `not_read`, as fg-money's page has it.

## For `slice/contradiction-acts`, then the landing
- left.md, beside this, says which tests of `main` it must take up and where the halves of divided files are.
- The paper slice-contradiction.ts leaves docs/engineering/slices/splits/contracts/ in the landing, which is when the code is whole.
- "Must act" and "Owes" are on docs/engineering/slices/port/owed/w9-contradiction.md; `canon merged --dry-run` names `edge/words`,
  `ui/document`, `app/plane` and `slice/docket` as users (the last for comments alone).
## For Bob: nothing.
