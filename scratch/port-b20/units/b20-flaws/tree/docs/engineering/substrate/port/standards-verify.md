# Verification: `substrate/standards` (level 3), blind

Verified on `claude/sub-l3-standards` at `e7776be`, read-only, against the canon (`23t589`, `xvh2mk` and every entry under it, the keys cited in `contract.ts` and `src/`), the contracts of `substrate/norms` and `substrate/time`, and the standards groups `8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-standards --filter=...@civicsmith/substrate-time`: 39 of 39 tasks pass.
- `pnpm exec biome check packages/substrate/standards`: clean, 22 files.
- Probes were run in workerd from `/tmp/claude-0/s/637556212764/scratchpad/standards/` (`probe.cases.ts`, `probe.test.ts`), using the package's own `test/workers/support.ts`. Results (P1 to P4) are cited below.

## Findings

### V1 (defect): `adoptionDetail` answers an adoption the core hides from the caller

- Where: `packages/substrate/standards/src/reads.ts:246-251`; the promise is at `contract.ts:262-266`.
- What: `adoptionDetail` returns `null` only when the adopted norm is not a standard or the act is a *norm* the caller may not see. It does not check an act that is an event, the adoption's cited passage, or a start at an event. For the same caller, the core's `adoptionsOf` and `whomItBinds` leave such an adoption out (`adoptionSeen` in `norms/src/binding.ts:35-42` checks the cites document, the start event and the act event).
- Evidence (P1): Ann records an adoption by an event attested only by a document restricted to her project, citing that document. `adoptionsOf(norms, bo, code)` answers 0 adoptions, but `adoptionDetail(standards, bo, adopted)` answers `{"edition":"2020","localAmendments":[],"mode":"voluntary"}`. No case covers an event act or a hidden cites document.
- Breaks: `p80hn5` (A fact from a public document follows that document's visibility) and `jppjc8`, and the norms contract's `NormUnknown` and `adoptionsOf` promises (an adoption whose act or start the call may not see is neither answered nor counted). The contract's own doc on `adoptionDetail` is narrower than the core's sight rule, so the fix belongs in the contract text as well.

### V2 (defect): the target words of a reading-room or paywalled standard are answered to a caller that is not a member

- Where: `src/detail.ts:68-104` (target `metric.words`, `period.words`, held in the detail) and `src/reads.ts:37` (`standardRead` answers `norm.detail` unchanged). Decision D8 of the port report covers only the detail's passage references.
- What: the core withholds the text, but the target's words are the standard's own wording (`detail.ts:38`: "its metric or its period as the standard words them"). They travel in the detail to every caller.
- Evidence (P4): a paywalled standard with a target, read by `readStandard` as the assistant, answers `held: {"state":"text","text":[]}` but `detail.target.metric.words: "minutes from dispatch to arrival on scene"` and `period.words: "ninety percent of calls"`.
- Breaks: `5cajqx` (A reading-room or paywalled standard's text is kept inside the team: "It is answered to no caller that is not a member"). `b0cqe7` keeps edition, citation, adoption and access whatever is held of the text, but not the text's words.

### V3 (gap): the open notices on `23t589` were not taken, and the port report says none are open

- Where: `docs/engineering/substrate/port/standards-port.md`, section "Notices".
- What: `canon notices 23t589` lists 5 open notices from merge `8a102b795cc6`: `n1ybt9fb6` (`DetailRefused`, `layerCode`), `n5jt8f051` (`Norm`, sight of what rests on unseen passages and events), `npkjdecgm` (`NormUnknown`, the supersession exception), `nt96zn8v0` (`RelationEndsRefused`, `end`) and `nz2tfxq6a` (`RegistrationMalformed`, named twice). The task asked for them to be taken.
- On the code: `incorporate` dropping `end` and `layerCode` matches "an op's refusal carries none". `n5jt8f051` bears on V2 and on the detail's passages (D8), and needs a recorded judgment.
- Breaks: the task's "Take the open notices on 23t589", and the building workflow.

### V4 (gap): a banded start's `null` lag is never shown

- Where: `test/workers/edition.cases.ts:124-149`.
- What: the contract (`contract.ts:216-221`, `EditionInForce`) promises `lagDays: null` where the adoption's start is an event dated as a band of days. The case's standard has no `editionDate`, so the lag is `null` whatever the band does. Computing the lag from the band's first day would still pass.
- Breaks: `qseccr` (… with the lag), and `2nzkzj` (a contract promise proved).

### V5 (gap): some layer refusal codes are never asserted

- Where: `test/detail.test.ts:113-139` (the state is stubbed as `{}`, so `portionOf` is never reached) and `test/workers/detail.cases.ts:261`, which checks only `detail_refused`.
- What:
  - `amendment_not_in_act` for a norm act that does not hold the portion is never asserted by its code. The only cases are an event act and an unparsable path, which return before `portionOf`.
  - The `AMENDMENTS_MAX` refusal (`detail.ts:186`, `detail_malformed`) has no case.
  - The workers cases' many `detail_refused` grounds cannot tell their causes apart.
- Breaks: `sb2bzx` / `2nzkzj` (every refusal code a contract lists is proved), and `xy4gby`.

### V6 (gap): `editionAt` does not trim the designation, while the op does

- Where: `src/reads.ts:187-196` (`editionAtOf` matches `ask.designation` exactly) against `src/reads.ts:236` (`editionInForceRun` trims).
- What: designations are held trimmed (`detail.ts:115`). A package calling `editionAt` with `" MHS 101"` gets `none_decides`, while the op given the same text answers the edition.
- Evidence (P3): `editionAt(…, { designation: " MHS 101", … })` answers `{"answer":"undetermined","why":"none_decides","adoptions":[]}` where `"MHS 101"` answers the edition.
- Breaks: `4xfetv` (designation as its issuer writes it, held one way) and the consistency of `editionAt` with `editionInForce` in the contract.

### V7 (gap): duplicate local amendments are held

- Where: `src/detail.ts:185-193`.
- What: `localAmendments: ["§ 3", "§ 3"]` is held as given, twice.
- Evidence: P3 answered `{"edition":"2020","localAmendments":["§ 3","§ 3"],"mode":"by_reference"}`.
- Breaks: `xy4gby` (local amendments are portions of the act: a set). Minor, but `AdoptionDetail` is read by the packages above.

### V8 (standard): module-level mutable registry

- Where: `src/state.ts:7` (`const STATES = new WeakMap<object, StandardsState>()`), and `src/state.ts:11` (`hold` public and mutable).
- What: a module-level map, filled at start, maps handles to state. `substrate/norms` instead uses its state instance as the handle (`norms/src/state.ts:53-56`). The map outlives a request, and with two worlds in one isolate it holds both.
- Breaks: `kr2j97` (No mutable module-level state outlives a request).

### V9 (standard): `StandardsDetailCode`'s codes have no declarations of their own

- Where: `contract.ts:110-132`.
- What: the twelve codes are one string-literal union, and their meanings are listed together in the union's single doc comment. `xh1y8s` puts each code's meaning in a doc comment on that code's own declaration, as norms does (`DetailRefused`, `NormUnknown` …). `incorporate`'s doc (`contract.ts:153-156`) also restates its refusals ("one with no edition, or another edition than the standard's own, is refused").
- Breaks: `xh1y8s` (Every contract item has a doc comment with its promise; its refusal codes are listed once, in its type).

### V10 (standard): the package `CLAUDE.md` is stale

- Where: `packages/substrate/standards/CLAUDE.md:3` ("No implementation yet: the contract comes first") and `:22` (the dependencies leave out `found/calc`, which `src/detail.ts:4` uses and `package.json` lists).
- What: the package's own `CLAUDE.md` no longer describes the package. The new dependency (D1) is recorded only in the port report.
- Breaks: `s6cae3` (the package's `CLAUDE.md` names its contract and what governs it), and `vg78jc` (a new dependency is a recorded decision), which belongs to the coordinator for §6.

### V11 (gap): `eventDocuments`' `when_stale` refusal is not shown

- Where: `packages/substrate/time/test/workers/reads.cases.ts` (the new case), for `packages/substrate/time/contract.ts:911-920`.
- What: the new read promises it "refuses as `eventOf` does", including `when_stale`. The case covers `event_unknown` (unknown, and unseen) and `arguments_malformed`, but not `when_stale`. `recordAdoption` calls `eventOf` first, so the stale path inside `eventDocuments` is unreached there too.
- Sight of the new read was otherwise probed and holds: attestations are first filtered by `attestationsSeen`, then each document by `sees`. Bo gets `[open, stating]` without the hidden document, and an event he cannot see is `event_unknown`.
- Breaks: `2nzkzj` (a contract promise proved).

## Checked and found sound

- Edition in force at its boundaries (P3 and the cases):
  - A single-day start on the date decides.
  - A band holding the date is `start_undetermined`. A band whose last day is the date decides.
  - Two single-day starts of different editions are `two_decide`, and of one edition the first decides.
  - A withdrawn adoption decides nothing.
  - Adoptions with hidden acts are neither named nor counted (through `adoptionsOf`).
- Sight of editions: standards are not restrictable. A standard whose text is a restricted document is refused `restriction_refused` (P2), so no edition is hidden from a member.
- `kernelCode` on `startStandards`' refusal (item 292) is done and tested.
- The adopting-act check (item 297) is in `norms/src/facts.ts:353-355`, with cases for an event citing no document of the passage and a passage in another document.
- Both contract changes are additive. Their users are listed in the port report: `time.eventDocuments` is used by `norms.recordAdoption`, and `norms.adoptionsOf` / `AdoptionHeld` by `standards.editionAt`.
- Workers: there is no clock or randomness, every promise is returned, and there is no SQL. No old ids, old comments or TODOs were found in `src/`, `test/` or `contract.ts`.
