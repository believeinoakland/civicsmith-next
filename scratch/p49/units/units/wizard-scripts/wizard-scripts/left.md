# wizard-scripts: WAITS TO LAND (27 December 2026, 02:40 UTC)
Branch claude/wizard-scripts at fb3cde11b, pushed; main merged in as of pull request 984, without conflicts. No pull request opened. account.md has the earlier account; pr.md the description, ready but for two "TO FILL IN".

Held back by, each with ci passed or running and no conflict with main (code shared besides the exempt files):
- 985 (ci ran): edge/words acts.ts, items.ts, refusals.ts
- 965 (ci passed): edge/words acts.ts, codes/index.ts, refusals.ts
- 935 (draft, ci ran): app/plane holds.ts, edge/words refusals.ts
`git merge-tree` finds no conflict of this branch with any of the three as they stood then.

To do, once they are merged, fail or conflict with main:
1. Have f73679853 and fb3cde11b read by somebody who didn't write them.
2. Merge origin/main; `pnpm install`; type-check app/plane first: src/screens.ts fails for each new screen with a title. One that borrows its title isn't told: run ids.mjs here (its "no title" list must all be in screens.ts).
3. `pnpm check` of app/plane and edge/words (not run since the merge of main; types alone were).
4. `canon package-keys --check --since origin/main`, `canon merged --dry-run`, `canon notices --below slice/wizard-scripts,app/plane,edge/words`: fill in pr.md.
5. Open the pull request with pr.md, unsubscribe from its notices, neither merge nor auto-merge.
Questions for Bob: none.
