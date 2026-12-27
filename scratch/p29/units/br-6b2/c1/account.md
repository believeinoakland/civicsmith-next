# br-6b2, part C1 (what a case carries): account
Commits on claude/br-6b2: da4b95704 (section 14 read a fourth time, ../read-3.md), 65136fd01 and 5a28c0642 (C1), f27c3d658 (a line of the words' test).

**New in slice/case-checks**
- `src/settling.ts`: `Judgement` (what the rounds found: held back from all, from one rule, passages only, judged alone), `carriedIn` (the slot's `CarriedInCase`), `settled` (the rounds), `unsettled`, `holdsMore` (copies searched by `checkAnswerWords`; what `read` alone asked about).
- `src/bound.ts`: whether a norm binds a body by what counts in the project and may go; `src/cited.ts` states it. `BINDING_UNTOLD` and `BINDING_ANOTHER_DAY` are gone for one wording, `UNTOLD_HERE`.
- `src/once.ts`: a calculation once for the call and once for the record.
- `src/compose.ts` in two: `begins` (each round's) and `composedOn`. `src/slots.ts`: determinations before outward acts, which are given `states`. `src/opened.ts` by the judge itself. `src/materials.ts`: rows a rule reads; an archive or a scan under way is wanted by `copy`. `src/state.ts` fills both slots. `src/timeline.ts`: no day that the copy leaves out. `caseStates` says yes of what is judged alone.
- Contract: `StatedInCase.whyNot`, without which `unstated` could name no reason: only this package knows it.

**Otherwise than the page,** which is corrected
- No round uses `{ allBut }`: it would hold a paper back for one owner alone. `ReachAsked.rules.allBut` of slice/case-evidence has no user now but its own tests.
- A round is the beginning of a composition, so a case with nothing held back or judged alone reads nothing twice. With something, a round more and the chain with it: more than "the material once more". Not measured.
- A leg's document is judged too, since a rule may rest on it.

**Run:** the suite of slice/case-checks: all passed but the new leg-and-standard case, mended after (test data alone) and passed with the rest of settled.cases.ts, 6 of 6. edge/words: one failed for `StatedInCase`; listed, and test/bound.test.ts run again: 10 of 10; the rest of that suite passed. Typecheck of slice/case-checks: `src/notices.ts` alone fails (the six notices, C2). package-keys holds; biome run.
**Not tested here:** the search of a covered copy by `checkAnswerWords` in `holdsMore` (needs a stated outcome: E); an accusing reason beside a harmless claim.
