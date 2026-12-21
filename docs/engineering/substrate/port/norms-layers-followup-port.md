# Port report: the norms core's follow-up for its layers (level 3)

Done 21 December 2026 on `claude/sub-l3-layers`, as decided by the coordinator under Bob's delegation (harvest map §6 item 298), closing policies' Q1-Q3 and finishing its V2 and V6. Mode REDESIGN; the old code (`bio-plane/src/standards`) read for how a cited commitment and a discretion's criteria were judged.

## What was done

- (1) Passages a detail names. A norm's or a force's validator may answer a `NamedDetail` (made by `namedDetail(detail, parts)`), each part a path into the detail and the passages it rests on. On write the core refuses a named passage the caller may not see (`passage_unknown`) and one of a hidden project's material that the norm's restriction does not cover (`restriction_refused`, item 297 (d)), for `declareNorm` and `recordForce` (and so their uptakes). It holds the parts in a new table `detail_names` (one row per norm or force naming any; its step 1 is its migration, no existing table changed) and in the norm bundle's `norm.json` (`detailNames`). Every read builds the detail through one function (`src/named.ts`, `normDetailSeen`/`forceDetailSeen`): a part resting on a passage the call may not see is withheld, left out of a list or `null` as a field; for a norm's detail, a passage within a text kept inside the team is withheld from a non-member too. `readNorm`, `normOf`, `normsOfKinds`, `normsIn`, `versionsOf`, `declareNorm`'s answer and every layer read over them so answer it.
- (2) `DeclarationJudged.citedBy`: the citing passage of a cited entry, else `null`. Policies judges a commitment held cited by that passage as its text (`heard_only`, `own_sending_only`, or held); V6's fail-closed refusal is undone.
- (3) `ForceJudged.provision`: the force validator is shown the portion's passage. Policies requires a discretion's criteria within it (`detail_malformed` otherwise, `d0epzv`); law's and standards' forces take no detail and need none of it.
- Policies names its force source, its target (one part) and each criterion; `discretionOf` no longer filters (V2 finished). Standards names its edition's date and its target, and `standardRead` no longer withholds them itself (same answers, now the core's).

## Tests

