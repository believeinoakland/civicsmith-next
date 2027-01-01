# The substrate's code, level by level

The record of each substrate level's port, as `../kernel/PORT-LEVELS.md` is the kernel's. Contracts: `CONTRACTS.md` (merged, pull request #73; approved by delegation, harvest map §6 item 280). Levels may overlap (item 281): a level's code is written while the level below is checked, and merges only once that level's gate passes (no open notice at or below it, tests passing).

Each level runs `workflows/level.js` (generalized from `../kernel/workflows/kernel-level.js`): per package a porter, a blind verifier and a fixer, every agent on Opus at medium effort, each package in its own git worktree. Port reports, verifications and fixes are in `port/`.

## What comes before level 0 (started 21 December 2026)

| Workstream | What | Branch | State |
|---|---|---|---|
| Foundations (item 271) | `found/id-spaces` (with follow-ups 9 and 11), `found/calc`, `found/court-citations`, LIFT | `claude/found-*` | merged #83; §6 item 284 |
| Kernel follow-ups | `FOLLOW-UPS.md` 1-4 (`kernel/record`), 5-6 (`kernel/instance`, `kernel/authority`) | `claude/kernel-record`, `claude/kernel-inst-auth` | merged #76; §6 item 282 |
| Open notices | `kernel/credentials`, `dimension`, `provenance`, `scheduler`, `work`, `found/passages` | `claude/notices` | merged #76 |
| Canon folds | `FOLLOW-UPS.md` 13-21 (item 283) | `claude/canon-folds` | merged #80 |
| Oakland's contracts source | `FOLLOW-UPS.md` 10 | `claude/oakland-contracts` | merged #75, #77, #79 |

Follow-ups 7 and 8 are optional and not made (each package keeps its own slot; `EXPORT_CLASSES` stays). Follow-up 12 (`found/formats`) is due before level 5. Follow-up 22 is recorded in §6 item 283.

## Levels

| Level | Packages | Pull request | State |
|---|---|---|---|
| 0 | `traverse`, `entities` | #78, #86 | merged (traverse 34 tests; entities 52); §6 item 286; timeless relationships #88 |
| 1 | `ties`, `time`, `contracts` | #91; follow-ups #95, #96, #97, #98 | merged (ties 55, time 82, contracts 52 cases); §6 items 292-295 |
| 2 | `money`, `norms` | #100, #101 | merged (money 82, norms 110 cases); §6 items 296, 297 |
| 3 | `organisations`, `law`, `standards`, `policies` | #103, #104 | merged (organisations 72, law 52, standards 40, policies 55 cases; norms 121); §6 items 298, 299 |
| 4 | `obligations`, `judgments` | #107 | merged (obligations 76, judgments 49 cases; norms 128, time 100, organisations 79); §6 items 300, 302 |
| 5 | `analysis` | this | analysis 62 cases, calc 61 tests; §6 item 301 |

## Level 2 (21 December 2026)

Before it, the level-1 follow-ups item 292 owed were checked by the coordinator (whole suite, Biome) and merged: `kernel/record`'s row sight (#95, item 293), `found/passages`' code (#96, item 294), contracts from captured text and time's holidays due from 1 November (#97, item 295), and `kernel/instance`'s fiscal-year doc (#98).

- `money` (RESHAPE): ported, verified blind (24 findings, 21 fixed), then four follow-ups decided by the coordinator (row sight, fiscal labels by body, `amount` in reconcile, `substrate/traverse`'s `Hop.forward`), verified blind again (8 findings, all settled). The discussion session pointed out that a refusal for a fiscal year no profile settles contradicted item 222 and `8ghvb1`; such a fact is now held with its period undetermined (canon `xsghym` refolded). Reports `port/money-*.md`.
- `norms` (REDESIGN): ported, verified blind (18 findings, 17 fixed), then the coordinator's decision that project-confidential text cannot be declared team-wide. Reports `port/norms-*.md`.
- Notices: every notice at or below level 2 is closed, including the contract notices CI raised for #95 and #96 (each already met in its pull request; provenance's wider `readBundle` reach confirmed by reading its use).
- Owed later: `entityByIdentifier` for the scheduler's class and analysis' fund roles (level 5); debt facts on no dated event (level 4); a time read of an event's attested documents (level 3, with `standards`).

## Level 3 (21 December 2026)

- `law`, `standards`, `policies` (REDESIGN, the norm layers): each ported, verified blind and fixed (14, 11 and 13 findings), then integrated on one branch. The policies port showed the norms core gave a layer's detail out unfiltered; a core follow-up (verified blind, 7 findings) made the passages a detail names the norm's passages for sight and restriction, through one core function. `substrate/time` gained `eventDocuments`, so an event given as an adopting act must attest the adoption's document. #103, §6 item 298.
- `organisations` (RESHAPE from `lines` and `people`): ported, verified blind (28 findings: 26 fixed, 2 rejected on the canon) and fixed. #104, §6 item 299.
- Sight, per Bob's words relayed by the discussion session: only confidential source material and a project's own thinking are withheld; a public document is never private because a hidden project captured or cites it.
- Notices: every notice at or below level 3 is closed, including the contract notices CI raised on the layers for the core's change (met in #103).
- Limit recorded: `kernel/record`'s `readFile` answers a norm bundle's passage references to anyone who may see the bundle, until the record has a per-file sight rule (owed before a slice gives members a bundle's files).

## Level 4 (22 December 2026)

- `obligations` (RESHAPE from `duties`) and `judgments` (REDESIGN): each ported, verified blind and fixed (15 and 7 findings), with the owed signatories read (`substrate/time`'s `eventsConcerning`, organisations' `partyReader`), then a follow-up batch verified blind again (norms 6, obligations 6, time 3 findings): named detail on relations so a stay's event or date is never shown to a caller who may not see it (item 302, the discussion session's ruling); every list of an entity's events shows a link only through an attestation the caller sees; event-triggered obligations; commitments under unpublished contract instruments; an obligor under a law whose binding is undetermined held with it stated (8ghvb1). #107, §6 item 300.
- CI: money's node-bound case reset its object at the platform's 30 s storage timeout on CI's runner, because the case's ~12,000 fixture writes ran as one implicit transaction (13 s in the container; the read itself 150 ms). The fixture now yields to a timer every 100 awards.
- Notices: every notice at or below level 4 is closed.
- `found/formats` merged alongside (#108), for level 5; the remaining foundations run in parallel (item 303).

## Level 5 (22 December 2026)

- `analysis` (RESHAPE from `calculations`, `workbooks`, `calc-grammar`) with `found/calc`'s three points deferred to it (item 284): each ported, verified blind and fixed (25 and 8 findings), integrated on one branch with two coordinator follow-ups (money and analysis hand calc the values they hold as figures, so no stored amount reads as ambiguous; a skipped roster says why). §6 item 301.
- With level 5 the substrate's fourteen packages are all merged. Owed later: a reader of a project's confidentiality from `slice/projects` for analysis' fence (`j5jjrt`); `kernel/record`'s per-file sight (item 298); a window on time's event read (item 300).
