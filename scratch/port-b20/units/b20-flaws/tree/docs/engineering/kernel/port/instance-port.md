# Port report: `kernel/instance` (level 3)

Mode RESHAPE from the old `bio-plane/src/setup.mjs` (the producing team, the profiles, the parts report). Branch `claude/kernel-instance`.

## What was ported

- `src/declaration.ts`: `INSTANCE_PACKAGE` in the head, three append-only, purge-exempt tables (`producing_team`, keyed on one slot so the store also refuses a second team; `profile_choices`; `team_zones`), each row naming its actor. The newest row by write order stands; every earlier one is kept.
- `src/ops.ts`: the seven ops, their classes, weights and parsers. `src/checks.ts`: a choice of held profiles, a zone `governingZone` would take.
- `src/instance.ts`: `startInstance` (provides every op, stopping at the first refusal), `installInstance`, `teamReader` (reads the store at every call), the handlers, the hold (a class with a private store handle).
- Lessons kept: one row written once, checked inside the transaction; "none recorded" answered as none, never a default; an administrator's act read from the session, not a caller's statement; ids no longer held answered as recorded, never dropped. Not brought (24 tables down to 3): the first-boot recording from `INSTANCE_NAME` and `JURISDICTION_PROFILES` (xvg0vd: never a deploy-time value; the install act takes the choice), display name, domain and logo, offices and seeds, places and arrivals, updates and release checks, runtime and CPU probes, languages, the profile view and conflicts (`found/jurisdictions`' `combine`), the parts cache, words and check rows.

## Tests

Old tests shown passing on the old code: `group.test`, `profiles.test`, `r8-parts-report.test`, 25 of 25 (`node --import ./test/platform-sqlite.mjs --test`).

- **Kept and ported (9 of 250):** group R1 (none, then recorded; a restart reads the store), R3 (absence answered; public read), R4 (malformed slug, already recorded, recorded), R26 (once), R28 (purge clears none), R29 (the actor is the session's; a non-administrator refused); profiles R12 (ids in order, none), R13 (the install's choice recorded, unknown refused, a later boot keeps it), R14 (not an administrator, not a list, unknown).
- **Dropped (241):** the other 28 files of `instance-setup` (identity, domain, logo, languages, seeds, places, limits, updates t41-t51, assistant disclosure, words, well-known, recovery, relay, bootstrap: other packages' or not brought); group R2, R30 (two), the slug grammar (grammar's), the clock (two, the store's); profiles R12 view (two), R16 (the store's), R31 (words); r8 (six: a cache the contract forbids, and bootstrap).
- **Assertions changed on purpose (the contract's, never weakened):** a repeated profile is refused (`profile_repeated`), not collapsed; at the door the parser's codes come before `not_an_administrator` (ops parses before the handler runs), not after; a test profile is not refused (no code for it; question 1); the parts are asked at every call, not kept for a minute (`instanceReport`: "never a stored one", 367jtg).
- **Added:** 7 tests in Node (`test/declaration.test.ts`: scope, tables, classes, natures, weights) and 21 cases in workerd (`test/workers/instance.cases.ts`, a real store and ops kernel, restarts by rebinding the same object). Every contract item and every reachable refusal code is tested; `dry_run_mismatch` cannot arise (no op has a dry run). 29 pass with the suite wrapper.
- `tools/workers-test` lacked nothing.

## Contract changes

None to a signature or a promise. The `declare` items are bound to `src/` (`export const x: <declared type> = xImpl`).

## Notices taken

Both open notices on vkm3zt are met: statements read with `read` or `run` (SELECT only), rows added only by `append`, migrations only `CREATE TABLE` (store); every op provided in `startInstance`, every authored op weighed (ops).

## Decisions (technical, left open by the canon)

1. Each choice is a row in an append-only table, numbered past the highest; the newest by `write_order` stands. Tradeoff: history grows with each correction (a few rows a year), but nothing is ever updated.
2. The door's parser checks only shapes; the handler checks the administrator, then the slug, the profiles or the zone, so the door and `call` check the same way and a non-administrator learns nothing of what they sent (changed by the fixes below, V1 and V2). Tradeoff: `recordTeam` and `chooseProfiles` take their arguments as text in the contract, not as branded values.
3. A zone is known when `governingZone([], zone)` takes it, so nothing is recorded that every reader would pass over. Tradeoff: names `Intl` accepts but the profiles' grammar does not (`utc`, `EST`) are `zone_unknown`.
4. Weights: `record_team` is `terminal`, never undone (jzwjqt); `choose_profiles` and `set_team_zone` are `reasoned` (bw2r6f), though no op carries a reason yet.
5. The install's write is attributed to the actor `install`. Writes name `INSTANCE_VERSION` ("1.0.0"), raised by hand with each change to what is written.
6. `installInstance` with a choice recorded answers it without checking the list given. No op has a target or a dry run: no refusal turns on state the caller cannot read.
7. Op names: `producing_team`, `record_team`, `team_profiles`, `choose_profiles`, `team_zone`, `set_team_zone`, `instance_report`. A probe that throws is the composition root's defect and propagates.

## Questions (following the recommendation meanwhile)

1. zn6py3, a1yezp (technical): the old code refused a test profile at install and in a choice; the contract offers no code, and `profileId` holds test profiles. Recommend: the installer and screens list only non-test profiles (`list()`'s `test`), and instance accepts any held profile; add `profile_is_test` only if an entry asks for it.
2. bw2r6f, 21ce86 (for Bob, low priority): "reasoned" requires a reason, which neither op takes. Recommend assigning `reversible` to both (the same op takes the result back), or adding a reason argument when the rung is assigned.

## Fixes (from the blind verification, `instance-verify.md`)

- V1 fixed: `recordTeam`'s handler runs `parseTeamSlug`, so a package's `call` with a forged slug is refused `team_slug_malformed` and nothing is written (case added).
- V2 fixed: the parsers check shape only and every authored op checks the administrator before the values, so a non-administrator gets `not_an_administrator` from all three, by the door and by `call` (case added). Contract change: `recordTeam`'s argument is `{ team: string }` and `chooseProfiles`'s is `{ profiles: readonly string[] }` (were `TeamSlug` and `ProfileChoice`), because the parser can no longer brand a value it has not checked; no other package's contract uses either op.
- V3 fixed: `instanceReport` answers each entry projected onto `part`, `name` (fleet member), `build` and `binding`; the contract says anything else is dropped (case with a probe carrying a token added).
- V4 fixed as citation, question raised: the two administrator-only cases now cite a1yezp ("the founder, an administrator"), and question `Q8nzrbps7` on y830vm asks whether its closed list gains recording the team and choosing profiles; the code keeps the contract.
- V5 fixed: the session-only class list and its test cite ync1qf.
- V6 fixed: `terminal` on `record_team` cites 21ce86 and 2044b9 beside jzwjqt (internal, no way back), with a test of the rung.
- V7 fixed: the comment on the team's table says the op refuses a second team and the slot's key refuses only a differing row; the handler's comment says its read is what refuses.
