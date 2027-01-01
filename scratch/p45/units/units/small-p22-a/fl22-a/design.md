# fl22-a: `progressionOf` in `substrate/calendar`

- `progressionOf(calendar, key): Outcome<Definition, ProgressionUnknown>`, declared straight after `readProgression`, bound in src/handle.ts.
- Body: `definition(state.serve(), key, null)`, `null` -> `progression_unknown`. The one function `readProgressionRun` asks, so the two can't answer apart. `serve()` closes the slots as the handle's other reads do.
- In an open transaction: `read` of `kernel/store` is synchronous on the storage object the call runs in, so it sees what is written so far; no transaction is opened, so none is nested.
- `key: string`, not `ProgressionKey`: users hold what a member sent. What has no key's form is in no row, so it is refused the same with no check of its own.
- No sight, no context taken: `readProgression` applies none either. Said in the item's words, as `progressionsHolding` says it.
- Against the whole contract: no other item answers a definition; `progressionsHolding` gives keys; `LateStageMeasure.judge` tells only whether a stage can be counted. Nothing contradicts it. Not an op, so no model use, no word at the edge.
- The like of the flaw (a judgment a package above needs within its transaction, answered only by an op): of the ops, what users judge by is a definition (this), a due date (`dueDate` is there at once) and the stages an item stands in (`progressionsHolding`). Nobody asks an instance, a local fact or expected meetings within a transaction. None left.
