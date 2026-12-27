# Blind verification: follow-ups 5 and 6 (`kernel/instance` fiscal year, `kernel/authority` contribute reader)

Branch `claude/kernel-inst-auth`, commits `e18ea1a` and `67ff70a` over `origin/main`, 21 December 2026.

## Checks run

- `pnpm turbo run typecheck test --filter=@civicsmith/kernel-instance... --filter=@civicsmith/kernel-authority...`: 14 of 14 tasks pass. Instance has 38 tests and all pass.
- `pnpm exec biome check packages/kernel/instance packages/kernel/authority`: 41 files, clean.
- Exact fit: instance's `TeamFiscalYearReader` (`() => StatedFiscalYear | null`, where `StatedFiscalYear` is `{ readonly start: string; readonly namedBy: "start" | "end" }`) matches the structure of `substrate/money`'s `TeamFiscalYearReader` (`packages/substrate/money/contract.ts:69`). Authority's `ContributeReader` (`(ctx: CallContext) => boolean`) is identical to money's (`:74`). Organisations and analysis import money's type.
- A probe of `checkFiscalYear` (scratchpad `instance-authority-followups/probe.ts`) gave these results:
  - Taken: `02-29`, `12-31`, `01-01`.
  - Refused: a trailing newline, a leading space, non-ASCII digits, `07-01x`, `+7-01`, and a naming of `toString`.
- The notices on `vkm3zt` and `xr1qja` (six `kernel/ops` notices from merge 064500ea3bc7) were checked against the code. Neither package builds a `CallContext` or reads `source`. Both harnesses call `registerSourceKey`. No code change is owed, and the notices stay open for the coordinator to close.

The behaviour the task named was confirmed by tests and by reading the code:

- An administrator sets the fiscal year and a member is refused `not_an_administrator`.
- An unset year reads `null`.
- A withdrawn year reads `null` again.
- A removed member's contribute: a deactivated member reads `false`, even through a context admitted before the deactivation.

## Findings

### V1 (gap): setting the fiscal year is an administrator's power that the canon's closed list does not grant, and the citations borrow the zone's entry

- **Where:**
  - `packages/kernel/instance/contract.ts:211-212`
  - `packages/kernel/instance/src/instance.ts:245-247`
  - `packages/kernel/instance/test/workers/instance.cases.ts:487`, `:529`
- **What is wrong:** `setTeamFiscalYear` is admitted to an administrator's session alone. It cites `a7dtpp` and `y830vm` for that.
  - `y830vm` ("An administrator's powers beyond membership, and nothing else") is a closed list. It names correcting the team's time zone but not stating its fiscal year, and it ends "Nothing else is an administrator's."
  - `a7dtpp` is about the time zone only.
  - `xsghym`, the entry for the fiscal year, says where the statement is kept ("beside its time zone") but not who makes it.

  So the code contradicts `y830vm` as the canon reads today. The two citations name entries that do not govern this act. A change to `a7dtpp` would not have to change this code, which goes against `jjnbmj`.

  The restriction comes from FOLLOW-UPS.md item 5 ("the founder at setup, an administrator after"). It does not come from a canon entry or a §6 ruling: item 273 says only "held by `kernel/instance` beside its zone". The builder's report raises no question about this ("Questions: None for Bob").
- **Evidence:**
  - `canon show y830vm`: the body lists "correct the team's time zone, which the founder sets at setup", and no fiscal year.
  - `canon show xsghym`: the body does not say who may set the fiscal year.
- **Source broken:** `y830vm` (the closed list), `jjnbmj` (cite where a change would require a change), and `253mer` (a requirements gap goes to architecture as a question). The fix is a canon fold, not code:
  - `y830vm` gains "state or withdraw the team's fiscal year, which the founder states at setup".
  - Alternatively, `xsghym` names who sets it.
  - Then the citations move to that entry.

  This is a technical question under items 208 and 243, for the coordinator to decide and fold.

### V2 (gap): `kernel/instance`'s package entry does not own the fiscal year, so the generated key list omits `xsghym`

- **Where:**
  - `packages/kernel/instance/CLAUDE.md:9-15`, the generated keys
  - `packages/kernel/instance/CLAUDE.md:19`, the contract prose
  - `packages/kernel/instance/contract.ts:1-2`
