# br-after-x (harvest item 1224): left
Second reading done (findings-2.md); its commit 2266cb27b, then origin/main merged with 1253; pushed. No pull request, by the coordinator's word: Y (claude/br-public) lands first.
Passed: pnpm check packages/found/redaction on the final code. Don't run it again unless its code changes.
Never run: slice/renditions with its migration, slice/case-evidence with its new test in reach.cases.ts, slice/publication.
Then, once origin/main holds Y:
1. git merge origin/main. Expect to meet Y in slice/renditions contract.ts, copies.ts, covering.ts, tables.ts and case-evidence reach.cases.ts: both sides stay. If Y adds a step to the table `covered` too, the steps go one after the other, neither replaced.
2. In the background, 30 minutes at least: pnpm check packages/slice/renditions packages/slice/case-evidence packages/slice/publication
3. npx biome check --write <changed files>; canon package-keys --check --since origin/main; body.md still true (Y narrows covering to documents that weren't public); push.
4. Pull request with body.md: ready, no auto-merge, unsubscribe.
ids.txt: nam833n7m's second report must be raised anew when that notice closes (the coordinator does it).
