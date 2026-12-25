# w9-case-drafts: pull request 707 is open, and waits its turn behind 706

- Branch pushed at 65e9d4b15, with origin/main 97dd9535e merged in without a conflict. Key lists current; `canon merged --dry-run` raises no notice; edge/words checked after the merge. No known fault. ci started on 707. This session is unsubscribed from it. No auto-merge.
- 706 (claude/sn-subjects) was opened 2 minutes before 707 and changes two of its code files: packages/edge/words/src/words/codes/index.ts and test/unmet-types.ts. `git merge-tree` finds no conflict between the two.
- Next worker, once 706 has merged: merge origin/main in once; `canon package-keys --check --since origin/main`; `pnpm check packages/edge/words` alone; push. If `canon notices --below` names a notice that 707's description lacks, add it. Then return the pull request for merging.
- The notices to close, and all else of the unit, are in 707's description (its text: pr.md beside this file).
