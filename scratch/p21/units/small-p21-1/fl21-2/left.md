fl21-2 waits to land. No pull request opened. Branch claude/sm-21-2 pushed (58662a24b), holds main to 851.
Held by: open pull request 850 (claude/w10-docket-family); both change packages/edge/words/src/words/programs.ts. No auto-merge was set on it when looked at. 407 and 410 share no file.

What is left, once 850 has merged:
1. git fetch; merge origin/main once. A trial merge with main at 853, and one with 850's head, had no conflict.
2. pnpm check of what both sides changed: packages/edge/words (850); see git diff --name-only for others merged since. No others.
3. canon package-keys --check --since origin/main (right at 853); canon merged --dry-run (raised no notice).
4. canon notices --below kernel/store,slice/export,slice/restore,tool/team-copy,edge/words. Read already: nywcx5n3f (met), n2qfkhbnv, ne7nsrbde, ntzaj0qr3 (left), nk772cjq9 (850 closes it). slice/restore and tool/team-copy had none. Read only new ones.
5. The description is written: /tmp/claude-0/s/053059964164/scratchpad/p19/small-p21-1/fl21-2/description.md. Fill in or drop its three @@...@@ places.
6. Push, open the pull request with gh api, titled "An export takes again what was written while it was read, and says which tables still don't stand together"; unsubscribe from it at once (mcp__claude-code-remote__unsubscribe_pr_activity). No merge, no auto-merge.
Known faults: none. Questions for Bob: none. 29b8e6167 has not been checked blind.
