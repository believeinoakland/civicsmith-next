# substrate/entities: blind verification

Verified against the canon entries the package implements (ngy87k, kf1cjd, kf00yf, k6ra6a, 8w5xyx and their members) and those cited in `contract.ts`, the contracts of its dependencies, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. Probes were run in workerd from the scratchpad; no package file was changed.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-entities` passes (43 tasks, 47 entity cases). `pnpm exec biome check packages/substrate/entities` fails (V5).

| id | severity | where | what |
|----|----------|-------|------|
| V1 | defect | src/resolve.ts:99, 101-104 | A name earns A or B |
| V2 | defect | src/identifiers.ts:231-247; src/resolve.ts:94-98 | Scheme identifiers resolve without their period |
| V3 | defect | src/relations.ts:45, 119-125; src/registry.ts:363-369; src/neighbours.ts:197-199 | Reads answer documents the call may not see |
| V4 | gap | contract.ts:254-265, 291-302, 397-402; src/relations.ts:64; src/identifiers.ts:97; src/resolve.ts:336 | Ops that name a document do not ask the sight, or answer another code |
| V5 | standard | test/workers/reads.cases.ts:94-100 | Biome check fails |
| V6 | gap | src/reads.ts:43, 119, 162 | Positions this read never made are accepted |
| V7 | gap | src/resolve.ts:157, 311-318 | A second member's testimony is dropped and another member's is answered |
| V8 | standard | contract.ts:91, 153, 290, 306, 372, 435; src/declare.ts; src/identifiers.ts:32, 83, 137; src/tables.ts:64; src/resolve.ts:90 | k6ra6a is cited on declarations as well as in CLAUDE.md |
| V9 | gap | src/identifiers.ts:218; src/neighbours.ts:246; test/workers/* | Promises and refusals not tested |
| V10 | gap | src/resolve.ts:271-287 | The same reference pushed twice in one call is answered twice |
| V11 | gap | src/neighbours.ts:211-216, 262 | The traversal read loads an entity's whole set before the hub bound |

## V1 (defect): a name earns A or B

`recognizeReference` resolves a reference whose text folds like any standing alias as `source_identifier` (A, line 99). It resolves a reference whose key folds like an alias as `exact_identifier` (B, lines 101-104). Every entity is registered with its label as an alias (src/registry.ts:388-427), so a plain name earns A. A probe registered two people, "Pat Lee" and another with the alias "Pat Lee", and resolved a reference with text "Pat Lee". Both were held at A as `source_identifier`. The same name given as the key resolved both at B. The cases enshrine this: test/workers/resolve.cases.ts:30-56 (text "ORD:26-1" matched an alias, A), resolve.cases.ts:127-131 (an alias added, C raised to A) and resolve.cases.ts:268-281 (text "alpha" matching the label "Alpha").

Breaks: 8wq9qp, which earns A only from the source's own identifier, B from an exact identifier match and C from correspondence such as a name. Also v3sqap (the method is the grade) and its basis dsw1m7 (a grade never above what its basis earns). It also breaks the contract's `ResolutionMethod` doc (contract.ts:316-321): an alias is a name in the registry (phsvyt), not a source identifier. An ambiguous name is held at A for every entity holding it.

## V2 (defect): scheme identifiers resolve without their period

`identifierHolders` returns every standing holder of the recognized value, whatever the holder's period. `recognizeReference` holds all of them at A. `addIdentifier` lets two entities hold one value over periods apart (identifiers.cases.ts:69-109). A probe gave C12345 to one entity for 2010-2012 and to another for 2013-2030, then resolved a reference keyed "C12345". Both entities were held at A: one reference resolved to two entities, each at the top grade. Nothing marks either as undetermined.

Breaks: k6ra6a ("a person's scheme identifier may carry a validity"; an identifier resolves a reference at A only where it is that entity's) and the contract's `SchemeIdentifier` period (contract.ts:150-159). `entityByIdentifier` does weigh the period, so the two reads of one identifier disagree.

## V3 (defect): reads answer documents the call may not see

The contract's `DocumentSight` (contract.ts:94-98) and CLAUDE.md say every read that answers documents leaves out those the sight answers `false` for. Three reads do not.

- `relationsOf` answers `cites` with its document: relationOf at relations.ts:45, standingRelations at relations.ts:119-125.
- `readEntity` answers each identifier's `basis` passage (identifierOf, registry.ts:363-369). The same applies to `entityOf` (src/handle-reads.ts:304-313).
- The traversal read puts a declared relation's cited document into `grounds.basis.cites` (neighbours.ts:197-199).

A probe hid DOC-2026-0002 from `bo`, then:

- `relationsOf` answered bo `{"document":"DOC-2026-0002",...}`;
- `neighbours` answered `{"basis":{"cites":["DOC-2026-0002"]}}`;
- `readEntity` answered bo an identifier whose basis is DOC-2026-0002.

Breaks: the contract's `DocumentSight` promise; ckmj2n; and kernel/dimension's `NeighboursPage` ("as the call's sight allows").

## V4 (gap): ops that name a document do not ask the sight, or answer another code

CLAUDE.md states that "an op naming a document it does not answer refuses `document_unknown`".

- `declareRelation` (its `cites`) and `addIdentifier` (its `basis`) never ask the sight. Their contract types list no `DocumentUnknown` (contract.ts:254-265, 291-302). A probe declared a relation citing DOC-2099-0001, which the record does not hold: accepted. Bo declared one citing a document hidden from him: accepted. A probe gave an identifier a basis in DOC-2099-0001: accepted. The record then holds citations to documents that do not exist or that the author cannot see.
- `reportWrongResolution` answers `resolution_unknown` for a document unknown or unseen (resolve.ts:336), and its type has no `DocumentUnknown` (contract.ts:397-402).

The contract and its CLAUDE.md summary disagree; either the summary or these items' refusals must change.

Breaks: the package's CLAUDE.md contract summary; wwwc20 (a "no" says which kind it is).

## V5 (standard): Biome check fails

`pnpm exec biome check packages/substrate/entities` reports one formatting error. Lines 94-100 of test/workers/reads.cases.ts are indented two spaces short.

Breaks: vg78jc (one formatter, on changed files).

## V6 (gap): positions this read never made are accepted

`PositionMalformed` means "the position named is not one this read made" (contract.ts:409-410). The reads check only a prefix:

- `subjectsNamed` accepts any `s:...` (reads.ts:162);
- `namingDocuments` accepts any `n:...` (reads.ts:119);
- `concerns` accepts any `c:[1-4]:...` (reads.ts:43).

A probe passed `after: "s:anything at all"` and got `{"items":[],"next":null}`, an answer of "nothing more" where the contract promises a refusal. No case covers a well-prefixed forged position.

Breaks: the contract's `PositionMalformed`.

## V7 (gap): a second member's testimony is dropped, and another member's is answered

`hold` keeps nothing of equal rank (resolve.ts:157). When Bo testifies that a reference names an entity Ann already testified to, his testimony is not held. The op still succeeds and answers Ann's testimony, with her author and basis (probe: `[{"letter":"D","author":"ann"},"ann saw"]`; resolve.cases.ts:176-181 asserts it). The contract's `testify` promises to hold "the member's testimony ... with its author and date" (contract.ts:380-388). Its `Resolution` doc says an equal one "is not kept". The caller is not told that their own testimony was not held.

Breaks: wpkmfe (D exists as a member's testimony with its author and stated basis), and the contract's `testify` promise.

## V8 (standard): k6ra6a is cited on declarations as well as in CLAUDE.md

k6ra6a is among the keys generated into CLAUDE.md as governing the package. It is still cited on many declarations:

- contract.ts:91, 153, 290, 306, 372 and 435;
- src/declare.ts on `addIdentifier` and `withdrawIdentifier`;
- src/identifiers.ts:32, 83 and 137;
- src/tables.ts:64;
- src/resolve.ts:90.

Breaks: s6cae3 (entries that govern a whole package are cited once, in its CLAUDE.md, and not on each declaration).

## V9 (gap): promises and refusals not tested

- `entityByIdentifier`'s answer `undetermined` where more than one entity holds the value on the date (identifiers.ts:218) is never reached by a case. Unpublished-at-source with a holder out of period is not tested either; the probe shows it answers `unpublished_at_source`, which is correct.
- The traversal read's refusal of a cursor it did not make (neighbours.ts:246) is not tested.
- `withdrawIdentifier`'s and `entityByIdentifier`'s `arguments_malformed` for a missing argument are not tested.
- Sight is not tested on `relationsOf`, `readEntity`, `entityOf`, or a declared hop's citation (V3 would have been caught).
- `strongestByDocument` with a hidden document is not tested.
- `startEntities`' `op_not_owned` and `dry_run_mismatch` are not tested.

Breaks: 2nzkzj and gjgwft (a contract promise is proved by a test).

## V10 (gap): the same reference pushed twice in one call is answered twice

`resolveRun` collects one key per reference pushed, duplicates included (resolve.ts:271-287), and answers `keys.flatMap(...)`. Two identical references in one call answer every resolution twice (probe: 2 items for one reference and one entity). The contract's `resolve` answers "every resolution" (contract.ts:365-378), not one item per reference pushed.

Breaks: the contract's `resolve` promise; a minor case.

## V11 (gap): the traversal read loads an entity's whole set before the hub bound

`resolves` reads every resolution row of the node with no limit (neighbours.ts:211-216). It asks the sight per row, then compares with `HUB_BOUND` (line 262). For an entity cited in many documents, each walk step reads and filters the whole set. `declared` (line 184-205) does the same for relations.

Breaks: rw0sg1 (nothing in a dimension may slow members' everyday reads) and n3kccs (a hub is named by its measured size, which a count can give).

## Checked and found sound

- Aliases colliding across kinds resolve every holder at the same tier (C for a name), and the ambiguity is kept.
- There is no merge op, as dk21v7 requires.
- Unpublished at source answers per the contract.
- Resolution grades only rise.
- Testimony refuses a blank basis.
- Withdrawals are kept beside what they withdraw.
- Ops declare `authored` or `look`, and the assistant is fenced from writes.
- No module-level mutable state; every promise is returned; the clock is passed in; no randomness is drawn.
- No TODOs, old ids or foreign SQL: every statement goes through the store handle with bound values.
- No stale citations (`canon stale`).
- There are no open notices on ngy87k.
