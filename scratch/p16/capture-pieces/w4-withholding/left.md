# w4-withholding: both parts are written and pushed; one mend in intake/review is waited for

- Every item is bound, `src/later.ts` is gone, types and biome pass, `test/shapes.test.ts` passes. HEAD holds origin/claude/w4-review at dcd2cb7e2, gathering 769ee887b and capture.
- **Waited for:** `forgetReviewed` and `cutReviewed` of `intake/review` (src/fitting.ts) run in the caller's transaction without `joinTransaction`, so every expunging and cut throws `table_unreachable`. Flaw notice raised on `forgetReviewed` (package hcfqvy; text: flaw-join.txt here). The mend, two lines, is `review-join.patch` here: `git apply` takes it. It isn't on this branch, since this unit may not change review.
- With that patch applied, uncommitted, all 29 cases of the five cases files passed, each file run by itself (about 50 s together). Without it fail: all of removing and telling, 4 of 5 of cutting, 1 of 6 of confiding, 3 of 7 of redacting.
- **What is left once review has it:** `git merge origin/claude/w4-review`; `pnpm check packages/intake/withholding`, once, whole; it was not run, since a pass over an uncommitted patch would be kept by the shared cache. Then take the row of `intake/review` out of "Owed by others" on the unit's page.
- `t.sh <cases> [lines]` runs one cases file (removing, cutting, confiding, redacting, telling). STUB is no longer of use.
- For the last unit (`app/plane`, `edge/words`, `tools/world`): the unit's page, "Owed by others". Notices to close with the pull request's number: `neq1dy5wh`, `nz76n9gkq`, `nqhxxws2v`, `n0fq2eh69`.
