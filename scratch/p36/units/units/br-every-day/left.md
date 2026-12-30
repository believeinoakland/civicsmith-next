# Left, in order (head 589720121, 30 December 2026)
Holds claude/ui-action a041d1865a (pull request 1304) and origin/main 5e30f4af8. Nothing was run but the whole type check, biome and package-keys, all clean.

**First a reading by somebody new:** 2aedd7f31 (all of it; nobody but its writer has read it). feecc8231 is read; what was amiss there was the breaking of one comment.

Then the runs, once 1304 is merged and main taken in; lowest first, each new file by `pnpm -w once` in its package's folder before the package's one `pnpm check`:
1. slice/norm-answers: once test/between.test.ts (its last case is new in part), once test/moved.test.ts; then pnpm check. support.ts changed, so all its files run once.
2. slice/determinations: once test/between.test.ts, once test/parts.test.ts; then pnpm check.
3. slice/success-records: once test/between.test.ts, once test/parts.test.ts; then pnpm check.
4. ui/matter, edge/words: pnpm check each (a sentence, and one refusal of the form fewer; no case covers that the form now sends an overridden rule).
substrate/norms, found/passages: nothing, they are as on main. Packages above: ci.

Waits for Port B, and is not done here:
- substrate/norm-binding: `BindingTurnsOn.days` doesn't have the days of the force of the norm and its laws. Until then "binds" can be firm over a gap of a law that imposes the rule, so n98e54kzd stays open. No line changes here then.
- nh6e832yy, substrate/norms with substrate/obligations: that a repeal of "5" ends "5(a)" is answered nowhere yet. `portionEnded` (norm-answers list.ts) stays letter for letter with it: widened alone, a rule would read otherwise only where some paper doesn't count here. It is widened in that same change.
- A rule asked whole, a portion of which was repealed: the same change of Port B's. Nothing here marks it.
