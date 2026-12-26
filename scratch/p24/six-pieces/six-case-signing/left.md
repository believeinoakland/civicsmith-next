# six-case-signing: up to date with main at 68810bbc9 (26 December, 22:50 UTC)

Branch claude/six-case-signing at a1c7fd417, pushed. No pull request opened. Worktree /home/user/six-case-signing. Main has only pull request 958 since (documents).

Waits for: claude/sm-23-b3, and the mend of slice/case-checks by another session. Ask Arch before it lands, as HANDOFF.md says.

Done: main merged in (7f514a1b7), compared line by line with main after: nothing dropped or doubled. `registerOpenRequests` filled in app/plane (`src/dates.ts`). a1c7fd417: what a case withholds the source of is kept by a keyed mark, in a new table `mark_key` with `withheld` and `covered` (item 925). 948 and 952 ask nothing more of this package. `pnpm check` passed on slice/case-signing, app/plane, edge/words; Biome clean; package-keys in step; `canon merged --dry-run` raises no notice. The 8 notices of the package are met.
Read by nobody but its writer: a1c7fd417.

Next, once both have merged:
1. Merge origin/main. Likely conflicts: compose.ts and own.ts of app/plane, acts.ts, items.ts and say.test.ts of edge/words: keep both sides. test/workers/world.ts of slice/case-signing starts the packages beneath by hand: give it what a start asks for since (as slice/case-preparation's world does). `pnpm install`, then `pnpm check` only what both sides changed.
2. `canon package-keys --check --since origin/main`.
3. `canon notices --below edge/words,app/plane,slice/case-signing` (below.txt: 61 open at 22:50, 8 of them met here): put the list, less those, at @@LIST@@ in pr-body.md. New: nwkk4nxer of slice/case-preparation, raised here, which has no job yet: `preparedWithheld` keeps plain digests for good. Decide whether it is mended before a first case is signed.
4. Open the pull request with pr-body.md, title "slice/case-signing has its code: a case is signed, carried and published by its owner"; unsubscribe; don't merge.
5. After it: the rows of OWED.md and faults-now.md on slice/case-signing go (the records worker's), and `canon notices-done` for the 8.
