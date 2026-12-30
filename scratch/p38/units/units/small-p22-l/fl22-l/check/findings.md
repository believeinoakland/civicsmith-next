# Findings of the blind check of fl22-l (HEAD cc31838de)

V1 defect. packages/substrate/norm-binding/contract.ts:199; packages/app/plane/src/compose.ts:1342. Nothing outside norm-binding's own tests calls `bindingsFollowExpunged` (git grep), and the composition root still only calls `startNormBinding`. In the program the consumer `bindings-expunged` is never registered: nothing read from an expunged document goes from norm-binding and no adoption or imposition is told as withdrawn. Contract: "Called once, at startup"; 2tmbhk, tnxf4b; nm0cjpkhb unmet until wired.

V2 defect. packages/substrate/obligations/src/expunged.ts:59-73 (isHiddenBeside), 181 (behind 'fact' removed). An obligation is told as withdrawn twice where it rests on document D by a money fact and cites E, D expunged first: takeWords drops D from `behind`, so at E's expunging nothing tells that it was hidden already. Probed: feed holds two "withdrawn" for one obligation. Contract ObligationChanged: "is told once as withdrawn".

V3 defect. packages/substrate/obligations/src/tables.ts:45,94,124; src/behind.ts; src/expunged.ts. `behind` and `documents` are added by ALTER TABLE and left NULL on rows already held, and nothing fills them. For an obligation declared before under a clause of D: probed with behind NULL, expunged on no hold: the obligation answers obligation_unknown, the feed tells nothing, and the version keeps its words. The same for a paying obligation (told nothing), a proposal by clause, and recorded changes with a day read in D. h6t7f0 (tested against the previous shape), 2tmbhk, tnxf4b; whenExpunged "a document expunged before the consumer was registered is taken at its first run".

V4 defect. packages/substrate/money-sums/src/expunged.ts:1-5 (header) and heldOf; src/detector-run.ts:406-413, 440. A detector's results hold figures read from the document (`noticed.derivation`: ratio, numerator, denominator). heldOf doesn't look at them. The claim that the next run removes them fails for a superseded version: only current versions are run and only their results deleted. And `moneyMoved`'s contract names no expunging among what moves it. Read, not probed. 2tmbhk, task (2) "figure".

V5 gap. packages/substrate/obligations/src/expunged.ts:204. `proposed_why` goes only where the proposal was read `from` the document. Where the proposal cites it elsewhere (an exception, from another document), its content goes from `proposal` but the same `why` stays in the obligation's row. Probed: words left in the obligation table. Task (2): what was proposed goes where it cites the document.

V6 gap. packages/substrate/obligations/src/expunged.ts:31-35, src/behind.ts:34-46. An obligation whose source is a norm whose text is the expunged document keeps and shows its act and clause; probed: readObligation answers it with the act, and the feed tells no withdrawal. For a clause source the same words are taken because "what it states is what the obligation says". Nothing is told or removed for a norm. Task (2) "states what it says"; 2tmbhk, tnxf4b.

V7 gap. packages/substrate/money-sums/src/expunged.ts:65; contract.ts:506. A parameter's value read out of the expunged document stays, is shown and governs. Task (2) names every figure read out of the document. g5cxf1 also asks a cited parameter, and this one has no citation.

V8 gap. packages/substrate/obligations/src/behind.ts:73-94; contract.ts:247. "each recorded change with a day read there" goes: not one set running by a trigger of kind `source`, whose item's day and label are in `trigger` and `derivation`; TriggerItem names no document and the limit is stated nowhere. No source is registered in the program yet. Read, not probed.

V9 gap. packages/substrate/obligations/src/acts.ts:165-167, src/proposals.ts:188-198. An act judges its citations across an await and writes without asking again. If the document is expunged and marked meanwhile, the row is written citing it after the consumer has passed its place in the feed, and is never found again. norm-binding and money-sums ask again as they write. Read, not probed; narrow.

From the account, read after the findings above were written:

A1 gap. packages/substrate/obligations/contract.ts (ObligationChanged), src/behind.ts:25-32. An obligation resting on a table's money fact is hidden from everybody once the table's document is expunged, and nobody is told. The contract states the exception and the page leaves it to unit M; no notice is named. A stated exception does not meet tnxf4b ("never silent").

A2 gap. packages/substrate/money-sums/contract.ts:506, 572. `sourceGone` and `shareSourceGone` are the package's whole telling that a cited source is gone, and no member sees either until `ui/subjects` shows them (the account says so). Until that lands the check goes on by an uncited share in silence. tnxf4b, g5cxf1.

The account's "nothing is installed" (rows written before the columns) and "it cites the norm" don't answer V3 and V6; its "detector results go by the next run" doesn't cover a superseded version (V4). V1 is known to it and owed by unit M.
