# Port report: `kernel/dimension` (level 3)

Mode REDESIGN from the old `bio-plane/src/connection-grammar` (the owner registry, widened to what a dimension declares). Branch `claude/kernel-dimension`.

## What was ported

- `src/registry.ts`: `createDimensions`, `bindDimensionPackage`, `dimensionsReader`, `registerDimension`, `dimensions`, `ownerOf`. Registry, hold and reader are classes; a value not made here is a defect and throws (`TypeError`), as in ops.
- `src/neighbours.ts`: `NEIGHBOURS_PAGE_MAX`, `neighbours`: the ask checked, passed to the owner unchanged, the answer read as `unknown` and judged whole (kinds, owner, node, twice, grounds against the kind's grading and the scale's letters, validity at the moment through civil-time's `validAt`, limit, hub).
- Lessons kept from the old code: a refusal registers nothing; a kind held by another names its holder; a kind listed twice is refused; the owner gets the caller's arguments unchanged and its answer is returned itself, never copied or trimmed; a hub is judged per kind against the least bound of the kinds asked; an item in at the moment and marked undetermined is refused, as is an undetermined one unmarked.
- Not brought: kind classes and members' words (graded flag; words are the edge's), forbidden words, the shape checker, `derivedId`, `isRecordId`, labels, hunch scope, `unread`, the conformance battery, walk bounds, depth and exhaustion (traverse's), the default registry.

## Tests

Old tests shown passing on the old code: all 43 in `test/m/connection-grammar` (`node --import ./test/platform-sqlite.mjs --test`), 43 of 43.

- **Kept and ported (7):** registry R2 refusals (duplicate owner, kind taken naming its holder, kind twice, no read, no kind; nothing registered), R4 (listing in order; what is listed cannot be changed), R5 (each registry its own); neighbours R6/R19 (arguments unchanged, the answer itself, in/out/undetermined at the moment, kinds asked), R19/R6 nonconforming answers refused whole, R6 hub with items; hub-by-kind R19 (a hub under its kind's bound refused, over another asked kind's it stands).
- **Assertion changed on purpose (not weakened):** a read that throws is a defect that reaches the caller (19f91f), no longer answered `OWNER_FAILED`.
- **Dropped (36):** classes, words and forbidden words (R2 first test, R3, invariants R17/R18); the missing viewer (R7: sight now travels in the ops-made `CallContext`); hunch scope (R8), `unread` (R20, two), words of reasons; shape and `derivedId` (6), conformance battery (7), bounds and walk (5, traverse's), record ids (4, grammar's `parseId`); purity R16 (nothing takes a clock); hub-by-kind's paging and battery (2: the owner's paging).
- **Added (14 in Node, 3 cases in workerd):** binding once; registration order and returned names; frozen listings; registering once; every refusal code with its detail (`kind_name_malformed` and `hub_bound_malformed` naming the kind); shared names between a type and a kind; handles not made here; closing at the first read; `owner_unknown` for none, unregistered and read-less; `ask_malformed` for limits and kinds, before the owner is read; the owner's code passed alone; a throw; 27 ways an answer breaks the promise; an asynchronous answer; hubs per kind; each scale's letters and undetermined; no moment asked; millisecond moments; a zoneless validity. Workerd (`test/workers/neighbours.cases.ts`): a read answering from its own table through its own store handle, a stored row of an unregistered kind refused, a tie judged out in its own zone (Los Angeles). Every contract item and refusal code is tested. Mutation checks: removing any of 15 checks fails a test.
- `tools/workers-test` was not extended: one object per case and no alarm suffice.

## Contract changes (doc comments only; no signature changed)

1. `AnswerNonconforming` lists also: marked undetermined where it holds or where no moment was asked; a grade with a letter its scale lacks; a hub with a next page, or whose set is not over the least hub bound of the kinds asked. Reason: the read's promise (`Grade`, `Relationship.undeterminedAt`, `NeighboursPage.hub`, n3kccs) says so and the old registry judged them; the list read as complete. Users: the dimension packages (`substrate/*`), `substrate/traverse`.
2. `bindDimensionPackage`, `registerDimension`: after the registry's first `neighbours` read, a defect that throws. Reason: kr2j97 (the registry an isolate keeps must not change between requests), as ops decided (its V1). Users: `app/plane`, the dimension packages.

