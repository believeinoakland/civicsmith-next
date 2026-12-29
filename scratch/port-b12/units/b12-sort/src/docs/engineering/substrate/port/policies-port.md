# Port report: `substrate/policies` (level 3)

Ported 21 December 2026 on `claude/sub-l3-policies`, mode REDESIGN, from `bio-plane/src/standards` (its "adopted policy" and "public commitment" kinds), to the contract and the canon (`w2ct9n`, `1p2h0t`).

## What was done

- `src/`: declarations and parsers (`declare.ts`: no table, no id kind), the handle (`state.ts`), the validators the core is given (`detail.ts`: family, force source, owner, target, a provision's force, a commitment's text), the acts through the core (`acts.ts`: `writeRelation`, `writeOverride`, `releaseNorm`), the reads (`reads.ts`), start and the slot (`start.ts`). Every contract item is bound.
- Owed items taken: the start refusal detail is `kernelCode` (item 292); `writeRelation`'s detail `{end, layerCode}` is read by code (item 297). No notice is open on `w2ct9n` (`canon notices w2ct9n`: none).

## Tests

- 46 cases in workerd (6 files: start, detail, commitments, forces, acts, reads). Every contract item and every refusal code is exercised. An op's refusal carries no detail, so each `PoliciesDetailCode` is asserted on the validator the core is given (`src/detail.ts`), with the op's `detail_refused` beside it.
- Old tests: 19 bear on policies (t35: family, force, release, overrides and force source, target, members' words; t45: seven commitment cases; t46: two; t50: four). All shown passing on the old code: `node --import ./test/platform-sqlite.mjs --test test/m/standards/t35.test.mjs test/m/standards/t45.test.mjs` (31 pass) and `t46`, `t50` (13 pass).
- Kept as behaviour and rewritten against the contract: 11 (family read and listed by family; discretion's holder and criteria; release by an owner, absent to others, never undone; overrides until an event, undetermined on an undated one; force source; target; heard only; own sending, mixed and fail-closed; a proposal resting on an account not taken up; one registration per check). Dropped: 8 (members' words and `says`, words keys, refusal-family numbering). Changed by the canon, not weakened: a declared family that differs from the citation's reading is refused (`family_mismatched`), where the old code kept it with the difference; an override's target must be a policy (`nx4h7x`), where the old one took any norm; a provision's force is mandatory or discretionary only (`d0epzv`); with neither check registered every commitment is refused (contract), where the old code applied the account test alone. Not portable: a commitment held cited by a member's account (Q1).

## Contract changes (each with its users)

1. `startPolicies` takes `sight: DocumentSight` (entities' type): a detail's passages outside the held text (a target's definition, a discretion's criteria) must lie in documents the caller may see, and no other item gives the sight. Its refusal detail is `kernelCode` (owed, item 292). Users: the composition root (not built); no contract or `src/` names it (`grep packages/*/*/contract.ts`, `src`).
2. `PoliciesDetailCode` adds `detail_malformed` (a policy's detail not of its four fields, a mandatory force's detail not `null`, a discretion's criteria malformed or unseen; none of the nine fitted); its doc states each code's grounds. Users: none.
3. `discretionOf` answers a `Promise`: the core offers a provision's forces only through its `readNorm` op, which `call` runs asynchronously; a context that op does not admit is answered `norm_unknown`. Users: none (`substrate/analysis` imports the `Policies` type only).

## Decisions (technical, under items 208 and 243)

- D1. A family is read from the citation: the issuer's, series' and number's segments of the instrument key `found/passages` composes for a source in a series (the key's documented shape); a declared family must equal it, compared in key segments; `null` given holds the reading. *Tradeoff:* one spelling and no second truth, against keeping a member's declaration that the profiles do not read.
- D2. Commitment origins: `heard_only` where every passage's document is a member's account; `own_sending_only` where every one is an account or the team's own sending, at least one the latter (the old rule); a document neither check knows is the body's. An answer that is not an origin is read as the check's own name (fail closed, the old rule).
- D3. A force source's, and a target's metric, threshold and period, passages must lie within the policy's held text (the old rule); a definition and criteria may lie in any document the caller may see.
- D4. `within` takes a range figure and `at_least`/`at_most` a single one, each read by `found/calc`'s `figureReading`; any precision is held.
- D5. `targetsOf` and `policiesInFamily` scan the core's listing of the two kinds, since policies owns no table. *Tradeoff:* linear in policies held, against an index policies would have to own.
- D6. A detail of `null` holds the family read and nothing else; a cited or not-found commitment has no text to judge and is admitted once both checks are registered (see Q1).

## Questions (for the coordinator)

- Q1 (technical, `a78c7q`, `xjcen7`): a commitment held cited whose citing passage is a member's account was refused by the old code; `DeclarationJudged` does not carry the citing passage, so it is admitted. Recommend the core add `citedBy` to `DeclarationJudged`, and policies judge it as text. Decided (§6 item 298): `DeclarationJudged` carries `citedBy`; a commitment held cited is judged by its citing passage (V6's refusal undone).
- Q2 (technical, `jppjc8`, item 297 (d)): passages a detail names (force source, target, criteria) are checked for the caller's sight, but the core's restriction rule does not see them, and `Norm.detail` is answered as held. A team-wide policy's detail may so name a passage of a hidden project that its declarer sees. Recommend the core let a validator answer the passages its detail names, apply 297 (d) to them, and leave them out of reads as it does its own. Decided (§6 item 298): validators answer the parts of a detail that name passages (`namedDetail`); the core holds them to sight and to 297 (d), and withholds them in every read.
- Q3 (technical, `d0epzv`): the force validator is not shown the norm or the provision, so criteria cannot be held to the policy's text as the old code held them. Recommend the core show the provision's passage to the force validator. Decided (§6 item 298): the force validator is shown the provision's passage (`ForceJudged.provision`), and criteria must lie within it.

## Fixes (from the blind verification, `policies-verify.md`)

- V1, fixed: a target's definition must lie within the policy's held text (`target_malformed` otherwise), so the core's rule on confidential material, which it applies to that text, covers it; a team-wide policy defining its metric by a hidden project's passage is refused (test in `detail.cases.ts`).
- V2, fixed in part: `discretionOf` leaves out a criterion in a document the viewer may not see, as the core leaves out such passages; the core's own `readNorm` still answers the force's detail as held, and the force validator cannot judge the restriction (it is shown neither the norm nor its provision), which needs the core (Q2, Q3 above). Finished (§6 item 298): the core withholds each part policies names, `discretionOf` no longer filters, and criteria must lie within the provision's passage.
- V3, fixed: `recordOverride` refuses two portions of one policy (the same norm, or versions of one instrument) with the new code `same_policy`; one portion to itself stays the core's `relation_self`.
- V4, fixed: a discretion's holder must be an office, a body or an institution (`holder_missing` otherwise).
- V5, fixed: a policy's detail given must hold its four fields (`detail_malformed` otherwise), as the contract said; `null` still holds the family read.
- V6, fixed by failing closed: a commitment held cited is refused `text_origin_unreadable`, since the core does not show policies its citing passage; admitting it again as the old code did needs `citedBy` in `DeclarationJudged` (Q1). Undone (§6 item 298): a commitment held cited is judged by its citing passage, refused `heard_only` or `own_sending_only` as text is.
- V7, fixed: `text_origin_unreadable` is asserted, through `judgeDetail`, with each set of checks short of both.
- V8, fixed: cases for an override by a restricted policy read by a viewer who may not see it (answered in force, naming it nowhere), and `recordOverride`/`recordImplements` refused `norm_unknown` to a caller who may not see an end; hidden detail passages under V1 and V2.
- V9, fixed: `targetsOf` is paged (position, limit at most 200), and both it and `policiesInFamily` read at most `SCAN_MAX` (1,000) policies per call, answering a next position when the scan is spent (tested at size).
- V10, fixed: the tests reach the codes only through the contract (`judgeDetail`, `judgeForce`, new), and a faulty origin check is registered through the slot (`checkAs` in the test support), never by setting the handle's state.
- V11, fixed: each `PoliciesDetailCode` has its own declaration and doc comment; the union's doc enumerates none.
- V12, fixed: each op's run is typed `Run<T, Codes>` and provided without a cast; the origin check takes the passage's `DocumentId` uncast.
- V13, fixed: the two citations are removed; those tests prove the contract's slot and its limit to commitments, not `a78c7q` or `fdzy70`.

### Contract changes (each with its users: `grep packages/*/*/contract.ts`; only `substrate/analysis` imports policies, and only the `Policies` type)

4. `PoliciesDetailCode`: one declaration per code (`FamilyMismatched` … `DetailMalformed`); docs now say a detail holds its four fields and names passages only within the held text, a holder is an office, body or institution, and a commitment held cited is `text_origin_unreadable` (V1, V4, V5, V6, V11). `DiscretionDetail` and `PolicyDetail` docs follow. Users: none.
5. `judgeDetail` and `judgeForce` (new): the validators the core is given, answered with policies' own codes and writing nothing, so a member can be told why a detail was refused and the tests stay on the contract (V10). Users: none.
6. `recordOverride` adds `SamePolicy` (`same_policy`) (V3). Users: none.
7. `targetsOf` takes a position and a limit and answers `Page<HeldTarget>`, refusing `arguments_malformed` and `position_malformed` too; `SCAN_MAX` (new) bounds it and `policiesInFamily` (V9). Users: none (`substrate/analysis` is not built).
8. `discretionOf`'s doc: a criterion the context may not see is left out (V2). Users: none.

### Decisions (technical, under items 208 and 243)

- D7. A target's definition lies in the policy's held text (replacing D3 for the definition), the old rule for criteria and the only way the layer can keep item 297 (d) for its detail while the core does not read into it.
- D8. A commitment held cited is refused until the core shows its citing passage (fail closed, as with unregistered checks). Superseded by item 298 (V6).
- D9. A discretion's holder is an office, a body or an institution.
