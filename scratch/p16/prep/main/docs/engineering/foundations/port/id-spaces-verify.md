# `found/id-spaces`: blind verification

Verified against: canon `wr9f4s`, `sftrpg` and every entry under it (`6cfxwe`, `cnh003`, `qpehrt`, `s08k24`, `jcdj70`, `zp2dm6`, `1xctnb`, `a1xjp6`, `hwj2wk`, `c6f96m`, `1amsm2`, `sayj8p`, `rdc09k`, `26nqyc`, `4mapyd`, `wwwc20`, `ytteas`), the entries `contract.ts` cites (`w836t9`, `jpe774`), `3e5c7t`, the four standards groups (`8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`), `contract.ts`, the contract of `found/jurisdictions`, FOLLOW-UPS items 9 and 11, `src/`, `test/` and the old `idspaces.mjs`.

Checks: `pnpm turbo run typecheck test --force --filter=@civicsmith/found-id-spaces... --filter=@civicsmith/found-jurisdictions...` passes (id-spaces 36 tests, jurisdictions 206); `pnpm exec biome check packages/found/id-spaces` is clean; `canon stale packages/found/id-spaces` finds no stale citation. Probes, in the scratchpad, ran every exported function over both shipped profiles (`oakland-alameda`, `test-port-ellery`) and over made-up views; what they showed is quoted as evidence below.

No defect breaks a contract promise outright. Workers safety holds: no mutable module state (each regular expression is compiled for one call; `FAMILY_FACT` has no `g` flag), no promise, no clock or randomness, and `URL` declared without the Workers types. No old ids, `TODO`s, old comments, SQL or place names were brought across. Every refusal and undetermined code in the contract is reached by a test. Item 11 (each series citation carries its source kind, `contract` included) is done and tested. Item 9 is done in the contract, the combiner and the validator, with tests, but see V1.

## Findings

### V1 (gap): `Space.published` cannot say what `w836t9` needs, and no shipped profile marks any space
- Where: `packages/found/id-spaces/contract.ts:39`, `packages/found/id-spaces/src/spaces.ts:10`; `packages/found/jurisdictions/src/lists.ts:44`; `packages/found/jurisdictions/src/profiles/oakland-alameda.ts:18`.
- What: `w836t9` (cited on `Space`) is about a city that publishes no contract or purchase-order numbers. The closed list `idSpaces` has no contract or purchase-order space, so no `Space` can ever carry that mark. Also, neither shipped profile has a `publication` field, so `published` is `null` for every space of `oakland-alameda` (probe: all 12 spaces `null`). FOLLOW-UPS item 9's consumer, `substrate/entities`' `unpublished_at_source`, therefore still can never be answered, which is the item's own fallback.
- Evidence: `spaces(oakland-alameda)` gives `published: null` throughout; `idSpaces` = enactment … institution, with no contract space; contract numbers are reached only as a `standard_sources` entry of kind `contract` (item 10).
- Breaks: `w836t9`, and the intent of FOLLOW-UPS item 9 (`3e5c7t` makes contract and PO numbers shared identifiers). This needs the coordinator: either a contract or PO space in `idSpaces`, or a publication mark on a `contract` source in `standard_sources`, plus the measured data for `oakland-alameda`.

### V2 (gap): a system that the profiles disagree on reads "host_unknown", not as withheld
- Where: `packages/found/id-spaces/src/systems.ts:48`; `contract.ts:172` (the `SystemUnknown` codes).
- What: when two profiles give one host and path different origins, or one calls a host mixed and the other gives it a system, the combiner withholds the fact and reports a conflict (`systems[host=…]`, `mixed_hosts[…]`). `systemOf` ignores `j.conflicts` and answers `host_unknown`, which the contract defines as "No system of the active profiles is published at the host and path". That is false here. `reach` (`floor_withheld`) and `recognizeSeries` (`family_withheld`) both name a withheld fact; `systemOf` has no code for one.
- Evidence: probe with two profiles giving `h.test` origins `x.one` and `x.two` gives conflicts `["systems[host=h.test]"]` and `systemOf → {origin: null, why: "host_unknown"}`. With one profile marking `h.test` mixed and another giving it a system, the conflict is `["mixed_hosts[h.test]"]` and the answer is again `host_unknown`.
- Breaks: `wwwc20` (a no says which kind) and the contract's meaning of `host_unknown`. A fix needs a contract code such as `system_withheld`, read from the conflicts as `floorOf` reads them.

