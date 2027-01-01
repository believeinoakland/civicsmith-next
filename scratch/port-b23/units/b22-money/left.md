# What is left of claude/sm-b22-money, after its first reader

Read whole and mended (read-1.md). Everything is pushed, types of edge/words and ui/subjects pass, `biome ci` has 0 errors, `package-keys --check` is right. **No suite has run on the reader's commits, and none of its new cases.** One step is left. It needs nobody who knows the branch.

## The last step (once claude/br-walk-words is on origin/main, by its joint)

1. `git fetch origin main`, merge it in. Tried beforehand against claude/br-walk-joint (d1297fee89): two conflicts, both in edge/words.
   - `CLAUDE.md`: the row `screens.ts` of the table; keep both lists of files, then `biome check --write`.
   - `src/words/screens.ts`, one block: the joint moves `screen.find.*`, `screen.find-in.*` and `screen.explore.*` to `find-screens.ts`. Take the joint's side (nothing stands there any more). **A trap: the old texts come back with that file**, "Paid" and "Who paid" among them. This branch changed five of them: `screen.explore.step-paid`, `.a-payment`, `.day-untold`, `screen.find-in.money-payer`, `.money-payee`. Write this branch's texts into `find-screens.ts`, then run `python3 r1-kept.py check` (this folder, in the worktree): it must say "0 not kept", and no TWICE.
2. Draw the marks by mark.md, in ui/subjects alone. In `standard.ts`, `whyInForce` words "covered" by `heldFor` now, and `boundSaid(bound, names)` takes two arguments and answers `null` for a bound that isn't stated.
3. A small test file of its own for the marks. Old cases of subjects.test.ts that name an adoption, a dated fact or `end-untold`: bring them up to date before anything runs.
4. Types of ui/subjects, edge/words, ui/find, ui/home, ui/settings, ui/entry, ui/action, app/plane.
5. Once: `pnpm check packages/substrate/money packages/substrate/money-sums packages/substrate/organisations packages/ui/subjects packages/edge/words`. Not ui/find, ui/home, ui/shell, slice/*: only texts of theirs changed, and no test names one. Read every failure before anything runs again.
6. `biome ci --changed --since=origin/main --no-errors-on-unmatched`, `canon package-keys --check --since origin/main`, `canon merged --dry-run`.
7. Correct pr.md by a line on the marks.

Old cases changed and never run: subjects.test.ts, "what was committed against what was paid" (`compared`), 2351, 3012, 2075.
New or changed by the reader and never run: calculation-held (a calculation beneath), money-found (alike figures; the figure that another changes), money-compared (alike events).

## Before the merge, for the coordinator
- Raise notice-*.md of this folder; notice-substrate-money.md is new. notice-ui-subjects.md was raised inside nsexq9g6s, which stays open for the three acts and isn't in ids.txt.
- Whoever has words of `screen.money.*` in another branch: they stand in packages/edge/words/src/words/money-screens.ts now.
- screens.ts of main is near the compiler's limit (TS7056). Moving the money words out gives room once this is merged.
