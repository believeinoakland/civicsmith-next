# Level 4 follow-up: named detail on relations, and commitments under unpublished instruments

Branch `claude/l4fix-norms`. Packages: `substrate/norms` (REDESIGN), `substrate/judgments`, and `substrate/obligations`' commitments reader.

## What was done

1. **Named detail on relations.** A relation's validator may now answer a `NamedDetail`, and a `DetailPart` may rest on events (`events`) as well as on passages. On write, `writeRelation` refuses a named passage the caller may not see (`relation_uncited`) and a named event `eventOf` refuses (`event_unknown`), and holds the parts in `detail_names` under the relation's id. Every read of a relation (`relationsOf`, `relationsAt`, and so every layer read over them, and `writeRelation`'s own answer) builds the detail through the core's one withholding function (`src/named.ts`, `withheld`, now also withholding a part resting on an event the call may not see; `relationDetailSeen` beside `normDetailSeen`/`forceDetailSeen`). A norm's detail may name events too (`declareNorm` refuses an unseen one `event_unknown`; reads withhold it); a force's detail naming one is the layer's defect and throws.
2. **Judgments** names a stay's ending event (part `["event"]`), and a dated stay's date and passage (parts `["date"]`, `["cites"]`, both resting on the passage). A viewer `eventOf` refuses is answered `{ event: null }` in `readJudgment`'s `treatedBy`/`treats` and `StandingAnswer.treatments`; its standing answer stays `stay_end_unstated`. This closes judgments' V3 and the question **qvtpm5rq1** on `xcrk91` (for the coordinator to close).
3. **Commitments.** `Commitment.clause.instrument` is contracts' `ContractInstrument`; obligations' `commitmentsReader` now answers a clause of an instrument unpublished at source, and its stated limit is gone (obligations' V7, question 3 of `obligations-port.md`).

## Tests

- Norms: new file `test/workers/named-relations.cases.ts`, 4 cases (relation detail withheld in `relationsOf` and `relationsAt` for passages, list members and events; write refusals `relation_uncited` and `event_unknown`; a norm's named event refused and withheld; a force's named event and malformed event parts throw). `support.ts`: the test layer names an event at `when`, and policies' relation validator names its detail. All 4 fail with `src/` reverted.
- Judgments: 1 case added (`standing.cases.ts`: the ending event withheld from Bo in the standing read and both judgment reads, named to Ann); 1 strengthened (`detail.cases.ts`: the validator's answer for an event and a dated stay is asserted with its named parts). Both fail with `src/` reverted.
- Obligations: 1 case changed (`slots.cases.ts`): the reader now answers both commitments, the unpublished instrument's included (was: one, the limit). Fails with `src/` reverted.
- Kept: every existing case; dropped: none. Shown passing on the code before this change (with `src/` reverted, new and changed cases aside): norms 121, judgments 43, obligations 65. No old code (REDESIGN of ported code).
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms` 38/38; `biome check` clean.

## Contract changes and their users

1. Norms `DetailPart` gains optional `events: readonly EventId[]` (additive). Users that build parts: judgments, policies, standards (`src/detail.ts`).
2. Norms `DetailValidators.relation` may answer `JsonValue | NamedDetail` (widened; a bare detail still conforms). Users with relation validators: judgments, standards, policies, law (registration).
3. Docs: `NamedDetail`, `namedDetail`, `DetailValidators`, `Relation` (detail withheld), `writeRelation` (named passages and events checked), `RelationUncited` (or a named passage). Users of `writeRelation`/`relationsAt`/`relationsOf`: law, standards, policies, judgments (src).
4. Norms `Commitment.clause.instrument`: `InstrumentKey` to `ContractInstrument` (widened). Users: obligations (`src/handle.ts`, the producer); no reader of `whomItBinds`' commitments outside norms (analysis not built).
5. Judgments `StayUntil` doc: read back withheld as `null`. Users: none outside judgments.
6. Obligations `commitmentsReader` doc: limit removed. Users: the composition root only.
7. Norms depends on `substrate/contracts` (type `ContractInstrument` only; no cycle). `package.json`, `tsconfig.json`, `CLAUDE.md` updated.

## Notices taken

None open on norms, judgments or obligations' items touched. Question closed by this work: qvtpm5rq1 (`xcrk91`).

## Decisions (technical, under item 208)

- D1. Events are an optional field of a part, not a widening of `rests`. *Tradeoff:* additive for every layer, against one more field to read.
- D2. A relation's named passage the caller may not see is refused `relation_uncited`, so `writeRelation`'s code union is unchanged. *Tradeoff:* one code for the cited and the named passage, against a ripple through four layers' code types.
- D3. A force's detail names no event (throws). *Tradeoff:* `recordForce` keeps its codes; no layer's force detail rests on an event.
- D4. A relation's parts are held in the existing `detail_names` table keyed by its fact id: no migration.
- D5. A dated stay's date rests on its passage too, so a viewer who may not read the passage is told neither, as the core reads a period bound resting on an unseen passage.
- D6. Judgments' validator keeps its own unseen-event refusal (`until_malformed`); the core's `event_unknown` stands behind it.
- D7. A named event is held to the caller's sight only, not to a norm's project restriction, as a period bound's event is.

## Questions

1. Technical, `xcrk91`: a proposal of a relation or a declaration holds its detail unvalidated, so its named passages and events are not known and `readProposal`/`proposals` answer the detail as proposed. Recommend running the layer's validator's naming when the proposal is made and holding its parts as a relation's are; meanwhile proposals' own sight rules stand.
