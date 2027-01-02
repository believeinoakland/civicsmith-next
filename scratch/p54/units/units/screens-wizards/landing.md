# Landing the plan screen (item 1262) and the wizards (item 1263) in one pull request
Branch claude/ui-wizards, pushed at bf36c2f36 (30 December): claude/ui-plans, claude/ui-action (a041d1865a, pull request 1304) and origin/main (5e30f4af8) are in it. No test was run by the writers of the wizards or their readers. It lands after claude/ui-action, whose own list of runs stands in screens-action/left.md. This list takes the place of the lists in both left.md.

## The join of 30 December: settled by hand, for the next reader
Merge commits ab0ebe140 (claude/ui-action) and bf36c2f36 (origin/main, documents alone, clean). Typecheck (ab0ebe140), biome and package-keys pass; no test was run. Nobody but the joiner has read these:
- packages/ui/projects/src/ops.ts: two packages were both imported as `norms`. `norms` is `substrate/norm-binding` (`proposals`), and `substrate/norms` is `rules` now (`namesOfNorms`); `plans` stands once, in the row with `readActionPlan` and `whereItStands`.
- packages/ui/projects/test/projects.test.ts: the same two names in the imports and in the list of ops (`...rules`); `plans` comes by `...plansOf`. By reading the contracts: every name of `OPS` has an owner in the list, and no name comes from two packages spread there.
- **packages/ui/projects/src/aside-kinds.ts, kind `options`: a change of substance.** An option set aside now leads to its plan, `/app/action-plan/<plan>`. Without it the list said that no page takes these up yet, which the plan screen does (`asideHere` in packages/ui/matter/src/plan-suggested.ts). No test holds the link.
- packages/ui/projects/tsconfig.json: `slice/plans` came in twice by the merge, once taken out; package.json, packages/ui/interface/src/screens.ts (import of `ui/projects` with `setAside`, of `ui/matter` with `actionPlan`), pnpm-lock.yaml (main's, with this branch's entries): both sides.
- Merged clean and looked at: app/plane src/screens.ts (`plan`, `project-aside`, `wizards`), src/library.ts (no wizard's text or act changed, so the digests should stand), edge/words (`screen.assistant.aside` and `screen.themes.rejected-by` are gone, and nothing uses them).

## Before the first run
`git fetch`; origin/claude/ui-action, origin/claude/ui-plans and origin/main in, if they moved; typecheck; `canon package-keys --check --since origin/main`.

## The one list of runs
**1. New and changed test files, each by `pnpm -w once <file>` in its package's folder, until it passes**

| Folder | Files, in this order |
|---|---|
| packages/ui/wizards | test/recording.test.ts, test/wizards.test.ts |
| packages/ui/matter | test/plan-kept.test.ts (never run), test/plan-laid.test.ts, test/plan.test.ts, test/matter.test.ts |
| packages/ui/projects | test/projects.test.ts (the join changed it; test/aside.test.ts comes from claude/ui-action, whose src/aside-kinds.ts the join changed) |
| packages/app/plane | test/library.test.ts (where a digest differs it prints the row for src/library.ts) |

**2. Then one `pnpm check <folder>` each, lowest first;** a file that passed above isn't run again

1. packages/ui/assets (one line of screens.css)
2. packages/edge/words
3. packages/ui/wizards
4. packages/ui/matter
5. packages/ui/projects
6. packages/ui/settings
7. packages/ui/home
8. packages/ui/interface
9. packages/app/plane

If claude/ui-action lands so close before this that its checks of edge/words, ui/matter, ui/projects, ui/home, ui/interface and app/plane haven't begun yet, run those once for both, on this branch.

**Left to ci:** packages/ui/shell (CHECK_HOST; shell.test.ts, "a guide is told…", and test/page/interface.ts changed), packages/dist/bundler.

## Notices
- ids-both.txt closes nrt61pq9r alone; it also stands in ui-action's ids.txt, so whichever lands first closes it. screens-wizards/ids.txt holds keys of canon entries, not notices: don't give it to `notices-done`.
- `canon merged --dry-run`: nothing of these two units. ui/case (two), ui/question and "slice/filings: who must act is not stated" come from claude/ui-action. The last wants a line under "Must act" on one of that unit's pages: `slice/filings/contract.ts` has two lines more since 126a7e858.
- Open and not touched here: ui/projects ntky5p503, n43c6npn9; ui/settings nkx9dahxw, nn2e1xrf7; ui/shell nnarfcv98; flaws edge/words nebxk0z4n, app/plane nn913fa1k.

## Afterwards
Canon (Arch): `mfsxfm` implemented by ui/matter, then `canon package-keys packages/ui/matter`; the list "For the canon" in owed/ui-wizards.md.
