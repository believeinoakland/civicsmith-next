# Port report: `substrate/norms` (level 2)

Ported 21 December 2026 on `claude/sub-l2-norms`, mode REDESIGN, from `bio-plane/src/standards` (the shared shape) and `bio-plane/src/law-relations` (relations), to the contract and the canon (`xcrk91`, `0yyrwd`, `p3t6zb`, `5zrp9d`).

## What was done

- `src/`: declarations and parsers (`declare.ts`), tables (`tables.ts`: the norm table in named columns beside the bundle, one append-only table per fact kind, withdrawals, proposals), declaring (`declare-norm.ts`: source match, instrument key via `found/passages`, restriction, layer detail), facts and withdrawal (`facts.ts`), relations, overrides, releases, layer registration and the neighbours read (`relations.ts`), the in-force read (`inforce.ts`), binding, whom it binds and measure (`binding.ts`), proposals (`proposals.ts`), reads (`reads.ts`), record checks (`checks.ts`), retrieval days from `kernel/provenance` (`retrieval.ts`), start (`start.ts`).
- `startNorms` registers three bundle checks (formed, never revised, superseded once), `FACT_ID` as a row kind whose resolver holds a fact only while the call sees its norms and every document its passages lie in (restriction included, through `heldAndVisible` on the core's hold), and `inForceResolver` in time's slot.
- Owed items taken (item 292): the start refusal detail is `kernelCode`; the contract names `NORM_BUNDLE`. `found/passages` is used for extents, coverage (`passageWithin`, `checkPortion`), portion paths and keys.

## Tests

- 92 cases in workerd (8 files: start, declare, facts, inforce, binding, relations, proposals, reads); every contract item and every refusal code is exercised, except `own_words_required` (unreachable: the work kind does not vouch, see D3) and `assistant_fenced`-only paths owned by ops.
- Old tests: 151 (125 standards, 26 law-relations), all shown passing on the old code (`node --import ./test/platform-sqlite.mjs --test test/m/standards/*.test.mjs test/m/law-relations/*.test.mjs`: 151 pass). Triage, by name: about 72 kept as behaviour and rewritten against the contract; 31 belong to the level-3/4 layers (family, designation, access, target, commitments' origin checks, court links, treatments, standing, `addressesOf`); 48 dropped (members' words and `says`, declared-op maps, fixtures, table and purge declarations, old host wiring, internals such as `boundsOn` and `weakestCeiling`, and the reads keyed by document that move up, `standardsFor` and `recordedBy`). No assertion was weakened.

## Contract changes (each with its users)

1. `NORM_BUNDLE: BundleType` and `NORMS_WORK_KIND: WorkKind<JsonValue, NormsProposal>` added. `startNorms` registered proposal kinds with `kernel/work`, but a kind is bound only by the composition root's `bindWorkPackage`, as time's `TIME_WORK_KIND` is. Users: the composition root (`app/plane`, not built).
2. `startNorms` and `openNorms` refusal detail `code` renamed `kernelCode` (owed, item 292). Users: the composition root.
3. `writeRelation`'s detail `{ code?: string }` became `{ end?: "from" | "to"; layerCode?: string }`: a detail field named `code` overwrote the refusal's own code, so `relation_ends_refused` and `detail_refused` could not be answered. Users: `substrate/law`, `substrate/standards`, `substrate/policies`, `substrate/judgments` (their code, not yet written).
4. `PassageStanding.newerCaptureHolds` doc: also `null` in the synchronous reads (`normOf`, `normsOfKinds`, the ops' pages), which cannot ask `kernel/record`'s asynchronous `readPassage`; `readNorm` asks it. Users: every reader of `Norm` (law, standards, policies, judgments, obligations, analysis).
5. `startNorms` doc now names the `FACT_ID` row-kind registration (no signature change).

## Notices

Open on `xcrk91` and taken (no code site cites them): n6r6980bz, nacj3vdne, neqx8hdg2, nj7n4tkz8, nt6wyrr11 (determination entries moved to `slice/action`), nqhef2cdz (`EntityKind` doc only). For the coordinator to close.

## Decisions (technical, under items 208 and 243)

- D1. The declaration is held twice in one transaction: the bundle (`norm.json`, history and audit) and the norm table's named columns, which every read uses. *Tradeoff:* one write of two shapes, against opening a bundle per norm on every read.
- D2. Dates are compared as local days, each bound in its own zone; an EDTF bound is its band; a band holding the date is `boundNotStated`. Bounds are inclusive; a temporal relation ends the version the day before its effective date (the old rule). *Tradeoff:* no team zone needed, against no hour-level precision.
- D3. `NORMS_WORK_KIND` does not vouch: the member's own reason is always asked apart, so `own_words_required` never arises. *Tradeoff:* edited content is accepted, against forcing own words for a citation copied verbatim.
- D4. Two captures' band: after the earlier capture's latest receipt day, on or before the later's earliest; receipts are those of the live version's files. Limit: two passages of one document's successive versions share one band.
- D5. Retrieval days use the profile's zone, UTC where none is stated.
- D6. A cited or not-found entry superseded by another norm no longer competes among an instrument's versions (`395eea`).
- D7. An override whose overriding norm is itself undetermined on the date answers undetermined; a portion is not withdrawable (`vnn0g9` names no portion); with a path, an instrument's versions are those holding that portion.
- D8. "Member" for a text kept in the team is a caller of the interface class; for acts, the interface class in its own session.
- D9. Accepting a proposal performs the act, then marks the proposal, in two transactions (as time does); the act is the commit that matters.

## Questions

- Q1 (technical, `jppjc8`/`hkb7fs`): a team-wide declaration whose text lies in a hidden project's document is not refused; only a restriction asked is checked against the text's projects. Recommend refusing it (or requiring the restriction) when the kind is restrictable; followed meanwhile: as the contract states.
- Q2 (technical, `gak90s`/`nxfm3b`): for an event as the adopting act, the passage is checked only for sight, not that it lies in the event's own capture (time's contract does not offer an event's documents). Recommend a time read of an event's attested documents at level 3.
- Q3 (technical, `0vn2hx`): `readPassage` is asynchronous while `normOf` is synchronous; contract change 4 states the limit. Recommend keeping it unless a layer needs the newer-capture answer synchronously.
