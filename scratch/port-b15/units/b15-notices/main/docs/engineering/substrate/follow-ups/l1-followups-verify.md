# Substrate level 1 follow-ups: blind verification (contracts, time)

The change verified is commit `1689365` on `claude/l1-followups`. The checks pass: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-contracts... --filter=...@civicsmith/substrate-time` ran 58 of 58 tasks, and `biome check` on both packages found nothing. `canon stale` reports no stale citations for either package.

The probes are outside the repository, in `/tmp/claude-0/s/888444826576/scratchpad/l1-followups/probe/contracts.cases.ts` and `/tmp/claude-0/s/888444826576/scratchpad/l1-followups/tprobe/time.cases.ts`. They run in workerd through `workersSuite`.

## Findings

### V1 (defect): holiday years are listed as due before 1 November of the year before
- **Where:** `packages/substrate/time/src/due.ts:323-328`, together with `src/local-facts.ts:251-276`. The listing is asserted at `test/workers/due.cases.ts:808-812`.
- **What is wrong:** `factsDue` lists any holiday entry a count reads whose status is `unconfirmed`, whatever its year. A year whose due day (1 November of the year before) has not come is listed as due.
- **Evidence (probe):**
  - Case A: on 2026-10-01, with a deadline anchored 2026-12-28, the list holds `holidays/2027: unconfirmed`. Nothing was acted on, and 2027 is due only from 2026-11-01.
  - Case B: on 2026-11-15, with a deadline anchored 2027-12-28 and a 2028 calendar in the profile, the list holds `holidays/2028: unconfirmed`. 2028 is due only from 2027-11-01.
  - The old code computes `due = today >= \`${y-1}-11-01\`` (`bio-plane/src/local-facts/index.mjs:393`).
  - The new case at `due.cases.ts:808-812` asserts the listing before 1 November only after it disputes 2027, and a disputed fact is listed anyway. So the case never shows whether an unconfirmed year is listed before its due day.
- **Breaks:** `1v432c`: the coming year's holidays are due from 1 November of the year before. `c6qy4p` lists only the facts read that are *due* for confirmation.

### V2 (defect): on 1 January, the year that came due on 1 November drops off the list while still unconfirmed
- **Where:** `packages/substrate/time/src/local-facts.ts:237-242` (`comingYearDue` answers `null` from 1 January) and `src/due.ts:316-322`.
- **What is wrong:** Year Y+1 is added only from 1 November to 31 December of Y. On 1 January it becomes the current year and is no longer added. If no count reads it, it leaves the list unconfirmed, though it has been due since 1 November and is now the year in force.
- **Evidence (probe, case D):** The deadline is anchored 2026-10-20.
  - At 2026-12-31 23:59:59 local, the list holds `holidays/2026` and `holidays/2027`.
  - At 2027-01-01 00:00 local, it holds only `holidays/2026`, while `localFact("test-harbor/holidays/2027")` is still `unconfirmed`.
  - No test covers the turn of the year.
- **Breaks:** `1v432c`: due from 1 November of the year before; nothing ends that due status but a confirmation. `c6qy4p`.

### V3 (gap): a contract held as unpublished at source never takes the number found later, and the contract does not say so
- **Where:** `packages/substrate/contracts/src/acts.ts:161-172` and the doc of `holdTerms` in `packages/substrate/contracts/contract.ts`. There is no test.
- **What is wrong:** The instrument is fixed on the first version. Later the profiles may mark the body as publishing, and the number may be found, but:
  - the contract's terms stay `{ key: "unpublished_at_source", contract }` for good;
  - an amendment whose citation now states the number is accepted with the number silently ignored;
  - another contract entity can then hold the same agreement's terms under the composed key (`/eli/xx-port-ellery/water-board/7`), with no `instrument_held`.
  So one agreement has two instruments, and one of them reads "unpublished at source" for a body the profiles no longer mark. Whether the instrument stays fixed (`qy39an`: a clause's identity is fixed before obligations are adopted) or takes the key (`w836t9`, `0cqtb8`) is a decision the contract should state and a test should pin. Today neither does.
- **Evidence (probe, "found by number later"):**
  - `first` answers `{key: "unpublished_at_source", contract: ENT-2026-0001}`.
  - After the profile change, the amendment cites "Ellery Water Board agreement No. 7" and answers version 2 under the same unpublished instrument.
  - A second contract holding the same citation answers `/eli/xx-port-ellery/water-board/7`, version 1.
- **Breaks:** `dfzs9q` (only the key reads unpublished at source, where the body publishes no number), `w836t9` and `0cqtb8`, which are in tension with `qy39an`. The promise is missing from the contract (`xh1y8s`), and no test covers the case (`sb2bzx`, `2nzkzj`).

### V4 (gap): with no zone in the profiles, the coming year is never listed, and no test covers it
- **Where:** `packages/substrate/time/src/local-facts.ts:237-239`.
- **What is wrong:** `comingYearDue` answers `null` where `state.zone()` is `null`, so the coming year's holidays are never listed. Elsewhere, a missing zone makes every confirmation read `unconfirmed`, which leans towards listing. The doc of `factsDue` does not say what happens without a local day, and no case covers this branch.
- **Evidence (probe, case C):** With HARBOR without `time_zone`, on 2026-11-15 the list holds only `holidays/2026`.
- **Breaks:** `1v432c` (due from 1 November "on the profile's local day"; undetermined without one, never silently not due). The branch is untested (`sb2bzx`).

### V5 (standard): the new migration step is not tested against the previous shape of the data
- **Where:** `packages/substrate/contracts/src/tables.ts:35` (step 2, `ALTER TABLE ... ADD COLUMN unpublished`).
- **What is wrong:** No case binds the store at step 1 with a contract row (a keyed instrument, and one with no terms) and then upgrades to step 2 and reads it back. `grep` finds no migration case under `test/`.
- **Breaks:** `h6t7f0`: every change to a package's tables ships with a forward-only migration "tested against the previous shape of the data".

### V6 (standard): the horizon tests do not cite the entry they now prove
- **Where:** `packages/substrate/time/test/workers/due.cases.ts:253-256`. This case proves the 183-day lapse (line 273) and the year-end lapse (lines 296-306).
- **What is wrong:** The horizons are now stated by `1v432c`, and the code at `src/local-facts.ts:42` cites it. The test that proves them still cites only `c6qy4p`.
- **Breaks:** `jjnbmj` (a test cites the requirement it proves) and `c5whws`.

## Checked and found sound
- `holdTerms` holds an unpublished contract's text by document and passage. Amendments, clauses, `clauseAt` and period bounds work on it. `clauseAt` reads an unpublished reference only through its own contract. Every other reason a key is not composed stays `instrument_key_unresolved`.
- The 31 October / 1 November boundary is taken on the profile's local day, not the UTC day (`due.cases.ts:802-805`).
- Workers safety: `comingYearDue` reads the clock only through `state.nowMs()`. There is no module state and no promise left unawaited in the change.
- The change brings in no old ids, TODOs, old comments or foreign SQL.
