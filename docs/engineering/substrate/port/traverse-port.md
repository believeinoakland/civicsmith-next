# Port report: `substrate/traverse` (level 0)

Mode RESHAPE from the old `bio-plane/src/explore` (walk, reader, rederive, answer). Branch `claude/sub-l0-traverse`.

## What was done

- `src/walk.ts`: `walk` and the op's walk. Checks (malformed, then `kind_unregistered`, then `depth_over`); breadth first from the node, each node read once per owner; a node first reached at a level gets one path per relationship into it, each extending its parent's best path, so every path is shortest and whole; with an end, only paths ending there, stopping at the level that reaches it; `atDepth`, `visited`, `reached`/`level` (`meaning`).
- `src/read.ts`: one node through each owner's `neighbours`, page by page (limit `NEIGHBOURS_PAGE_MAX`) to the end; a grouped hub answer re-asked kind by kind (the old R20); a kind's set past `FANOUT_MAX` dropped whole and named in `cut`.
- `src/paths.ts`: hops presented by kind class (graded with ends in the walk's direction, declared at D), path grade by `weakerGrade`, lead, undetermined; the order (hops, strongest weakest hop, start, ids).
- `src/chain.ts`: `verifyChain` through `kernel/dimension`'s `rederive`. `src/declare.ts`, `src/start.ts`: `TRAVERSE_PACKAGE`, the two looks (`explore`, `verify_chain`; interface and assistant), `startTraverse`.
- Not brought: viewer/scope/host arguments (the `CallContext` carries sight), `sortBy` quantities, step sources (ties'), labels and node names (callers'), presets, the graph read, the timeline (time's), the time budget, owners' `unread`, members' words.

## Tests

Old tests shown passing on the old code: `walk.test.mjs`, `graph-chain.test.mjs`, `verify-timeline-ops.test.mjs`, 36 of 36 (`node --import ./test/platform-sqlite.mjs --test`); every kept test is among them.

- **Kept and ported (16 of 62, parts tied to dropped features cut):** walk R1 (refusal order), R2 (breadth first, one node per read, with `to` only paths ending there, both shortest paths, depth), R3 (hops as answered, weakest grade, order), R4 (undetermined hop walked and marked), R5 (paging, fan-out cut, node bound), R20 (hub per kind), R6/R17 (declared at D, lead), R7 (withheld hop not counted), R8 (absence level); graph-chain R22 x2 (stopped at depth), R23 x3 (chain matches, tampered id, lead, refusals); verify R12 (rederive).
- **Assertions changed on purpose (not weakened):** hunch hops are no longer walked (D5, item 272); the hub's set size is the kind's alone; the start tie-break reads when the path holds (see Decisions).
- **Dropped (46):** declared-ops (4, old op tables), graph R21/R25/R29 (graph read, labels), R24 (step sources, ties'), hop-names (4, labels), presets (5) and the presets' R20/R11, mx1a (6, load at real volumes: `56px7a`), real-owner tests (4, other packages' owners), R13 timeline, R14 op arms (2), R19 (a derivation's inputs, which `Derivation` no longer carries), R16/R18 words, DEC-149, R9 (traverse holds no store; the compiler proves it writes nothing).
- **Added; 29 in all (19 walk, 10 ops), in Node:** every contract item and refusal code (`arguments_malformed`, `kind_unregistered` naming the kind, `depth_over`, owner's and registry's codes, `chain_malformed`, `chain_broken` naming the hop, `op_not_owned`); explore equal to walk; absent op fields; nodes bound at 5,000; pages that repeat a position, an id, pass the bounds or hub after items; a derived hop's derivation; ends' grades reversed; a hop holding from an unstated start; a defect handle. Six mutations of the code each fail a test.
- No Workers test: traverse touches no storage and no Workers API; its owners are fakes registered through `kernel/dimension`'s contract. `tools/workers-test` not extended.

## Contract changes

1. `walk`'s outcome carries `OffendingItems` as its detail. Reason: `KindUnregistered` promises "the detail names it", which walk's type could not carry. Additive. Users: `substrate/money` (imports `KindUnregistered`, `Walked`, `Traverse`), `substrate/ties`, `substrate/time` (hold the handle); all still typecheck.
2. Dependency `found/civil-time` added (foreseen by the notes' D5) for the instant a path holds from.

## Notices

None open on `f8dq1n`.

## Decisions (technical, for the coordinator)

- **"The earliest date the path holds from"** is read as the latest of its hops' starts (when the whole path holds), not the old `orderPaths`' earliest hop start that D5 names. Tradeoff: follows the contract's words; departs from the old order only for multi-hop ties. An unstated, zoneless or unreadable start sorts after settled ones. Final tie-break: each hop's id, then owner (ids are unique only within an owner).
- **Owner pages that break the read's promise together** (repeated position, repeated id, more items than the asked kinds' hub bounds, a hub after items) refuse the walk with the registry's `answer_nonconforming`. Tradeoff: no partial walk, as the registry refuses one page whole.
- **Fan-out and nodes together:** `bound` is `nodes` when the node bound stopped the walk, and `cut` still lists every fan-out cut met.
- **Ends' grades** are given in the walk's direction (`from` the node left).
- **`from` equal to `to`** answers reached with no path, one node visited.
- **verifyChain:** an owner's or the registry's refusal of a re-derivation is `undetermined`; a hop of an unregistered kind, a cited hop whose kind is not its named owner's, or a derived kind cited by id only is `arguments_malformed` (the contract has no code to carry it, and such a hop names nothing the registry can check). `chain_broken` is judged only between consecutive derived hops (a cited hop states no ends).
- **Depth** that is not a whole number is `arguments_malformed`; `depth_over` is a whole number outside 1-10. Hunch kinds asked by name are accepted and not walked.
- **`TRAVERSE_PACKAGE.dependsOn`** lists the four kernel packages, as `kernel/scheduler` lists its own.

## Questions

None for Bob. Technical, following the recommendation: the start tie-break above (contract text against D5's mention of the old order); recommend the contract's reading.
