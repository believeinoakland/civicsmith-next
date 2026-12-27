# Blind verification: `substrate/contracts` (level 1)

Branch `claude/sub-l1-contracts` at `1b5e49e`. Checked against the canon (`k36rq5`, `sgc6q5` and every entry under it, `p3t6zb`, the entries cited in `contract.ts`, the open notices `nheh82rtg` and `naepy0e2g`), the contracts of its dependencies (`found/passages`, `found/civil-time`, `kernel/record`, `kernel/dimension`, `kernel/ops`, `found/jurisdictions`), and the standards groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-contracts`: 33 of 33 tasks pass; contracts has 43 cases, all pass.
- `pnpm turbo run typecheck test --filter=@civicsmith/found-jurisdictions` (the profile mark): passes, 210 tests.
- `pnpm exec biome check packages/substrate/contracts`: clean (and clean on `packages/found/jurisdictions`).
- Every citation's title matches its canon entry. There are no TODOs, old ids, clock or randomness reads, logs or foreign SQL.
- Probes, in workerd, are in `/tmp/claude-0/s/888444826576/scratchpad/contracts/probe.cases.ts` and `probe2.cases.ts`. Their results are quoted below.

## Findings

### V1 (defect): `holdClause` ignores the caller's sight
- **Where:** `packages/substrate/contracts/src/acts.ts:179-205`, which has no `state.sees` check. Also `contract.ts:274-285`, which lists no `passage_unknown`.
- **What is wrong:** `holdClause` lets a caller place a clause whose passage, or one of whose requirements, lies in a document the caller may not see. The only condition is that the document is part of the version's held text. Its refusals also reveal clauses the caller may not see: `clause_held` answers for a path whose clause is in a hidden document.
- **Evidence:** Probe P3. Ann holds terms over `[whole(doc), whole(hidden)]` and a clause at path 9 in `hidden`.
  - Bo, who may not see `hidden`, holds a clause at path 10 with passage `page(hidden, 2)`: `{"ok":true,...,"path":"10"}`.
  - Bo's `holdClause` at path 9 answers `clause_held`, although no read shows Bo that clause.
- **Breaks:** `ckmj2n` (sight applied on every call). Also the promise of `PassageUnknown` (`contract.ts:194-197`), which `holdTerms`, `setPeriod` and `joinSubcontract` keep and `holdClause` does not.

### V2 (defect): the period's citations are shown to callers who may not see them
- **Where:** `packages/substrate/contracts/src/reads.ts:39-52`. `seen` filters text and clauses only; `period.start`, `period.end` and `period.longestExtension` with their `cites`, and the `basis` of `term` and `extended`, are returned as stored. The same applies to `contractsOfKind`.
- **What is wrong:** A bound citing a passage of a hidden document gives that document's id and extent to any caller. This happens even when the same read has hidden the text the bound cites.
- **Evidence:** Probe P4. As Bo, `readContract` returns `terms.versions[0].text: []` (filtered) but `period.start.cites: {"document":"DOC-2026-0001","extent":{"kind":"pdf-page","page":0,...}}` (not filtered). The port report raises this as Question 1, but the code ships it.
- **Breaks:** `ckmj2n`. Also the module's own promise (`reads.ts:2-3`: "Every passage is read with the call's sight").

### V3 (defect): `unpublished_at_source` is answered for a citation that does state a number another source composes
- **Where:** `packages/substrate/contracts/src/acts.ts:157-160` and `src/passages.ts:200-220`.
- **What is wrong:** Composition stops at the first source whose pattern matches. If that source is a non-publishing body's contracts source, the call answers `unpublished_at_source`, even when the citation states a number that a later contracts source composes into a key.
- **Evidence:** Probe P1. The marked Water Board source is placed first. The citation "Ellery Water Board, Port Ellery Contract No. 2025-031" answers `unpublished_at_source`; with the source order reversed it composes `/eli/xx-port-ellery/port-ellery/2025-031`.
- **Breaks:** The promise of `UnpublishedAtSource` (`contract.ts:203-207`): "…and states no number the key can be composed from". Also `w836t9`.

### V4 (gap): a contract of a body that publishes no numbers can never hold its terms
- **Where:** `packages/substrate/contracts/contract.ts:203-207` and `src/acts.ts:157-160`.
- **What is wrong:** `unpublished_at_source` is a refusal of `holdTerms`. A contract from such a body therefore gets no instrument, no versions and no clauses, so no obligation can ever cite its clauses.
- **Breaks:** `w836t9` makes the number read "unpublished at source", not undetermined. It does not say the contract's text cannot be held. `1feb1y` says a contract's terms are held as an instrument, and `qy39an` says clause identity is fixed before obligations are adopted. The contract needs an instrument key for such contracts, or a question to architecture.

### V5 (gap): a period bound cites a passage, not the clause that states it
- **Where:** `packages/substrate/contracts/contract.ts:145-151` (`PeriodBound.cites: CitedPassage`) and `src/acts.ts:231-237`.
- **What is wrong:** A bound names no instrument, version or path, and may cite any passage of any held version, superseded ones included. After an amendment (probe P5), the stored end still cites version 1 with nothing marking it as superseded. A new end can still cite a page of version 1's text.
- **Breaks:** `dwgb6w` ("each … citing the clause that states it"), with a clause identified by instrument key, version and section path (`1feb1y`).

### V6 (gap): the clause shape is not `found/passages`' portion shape
- **Where:** `packages/substrate/contracts/contract.ts:126-130`.
- **What is wrong:** `Clause.requires` is `readonly CitedPassage[]`. `found/passages`' `Portion.requires` is `readonly Requirement[]` with `{ quoted: Passage }`, checked by `checkPortion`. Replacing `src/passages.ts` with the foundation's items, as `CLAUDE.md` promises, will change this contract item and the stored `terms/<n>.json`.
- **Breaks:** `awrcsv` and `k36rq5` ("The instrument, version and portion shape is `found/passages`'"), and `fptxxv`.

### V7 (gap): the unpublished mark and source matching are tested weakly
- **Where:** `packages/substrate/contracts/test/workers/terms.cases.ts:256-284`.
- **What is wrong:** The only negative cases match no source (`citation_unmatched`). No case covers:
  - a contracts source that is unmarked, or marked `published: true`, whose citation states no number (it must stay `instrument_key_unresolved`);
  - a citation that matches two sources (see V3).

  A change that drops the `published === false` test in `unpublishedAtSource` (`src/passages.ts:225-231`) would pass every case.
- **Breaks:** `w836t9` and `sb2bzx`/`2nzkzj` (the promise is not proven).

### V8 (gap): debt-service rows with refused sums are not exercised
- **Where:** `packages/substrate/contracts/test/workers/reads.cases.ts:33-40, 119-130`.
- **What is wrong:** The fake schedule has one row with a `sum` and a `null`. No row carries a refused principal or interest (`{ refused, facts }`), so the promise that a refused side is answered as the refusal (`DebtServiceRow`, `contract.ts:403-413`) is never shown for the schedule. `contractValue` covers it for `paid` only.
- **Breaks:** `zdtd89` and `1h6fmx` (test standard `2nzkzj`).

### V9 (gap): some sight paths are untested
- **Where:** `packages/substrate/contracts/test/workers/terms.cases.ts:391-423` and `reads.cases.ts:139-159`.
- **What is wrong:** No case shows that:
  - `clauseAt` drops requirements in documents the caller may not see (`src/reads.ts:136`);
  - `contractsOfKind` filters text and clauses by sight (`src/reads.ts:111`).

  Both filters could be removed without failing a case.
- **Breaks:** `ckmj2n` and `2nzkzj`.

### V10 (standard): the walk refuses with a code no contract declares
- **Where:** `packages/substrate/contracts/src/subcontracts.ts:125`.
- **What is wrong:** `refuse("position_malformed" as ForeignCode)`. The code is cast to `ForeignCode` and declared nowhere in contracts' `contract.ts`, yet a case asserts it (`subcontracts.cases.ts:329`).
- **Breaks:** `xh1y8s` (refusal codes listed once, in their type) and `19f91f`.

### V11 (standard): the bundle's year is read out of the entity's id
- **Where:** `packages/substrate/contracts/src/bundle.ts:97-103` (`yearOf`, regex `^ENT-(\d{4})-`).
- **What is wrong:** The code parses another package's id form and throws a TypeError when the hint is absent. A record made in a later year than its entity also takes the entity's year.
- **Breaks:** `ytmtxf` (a legible part of an id is a hint; no invariant is claimed for it) and `rzqj80` (it uses entities' id form, which is not an item of entities' contract).

### V12 (standard): a doc comment promises a field that does not exist
- **Where:** `packages/substrate/contracts/src/bundle.ts:39`.
- **What is wrong:** `Indexed` is documented as carrying "how many versions it holds", but it has only `bundle`, `kind` and `instrument`. The count comes from `versionCount`.
- **Breaks:** `253mer` (a comment says how and why, accurately).

### V13 (standard): `found/jurisdictions`' contract does not describe the new mark
- **Where:** `packages/found/jurisdictions/contract.ts:214` and `:350-352`, against `src/validate.ts:728-736` and `src/combine.ts:537-543`.
- **What is wrong:** The profile mark `publication: { published, basis }` on a contracts source, and its withholding on conflict, were added in `src/`. The contract still says a `standard_sources` conflict is "a source's level or sector" and does not mention the mark. Contracts reads the mark from `view.standard_sources` without any contract item that promises it.
- **Breaks:** `xh1y8s` and `rzqj80`.

## Owed items

- Item 284 (the profile mark) is made, with its validation and combine tests, but see V13.
- Notices `nheh82rtg` and `naepy0e2g` are taken in code (the debt instrument is among the kinds; `w836t9` is cited). They are not yet closed.
- `tools/workers-test` was not extended.
