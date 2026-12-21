# Port report: `substrate/contracts` (level 1)

Mode REBUILD, from the canon (spec 17g); branch `claude/sub-l1-contracts`. The old code has no contracts dimension (only the entity kind `contract` in `bio-plane/src/entities`), so no old test applies.

## What was done

- `src/declare.ts`: the package, the bundle's id kind `CTR` and type `contract` (one state, `held`), the six kinds, the parsers and eleven ops (authored ops: a member's session only, reasoned; looks: members and the assistant).
- `src/bundle.ts`, `tables.ts`: the record is one `kernel/record` bundle per contract entity (`bundle.md`, `contract.json`, `terms/<n>.json`), written through `promote` in contracts' own transaction; contracts' tables index it (entity to bundle, kind, instrument, unique), date each version from the write's stamped instant, and hold subcontract joins. `src/checks.ts`: two gate checks (record formed, inv. 2; one bundle per entity, inv. 1).
- `src/acts.ts`, `period.ts`: record, kind, terms (key composed on version 1; later versions follow the latest and are amended by a document), clauses, period with `term`/`extended` made on every write.
- `src/subcontracts.ts`: `subcontract_of` registered as an evidenced kind, hub bound 1,000; joins walked from either end. `src/reads.ts`, `start.ts`: reads, slots (closed at the first served call, `clauseAt` and the walk included).
- `found/jurisdictions` (owed from §6 item 284): a `standard_sources` entry of kind `contract` may carry `publication: {published, basis}`; any other kind is `value_invalid`; profiles that disagree withhold it (combine). One test added there; its 52 dependent tasks pass.

## Tests

Old tests kept 0, dropped 0 (none exist), so none to show passing on old code. Added: 43 cases in workerd (`test/workers/`, five files) covering every contract item and every refusal code, the assistant fenced, sight on reads (text, clauses, requirements, joins' basis, `clauseAt`), `validAt` over `term`, the gate's two checks, and the slots with fakes of the exact types `PartyReader` and `ContractMoneyReader`. Mutations of coverage, parties and clause sight each fail a case. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. New `CONTRACT_BUNDLE: BundleType`. The composition root must pass it to `bindRecordPackage`; nothing exported it. Users: none (`app/plane` unwritten). `norms` has the same gap.
2. `holdTerms` gains `instrument_held` (the key is another contract's terms; `rv8nb9`) and `unpublished_at_source` (w836t9, below). Users: none.
3. `startContracts`' detail is `{ kernel, kernelCode }`, not `{ kernel, code }`: a detail field `code` overwrote the refusal's own code. Users: none. The same collision is in `analysis`, `money`, `norms`, `obligations`, `organisations`, `ties`, `time`.
4. Docs only: `InstrumentKeyUnresolved` and `ClauseNotInText` no longer promise a detail (ops pass only a code and items); `ClauseNotInText` covers a period bound; `RegistrationRefused` names its fields. Every `declare` is bound.

## Notices taken

`nheh82rtg` (`k36rq5`: debt instrument among the kinds; the code already has it) and `naepy0e2g` (`w836t9`, the mark on the contracts source). To close with `notices-done` on the pull request.

## Decisions (technical)

- **`found/passages` has no code**, so `src/passages.ts` holds what contracts uses of its shape: passage shape, `passageWithin`, portion path, `instrumentKey` (from old `standards/instrument.mjs`). Coverage is narrower than `extentCovers` (whole document, same part, page, paragraph, slide, table parents only): what it cannot place is refused, never admitted. *Tradeoff:* a second key composition until the foundation exists, against no terms at all.
- **Unpublished at source**: a citation matching a contracts source marked `published: false` whose key cannot be composed answers `unpublished_at_source`. *Tradeoff:* read only through a matched pattern; a citation naming no source stays unresolved.
- **No clock is given**: the bundle's id takes the entity id's year; a version's `at` is the record's stamped instant; joins store no instant (their receipt has it).
- **Passages are checked by sight** through `heldAndVisible` (held as a bundle and visible). Reads leave out text, clauses and requirements the caller may not see; a period bound keeps its citation (`PeriodBound` has no withheld form).
- **A join is graded B** on the connection scale (an explicit textual reference, `fdx1z9`), undated like entities' hops, so undetermined at any moment asked.
- **Versions**: the first takes `amendedBy: null`, every later one a document; `follows` must name the latest. A clause may be added to any held version. Limits: 500 passages, 500 records a page, reasons 2,000.

## Questions

1. Technical, `dwgb6w`/`jppjc8`: a period bound citing a document the reader may not see still shows the citation. Recommend `PeriodBound` gain a withheld form, or bounds cite only text every reader of the record sees.
2. Technical, `fptxxv`: build `found/passages` before level 3 (norms needs it too), then replace `src/passages.ts` with imports.
3. Technical, `w836t9`: no shipped profile is marked; Oakland's and Alameda County's sources publish numbers. Recommend marking a body only on a reading of its own records.
