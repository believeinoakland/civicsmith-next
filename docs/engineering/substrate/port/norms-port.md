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

- Q1 (technical, `jppjc8`/`hkb7fs`): decided (§6 item 297); see "Q1 decided" under Fixes.
- Q2 (technical, `gak90s`/`nxfm3b`): for an event as the adopting act, the passage is checked only for sight, not that it lies in the event's own capture (time's contract does not offer an event's documents). Recommend a time read of an event's attested documents at level 3.
- Q3 (technical, `0vn2hx`): `readPassage` is asynchronous while `normOf` is synchronous; contract change 4 states the limit. Recommend keeping it unless a layer needs the newer-capture answer synchronously.

## Fixes (from the blind verification, `norms-verify.md`)

Each fix has a case that fails on the code before it (checked by running the new cases against the old `src/`: 21 fail). Suite: 108 cases in workerd, all passing; Biome clean.

- V1 fixed: an unstated start is read from the two captures where the version rests on them (`e1j1fb`); in force from the later capture's retrieval day.
- V2 fixed: a temporal relation at an event dated as a band ends the version within a band of last days (`first` from its earliest day, `last` from its latest), so dates inside the band are undetermined (`84kats`, `zdjt3n`).
- V3 fixed: an end resting on an undated event answers `eventUndated` whatever dated relation also ends the version (`2mgj7s`).
- V4 fixed: a norm's citing passage, copy, period bounds and basis in documents (or events) the call may not see are answered as not held (`citedBy` `null`, passage left out, current-through `null`, bound not stated, basis `null`), and the in-force read reads them so (`p80hn5`). Contract change 1 below.
- V5 fixed (reads), decided (acts): a restricted successor is not counted by the in-force read for a viewer who may not see it. A second successor is still refused `supersession_refused` even when the first is hidden, so `w039b7` holds; the contract names this as the one exception to "counted by no act" (contract change 5). Decision D10 below.
- V6 fixed: the neighbours read counts a hub's size only over the relations the call may see (`x1q2wf`).
- V7 fixed: a fact's sight includes every event it names (a relation's effective event, an override's until event, an adoption's act and start events), in `factSeen`, `relationSeen`, `adoptionSeen`, the override read and a proposal's sight; a period bound on an unseen event reads not stated, never named.
- V8 fixed: proposing again under a request replaces an open proposal only when the caller made it and may still see it; otherwise `request_taken` (contract change 3).
- V9 fixed: a reading-room text's portions and forces are withheld from a caller who is not a member, in `readNorm`, `portionOf`, the in-force path ask, `normsIn` and the fact resolver; `textReadable` now uses `isMember`, so a session-less interface caller is no member (`5cajqx`). Supersedes D8.
- V10 fixed: a force's citation must lie within its provision's own passage, and an imposition's within the named portion's passage (`rv52ck`).
- V11 fixed: one `portionSeen` (text readable, every passage seen) decides a portion's existence for `portionOf`, the in-force path ask, the `normsIn` path filter, relation and override ends, and forces.
- V12 fixed: the uptake is marked in the act's own transaction (`src/uptake.ts`), so the act and the marking commit together; the case fails the clock at every step of an acceptance and checks both or neither are written (`dt3xpm`, `kr2j97`). Supersedes D9.
- V13 fixed: `RestrictionRefused`'s doc no longer promises a detail; an op's refusal carries none (contract doc only).
- V14 fixed: an imposition citing outside the law's held text is refused `portion_not_in_text`, added to `recordImposition`'s codes (contract change 2); `passage_unknown` keeps its meaning. The old case asserted the wrong code; it now asserts the right one, and `passage_unknown` is asserted for a hidden document.
- V15 fixed in part: cases added for V1-V12, `projects_unreadable` (a world with no project reader), a registration naming a kind, role or own kind twice (now refused `registration_malformed`), and a registration changed by its layer after registering (the core now holds a frozen copy). Rejected in part: `own_words_required` cannot arise, since `NORMS_WORK_KIND` does not vouch (D3, asserted in `start.cases.ts`); the code stays listed because every accepting act asks `judgeUptake` (kernel/work's contract).
- V16 fixed: `Norm.proposal` is `null` to a viewer who may not fully see the proposal's project (`s291f9`).
- V17 fixed: the eight notices on `xcrk91` are taken (`canon notices xcrk91 --take`); no code change was needed. For the coordinator to close.
- V18 fixed: the package-wide `xcrk91` citation is removed from the norm table (`s6cae3`).
- Q1 decided (§6 item 297): a declaration naming a passage (text, citing passage, copy, period bounds, basis) in a document held in, or restricted to, a hidden project is refused `restriction_refused` unless it is restricted to projects that name each such project; `holdPortion`, `recordForce` and `recordKnownThrough` refuse the same on a norm whose restriction (none, for a team-wide one) does not cover the passage's projects, so project-confidential material reaches team-wide sight only by an owner's release (`jppjc8`). Contract change 6. Six cases that declared a team-wide norm on hidden material now declare a policy restricted to the project, released by an owner where a viewer outside it must see the norm (`released` in `support.ts`), their assertions unchanged; two new cases (declare over every passage it names with a team-wide control; portion, force and known-through) fail on the code before (checked by reverting `src/`). Suite: 110 cases, all passing; Biome clean.

### Contract changes

1. `Held`'s cited state: `citedBy: CitedPassage | null` (`null` to a caller who may not see its document); the `Norm` doc states what is answered as not held. Used through `Norm` by the contracts of `substrate/judgments`, `substrate/policies` and `substrate/standards` (type only; they typecheck).
2. `recordImposition` adds `PortionNotInText`; that code's doc now covers a force's and an imposition's citation. No other contract uses `recordImposition` (law and judgments name `proposeToNorms` in docs only).
3. `proposeToNorms` adds `RequestTaken` (`request_taken`). No other contract uses it.
4. `RegistrationMalformed`'s doc adds a name given twice; `registerLayer`'s doc says the core holds a copy. Used by judgments, law, policies and standards (code unchanged).
5. Docs only: `NormUnknown` and `SupersessionRefused` name the one exception (a hidden successor still refuses a second); `RestrictionRefused` drops the detail promise; `recordForce` states the citation lies within the portion's passage.
6. `holdPortion`, `recordForce` and `recordKnownThrough` add `RestrictionRefused` (`restriction_refused`, reused); its doc and `declareNorm`'s now cover every passage an act names, not only a restriction asked. No other contract uses these ops or the code (`grep packages/*/*/contract.ts`).

### Decision for the coordinator to record

- D10 (technical, `jppjc8` against `w039b7`): when a successor a caller may not see already supersedes a norm, the caller's own superseding declaration is refused `supersession_refused`, which tells them a successor exists. *Options:* refuse (one bit leaks; a norm stays superseded at most once, `w039b7`), or accept (nothing leaks; two successors once the hidden one is released, breaking `w039b7` for every viewer who sees both). *Chosen:* refuse, as recommended; the contract states it. Reads compute as if the hidden successor were not held.
