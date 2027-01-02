# br-3b3 after the second writer (27 December 2026)
Branch claude/br-3b3, pushed at a8914f52b: claude/br-3b3-r (to a1b1ef8dc) and origin/main with 1060, 1074, 1083 merged. All users typecheck. No pull request yet.

## Passed
- slice/determinations: whole suite, through `pnpm check`, before three later small changes (listing.ts, breach-effects, the merge of 1060).
- slice/breach-effects: every case, file by file (cures, figures, harm, lists, told, removing), before the merge of 1060.
- slice/norm-answers: every case, but not since the merge of 1060 took main's removed.ts and tests; `moved` since the mend of list.ts.
- found/jurisdictions: rule-lists and reread tests, with the third list.
- `judged`: contracts and replies in every outcome, one after another for one act.

## Left, in this order
1. `pnpm check packages/found/jurisdictions packages/slice/norm-answers packages/slice/determinations packages/slice/breach-effects` on the merged state (about ten minutes on a loaded machine).
2. slice/success-records, escalation, filings, action, action-keeping, case-checks (its determinations), world-actions' users, app/plane, edge/words: NOT run. Known beforehand:
   - escalation: its second rule is `ruleOf(w, "board", office)` now (breaches.ts); never run. Cases of one act kept and broken side by side in two projects are fine, in one project not.
   - success-records: moved.cases 70-132 and outcomes 160 judge the act anew "compliant" in the place of a breach: both determinations then read so. Lists of what the feed tells get `restated` and `answered` in between.
   - where a test judges one act for two offices, or by one rule from two sets of papers, each earlier paper is unread for the second: give the second an event of its own, and have its office adopt the rule (`adopts`).
   - what a norm limited to another project: `norm_unknown`.
3. Speed: a `judged` costs 2 to 7 s by the machine's load, most of it reading; prof-tmp.mjs here profiles a case (copy it to tools/workers-test, run it from the package: `node ../../../tools/workers-test/prof-tmp.mjs test/workers/x.cases.ts "part of its name"`; COUNT=1 counts statements).
4. Before the pull request: owed/br-3b3.md needs: the third list of the place of tests (found/jurisdictions), breach-effects' `within`, the listing without `reads`; the contract paper marks 3b-3 built and takes the points under "Decided" of the first writer; `canon notices --below`; `canon package-keys --check --since origin/main`; biome (clean at the last commit); body.md.
5. Tests asked for in the paper and not written: To-do of `held_unread` on a page (its sibling codes are tested); reader-tests 9's false case can't be made (see account.md).