### V3 (gap): what `systemOf` reports for a capture depends on the order of its addresses
- Where: `packages/found/id-spaces/src/systems.ts:58-61` (and `:13-19`, `known`).
- What: when every address names one origin, the reading takes `name`, `republication`, `provenanceStated` and `basis` from the first address alone. A capture retrieved from both a republication and its source is reported as a republication or not depending on which address comes first.
- Evidence: in a probe, `systemOf(j, [portal, assessor])` gives `{republication: true, provenanceStated: false, name: "portal copy"}`, and `systemOf(j, [assessor, portal])` gives `{republication: false, provenanceStated: true, name: "assessor own"}`. Both have origin `c.assessor`. The old code did the same.
- Breaks: the contract's "the system the profiles read them as" (one answer for one set of addresses), and the determinism `kr2j97`'s test asserts (it only checks the same order). Either the reading drops the per-publication fields when they differ, or it is defined by a rule that does not depend on order.

### V4 (gap): `provenanceStated` is `true` where the profiles say nothing
- Where: `packages/found/id-spaces/src/systems.ts:18`.
- What: `provenance_stated` absent becomes `provenanceStated: true`. Whether a publication states its provenance is a local fact. Here the code supplies it rather than the profile, and `oakland-alameda` states it for one system only, so every other system reads `true` unmeasured. The contract types the field `boolean`, with no "unknown".
- Evidence: probe on `oakland-alameda`: Legistar, budget and CourtListener all give `provenanceStated: true`, and no profile fact says so.
- Breaks: `ytteas` (every local fact comes from a profile). Lifted from the old code. Raise it as a contract question (`boolean | null`).