- **What is wrong:** `vkm3zt` reads "Owns which team an instance is, which profiles it uses, and the team's own time zone". It implements only `skk2f5` and `xvg0vd`. The package now owns a fourth thing, the team's fiscal year. The contract, `CLAUDE.md` prose and `CONTRACTS.md` were all updated to say so, but the package entry was not, and no question was raised. Because `canon package-keys` is generated from the entry's `implements` links, `xsghym` (cited eight times in the package) never appears among the package's keys.
- **Evidence:**
  - `canon show vkm3zt`: the title and body give no fiscal year, and its implements links are `skk2f5` and `xvg0vd` only.
  - The report's "Questions" section raises neither the package entry nor the closed list.
- **Source broken:**
  - `vkm3zt` (what the package owns).
  - `s6cae3` (entries that govern a whole package are cited once, in its `CLAUDE.md`).
  - `253mer` (a gap goes to architecture as a question).

  The fix is to fold `vkm3zt`'s title and body to name the fiscal year (and link `xsghym`), then run `canon package-keys`.

### V3 (gap): the new table's migration is not tested against the previous shape of the data

- **Where:**
  - `packages/kernel/instance/src/declaration.ts:86-106` (`FISCAL_YEARS_TABLE`, migration step 1, `INSTANCE_VERSION` 1.1.0)
  - `packages/kernel/instance/test/` (no upgrade case)
- **What is wrong:** The change adds a fourth table to a package that installed teams already hold with three. No case does the upgrade:
  1. Open a head store under the 1.0.0 declaration (three tables), with a team, profiles and a zone recorded.
  2. Open it again under the 1.1.0 declaration.
  3. Check that the fiscal-year table is created, that `team_fiscal_year` reads `null`, and that the zone, team and profiles are kept.

  Every existing case starts from an empty store.
- **Evidence:** `grep -rn "h6t7f0\|migrat\|previous" packages/kernel/instance/test` finds nothing. Only `kernel/store`'s own tests cite `h6t7f0`.
- **Source broken:** `h6t7f0`, "Every change to a package's tables ships with its migration … run through `kernel/store` and tested against the previous shape of the data".

### V4 (standard): the contract's head comment runs past the line width

- **Where:** `packages/kernel/instance/contract.ts:2` (131 characters).
- **What is wrong:** The rewrapped head comment ("time zone and fiscal year, and what it reports about itself. Its tables live in the head. Installing the first administrator and") was not re-flowed and passes the 120-column width that the rest of the file keeps. Biome does not wrap comments, so the check passes, but the file breaks its own width. Line 202 (121 characters) and `packages/kernel/authority/contract.ts:283` (123 characters) slightly pass it as well.
- **Evidence:** `awk 'length($0)>120'` on the changed files, ignoring citation lines.
- **Source broken:** `vg78jc` (one formatter; `biome.json` `lineWidth: 120`).

### V5 (standard): the refusal case for a malformed fiscal year cites nothing

- **Where:** `packages/kernel/instance/test/workers/instance.cases.ts:560`.
- **What is wrong:** The case proving `arguments_malformed` and `fiscal_year_malformed`, through the door and through `call`, has no citation above it. Every other new fiscal-year case cites `xsghym`. The contract's promise for that refusal sits on the `setTeamFiscalYear` item, which cites `xsghym`. If the case proves only the technical refusal codes, that is acceptable, but then the neighbouring case "a first day of 02-29 is taken" (`:597`) cites `xsghym` for the same technical check.
- **Evidence:** Lines 558-560.
- **Source broken:** `c5whws` (a test's citation sits above it), and consistency with `jjnbmj`.

## Not findings (checked)

- **Workers safety:** No module state was added. `contributeReader` and `teamFiscalYearReader` close over the hold only and read the store at every call. Every handler is awaited by ops. `checkFiscalYear` uses `Date.UTC` for arithmetic only, not the clock.
- **Words as codes:** Every refusal is a code, and there are no exceptions on input.
- **Old material:** No old ids, old comments, TODOs or foreign SQL. The SQL names only instance's own table, through `sql` and the store handle.
- **Edge cases tested:**
  - Values are checked after admission, and the refused-before-checked case covers it.
  - The rung is `reasoned` (`bw2r6f`).
  - The purge exemption is tested.
  - The reader's freshness after a restart is tested.
  - Withdrawal by `null` is tested.
- **The contribute reader's callers:** Tested for an administrator, a holder, a non-holder, a bare interface caller, an assistant acting for a holder, the team AI, the scheduler, the operator and a stranger. It is also tested across a capability grant, a withdrawal, a deactivation and a reactivation.
