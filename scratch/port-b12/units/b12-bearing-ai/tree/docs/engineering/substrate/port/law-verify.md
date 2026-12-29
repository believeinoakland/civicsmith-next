# Blind verification: `substrate/law` (level 3)

Verified 21 December 2026 on `claude/sub-l3-law` against the canon (`bvq9y4`, `whnv0w` and every key cited in `contract.ts` and `src/`), the contracts of `substrate/norms`, `substrate/entities`, `found/jurisdictions` and `found/id-spaces`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-law` passes (21 tasks, 44 law cases); `pnpm exec biome check packages/substrate/law` is clean; `canon stale packages/substrate/law --local` reports no stale citations.

Probes were run in workerd from `/tmp/claude-0/s/637556212764/scratchpad/law/` (`probe.cases.ts`, `p_exc.cases.ts`, `p_*.cases.ts`), using the package's own `test/workers/support.ts`. Nothing in the package was edited.

## Findings

### V1 (defect): a reading lists exceptions whose excepting law is not in force on the date
- Where: `packages/substrate/law/src/provision.ts:71-75` (and `:80`)
- What: `readProvision` reads a provision "on a date" and returns every standing `law_excepts` to it, whatever that date is. An exception from a law that was not yet enacted, or had already ended, on the date asked is still returned as one of the provision's exceptions. No limit says so.
- Evidence: in the probe `p_exc.cases.ts`, provision A §12 is in force 2010-2040, and law X (in force 2020-01-01 to 2030-12-31) excepts it. Reading A §12 on 2015-01-01 and on 2035-01-01 answers `in_force`, `exceptions.length === 1` and `limits: ["no_definition_linked"]`.
- Breaks: `s6q2d5` (law held at the version in force on the date of an act) and `9s14ee` (a requirement read with its exceptions, which means the exceptions that applied then). Also the contract's `ProvisionReading` promise, "a provision as read on a date … each read with it". Definitions and cross-references have the same lack of a date filter.

### V2 (defect): `ranks` keeps the profile match made at declaration, so the rank is not "as the active profiles state it"
- Where: `packages/substrate/law/src/ranks.ts:25` and `:35`
- What: when `norm.source.matched` is false, the reason stored at declaration is returned unchanged. A law declared while no profile was active keeps answering `no_profile_active` after a profile that states its level becomes active. In the other direction, when the profiles are removed after a law was matched, the filter finds no entry and answers `no_source_matches` rather than `no_profile_active`.
- Evidence: probe "ranks afresh 2". The law is declared with no profile, then Port Ellery is made active, and the answer is still `[{undetermined:"no_profile_active"} x2]`. Probe "ranks afresh". The law is declared under Port Ellery, then `jurisdiction()` is set, and the answer is `[{undetermined:"no_source_matches"} x2]`. The test at `test/workers/ranks.cases.ts:38` says "read afresh from the profiles", but it covers only a level change on a source that is already matched.
- Breaks: the contract's `Rank` doc ("as the active profiles state it … or undetermined with why"), `edkds0`, and `g518jn` (the wrong reason is given).

### V3 (defect): argument parsers accept extra keys named like `Object.prototype` members
- Where: `packages/substrate/law/src/declare.ts:89`
- What: `Object.keys(input).some((key) => !(key in fields))` uses `in`, which also finds inherited properties. An input key such as `toString`, `constructor` or `hasOwnProperty` therefore passes as "known" and is silently ignored. The parser's own doc says "an object holding each, of its type, and nothing else".
- Evidence: in probe "parser extra keys", each of these calls is accepted: `laws({…, toString: 1})`, `ranks({norms, constructor: 1})` and `addressesOf({norm, path, hasOwnProperty: "x"})`. Meanwhile `relateLaw({…, merit: "good"})` is refused (`relate.cases.ts:112`).
- Breaks: `z4kz1j` (data from outside is checked where it enters, against the op's declaration) and the parser's promise. This affects every op of law's: `relateLaw`, `addressesOf`, `ranks`, `readProvision` and `laws`.

### V4 (gap): `addressesOf` walks relations without a bound, outside the one bounded exploration
- Where: `packages/substrate/law/src/addresses.ts:82-103` (with `versionsByKey` at `:33-49`)
- What: the walk follows renumbers and recodifies to the end of any chain. On each call it lists every law the viewer may see, in pages of 500, and calls `normOf` and `relationsAt` for every version at every hop. There is no depth bound and no "truncated" answer. The test `addresses.cases.ts:132` asserts that a chain of 11 is followed to its end. The old `addressesOf` was bounded by the connection grammar's default depth and said when it was cut.
- Breaks: `gqk82v` ("walked only inside the one bounded exploration, as of a date"). This also bears on `kr2j97`'s purpose: a Worker call's cost grows with the whole record. `psn3md` asks for every address, so the contract needs a decision on the bound, or a truncation answer, rather than a silent full walk.

### V5 (gap): `exception_unseen` cannot arise, and is untested
- Where: `packages/substrate/law/src/provision.ts:27-32` and `:80`; `contract.ts:204`
- What: `relationsAt` answers only relations whose two ends, cited document and event the caller may see (norms `relationSeen`). An exception lying in a norm the reader may not see is therefore never returned, so `exceptionRead` never runs on it. For a returned exception, `portionOf` succeeds whenever the norm is visible, and a whole-norm `excepts` always cites held text. So the limit is never produced. No case exercises it.
- Breaks: the `ReadingLimit` promise ("an exception to it lies in a norm the reader may not see") and `z7mmxa` (states its limits: an exception elsewhere). Under `sb2bzx` (`2nzkzj`), a contract promise with no proving test is a gap. If the limit can only be met by recording, without revealing, that a hidden exception exists, the contract must say how, or drop it.

### V6 (gap): `relateLaw` declares refusal codes it can never return
- Where: `packages/substrate/law/contract.ts:133-134`; `src/relate.ts:54`
- What: `DetailRefused` and `DetailNotTaken` are in `relateLaw`'s refusal union. Law always writes `detail: null` and registers no relation validator, so neither code can arise. Both are untested. Because of `19f91f`, the edge must still bind words for them.
- Breaks: `xh1y8s` (refusal codes listed once, in the type: these are the item's codes) and `2nzkzj` (a contract promise with no test).

### V7 (gap): rank ignores the profiles' own `law_ranks` facts
- Where: `packages/substrate/law/src/ranks.ts:23-45`; `contract.ts:180-189`
- What: the profiles hold a `law_ranks` section, with kind and level giving a rank and its basis (`found/jurisdictions` `ConflictCode` `"law_ranks"`, validated in `src/validate.ts:1288`, test profile `law_ranks: [{kind:"statute",level:"state",rank:1}, …]`). `ranks` answers only the matched source's `level` from `standard_sources`, and gives that source's basis as the rank's basis. Two laws at different levels are therefore never placed relative to each other by the rank fact the profile states. A `law_ranks` conflict is never `profiles_withheld`.
- Breaks: `edkds0` (rank among kinds of law is profile data) and `jpe774` (ranks are profile data with their sources). This is a design gap at the contract level, raised for a decision.

### V8 (standard): codes returned by law's force validator are declared nowhere
- Where: `packages/substrate/law/src/start.ts:45-46`
- What: the validator refuses with the layer codes `force_not_laws` and `detail_not_taken`, each cast to `ForeignCode`. The core carries them as `detail_refused` with `layerCode`. Neither code is declared in law's contract, so no words map at the edge can be typed over them. A force's detail is also answered `detail_refused`, while a norm's or an adoption's detail is answered `detail_not_taken` (start.cases.ts:101 against :105). That is an inconsistent answer for the same condition, "a law takes no … detail".
- Breaks: `19f91f` (words bound at the edge through a map typed over every code a contract declares).

### V9 (gap): law's ops handle exposes its `LayerHold` to every package given the `Law` handle
- Where: `packages/substrate/law/src/state.ts:10-19`; `src/start.ts:120-121`
- What: the `Law` handle given to the packages above is the `LawState` itself. That object carries `hold: LayerHold` as a public field, and the hold lets its holder write law's relation kinds, overrides and releases. The norms contract says a `LayerHold` is "held by that layer alone". Only the brand and the cast ban (`rzqj80`) keep it out of reach. At runtime, `Object.values(law)` yields it.
- Breaks: norms' `LayerHold` promise. Consider keeping the hold out of the handed-out object, for example in a private field or a WeakMap keyed by the handle.

### V10 (standard): tests that prove a requirement carry no citation
- Where: `test/workers/addresses.cases.ts:83`, `:116`, `:132` (`psn3md`); `test/workers/provision.cases.ts:66` (`z7mmxa`); `test/workers/ranks.cases.ts:64`, `:80` (`g518jn`, `0qst79`); `test/workers/relate.cases.ts:76` (`hn20wy`); `test/workers/start.cases.ts:129` (`hkb7fs`)
- What: each of these tests proves a requirement but has no `// canon:` line above it.
- Breaks: `jjnbmj` (a test cites the requirement it proves) and `c5whws`.

