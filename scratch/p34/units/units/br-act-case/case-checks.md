# What waits for slice/case-checks: commit 659ca80d4c
One commit of its own, after a543411c36 (all the rest). It touches slice/case-checks, slice/case-check-forms, slice/success-records (act-told.ts, for-cases.ts, stating.ts, moved.ts), ui/case, edge/words, and the test worlds of slice/case-preparation and slice/case-signing.
a543411c36 alone doesn't typecheck: src/cut-rules.ts of slice/case-checks must cut the new `act.named`, which 659ca80d4c does. So the two go in together, or a543411c36 with that one cut (`untold` in cut-rules.ts).
Order: Port B's 8b (claude/sm-b14-binds) first, then main into this branch. On 30 December 8b held nothing in slice/case-checks; it meets this unit in slice/determinations (CLAUDE.md, contract.ts far from actNamed) and slice/success-records (rests.ts, ruling.ts, said.ts, none of them changed here).
What it does:
- `read` of DeterminationsForCases answers `acts`: of each determination stated, `from` (documents its details were read in) and `fits` (ActFits, or null).
- slots.ts: want `act_told_apart` (check determination_misstated, told to owners, the text stays whole) where the act has an outcome; notices.ts: `act_fits_another` where it has none.
- copied.ts: an act whose `from` holds a paper nobody looked through is told by its office alone (flaw n6swc2pq4).
- moved.ts of slice/success-records: `actMark`, by which a prepared case is void once an act's details move or another of its kind and days comes.
Nothing of slice/case-checks was run. New or changed tests there: test/cut-rules.test.ts, test/workers/chosen.cases.ts (told apart), and test/workers/act-told.cases.ts of slice/success-records.
To look at when they run: a test that expects "nothing moved" after another event of the same kind and day was recorded now reads moved.
