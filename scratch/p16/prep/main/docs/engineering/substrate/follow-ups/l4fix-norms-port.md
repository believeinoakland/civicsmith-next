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

## Fixes

From the blind verification (`l4fix-norms-verify.md`).

- V1, fixed. A relation proposed now has its detail judged by the claiming layer's validator when it is made (`relationDetailJudged`, factored out of `writeRelationAs`); a passage it names that the proposer may not see is refused `passage_unknown`, a refused detail `detail_refused`/`detail_not_taken`, and its parts are held in a new `names` column of the proposal table (migration step 2), so `readProposal`, `proposals` and acceptance answer it only to a viewer who may see every passage and event they name. The part about norm proposals is rejected: a norm's or a force's proposal carries no detail (`NormsProposal`); the detail given at acceptance goes through `declareNorm`/`recordForce`, which hold its parts. Answers question 1 above. Cases: two in `named-relations.cases.ts`.
- V2, fixed (test). `standing.cases.ts`: a stay ending on a date whose passage lies in a project-A document, read by Bo through `standing` and both `readJudgment` sides as `{ date: null, cites: null }` and as `stay_end_unstated`. Fails with the date parts of `stayNames` removed. Reached through a proposal taken up, since `recordTreatment` holds the passage to the later judgment's text (see the question below).
- V3, fixed (test). `slots.cases.ts`: commitments under a keyed and an unpublished instrument whose clause lies in a project-A document are answered to Ann and to Bo neither by `commitmentsReader` nor by `whomItBinds`. `contractClause` in the test support takes `restricted`.
- V4, fixed for `contract.ts` (`Commitment`, `Relation`, `writeRelation`, `namedDetail`, `DetailValidators` reflowed to the line width). `obligations/src/handle.ts:120` rejected: it is a citation line, which carries the entry's title whole on one line (t0er24 n51h7f), as every citation in these packages does; the doc comment above it is within the width.
- V5, fixed. `DetailValidators` says passages or events; `DETAIL_NAMES` names relations and events.
- V6, fixed. The citation sits directly above `stayNames`, after its doc comment, with p80hn5 beside qzdqd7.

Contract change: `proposeToNorms` gains the codes `DetailRefused | DetailNotTaken` and its doc says how a relation's detail is judged; `readProposal`'s and `NamedDetail`'s docs say the proposal is answered only to a viewer who may see the passages and events its detail names. Users: no `contract.ts` outside norms uses `proposeToNorms`' codes (judgments' and law's contracts name it in prose only).

Question (technical, for the coordinator): `recordTreatment` refuses a stay's date passage outside the later judgment's held text, but a `court_stayed` taken up from a proposal is judged by judgments' relation validator alone, which is not shown the later judgment's text, so that check is bypassed. Recommend the core show a relation validator the ends' held text, or judgments refuse `court_stayed` proposals' dated ends it cannot check.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms` 38/38 (norms 128, judgments 48, obligations 68, law 52, policies 55, standards 40); `biome check` clean.

## Proposed treatments checked as recorded ones

Answers the question above (coordinator's decision): a proposed treatment is held to the same checks as one recorded directly.

- **One check site.** The core now shows a relation's validator each end's held text (`RelationEndJudged.text`, `null` where none is held or the call may not read it), in `relationDetailJudged`, the one judgment a relation's detail meets when written, when proposed and when taken up. Judgments' validator refuses a stay's dated end whose passage lies outside the later judgment's (the `from` end's) text `passage_not_in_text`, which the core carries as `detail_refused`: at proposal (`proposeToNorms`) and again at uptake (`acceptNormsProposal`, a detail changed at uptake included). The check itself is `stayWithin` (`judgments/src/detail.ts`), which `recordTreatment` also calls before writing, so a direct record still answers `relation_uncited` (D-f unchanged).
- **Tests (workerd).** `acts.cases.ts`, 1 new case: a dated stay proposed outside the later judgment's text is refused `detail_refused`; one proposed within it but taken up with an end outside is refused at uptake; nothing is written; the one within is taken up as proposed. `detail.cases.ts`: the validator is shown the later judgment's text and refuses a date passage outside it `passage_not_in_text`. All fail with `src/` reverted.
- **V2's case changed.** `standing.cases.ts`' stay whose date passage lay in a project-A document, taken up from a proposal, relied on the bypass and is now refused (asserted). A judgment's text rests on no project's material and a restriction is set only at creation, so a dated end within the later judgment's text is seen by every viewer who sees the judgment: the date parts' withholding (`stayNames`) is no longer reachable end to end. The case now asserts the refusal, and that a stay within the text is taken up and named, and its standing answered, alike to Ann and Bo. The withholding remains covered in parts: judgments' validator names the date and passage (`detail.cases.ts`), and the core withholds a relation's named passage (`norms/test/workers/named-relations.cases.ts`).
- **Contract changes and their users.** Norms: new `RelationEndJudged` (kind, detail, held text); `DetailValidators.relation`'s `from`/`to` are of it (a field added to what a validator is given, so existing validators conform). Users with relation validators: judgments (uses `text`), standards, policies, law (unchanged). Judgments: docs of `startJudgments`, `JudgmentsDetailCode.passage_not_in_text` and `StayUntil`; no users outside judgments.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms` 38/38 (norms 128, judgments 49, obligations 76, law 52, policies 55, standards 40); `biome check` clean.