- Norms: 6 workerd cases added (`test/workers/named.cases.ts`): unseen named passage refused in a declaration and a force; 297 (d) refused team-wide and taken restricted, for both; every read withholds (readNorm with its forces, normOf, normsOfKinds, normsIn, versionsOf where a key is composed), a viewer who sees all reads it whole; a kept-in-team text's passage withheld from a non-member; `citedBy` shown (and `null` for text); the provision shown. The test layers name `lone`/`list` parts and echo what they are shown. Shown failing without the change: with the write checks and the withholding disabled, cases 1-4 fail; cases 5-6 cannot compile without the new fields. Norms: 117 pass.
- Policies: the cited-commitment case replaced by one testing both sides (refused on a member's account and on the team's sending, held on the body's letter, a policy held cited not judged so); "discretionOf leaves out a criterion" replaced by "a discretion's criteria lie within the provision's own words" (in, another page, another document, through `judgeForce` and `recordForce`, read back by Bo through `discretionOf`): its old fixture, criteria in another document, is now refused at write. Test helpers gained `citedBy`/`provision`. 54 pass. Standards: plain-Node `detail.test.ts` gained the fields; its read cases now prove the core's withholding unchanged; 40 pass. Law: unchanged, 52 pass.
- Old tests: kept and ported, `t45` R52 "a commitment held cited ... refused; cited by the body's letter it lands" and the cited lines of `t45` R53 (own letter refused, body's letter lands). Shown passing on the old code: `node --import ./test/platform-sqlite.mjs --test --test-name-pattern="R52|cited" test/m/standards/t45.test.mjs` (5 pass); `t35` R35 forceDeclare (criteria among the text, FORCE_NO_CRITERIA) passes on the old code (1 pass) and is narrowed by the decision to the provision's passage, not ported anew. Dropped: none.

## Contract changes (users by `grep packages/*/*/contract.ts` and `src`)

1. Norms `DeclarationJudged` adds required `citedBy` (cites `2eqym1`). Users: policies (contract `judgeDetail`, src), standards (src); tests that build one.
2. Norms `ForceJudged` (new, with `provision`); `DetailValidators.force` takes it. Users: policies (contract `judgeForce` now takes `ForceJudged`, src), standards (src), law (src; unchanged code).
3. Norms `DetailPath`, `DetailPart`, `NamedDetail`, `namedDetail` (new); `DetailValidators.norm`/`.force` may answer `JsonValue | NamedDetail` (widened; a bare detail still conforms). Users: policies, standards (src). Judgments' contract names `DetailValidators.relation` only, unchanged.
4. Docs: `Norm` and `ProvisionForce` (detail answered with named parts withheld), `RestrictionRefused` (a declaration's or force's detail), `recordForce` (validator shown the portion's passage), `DetailValidators`. Readers of `Norm.detail`: law, standards, policies; obligations and analysis use none of these items (not built).
5. Policies: `judgeForce` takes `ForceJudged`; docs of `DiscretionDetail`, `HeardOnly`, `OwnSendingOnly`, `TextOriginUnreadable` (no longer for a cited commitment), `DetailMalformed`, `discretionOf`. Users: none (analysis imports only `Policies`).

## Notices

None open on norms, law or standards. Policies' four (n80dhtvxx, nf6zw9eyn, nnmh99q9j, nyy81p34t) are on norms items its code already meets; not taken here (not norms' own), for the coordinator.

## Decisions (technical, under items 208, 243 and 298)

- D1. A validator names parts (a path and the passages it rests on), not bare passages, so the core withholds at the layer's chosen grain and every layer type stays true (a target withheld whole as `null`, a criterion left out). *Tradeoff:* a layer states paths, against the core guessing where a passage sits in an opaque value.
- D2. `NamedDetail` is a class instance made only by `namedDetail`, so no JSON detail is mistaken for one; a bare detail still conforms (additive). A part leading nowhere is the layer's defect and throws.
- D3. Parts are held in their own table, keyed by the norm's or force's id, so no existing table is altered. *Tradeoff:* one read per norm or force answered, against a migration of two append-only tables.
- D4. A norm's named passage within a text kept inside the team is withheld from a non-member, as the text is (standards' former rule, now the core's). A force's named passage is held to sight only, since a force is answered only where its norm's text is readable.

## Questions

None new.

## Fixes

From the blind verification (`norms-layers-followup-verify.md`), 21 December 2026.

- V1 fixed. The norm bundle's `norm.json` no longer holds `detail` or `detailNames`; the detail is held in the norm's row and its parts in `detail_names`, read only through `normDetailSeen` (`mbtpr6` names the bundle's content: words, citation, kind, issuer, origin, period, not the detail). `NORM_BUNDLE`'s doc says so. Test: "the norm's bundle holds no detail, ..." (Bo's `readFile` of a released norm's `norm.json` names no hidden document; fails without the fix).
- V2 fixed. The relation and adoption validators are shown each norm's detail through one new function, `normDetail` (`src/norms.ts`, also what `normFrom` answers), so a layer never sees a part its caller may not. Docs of `AdoptionJudged` and `DetailValidators.relation` say so. Test: "a relation's and an adoption's validator are shown each norm's detail as the caller may read it" (the test policies layer echoes what it is shown; fails without the fix).
- V3 fixed (test only). "a part a layer names that its detail does not hold, or a passage that is not one, is the layer's defect and throws": empty path, a key or index leading nowhere, a negative and a fractional index, a rest that is not a passage, rests not a list; a well-formed part is taken.
- V4 fixed for policies, rejected for standards. Policies: "a released policy's target and force source are answered to a viewer who may not see its project's document as none, in every read" (`readPolicy`, `policyDetail`, `policiesInFamily`, `targetsOf` leaving it out; Ann reads it whole). Standards: a standard is not restrictable (`hkb7fs`: the one exception to team-wide sight is a policy), so a passage it names in a hidden project's material is refused at write (`restriction_refused`, tested in the core); no project-sight withholding of a standard's read is reachable.
- V5 fixed (test only). "a proposed norm or force taken up with a detail naming an unseen or a hidden project's passage is refused": `acceptNormsProposal` answers `passage_unknown` to Bo and `restriction_refused` on a team-wide norm or force, and takes a seen passage.
- V6 fixed. Policies' `PolicyDetail` doc states that a read answers `forceSource` and `target` as `null` to a caller who may not see a passage they rest on, as it answers none held.
- V7 fixed. The read case asserts the policy's instrument key composes (`assert.fail` otherwise) and then asserts `versionsOf` unconditionally.

Contract changes: docs only. Norms `NORM_BUNDLE` (no contract names it but norms), `AdoptionJudged` and `DetailValidators` (judgments' contract names `DetailValidators.relation`; standards, policies use them in `src`); policies `PolicyDetail` (no other contract names it). No type changed.

Question for the coordinator: the bundle still holds the held text, copy, period and basis whole (`mbtpr6` requires the norm's own words and period in the record), while the core's reads withhold passages of them from a caller who may not see them; `kernel/record`'s `readFile` answers those to anyone who may see a released norm. Closing that needs a record-level rule (per-file or per-passage sight) or a reading of `mbtpr6`; not changed here.

Tests: norms 121, policies 55, standards 40, law 52 (268).
