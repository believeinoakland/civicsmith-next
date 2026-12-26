# w13-case-preparation: after part 1. Part 2 is left

$S is /tmp/claude-0/s/053059964164/scratchpad/p18/wave13-pieces/w13-case-preparation.
Branch claude/w13-case-preparation, pushed. In it: origin/main at 848 and origin/claude/w13-case-checks at 746e7b9d4 (whatMoved, judgeCaseNow, seenOfCase and the rest have code there now, so no stand-in is used).

## First: a flaw beneath that stops the tests
n0txc87x1 (slice/case-checks composeCase): every cite of a real draft's sentence is dropped, so no draft is ready. Apply `$S/citekey.patch` (`git apply`) to run this package's tests, and NEVER commit it: `git checkout packages/slice/case-checks` before each commit. With it all 8 cases pass (holding 4, preparing 4, about a minute a file); without it they fail but for some refusals. If claude/w13-case-checks still lacks the mend when the last writer merges it, return "WAITS: " naming it and both test files.
Also raised: n2w78vzyw (CaseFault: a check that could not be made looks like a found fault), n9fr7r48z (CaseMoved: that something quoted was expunged isn't told). What this package does meanwhile is on the unit's page, "Owed by others"; `isPlaceless` (settling.ts) and `quotesExpunged` (ending.ts) go or shrink once they are mended.

## Built, and where
- Bound: "starting" (package, id, start, registerPreparationHolds, preparationHoldReleased), checkCase, prepareCase, preparedCases, readPrepared, settlePrepared, endHold, and preparedWasPublished (the consumer closes by it).
- src: tables.ts (all 11 tables, for every part), state.ts (table of states; `nextAct`, pieces, page positions), held.ts (`STANDS`, `stateOf`, `heldBy`, `lastOf`, `isOpen`), checking.ts (`ownerOn`, `checked`, `overOf`), preparing.ts, shown.ts (`reached`: the door by member, owner or preparer; `shownOf`), ending.ts (`writeVoid`, `clearText`, `close`, `tellOwed`), settling.ts (`againstOf`), consumer.ts.

## Left, for part 2 (CLAUDE.md, "Left to write")
1. CASE_PREPARATION_ITEMS and their producer: register it in start.ts ("kernel/notice"); the world gives `items: {} as never` now, so give it `own.items(...)`. `prepared.notes` holds each calculation with who wrote its note (JSON); a void's causes are in `ended`.
2. expungeFromPreparation (words in `ended_words`, tombstones, `expunged`), preparationsExpungedUnderHold. Its position: `nextAct`.
3. preparedFor, preparedWithheld (`withheld`, by `pieces`), recheck, lastLook, readOwedFile. `recheck`: `againstOf` sorts what fails from what couldn't be read; note the mark by `deal`, as settleRun does (mark before judging, judgeCaseNow after).
4. heldFindings, heldStateOf, heldMovedAfter (`ended`: `became`, `act`, one row each for void and published), preparationsResting (caseStates), preparationsWorkedAfter (`prepared.act`, `ended.act` where the cause is `ended`, `expunged.position`), preparedCaseSeen.
5. Readings and rebuild: `put_back` for every case without a row in `ended`, unless published; put `last_act` in `kept` past the last position given out; no text, mark or secret came. `drawn_case` and `drawn_preparation` came.
6. The walk of the table; expunging under a hold; a determination that rests on a held case. Then the joining: app/plane, slice/network (`preparations`), edge/words (`settle_prepared`, `put_back`, `preparation_holds_registered`, the facts), key lists, `canon merged --dry-run`, the four packages by `pnpm check`.
app/plane doesn't type-check here yet: the docket's family (claude/w10-docket-family) isn't merged in, and main's compose.ts expects it whole. That is the ground's state and not this unit's doing. slice/case-checks' tests' world still names the old slice/registers; its own writer mends it on merging main.

## The next must know
- `stateOf` and `judgeCaseNow` never inside an open transaction: `foreseeEdition` opens one to ask the ledger of ids, and the case reads undetermined. Ask right before, in the same turn.
- judgeCase wants the very object composeCase gave.
- An op beneath is called by `call(given.ops, ctx, op, args)`; its package must be in `dependsOn` of declare.ts (substrate-organisations is).
- `contribute`, `activeMember` and `demandKinds` of the start are unused so far: the first has no refusal in the contract for an owner who may not contribute; the others are part 2's.
- Tests: `ready(w)`, `check`, `prepare`, `readBack`, `publish(w, document, files)`; `slotsOf(w).moved.outward = Number.NaN` makes a slot untold; `w.here.hold` is the hold (null: can't be told); a conflict that is resolved reads undetermined until settled. Take a second (`w.pass(SECOND)`) after each change.
- $S/it.sh <package> <item>... looks items up, and gives nothing where one doesn't exist; $S/canon.sh <out> <args> retries a busy canon.

## Contract changes
One passage of prose (the order of preparing: judged in one turn, then one transaction). No item changed; Must act: none. slice/case-signing is untouched by it.

## Notices
Met: n6h98r47s, n1ns85q53, nfthv3npe. For part 2: ncq1cdkmv, nd8qpwt1t, n87qzr6va, n5gadgtdt (the password of expunging). The rest open on the package are for slice/case-evidence and slice/case-checks (w13-names.md, "Owes").

## Decisions
On the unit's page (docs/engineering/slices/port/owed/w13-case-preparation.md), each with its tradeoff. For Bob: nothing.
