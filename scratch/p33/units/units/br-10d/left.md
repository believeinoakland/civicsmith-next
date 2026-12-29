# 10d, read and mended; waits for pull request 1253
Branch claude/br-10d, worktree /home/user/br-10d, pushed. Findings: findings.md. Description: body.md (item 1223).
Left, in this order, once origin/main holds 1253:
1. merge origin/main; look that edge/words lost no row and kept no renamed code;
2. one `pnpm check packages/ui/case packages/edge/words`, only if the merge changes what they rest on; biome; `canon package-keys --check --since origin/main`;
3. push; open the pull request with body.md (ready, no auto-merge, unsubscribe);
4. on its merge close `nwzz8bc5z` (ids.txt).
