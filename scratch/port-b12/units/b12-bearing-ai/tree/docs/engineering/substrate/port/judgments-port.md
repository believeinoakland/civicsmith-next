# Port report: `substrate/judgments` (level 4)

Ported 21 December 2026 on `claude/sub-l4-judgments`, mode REDESIGN, from `bio-plane/src/law-relations` (court links, treatments, `stillStanding`, `resolveCourtCitation`) and `bio-plane/src/standards` (its court kind), to the contract and the canon (`q71nkk`, `ksdhaj`; harvest map §6 items 274, 284, 292, 297, 298).

## What was done

- `src/`: declarations, constants, parsers and the facet table (`declare.ts`), the handle (`state.ts`), the validators the core is given (`detail.ts`: a judgment's detail, a provision's force, a relation's detail), the facet and its ops (`proceedings.ts`), links and treatments through `writeRelation` (`acts.ts`), the standing read (`standing.ts`), citation verdicts (`citations.ts`), the listing scan (`scan.ts`), reads (`reads.ts`), start (`start.ts`). Every contract item is bound.
- Owed items taken: the start refusal detail is `kernelCode` (item 292); `ReporterCitation` gains `edition`, and a verdict matches volume, reporter, edition and page, so one series never verifies another (`dnz3wt`, item 284); a judgment's detail names its passages through `namedDetail` and nothing here withholds one (item 298).

## Notices taken (`canon notices q71nkk --take`)

`n22gctm3k` (`t24bx4`), `nve94201p` (`xh46j3`): `stayed` now reaches a court's judgment (pending appeal); rehearing granted, modified, annulled and set aside stay agency-only; `Treatment`'s doc says so. `n52fm8sp7` (`0n8ye2`): `requires` from a court or agency judgment to a policy, as already contracted. `nf153hrv9` (`CourtCitation.edition`): taken as above. `n1en0pant`, `n5t0bekn5`, `nf3gcbn0b`, `ngndh8jzb`, `n3f10gdgs` (norms): ops carry no refusal detail; one registration of distinct names; nothing supersedes here; detail parts are named. To close with `notices-done` on the pull request.

## Contract changes (users: none; `grep` of `packages/*/*/contract.ts` and `src` finds no import of `substrate-judgments` outside it)

- `JudgmentsStart` gains `documents: DocumentSight` (a caption's `passage_unknown`, and withholding it on read) and `clock: Clock` (the facet's `at`): neither was reachable otherwise. User: the composition root.
- `startJudgments`' refusal detail `code` renamed `kernelCode` (item 292).
- `ReporterCitation` gains `edition` (item 284); its `statedBy` lies in the judgment's held text.
- `JudgmentsDetailCode` gains `detail_malformed` (detail not an object of the four fields, or `madeIn` of no shape), `force_not_judgments` and `detail_not_taken` (the force validator and a link's detail had no code to answer).
- `Treatment`'s doc: `stayed` reaches any judgment (notices above). `StayUntil`'s doc: the date's passage lies in the later judgment's text, and a stay holds to the day before its end. `proceedings`' doc: in the order facets were registered (entity ids are not offered as an order, `ytmtxf`).

## Tests

37 cases in workerd (7 files: start 6, detail 6, proceedings 8, acts 4, standing 8, citations 3, reads 2). Every contract item and every refusal code reachable is exercised; each detail code is asserted on the validator given to the core (`src/detail.ts`), with the op's `detail_refused` beside it. Not reachable, so not tested: `OpNotOwned`, `OpNameTaken`, `DryRunMismatch` (judgments' ops are its own and declared without dry runs), `relation_self` on a link (ends refused first), and withholding a detail's passage from a viewer (a judgment is never restricted, and a team-wide norm's passages are seen by whoever sees the norm, item 297 (d)).

