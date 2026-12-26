# slice/docket-inbox: what the next worker must know (after the fix of the blind check)

## State
All findings but V1 are mended; origin/claude/w10-docket is merged at 33b73ab03 (its part 2 of 3). Type check, Biome, shapes.test.ts and
the key list pass. NOT run: `pnpm check packages/slice/docket-inbox`, since startDocketInbox calls registerFilingExpunged of
slice/docket, still `later` there, so every workers case fails in the tree as committed.

## Run over what
Over the docket's real code at 33b73ab03 with registerFilingExpunged alone stood in for (./real2; run.test.ts): 19 of 20 workers cases
pass. The one left: expunging.cases.ts, "the suggestion that a filing was taken up from goes ...": expungeFromDocket,
registerFilingExpunged.

## To do, once origin/claude/w10-docket has its part 3
1. Merge it, `pnpm install`.
2. V1: a flaw notice stands on `FilingExpunged` of slice/docket (it hands on no answer of the hold). Once `gone` has `hold: HoldAnswer`:
   in src/expunging.ts `filingExpunged` calls `expunge(tx, DECIDED_WORDS, { suggestion: one.thing }, ground, by, hold)` in place of the
   DELETE and throws where it is refused, and keeps its `tell`; in src/tables.ts DECIDED_WORDS is append-only (write_order column, no
   `mode`), its comment loses "mutable only because"; in src/suggestions.ts `decide` adds the row by `add`; CLAUDE.md, "src/expunging.ts", loses
   the exception. In the last case of expunging.cases.ts assert that `gone(w)` names `taken`.
3. `pnpm check packages/slice/docket-inbox` once.
`pnpm check packages/edge/words` can't pass on this branch: its tests lack slice/docket-signing, and it is claude/w10-docket-family's.

Never run `pnpm check` over a stand-in: the shared cache would keep a pass that isn't one.
Notices aren't marked done: no pull request yet. What app/plane and edge/words need is on the unit's page.