### V5 (gap): the judgment's order in the contract, code and tests is form before value, but canon `s08k24` says value before form
- Where: `packages/found/id-spaces/contract.ts:257-258`; `src/pairs.ts:88-98`; `test/pairs.test.ts:20-21` (the citation's title says "value, form…" and the test's name says "form, value…").
- What: `s08k24` reads "the value, its form, the independence of the two systems, the referent". The code checks the form first (`forms_unjoined`), then the value. The outcome differs: two values in different forms with no crosswalk read `forms_unjoined`, where value-first would read `values_differ`. The merged contract states the code's order, so the code keeps its contract. The contradiction is between the contract (and test name) and the canon.
- Breaks: `s08k24` as worded. For the coordinator: fold `s08k24` to the order the contract states (form-first is what lets `wwwc20`'s "unjoined" ever be answered), or change the contract.

### V6 (gap): differing fund names count as shared on the caller's reading
- Where: `packages/found/id-spaces/src/pairs.ts:106-118`; `test/pairs.test.ts:228-235`.
- What: in the fund space, when both ends name a fund and the normalized names differ, the judgment falls through to the caller's reading, and `"agrees"` gives `shared` with `referent: {by: "caller_reading"}`. Nothing in the answer says the fund names were compared and differed. `qpehrt` says "A fund code counts only when the fund's name agrees too". The contract's "a fund's names compared; otherwise the caller's reading" can be read either way. The old code did the same.
- Evidence: probe: "Sewer Fund" / "Library Fund", reading `agrees` → `{verdict: "shared", counts: true, referent: {by: "caller_reading", agrees: true}}`.
- Breaks: `qpehrt` read strictly. At least the answer should say the names differ (for example `referent.by` naming both checks). A ruling is needed on whether a caller may make differing fund names agree.

### V7 (gap): an enactment whose normal form is not a bare number never meets its floor
- Where: `packages/found/id-spaces/src/spaces.ts:84-94` (`wholeNumber`, `reach`); `test/spaces.test.ts:240-245`.
- What: `reach` judges only a string of digits. For a form whose normal form carries literals (the test profile's `LS-42`, with a bylaw floor of 100), every recognized enactment reads `undetermined / not_a_number`. So a citation below the floor never reads `outside_reach`. The test asserts this as intended.
- Breaks: `26nqyc` (a citation below a space's coverage floor reads "outside the record's reach") for any jurisdiction whose enactment numbers are not bare digits. This needs a profile-side way to say which part of the normal form is the number (for example a named group), or a contract statement that such forms have no reach.

### V8 (gap): a series match whose normal form reads empty is dropped silently
- Where: `packages/found/id-spaces/src/series.ts:68-69`, `:104-105`.
- What: when an entry's `normal` gives an empty or malformed result for a match, `readMatch` returns `null` and the run is neither a citation nor reported in `undetermined`. A part of the text that a held family read is then lost with no why. The validator refuses named-group `normal` parts, so a validated profile is unlikely to reach this, but raw views can (and `JUNK`-style views are a stated input).
- Evidence: a probe view with family `k/s`, cite `S (?<number>\d+)(?:-(?<x>\d+))?` and normal `[{group: "x"}]` gives "S 12 and S 13-4" → one citation (`13`, normal `4`), and "S 12" vanishes with no `undetermined`.
- Breaks: the contract on `SeriesReading` ("when any part could not be read, why"). Such an entry should be named among `unreadable` (`series_unreadable`). `test/series.test.ts:186,197` asserts the silent drop.

### V9 (gap): a host written with a trailing dot names no system
- Where: `packages/found/id-spaces/src/systems.ts:30`.
- What: `https://oakland.legistar.com./x` gives `host_unknown`, while `https://oakland.legistar.com/x` gives `oakland.legistar`. The fully qualified form of a host is the same host.
- Evidence: probe on `oakland-alameda`. Ports, scheme and user info are already ignored (probe: `:8443` and `http:` still match).
- Breaks: `a1xjp6` (the system is read from where the capture was retrieved). This is minor: strip one trailing dot before the comparison, and add a test.

### V10 (gap): the open notice on `found/id-spaces` is not taken
- Where: canon `canon notices wr9f4s`.
- What: the notice for `hwj2wk`'s change (item 275) still reads `(open)`. The code now cites `hwj2wk` with its new title and adds `origin_ambiguous` (contract `:173`, `src/systems.ts:23-45`, test `parcels-and-systems.test.ts:100-111`), which meets the new text. But the notice has not been closed, and the index shows `cited at: (nowhere in this package)` until the branch merges.
- Breaks: the building skill's notice step. Close it when the change merges.

### V11 (standard): a profile id is cast, not checked
- Where: `packages/found/id-spaces/src/series.ts:88`.
- What: `str(field(s, "profile"))` is cast to `ProfileId` with `as`. The view's `profile` tag comes from the combiner, so it is trustworthy, but `z4kz1j` asks that distinct id types not be made by casting data that came from outside. Lower priority. A short comment saying the combiner gives this tag only from a profile id would meet `253mer`'s "a warning a reader would miss".
- Breaks: `z4kz1j`. This is a nit.

## Not findings (checked)

- The shipped profiles recognize their forms as written, with odd spacing and padding (`c 329 142` → `C329142`, `22 cv 012345` → `22CV012345`, `001-0001-001-00` → `1-1-1-0`, `Ordinance  No.   13035` → kind `ordinance`, inside). Values with a leading zero that the form does not allow are refused rather than folded (`01010` fund, `Ordinance No. 012274`).
- `reach` with `null` kind over `oakland-alameda`: `12273` is outside, `80000` inside, `12274` `kinds_disagree`, which is correct.
- `recognizeSeries` over `oakland-alameda`'s text gives every series. `BP/AR 3320` reads as ambiguous between `bp` and `ar`. That is the profile's patterns, not the code.
- The `found/jurisdictions` change (validator and combiner for `publication`) is minimal, follows the floor's pattern, and is tested (`packages/found/jurisdictions/test/publication.test.ts`).
