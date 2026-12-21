# Port report: `substrate/standards` (level 3)

Ported 21 December 2026 on `claude/sub-l3-standards`, mode REDESIGN, from the `standard` kind of `bio-plane/src/standards` (editions, adoption, access) and `incorporates` in `bio-plane/src/law-relations`, to the contract and the canon (`23t589`, `xvh2mk`).

## What was done

- `src/`: declarations and parsers (`declare.ts`), the validators the core runs on a standard's detail, a clause's force, an incorporation and an adoption (`detail.ts`), `incorporate` through the core's `writeRelation` (`incorporate.ts`), the reads and the edition in force (`reads.ts`), start (`start.ts`), the handle (`state.ts`). No table, no SQL: everything is written and read through the norms core.
- Owed items taken: `startStandards`' refusal detail is `kernelCode` (item 292); an event given as an adopting act must have an attestation citing the document of the adoption's passage (item 297, `gak90s`, `nxfm3b`), checked in the core's `recordAdoption` through a new time read.

## Tests

- Added: 26 workerd cases (start 7, detail 7, incorporate 3, reads 3, edition 6) and 5 plain-Node tests of the validators, which give the exact code of each refusal (through an op the core carries only `detail_refused`). Every contract item and every refusal code is exercised, except `relation_self` (unreachable: the ends of an incorporation are a law and a standard, so `relation_ends_refused` comes first) and `dry_run_mismatch` (standards declares no dry run).
- Time: 1 case (`eventDocuments`). Norms: the event adoption case now uses an attested event, plus cases for an event citing no document of the passage, and for `adoptionsOf` (sight, withdrawal, start).
- Old tests: 9 considered. Kept 6, rewritten against the contract: t35 R39 (designation, edition never defaulted, limits), R40 (adoption refusals, edition in force with lag 547, before, across editions, two on one day, undated start), R41 (access, text withheld from non-members), R42 (a target's shape, never computed), law-relations R9 (incorporation's edition), t51 R64 (adoption by an event). Dropped 3: R41 K5148 (capture actors: intake), R45 and t50 R59 (members' words: bound at the edge, `jfr22y`). R41's member-capture check (`2xchg0`) is intake's, not in this contract. Shown passing on the old code: `node --import ./test/platform-sqlite.mjs --test test/m/standards/t35.test.mjs test/m/standards/t37.test.mjs test/m/standards/t51-bindings.test.mjs test/m/standards/t50.test.mjs test/m/law-relations/*.test.mjs` — 68 pass, 0 fail. No assertion weakened; R40's "edition 2019 of the 2020 standard" now asserts `edition_mismatched`, so two differing editions on one day use two editions' norms.

## Contract changes (each with its users)

1. standards `startStandards`: detail `code` renamed `kernelCode`. Users: the composition root (`app/plane`, not built).
2. standards `StandardsDetailCode` adds `detail_malformed` (a detail not an object of its fields, or naming another; a force's detail); its doc says detail passages lie within the held text. Users: none outside standards.
3. standards docs only: `EditionInForce`'s lag is also `null` for a start banded by an event; `editionInForce` takes one of designation or norm, never both, over every edition of the designation; `editionAt` with no edition held answers none decides without checking the body.
4. time adds `eventDocuments(time, ctx, id)`: the documents an event's attestations cite, under the call's sight. User: `substrate/norms` (`recordAdoption`).
5. norms adds `adoptionsOf(norms, ctx, norm)` and `AdoptionHeld` (each standing adoption the call may see, with its start as local days, or `null`). `editionAt` is synchronous and no synchronous read of adoptions existed; the start's days come from the core, so the core alone reads events' dates. User: `substrate/standards`.
6. norms `AdoptingActRefused` doc: an event's passage must lie in a document its attestations cite. Users of `recordAdoption`: none in another contract (`grep packages/*/*/contract.ts`).

## Notices

`canon notices 23t589`: none open.

## Decisions (technical, under items 208 and 243)

- D1. A new dependency, `found/calc`, to judge a target's figure (`vg78jc`). *Tradeoff:* the one figure judgment, against a shape check of our own.
- D2. A detail's passages (edition date, target) must lie within the standard's held text, so one held cited or not found names none. *Tradeoff:* the core's sight and restriction checks cover them, against no edition date for a standard whose text is not held.
- D3. "Within" takes a range figure and only it; "at least"/"at most" take a single figure.
- D4. Edition in force: any adoption whose start is unread, or a band holding the date, is `start_undetermined`; two that may each have started last are `two_decide`, unless both started the same day at the same edition (the old rule), then the first recorded decides. A lone banded decider decides, its lag `null`.
- D5. An event of kind `signing` concerning a contract entity is a contract's signing; a signing concerning none may adopt. Local amendments of an event act are refused (an event holds no portions).
- D6. Designation and edition match exactly, trimmed, case kept. The body is checked through the core's `binds` on the first edition; with none held it is not checked.
- D7. The start registers with the core before providing ops; a start refused at provision leaves the layer registered (a start failure is fatal at composition).
- D8. A reading-room text's passages are withheld by the core; the detail's passages (edition date, target) are answered to every caller, being references, not words.

## Questions

- Q1 (technical, `2xchg0`): the member's-own-capture check for a reading-room or paywalled text is in no substrate contract; recommend intake's capture gate own it, as the survey's T5 proposed.
- Q2 (technical, `qseccr`): the canon does not say whether an adoption by an act no longer in force still decides the edition; recommend yes (adoption is read as recorded; whether it binds is `binds`'s answer).
- Package `CLAUDE.md` not edited: its dependency line should add `found/calc`; for the coordinator.
- Decided with the core (§6 item 298): standards' validator names the passages of an edition's date and a target (`namedDetail`), and the core withholds them; `standardRead` no longer withholds them itself (V2's behaviour kept). Its force validator is shown the provision's passage and needs none of it.

## Fixes (from the blind verifier, `standards-verify.md`)

- V1 fixed: `adoptionDetail` answers `null` unless the core's `adoptionsOf` lists the adoption to the call (its act, passage and start judged once, by the core), so a withdrawn adoption is `null` too; contract doc changed; case with an event act on a hidden document, a start at a hidden event, and a withdrawal.
- V2 fixed: `standardRead` answers a target or an edition's date resting on a passage not within the norm's text as the core answers it as `null` (`5cajqx`: the target is the standard's own words; D8 superseded); the read, the listing and the lag all read it so; case: the assistant gets `target: null`, `editionDate: null`, lag `null`, a member all three.
- V3 fixed: the 5 notices taken (`canon notices 23t589 --take`). `n5jt8f051` (`Norm`: what rests on an unseen passage reads as not held) is applied by V2's fix; `n1ybt9fb6` (`layerCode`), `nt96zn8v0` (`end`): `incorporate` is an op, whose refusal carries no detail; `npkjdecgm` (supersession exception) and `nz2tfxq6a` (a name given twice): standards supersedes nothing itself and registers one kind and one role, so no change. The "none open" above was wrong.
- V4 fixed: a case with a dated edition shows the lag counted from an event dated as one day (531) and `null` for a month's band.
- V5 fixed: a workerd case runs `judgeAdoption` with the real core and shows `amendment_not_in_act` for a norm act lacking the portion; the plain-Node test shows `AMENDMENTS_MAX + 1` refused `detail_malformed`. The op's `detail_refused` grounds stay indistinguishable through the op, as the core's contract says (an op's refusal carries no detail); the codes are shown on the validators.
- V6 fixed: `editionAt` trims the designation as the op does (blank or too long names none); contract doc says so; case.
- V7 fixed: local amendments are held as a set, each once in first-given order (a normalization, not a refusal); `AdoptionDetail` doc says so; case.
- V8 fixed: the module-level `WeakMap` is gone; the state is itself the handle, as in norms.
- V9 fixed: each of the 12 codes is its own declared type with its own doc comment, `StandardsDetailCode` their union; `incorporate`'s doc no longer restates its refusals. `AMENDMENTS_MAX` (200) exported, as the refusal names it.
- V10 fixed: the package `CLAUDE.md` describes the code and tests and lists `found/calc` (D1); recording D1 in §6 stays the coordinator's.
- V11 fixed: time's purge case shows `eventOf` and `eventDocuments` both refused `when_stale`.

Contract changes in this round (standards only; no package's contract uses `substrate/standards`, by `grep packages/*/*/contract.ts`): `adoptionDetail` (narrowed to the core's listing), `StandardRead`/`readStandard` docs (target and edition date withheld with the text), `editionAt` doc (trimmed), `AdoptionDetail` doc (a set), `StandardsDetailCode` split into 12 named types (same union), `AMENDMENTS_MAX` added, `incorporate` doc trimmed. Time's contract is unchanged in this round.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-standards --filter=...@civicsmith/substrate-time`: 39 of 39 tasks; standards 40 tests, time 83, norms 110, all pass. `biome check packages/substrate/standards`: clean.
