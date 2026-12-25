# `found/id-spaces`: port report

21 December 2026, harvest map §6 item 271 (LIFT of the old `bio-plane/src/idspaces.mjs`). Branch `claude/found-id-spaces`.

## What was done

- `src/view.ts` (reading the view's JSON defensively, compiling profile patterns per call, cleaning and normal forms), `src/spaces.ts` (`spaces`, `recognize`, `reach`), `src/parcels.ts`, `src/systems.ts`, `src/pairs.ts`, `src/series.ts`. `contract.ts` binds each declared item (`export const x: <type> = xImpl`); no signature changed except as listed below. Every answer is a code; the old `says`/`why` sentences are gone.
- FOLLOW-UPS item 9: `Space.published` (`true`, `false` = unpublished at source, `null` = not said or withheld). The profiles carry it as an optional `spaces.<space>.publication: { published, basis }`; `found/jurisdictions` validates it (`value_invalid`, `unknown_section`, `basis_missing`) and combines it as a one-value fact, withholding it with a `spaces` conflict at `spaces.<space>.publication` when profiles disagree. Its `ConflictCode` doc for `spaces` now names it. No shipped profile marks a space (see question 1).
- FOLLOW-UPS item 11: every `SeriesCitation` carries its entry's `kind` (`contract`, `policy`, `standard`, …), tested.
- Not brought: `recogniseCitations` (moved to `found/court-citations`), module-level `WeakMap` caches (`kr2j97`), the old view/`combine`-result sniffing, words.

## Tests

- Old: 37 tests (33 in `idspaces.test.mjs`, 4 in `series.test.mjs`), all shown passing on the old code (`node --test test/m/id-spaces/*.test.mjs` in the old `bio-plane`: 37 pass).
- Kept and ported: 31 (every space, recognize, reach, parcel, system, pair and series test, the purity test, and R24's place-free checks), with assertions on English replaced by assertions on codes, never loosened.
- Dropped: 6. The four court-citation tests (R27 ×2, R28, R29: the recognizer moved to `found/court-citations`); R8 and R25, which assert only the wording of `says` (words are bound at the edge; their codes are asserted in the reach, system and pair tests). Also dropped within kept tests: the old export-list and old-call-shape checks (old process) and the junk-argument checks the types now exclude; junk-shaped JSON views are still tested.
- Changed by requirement, not weakened: R13's "first match wins" between two origins at one address now asserts `origin_ambiguous` (notice below). R16/R22's `TypeError` is now the `end_not_in_space` refusal, both ends tested.
- Added: `published` (marks, agreement, withholding), `origin_ambiguous` in either profile order, a series' source kind; in `found/jurisdictions`, 2 tests of the `publication` mark (validation, combination).
- Result: 36 tests here (spaces 8, reach 4, parcels and systems 7, pairs 8, series 7, purity 2); `found/jurisdictions` 206. `pnpm turbo run typecheck test --filter=...@civicsmith/found-jurisdictions` (52 tasks, every dependent) passes; biome clean; `canon stale --local`: none.

## Contract changes (for the coordinator to raise)

| Item | Change | Why | Users |
|---|---|---|---|
| `Space` (id-spaces) | adds `published: boolean \| null` | FOLLOW-UPS item 9 (`w836t9`) | `substrate/entities` (its `entityByIdentifier` doc waits for it); no code uses `Space` yet |
| `SystemUnknown` (id-spaces) | adds `origin_ambiguous` | notice on `hwj2wk`: a host or address gives a system only when it names exactly one origin | none (`SystemReading` is not used outside the package) |
| `systemOf` doc (id-spaces) | says an address gives a system only with exactly one origin; cites `hwj2wk` | same notice | none |
| `ConflictCode` `spaces` doc (jurisdictions) | names the publication mark | item 9 | doc only |

`found/jurisdictions` also accepts the new optional profile field (validator and combiner); no existing profile changes.

## Notices taken

- `ntdxjesaf` (on `hwj2wk`, §6 item 275): `systemOf` cites it; an address matching systems of two origins is `origin_ambiguous`, never the first listed; a mixed host stays `mixed_host`; the declaration-first half stays at the caller, as the contract says. To close with `canon notices-done ntdxjesaf --by <pr>`.

## Decisions (technical)

1. `reach` with no kind: `kinds_disagree` when some kind reads inside and another outside or unknown; when no kind reads inside and some floor is unknown, the first unknown kind's reason. *Tradeoff:* the contract's wording read literally; the `unknown` list carries every kind either way.
2. `systemOf` with several addresses, none known: the first address's reason is the answer's, `each` keeps every one. *Tradeoff:* order-dependent summary vs a precedence among reasons that nothing in the canon ranks.
3. A whole number for `reach` is a safe integer, or a string of digits alone (so `12.5`, `-3`, `1e5` are `not_a_number`). *Tradeoff:* the contract says "whole number"; the old code accepted any finite number.
4. A family is withheld only on a conflict at its `series.label`, `cite` or `normal`; a source's `level`/`sector` conflict (same `standard_sources[a/b]` path form) withholds nothing. The old code read any `standard_sources[a/b]` conflict as a withheld family, a defect, tested now.
5. `URL` (the runtime's parser) is declared locally in `src/systems.ts`, since foundations compile with no runtime types.
6. A series match whose normal form reads empty is no citation (as before); the profile validator already refuses such normals.

## Questions (not raised; followed as recommended meanwhile)

1. `w836t9` — technical. It names contract and purchase-order numbers, but `idSpaces` has no contract space; contracts' numbers are read through a `standard_sources` entry of kind `contract` (FOLLOW-UPS item 10). Where does "unpublished at source" for contract numbers live? Recommended: on that contracts source in the profile (a field like the space's `publication`), read by `substrate/contracts`; no shipped profile marks it until a basis is read (old measurement M-132 says Oakland's contract/PO numbers are unpublished at source).
2. `s08k24` — technical. It orders the judgment "value, its form, independence, referent"; the contract and the old code check the form first, since two forms' values are comparable only through a crosswalk. Recommended: keep form first and reword `s08k24` as "the form, then the value".

## Fixes (from the blind verification, `id-spaces-verify.md`)

- V1 rejected here: which place carries "unpublished at source" for contract and PO numbers (a contract space, or a mark on a `contract` source) is a choice for the coordinator (question 1 above); `Space.published` is right for the spaces that exist, and no shipped profile has a basis to mark yet.
- V2 fixed: `systemOf` reads the combiner's `systems[host=…]` and `mixed_hosts[…]` conflicts and answers the new `system_withheld` (contract), never `host_unknown`; tested with both conflicts and a path-only one.
- V3 fixed: one origin through several systems reads the origin's own publication over a republication, then the first address in sorted order; tested both orders (contract doc of `systemOf` says so).
- V4 fixed: `provenanceStated` is `boolean | null` (contract), `null` where the profile says nothing (`ytteas`); tested.
- V5 rejected: the merged contract runs the form first because two forms' values compare only through a crosswalk (`rdc09k`); the canon's wording of `s08k24` is for the coordinator to fold (question 2 above).
- V6 rejected: whether two fund names written differently name one fund is a referent reading, which `c6f96m` lets only a caller make, labeled the caller's; in the fund space `by: caller_reading` is reached only when the names differ, so the answer does say so. The contract's `PairJudgment` doc now states it.
- V7 rejected: a normal form like `LS-42` names no number part, and which part a floor compares against is a local fact the profile does not state (`ytteas`); `not_a_number` is a stated kind of no (`wwwc20`). A form field naming its number group would be a profile addition, not code.
- V8 fixed: a match whose number or normal form cannot be read names its entry among `unreadable`; the test's assertion is extended.
- V9 fixed: one trailing dot is removed from the host; tested.
- V10 fixed: notice `ntdxjesaf` taken (`canon notices wr9f4s --take`); to close with `canon notices-done ntdxjesaf --by <pr>` once the pull request exists.
- V11 fixed: the cast carries a comment that the combiner tags entries only with a checked profile's id (checking against the registry would refuse test profiles' tags).

Contract changes: `SystemUnknown` adds `system_withheld`; `SystemKnown.provenanceStated` becomes `boolean | null`; docs of `systemOf` and `PairJudgment`. No other package's contract uses them. Tests: 39 here, 206 in `found/jurisdictions`; `--filter=...@civicsmith/found-id-spaces` 44 tasks pass; biome clean.
