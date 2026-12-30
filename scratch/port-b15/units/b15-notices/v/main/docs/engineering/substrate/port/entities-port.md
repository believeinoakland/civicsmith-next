# Port report: `substrate/entities` (level 0)

Mode RESHAPE from the old `bio-plane/src/entities`. Branch `claude/sub-l0-entities`.

## What was done

- `src/tables.ts`: eight tables in the meaning scope, none under a project: `entity` (append-only), `alias`, `relation`, `identifier` (withdrawals kept beside the row), `reference` (append-only, keyed by the reference's digest), `resolution` (raised in place), `dispute` and `change` (append-only). Reference, resolution and dispute name the document as bundle column.
- `src/registry.ts`, `relations.ts`, `identifiers.ts`: create, aliases, declared relations (no grade column), scheme identifiers recognized by `found/id-spaces` and held in normal form, one holder per meeting period; `entityByIdentifier` with `unpublished_at_source` from `Space.published`.
- `src/resolve.ts`: the recognizer (A, B, C; first tier wins), testimony at D, raise-only holding, reports, `resolutionsFor`. `src/reads.ts`, `handle-reads.ts`: reverse reads, `subjectsNamed`, the handle's reads and the change feed. `src/neighbours.ts`: the read for traversal. `src/start.ts`: registration and the twenty ops.
- Not brought: sector, offices and their confirmation (organisations'), the proceeding facet (judgments'), `onResolved` listeners (the feed replaces them), prose candidates, `similarSubjects`, `onlyByIdentifier`, the naming query plan, the old word sentences and per-item set form.

## Tests

Old tests shown passing on the old code: `registry`, `resolve`, `reads`, `defects`, `t33`, `t50`, `t51`, `naming`, 89 of 89 (`node --import ./test/platform-sqlite.mjs --test`); every kept test is among them.

- **Kept and ported (29 of 172):** registry R1 x2, R2, R3, R5, R6, R8, R26; resolve R9, R10, R11 (refusals), R12, R27; reads R14, R15, R16; defects R38 x2; t33 R43 x3, R44, R9 (identifier tier), R47, R48; t50 R56; t51 R59, R14 (unresolved); naming R17. Folded into 32 cases.
- **Assertions changed on purpose (not weakened):** codes replace the old reasons; a report is kept per report, not deduplicated by reporter; resolve answers held resolutions per reference, not counts.
- **Dropped (143):** old refusal rows, translations and words (contract, dec149, t48, plan rules), declared-ops tables, ops map and figures, fixtures, view caching (g55), the shared-identifier judgment (idmatch, ties'), naming selectivity and query plans, sectors, forum kinds, offices (t35, t50, t51r*), proceedings, prose reading (t52), migrations of old stores, listeners.
- **Added: 41 cases in all (9 new), in workerd** through `tools/workers-test`: every contract item and every refusal code, the assistant fenced from acts, `unpublished_at_source`, a zoneless jurisdiction, reports cleared by later testimony, the feed, start refusals, hub sizes, sight on every read. Seven mutations of the code each fail a test. `tools/workers-test` not extended.

## Contract changes

1. `startEntities` takes `documents: DocumentSight` (new type). Reason: `DocumentUnknown` promises a check of the record's documents and the call's sight, which no dependency could make; the composition root builds it from `kernel/record`'s `heldAndVisible`. Users: none (no contract or code calls `startEntities`; `app/plane` does not exist yet).
2. `TextMalformed` no longer says "the detail names it": `kernel/ops` passes only a refusal's code and item ids, so a field's name cannot reach the caller; it now names a stated basis too (`testify`). Users: none import it.
3. Docs only: `EntityKind` (the `dnkf6v` fold is made), `entityByIdentifier` (the mark is `Space.published`; a calendar date is read in the jurisdiction's zone). Every `declare` bound to `src/`.

## Notices

Taken (`canon notices ngy87k --take`): `npqj4pbj8` (`dnkf6v`, proceeding among the kinds) and `na4x77382` (`w836t9`, unpublished at source marked by the profile). To close with `notices-done` on the pull request.

## Decisions (technical)

- **Recognizer tiers** map the old `ref`, `ref_key`, `label` to `Reference.text`, `key`, `name`: A on a held scheme identifier recognized in the text or key, or the text as an alias; B on the key (folding otherwise than the text); C on the name. Identifier periods are not judged at resolve (no document date is given). *Tradeoff:* the old behaviour kept, against a stricter reading of "source's own identifier".
- **The label is the entity's first alias**, as the old registry held it; withdrawing it leaves the label. Folding drops case, spacing and punctuation, never letter marks.
- **A reference is the digest of its canonical JSON**, all four fields; two extents meaning one passage but written differently are two references until `found/passages` gives the canonical extent.
- **Passages are checked by shape only** (a document id; an extent of the grammar's kinds with a readable form): `found/passages` has no implementation yet. Owed: use `readExtent` once it does.
- **A space is supplied** when it has a form or a publication mark. **Periods meet** unless one ends wholly before the other starts; an unstated, open, event or zoneless bound meets every other.
- **Disputed** is the latest report, until the resolution is remade by a stronger method or a member testifies after it that the reference names another entity.
- **Traversal:** one `resolves_to` hop per document and entity at its strongest grade (id `document>entity`); a hub when any asked kind's set, sight applied, is over 1,000, sized as the asked kinds' sets together.
- **Positions** are prefixed text (`c:`, `n:`, `s:`; the feed is the change number). The feed passes over an entity repeated within a page and answers `next` as the last position read.
- **Ops:** authored ops admit a member's session only, weigh `reasoned` (no rung assigned) and have no dry run; looks admit the assistant. Limits: names 200, prose 2,000, reference strings 1,000, 100 first aliases.

## Questions (none for Bob)

1. Technical, `fhtf5y` / `tehk02`: a declared relation and a resolution have no period, and `Validity` cannot say "always", so every entities hop is undetermined at any moment a walk states. Recommend `kernel/dimension` gain a timeless validity for such kinds; meanwhile hops are marked undetermined.
2. Technical, `8wq9qp`: whether `Reference.text` matching an alias earns A (the old composite key) or B. Recommend A, as now, with `Reference`'s doc saying the text is the source's own key where it has one.
3. Technical, `k6ra6a`: identifier periods at resolve need the document's date; recommend `resolve` take it when the reading slice is built.

## Fixes

From the blind verification (`entities-verify.md`). 9 fixed, 2 fixed in part with the rest rejected (V9, V11).

- **V1 fixed.** An alias is a name (`phsvyt`), so a text, key or name folding as an alias earns C (`8wq9qp`, `mh3xgg`); A comes only from a scheme identifier, B only from the source's key written exactly as a standing alias. The key part is kept: the contract's `Reference.key` is the key the source gives, so its exact match is `8wq9qp`'s exact identifier match. Cases: the tiers, and two people sharing "Pat Lee" both at C.
- **V2 fixed.** At resolve an identifier earns A only where one entity holds it; held by several over different periods, it earns nothing, since a reference carries no date. Case added.
- **V3 fixed.** `relationsOf`'s citation, an identifier's basis (`readEntity`, `entityOf`, `entitiesByAlias`, `subjectsNamed`) and a declared hop's `cites` are left out where the call may not see the document. Cases on each.
- **V4 fixed.** `declareRelation` (cites) and `addIdentifier` (basis) ask the sight and refuse `document_unknown`; `reportWrongResolution` refuses `document_unknown` for an unknown or unseen document. Contract change below.
- **V5 fixed.** Formatted with Biome.
- **V6 fixed.** A position must name what the read's own positions name (a rank and a document's id, a document's id, an entity's id); a forged one refuses `position_malformed`. Cases added.
- **V7 fixed.** Each member's testimony is held beside every other's (the resolution table keys testimony by its testifier); `testify` answers the caller's own testimony, or the stronger resolution kept. Case changed to assert it.
- **V8 fixed.** `k6ra6a` is cited only in `CLAUDE.md`; its citations on declarations are removed (tests keep theirs, `c5whws`).
- **V9 fixed in part.** Cases added: sight on `relationsOf`, `readEntity`, `entityOf`, a declared hop's citation and `strongestByDocument`; the traversal read's malformed cursor; `withdrawIdentifier`'s and `entityByIdentifier`'s `arguments_malformed`; `startEntities`' `op_not_owned`. Rejected: `entityByIdentifier`'s "several entities hold it on the date" and `dry_run_mismatch` cannot be reached through the contract (`addIdentifier` refuses a meeting period; every op declares no dry run and is given none), so no test can prove them (`2nzkzj`).
- **V10 fixed.** A reference pushed twice in one call is answered once. Case added.
- **V11 fixed in part.** The traversal read counts each asked set before reading it (declared relations by one count; resolutions by one count per document) and reads rows only for a node within the hub bound. Rejected in part: a hub's size is measured with the sight applied, and the sight is a function the contract gives (`DocumentSight`), so it is still asked once per document of a hub; `n3kccs` names a hub by its measured size.

### Contract changes

1. `declareRelation`, `addIdentifier` and `reportWrongResolution` list `DocumentUnknown`. Reason: V4; the package's `CLAUDE.md` promises `document_unknown` for an op naming a document. Users: none (no other contract names them).
2. Docs: `SchemeIdentifier.basis` and `DeclaredRelation.cites` are `null` also where the call may not see the document; `Resolution` and `testify` say each member's testimony is held. Users: none.
