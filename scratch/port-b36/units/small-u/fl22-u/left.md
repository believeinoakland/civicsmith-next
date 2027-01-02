# fl22-u, landing: waits for 887

Pushed: claude/sm-22-u at 75498a274 (main at e2d193adb merged in). No pull request is open.

**Why it waits:** #887 (claude/w12-projects) changes packages/edge/words/src/words/items.ts, as this branch does, and has no auto-merge on. #888 has auto-merge on and shares no file.

**Done since the unit's account:** `nq3q1vx5b` is mended here (3cc10417c), since the branch touches it (item 533) and nobody holds slice/docket: `takenBackBy` is new in slice/public-docket, slice/docket's `standing`, `waitsSince` and `waitedAt` go by it, and the refusal `isListedHere` of slice/docket-signing is gone. family.cases.ts shows it both ways. So the pull request meets two notices, though the task names `nrbh5qnw7` alone: the coordinator decides whether it closes the second.
Commit 8a0aa6db2 and 3cc10417c have had no blind check.
The "possible question for Bob" is decided and not raised: three other docket To-dos leave by the general "resolve" already.

**The next worker, once 887 has merged:**
1. Merge origin/main; items.ts is where both change. Run `pnpm check packages/edge/words`, and nothing else unless something conflicts there.
2. `canon package-keys --check --since origin/main`, `canon merged --dry-run`, `canon notices --below packages/slice/docket-signing,packages/slice/docket,packages/slice/public-docket,packages/edge/words`; bring the list in pr.md up to date.
3. Open the pull request with the body in pr.md, beside this file, and unsubscribe from its notices.
