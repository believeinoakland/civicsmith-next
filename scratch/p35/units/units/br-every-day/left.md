# Left, in order
Read blind (findings.md); the reader's own commit feecc8231 (list.ts, one new case, ui/matter making.ts, one sentence of edge/words) must be read by another. Then runs, lowest first, each new file by `pnpm -w once` before its package's one `pnpm check`:
1. substrate/norms: its own new test/turns.test.ts (Port B's; if Port B has run it, nothing).
2. slice/norm-answers: once test/between.test.ts, once test/moved.test.ts (changed: the laws there are adopted by the city); then pnpm check. support.ts changed, so all its files run once.
3. slice/determinations: once test/between.test.ts; then pnpm check.
4. slice/success-records: once test/between.test.ts; then pnpm check.
5. ui/matter, edge/words: pnpm check each (changed by the reader).
Packages above: comments of contracts alone changed for them; ci.

Waits for Port B:
- substrate/norm-binding: `BindingTurnsOn.days` doesn't have the days of the force of the norm and its laws yet. When it does, no line changes here (daysBinding, case-checks bound.ts). Until then "binds" can still be firm over a gap of a law that imposes the rule, so n98e54kzd stays open. The paper's case "a law through March, an adoption from May" belongs to that change.
- found/passages `portionRelation` (item 1266, B1), on no branch yet at 04:35 UTC. Then: rests.ts `acting` narrows to what isn't `apart`; `portionEnded` (norm-answers list.ts) and determinations `actingOn`, `moves.ts`, `grounds.ts` go by it. Not done for determinations now: without it each change to another section would mark the rule as changed.
- Port B's notice 1 of parts-read.md (a rule judged by a whole norm, a portion of which was repealed) isn't raised yet and isn't built here.
