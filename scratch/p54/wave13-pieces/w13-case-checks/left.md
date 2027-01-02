# w13-case-checks: waits to land, for pull request 888 (written 26 December 2026, 17:15 UTC)

Finished, merged with main to 893 (887 is in it) and pushed. No pull request is open for it.

**What holds it.** 888 (claude/sm-22-s, opened since the coordinator's word on 883; auto-merge on, its `ci` failed at 16:29) changes two code files that this branch changes too: `packages/app/plane/src/compose.ts` (merges by itself) and `tools/world/src/substrate-policies.ts` (conflict: 888 registers a stand-in layer `substrate-standards` with `textKeptInTeam: () => true`, as 883 does; this branch starts the real package). 883 changes the second file too, but holds nobody, by the coordinator's word.

**To land, if the coordinator lets it past 888:** look whether main moved, open the pull request with `pr-body2.md`, beside this file, as its description (whole, nothing to fill in), and unsubscribe. 888 then settles the file as 883 does.
**If 888 lands first:**
1. Merge origin/main in. Keep the real `startStandards` and `standardsOf`, drop the stand-in. A test of 888 that counts on every standard being kept in the team then has to give its norm a detail with `access` `reading_room` or `paywalled` (packages/substrate/standards/src/detail.ts). By reading, not run.
2. `pnpm install`, `pnpm typecheck`, `pnpm check packages/app/plane` and whatever else both sides changed; `canon package-keys --check --since origin/main`; `canon merged --dry-run`.
3. `canon notices --below slice/case-checks,slice/case-evidence,slice/review-copies,app/plane,edge/words`: read only what isn't in `read-notices.ids`; the description names all of those.
4. Bring "How it was checked" of `pr-body2.md` up to date and open the pull request with it. Neither merge nor turn on auto-merge.

**Done in this part**
- 887, then main to 890, then main to 893 merged in. One conflict, tools/world-stances/src/reevaluating.ts. `pnpm typecheck` passed whole; `pnpm check` passed for app/plane, edge/words and slice/review-copies; biome clean; key lists in step; `canon merged --dry-run` raises nothing.
- n8k331wqm is mended on main by 893, so no known fault is left.
- n7e1g96ge, nx91ycmhc, nnzwed7d9 read against the code: met, closed here. n87qzr6va: this package's share is met, the rest is slice/case-preparation's. n8x5n1ce5, n5kqtt54r, nnexyey5p ask nothing: closed here.
