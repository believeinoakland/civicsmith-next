# br-after-x (harvest item 1224): left
Pushed, on origin/main at 162b966f5's parent d21f01eb5; all written. Waits for pull request 1253 on main.
Ran: pnpm check packages/found/redaction (passed). Typecheck clean: renditions, case-evidence, publication, ui/case, app/plane.
Never run: the new test in case-evidence reach.cases.ts, and renditions with its migration.
Then:
1. git merge origin/main (once it holds 1253).
2. In the background, 30 minutes at least: pnpm check packages/slice/renditions packages/slice/case-evidence packages/slice/publication
3. canon package-keys --check --since origin/main; biome; push.
4. Open the pull request with body.md (ready, no auto-merge), unsubscribe.
Joining claude/br-public: slice/renditions contract.ts, copies, covering.ts and tables.ts, case-evidence reach.cases.ts; both sides stay.
