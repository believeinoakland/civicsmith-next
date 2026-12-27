# six-case-signing: joined with main at 3d75da316 (pull request 966) and claude/sm-b4-docket at ef8e4d0e1 (pull request 965)

Branch claude/six-case-signing at d322ceff6, pushed. No pull request opened. Worktree /home/user/six-case-signing.

Waits for: pull request 965 alone. Ask Arch before it lands, as HANDOFF.md says.

Done: f7c488d3d merges main, d322ceff6 merges 965's branch. app/plane compared with main after: only this branch's lines and 965's differ. `pnpm check` passed on slice/case-signing, app/plane, edge/words, slice/case-checks and slice/case-evidence; Biome clean; package-keys in step. 7b230ef15 read: its code is right; its test did not type-check once 962 was merged in (`sha256` may be null), mended in d322ceff6. What 966 and 965 brought asks nothing of the code of slice/case-signing: `recheck` and `lastLook` find it before the signing is recorded and in the turn that publishes.

Read by nobody but its writer: a1c7fd417, and in d322ceff6 how slice/case-checks was joined, above all `unfreeAmong` in src/unfree.ts: by it a member's word that a sold text stands in a file (965) also leaves out a search's words and ends a review copy (966). 965's owner meets the same four conflicts (CLAUDE.md, contract.ts and src/making.ts of slice/case-checks, contract.ts of slice/case-evidence), and `unfreeAmong` besides, which git joins without a conflict and which then doesn't compile. They can take these files from d322ceff6.

Once 965 is on main:
1. Merge origin/main. If 965 settled those files otherwise, take main's version of slice/case-checks and slice/case-evidence whole. If they come out as they are here, nothing needs to be run again.
2. `canon package-keys --check --since origin/main`; `canon merged --dry-run`, not run since this join.
3. `canon notices --below edge/words,app/plane,slice/case-signing`: put the list, less the 8 met here, at @@LIST@@ in pr-body.md. below.txt is of before this join. nwkk4nxer is met on main by 962.
4. Open the pull request with pr-body.md, title "slice/case-signing has its code: a case is signed, carried and published by its owner"; unsubscribe; don't merge.
5. After it: the rows of OWED.md and faults-now.md on slice/case-signing go (the records worker's), and `canon notices-done` for the 8.
