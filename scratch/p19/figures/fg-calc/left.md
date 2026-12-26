# fg-calc: what is left (25 December 2026, 17:40 UTC)
Pull request 728 is open, auto-merge off, session unsubscribed. Head efcfb1368, pushed, tree clean. main was merged in once (at 7d19a6129).

Waits for 727 (claude/w7-standing-acts, auto-merge on, waiting for ci). It changes two files of this branch:
packages/edge/words/src/words/codes/index.ts and packages/edge/words/test/read.ts. `git merge-tree` finds no conflict.
727 was opened after I had looked at the list, and I opened 728 before I compared the files again. 407 and 410 change them too, but are open on purpose.

Next, once 727 is merged:
1. Merge origin/main in; `pnpm install`; `pnpm check packages/edge/words` (both sides changed it), and no other package unless main changed it too.
2. `canon package-keys --check --since origin/main`; write and commit what it names.
3. `canon notices --below found/calc,substrate/analysis,substrate/patterns,edge/words,ui/subjects` against below2.txt here; add new ids to the description (body.md here), push.
4. Neither merge nor turn on auto-merge: the workflow does.

Done at the landing, beyond the account:
- V5(a) mended: `EvaluationSettings` of substrate/analysis has `week` and `fiscalYears`, with a test.
- ui/subjects: the form's total and share find the period's column by its role, with a test. Its line under "Must act" is gone.
- The dry run raises five notices: slice/case-facts (two), slice/case-document, tool/case-checker, substrate/analysis.
- V5(b), a case that can't carry a bio-calc/2 calculation, is claude/fg-calc-case's. The case packages refuse it by name, and no code outside substrate/analysis calls `calculationForCase` yet.
