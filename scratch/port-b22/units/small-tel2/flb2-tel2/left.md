# flb2-tel2: waits to land, for pull request 951
Branch claude/sm-b4-tel2 pushed at a0318d910, on origin/claude/sm-b4-heads fb02b5db2 (951's head on 26 December; open, auto-merge off). No pull request opened. No other open pull request changes its files; 941 (auto-merge on) and 956 share pnpm-lock.yaml alone: if 941 is still open then, wait for it too.

Done: findings mended; V8's remainder mended (namedAgain in src/beside.ts, a case in content.cases.ts); pnpm check packages/intake/interpretation passed; package-keys --check clean; merged --dry-run raises nothing; the notices read; description.md beside this file is ready.

Left, once 951 is on main:
1. Merge origin/main once. Main hasn't touched the two packages, so no package check unless that changed or there are conflicts; pnpm install if pnpm-lock.yaml conflicts.
2. canon package-keys --check --since origin/main; write and commit any list it names. canon merged --dry-run.
3. canon notices --below found/recognisers,intake/interpretation: bring the description's list up to date (nqh5zx0ct goes with 951).
4. Push; open the pull request with description.md (take out the FILL IN note) under the title the task gives; unsubscribe from its notices. Neither merge nor turn on auto-merge.
Closes nft64y7cd and nk34awmqs, by the task no other. n990hegzh, which the builder took, asks nothing more: whether to close it is the coordinator's.