Old tests: 9 bear on judgments. Shown passing on the old code: `node --import ./test/platform-sqlite.mjs --test test/m/law-relations/courts.test.mjs test/m/law-relations/reads.test.mjs` (13 pass) and `relations.test.mjs` (8 pass). Kept and ported (4): `courtLink` (now each law link to a law's portion and `requires` to a policy's, per `s4mh9y`/`0n8ye2`; the old code let any link reach a policy), `courtTreat`, `stillStanding` (effective dates, ending, affirmance, undated start, withdrawal), `resolveCourtCitation`'s verified/not verified/refusing nothing. Dropped (5): the keyed outside lookup and its failure (a slice's, `mwdx5d`), the 2,000-judgment cap (no cap now), R7 `neighbours` and the proposal/machine tests (the core's, tested there), R19's project-restricted later decision (a judgment cannot rest on a project's material: `restriction_refused`). Added: proceedings, agency judgments, stays, rehearings, modifications, editions, the detail codes.

## Decisions (technical, item 208)

- D-a. A reporter citation's stating passage must lie in the judgment's held text (as the old resolver read only a court's own text). *Tradeoff:* verification needs the opinion's text held, against trusting any passage a member names.
- D-b. Verification and `readProceeding`'s judgments scan every judgment the call may see, through the core's listing. *Tradeoff:* linear in judgments held, against an index that would copy the core's detail.
- D-c. Own kinds' names are `court_<word>`, cast as given; the core has no read of own kinds' names. *Tradeoff:* a cast, against a norms contract item for one layer.
- D-d. A stay holds from its effective day to the day before its end; an EDTF band, or an event the call may not see, gives no single day and reads undetermined.
- D-e. Rehearing pending: granted on or before the date, with no treatment of another kind effective on or after it and on or before the date.
- D-f. A stay's date passage outside the later judgment's text is `relation_uncited`; a date of no calendar `date_malformed`; an unknown event `event_unknown`; any other malformed end `detail_refused` (`until_malformed`).
- D-g. The facet is one append-only table; the current facet is the highest version.

## Questions

- Q1 (technical, `t24bx4`): the term's "annulled or set aside on review" is held as two kinds (`annulled`, `set_aside`), as the contract has it. Recommend no change.
- Q2 (technical, `q71nkk`): `canon stale --local` could not run here (tools/canon needs `npm ci`); citations were checked by hand against `canon show`.

## Fixes

From the blind verification (`judgments-verify.md`): 6 fixed, 1 rejected for this package (owed to norms). 39 workerd cases (standing 10, acts 4, citations 3, detail 6, proceedings 8, start 6, reads 2); node:test counts 46 with the seven files.

- V1, fixed: a rehearing granted is pending until an affirmance or an ending treatment effective on or after it and on or before the date; a stay, a modification or another grant is no outcome (`b8a7g7`). `StandingReason`'s undetermined clause now says so, matching its standing clause. Test: a stay, a modification and a second grant after the grant leave it `rehearing_pending`.
- V2, fixed: `CITED_TEXT_MAX` counts code points, as `memberText` does; `CITED_TEXT_MAX`'s doc says so. Test: 100,000 astral characters judged, 100,001 refused.
- V3, rejected here: real, but the norms contract's relation validator answers no `NamedDetail` and a `DetailPart` rests on no event, and item 298 forbids judgments filtering sight itself. Raised as a technical question on `xcrk91` (`qvtpm5rq1`) for a norms follow-up; the standing answer itself already reads a hidden event as no end (`stay_end_unstated`), now tested.
- V4, fixed: `requires` runs only from a judgment of form `order` (a decree's paragraph is an order's), refused by the relation validator as `requires_not_order`, answered `detail_refused` (`0n8ye2`). Tests on the validator and the op.
- V5, fixed: with no zone in the profile, `readProceeding` answers every party ever held as undetermined, why `zone_unstated`, never `date_malformed` (`g518jn`). Test with a zoneless profile.
- V6, fixed: the tests named under V1, V2 and V5, and two viewers answered differently by a stay until an event Bo may not see (`qzdqd7`); `support.ts` gains `hiddenEvent` and registers the `cites` edge kind.
- V7, fixed: `validators` cites `p80hn5` (a passage's sight follows its document) in place of the policy entry `jppjc8`.

Contract changes (users: none outside this package; no `packages/*/*/contract.ts` or `src` imports `substrate-judgments`): `JudgmentsDetailCode` gains `requires_not_order`; the docs of `LinkKind`, `StandingReason`, `CITED_TEXT_MAX` and `readProceeding` state the readings above.