## Decisions (technical, for the coordinator to fold under item 208)

- **Record types and relationship kinds are separate name spaces**; each is unique across dimensions. Cost: a type and a kind may share a name (tested), which nothing reads together.
- **Check order:** `dimension_registered`, `dimension_empty`, `read_mismatch`, record types, then each kind (name, hub bound, taken). `owner_unknown`, then the limit, then the kinds asked.
- **An empty `kinds` list is asked as given**, not refused: the owner answers nothing; any item it gives is nonconforming. Cost: a useless ask is not called out.
- **Validity is judged only where certain.** `validAt` reads an instant to the second; bounds fall on whole seconds, so a millisecond moment is read as its second exactly. The registry has no jurisdiction, so where civil-time answers undetermined for want of a zone (`zone_unstated`), the validity is read in every offset a zone keeps and the owner's mark stands wherever some zone bears it out (see Fixes, V1); out, and in-but-marked, are refused regardless. A validity civil-time refuses is nonconforming. With no moment asked, validity is not read and the item must be unmarked.
- **The owner's refusal keeps its code only**, as ops does with foreign codes.
- **A hub page must have no next page** and a whole-number set size.
- **Registration closes at the first `neighbours`**, not at `dimensionsReader`, `dimensions` or `ownerOf`, which the root may call while wiring.

## Questions (following the recommendation meanwhile)

1. `m3hdz1` / `3h8fv8` (technical): must a dimension's relationship validity state its zone? The registry cannot judge a zoneless one; recommend that dimension packages state the zone on every relationship (they hold the team's jurisdiction), and leave the registry lenient as now.

## Notice

`n22anpdkj` (the store's enforced rules): dimension declares no table and issues no statement; its workerd fixture follows the rules (one statement per `sql`, tables only interpolated, writes only inside `transact`). Nothing to change.

## Fixes

From the blind verification (`dimension-verify.md`). One contract change: `AnswerNonconforming`'s doc comment now lists an end that is not an id, a capture grade, a testimony naming no actor, an owner's refusal whose code is not a code or is the registry's own, and how a zoneless validity is judged; no other package's contract uses it.

- **V1 fixed.** A zoneless validity is read in zones keeping every offset from UTC (`Etc` whole hours, named zones for the rest): unmarked, it must hold in one; marked, it must hold or be undetermined in one and not hold in another. Out-everywhere, inverted, no-end-unmarked and in-everywhere-but-marked are refused (Node test, and a workerd case showing workerd holds those zones).
- **V2 fixed.** Both ends must be strings (`Id<string>` has no kind here to parse against); missing and numeric ends are tested.
- **V3 fixed.** A testimony author is judged with `kernel/store`'s `parseActor`; `""`, `"  "` and a number are tested.
- **V4 fixed.** `c5jc81` grades a relationship on the connection scale (or testimony, a member's firsthand account); capture grades a copy (`8399w9`). A relationship graded on capture is now nonconforming; the passing-scales test no longer lists capture, and each capture letter is a refused case. Decided as a technical reading of a settled rule; `Grade` keeps capture for a dimension's other facts.
- **V5 fixed.** The owner's code must be lower-case words joined by underscores and none of the registry's three codes, or the answer is `answer_nonconforming` (`19f91f`).
- **V6 fixed.** Tests added for each gap named, including registration closed after a first read refused `owner_unknown`. The old zoneless test asserted that an in-range zoneless item marked undetermined stands; in every zone it holds, which the contract names nonconforming, so that assertion now expects the refusal.
- **V7 fixed.** A thenable answer is refused and its rejection caught (`kr2j97`); the test listens for unhandled rejections.
- **V8 fixed.** `m3hdz1` removed from `RelationshipKindName` and `registerDimension` (`s6cae3`).
- **V9 fixed.** `4vcan1` (and `c5jc81`, `8399w9`, `tx0bf8`) cited above the refusals test; `tx0bf8` cited on `groundsConform`, whose default refuses an unknown scale.
- **V10 fixed.** `GradeLetter` and `CaptureLetter` state their letters only (`7e3qd3`).