### V11 (standard): weak assertions that prove nothing, or check English
- Where: `test/workers/provision.cases.ts:63`; `test/workers/ranks.cases.ts:30-33`
- What: `!JSON.stringify(read).includes("the law is")` checks English text in an answer that holds only codes and record values, so it cannot fail. `!("governs" in one)` repeats what the `Rank` type already guarantees.
- Breaks: `jfr22y` (a test checks a word's key, never its English) and `2nzkzj` (no test of what the compiler proves).

### V12 (gap): reading at date boundaries and at an amendment's effective date is untested
- Where: `test/workers/provision.cases.ts:66-89`
- What: every date the cases read is mid-period (2019-06-01, 2025-06-01, 2015-06-01). No case reads on a period's first or last day, or on the effective date of a recorded `amends`, `repeals` or `renumbers`, where `readProvision` picks the version. The probes show the current behavior is right at these points: start and end days are inclusive; a repeal's effective date is the first day out (`not_in_force`, `excludedBy: end`); a version with an unstated end is `undetermined`. Nothing holds that behavior in place.
- Breaks: `s6q2d5` (proven only away from the boundaries) and `sb2bzx` `2nzkzj` (a contract promise, "the version in force on the date").

### V13 (standard): values from outside are passed on by cast rather than typed
- Where: `packages/substrate/law/src/relate.ts:19` (`value.event as never`); `src/shapes.ts:25` (`as unknown as CitedPassage`)
- What: an enactment event id from a request reaches the core typed `never`, which silences the `EventId` type. A passage reaches the core through a double cast instead of the type `readExtent` derives. The core does re-check both, so this is not a defect, but the check at the point of entry is lost.
- Breaks: `z4kz1j` (data from outside enters as `unknown` and is checked where it enters, its type derived from that check).

### V14 (standard): `ranks` refuses more than 200 laws, which the contract does not state
- Where: `packages/substrate/law/src/ranks.ts:13`, `:55`; `contract.ts:191`
- What: the contract says it "takes two or more laws". The cap of 200 is enforced (`arguments_malformed`) but is not in the doc, while `laws`' cap ("at most 200") is.
- Breaks: `xh1y8s` (each contract item's doc says what it takes).

## Checked and found sound

- Sight. `laws`, `ranks`, `addressesOf`/`addresses` and `readProvision` read only through norms' `normOf`, `portionOf`, `normsOfKinds`, `relationsAt` and `inForce` with the caller's context. In probe "sight of references", a `refers_to` from a law to a policy restricted to a project is answered to Ann (who sees the project) and not to Bo, and Bo's reading's limits do not hint at it. A move resting on a hidden event is not followed (tested). Law's kinds are not restrictable, and a law on a hidden project's material is refused (tested). I found no leak.
- LayerHold. Law writes only `writeRelation`, with `detail: null`, for the roles it claims. `role_not_laws` covers the others. It uses neither `writeOverride` nor `releaseNorm`.
- Workers safety. There is no mutable module state, and the module-level arrays and objects are never mutated. Every handler's promise is returned to ops. Neither the clock nor randomness is read: `shapes.ts:38` uses `new Date(string)` only to parse.
- Owed items. The start refusal detail is `kernelCode` (tested for `claimed` and `kinds_closed`). `writeRelation`'s `{end, layerCode}` is dropped by the op. The project-material rule for restriction is held by the core (tested).
- Nothing excluded was brought across: no SQL, no old ids, no TODOs, no process text in comments. Citations are in the one form, and none is stale.
