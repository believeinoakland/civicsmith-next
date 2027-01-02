# Piece 1, builder A: what is left
2 January 2027, a worker of Port B #36. **PART 2 isn't begun: no line of `src` in slice/assistant is changed for it,** but `most: null` in `quote.ts` (types). Part 1 is pushed; names in `../b36-flow4/types.md`.

## To run (once, by `pnpm once`)
- slice/ai-accounts: the new `test/workers/whose-ai.cases.ts`, through `test/workers.test.ts`. That file runs all the package's worker cases, so it belongs to the last reader's suites, with slice/ai-use. Traced by hand, not run.
- No other test was run.

## Learned by reading, for the builder
- **nm7nm01eq, `runSeen` (`src/seen.ts`).** Today: `runFor(state, ctx, act) !== null`. To add: `runReads(assistant).seen(ctx)({ by: act, at: state.instant() }) === true`. Not settled: what "gone" becomes. `standsAt` gives "gone" also where only something expunged or a letter's old file was read. Taking `true` alone hides the address of each such run from its own member too; the address is an AI's words, and "gone" takes these (contract, rule "what a call may see of a run"), so I would take `true` alone and say so as the tradeoff. `seen` of a run that isn't `isKnown` is `false`. `seen` notes in `state.told` that another run was told: right here too. The act is the run's own id (`runKept`); `runNamed` takes that as well.
  Its two users are app/plane `assisting.ts:499, 500`. Old case to look at first: `test/workers/telling.cases.ts:109`. The contract's sentence at `runSeen` then has to say "all that it has read by now".
- **`parsing.ts`:** `ask` with `on` needs a form of its own in `either`, since `fields` takes no more keys than named (see how `before` has two). Until then `on` is refused as malformed.
- **`withoutTurns` (`without.ts`) compares `before.length` and answers the same object where nothing went;** `seesAsked` relies on that identity (`=== asked`). `withBefore` has to keep it.
- **Three places cut turns:** `without.ts:20`, `entering.ts` `lostSome` (`asked: {...asked, before: told}`), `expunging.ts` `removesTurns`. In `judged` (`asking.ts`) `before: kept` is a fourth: `on` has to go there too where its turn isn't kept.
- **`leavesOut` is `before.length - kept.length`:** with `on`'s turn and the former's, a lost one counts as one each.
- **`keepGiven` (`carried.ts:66`)** takes every assistant turn in `before`, so `on`'s run is in what the new run rests on with no change.
- **`wordsWrong` (`asking.ts`)** already bounds quotes and sizes of each turn, `on`'s too; `on.papers` has no bound but the parser's.
- **`lastOf(before)`** takes the last turn's run: with `on` that is the earlier run itself, so `formerIn`, `goesOn` and `goesAlong` have to go by `beforeOf(asked)`.
- **`exchange.ts`:** `resultOf` spreads `...kept.looked` last, so `notWhole` has to be taken out there by `tellsNotWhole`. `AHEAD.looked` and exchanges kept by an older release have none.
- **`countOf` (`paper-pages.ts:62`)** answers from `ends`, the last page with text: finding 1 is so in the code. Only the refused look at `BEYOND` tells the paper's own count.

Nothing of `searching.ts`'s loops or of `searching-further.ts` was read by me: read these first. For the folds (item 1408): none by part 1.
