# Follow-ups 5 and 6: `kernel/instance`'s fiscal year, `kernel/authority`'s contribute reader

Branch `claude/kernel-inst-auth`, 21 December 2026. Mode: REDESIGN (both packages already ported; this changes them).

## What was done

- **Item 5, `kernel/instance`.** The team's own fiscal year is now kept beside its zone (`xsghym`). There is a new append-only table, `team_fiscal_years` (step, start, named_by, by), which purge leaves alone. Its migration is its own step 1, and `INSTANCE_VERSION` is now 1.1.0. `setTeamFiscalYear` is admitted to an administrator's session alone, the same way as `setTeamZone` (`a7dtpp`), and checks its values only after admission. `null` withdraws the team's statement, and then the profile's fiscal year governs. `teamFiscalYearReader` reads the store on every call.
- **Item 6, `kernel/authority`.** `contributeReader(root)` answers `true` exactly when the call comes from an active member's own signed-in session and that member holds contribute. Administrators always hold it. It answers `false` for an assistant, the team AI, the scheduler, the operator, a stranger, and an interface caller with no session (`16bxxq`). It is the same test the ops make (`Authority.session` + `holds`), read from the record on every call.
- **Exact fit, checked.** A scratch type check (not committed) asserted type equality both ways: instance's `TeamFiscalYearReader` against `substrate/money`'s, and authority's `ContributeReader` against money's. Organisations and analysis import money's `ContributeReader`. The check passed. A control assertion, `() => null`, failed as it should. The equality belongs in `app/plane`'s filled-slot test.
- Updated `CLAUDE.md` "The contract" prose in both packages, and `docs/engineering/kernel/CONTRACTS.md`. FOLLOW-UPS.md is left for the coordinator to mark 5 and 6 done.

## Contract items added (no existing item changed)

| Item | Package | Used by |
|---|---|---|
| `StatedFiscalYear`, `TeamFiscalYear`, `FiscalYearMalformed` (types) | kernel/instance | none yet |
| `teamFiscalYear` (op `team_fiscal_year`, look, every class) | kernel/instance | none yet (slices, the settings page) |
| `setTeamFiscalYear` (op `set_team_fiscal_year`, authored, `interface`, reasoned) | kernel/instance | none yet |
| `TeamFiscalYearReader`, `teamFiscalYearReader(root)` | kernel/instance | composition root, for `substrate/money` `MoneyStart.fiscalYear` |
| `ContributeReader`, `contributeReader(root)` | kernel/authority | composition root, for `MoneyStart`, `OrganisationsStart`, `AnalysisStart` `.contribute` |

All of these are additive, so no package's code breaks. No other package's contract or src imports them yet (grep `packages/*/*/contract.ts`, `src`).

## Tests

- **Old tests.** None were ported. The old fiscal-year tests (`bio-plane/test/m/civil-time/recurrence.test.mjs`, R21/R30) test period computation, which is civil-time's and money's job. Only their form check bears on this change: start is `MM-DD`, and `named_by` is `start` or `end`. The two fiscal tests were run on the old code and pass (2/2); their "13-40" case is carried over as a refusal. The old contribute gating lives per op in other modules (`extraction`, `citation`, `member-roster`) and is not this reader's behaviour, so it was dropped.
- **Added, instance: 3 Node assertions, extended in `declaration.test.ts`.** They check the look's classes, the authored op's session-only admission, and the reasoned rung. Six new workerd cases cover:
  - the fiscal year is none until stated, and every class reads it;
  - set, correct, withdraw, and a restart;
  - the reader reads the store fresh on every call;
  - every non-administrator and every other class is refused;
  - `arguments_malformed` and `fiscal_year_malformed`, through the door and through `call`;
  - `02-29` is taken.

  Two existing cases were extended: refused-before-checked now includes `set_team_fiscal_year`, and the purge case now includes the fiscal year. Instance: 38 pass (was 32).
- **Added, authority: two workerd cases.** One checks which callers hold contribute: the founder, a contributor, a publisher without contribute, and the six non-session callers. The other checks fresh reading across a capability change, deactivation (with a context admitted before it), reactivation and withdrawal. Authority: 71 pass (was 69).
- `pnpm turbo run typecheck test` passes with `--filter=@civicsmith/kernel-instance... --filter=@civicsmith/kernel-authority...` (14 tasks) and with the dependents filter `...@civicsmith/kernel-instance ...@civicsmith/kernel-authority` (12 tasks). `biome check` passes on both packages.

## Notices taken

These are the `kernel/ops` changes from merge 064500ea3bc7: `CallContext.source`, `serve` refusing until a source key is registered, and the optional `DoorRequest.source`.
- On vkm3zt: `n9n28d3a7`, `ngef537fc`, `nzagjt3xr`.
- On xr1qja: `ncwg18yf8`, `nknssqfs7`, `ny2f87kp6`.

The sites were read. Neither package builds a `CallContext` (only `admitCaller` makes one), and neither reads `source`. Both workerd harnesses already call `registerSourceKey`. `DoorRequest.source` is optional. So no code change is owed, and the coordinator can close all six with `canon notices-done … --by <pr>`.

## Decisions (technical, the canon leaves them open)

1. **Withdrawal: `setTeamFiscalYear` takes `null` to withdraw the team's statement.** The zone cannot be withdrawn. *Tradeoff:* a team can go back to the profile's reading without stating a copy of it, which would be wrong once the profile is corrected. The cost is one more argument shape. A withdrawal is a row with null columns, so history is kept.
2. **First-day check: the first day is checked as a real day in a leap year, so `02-29` is taken.** This matches `found/jurisdictions`' `isMonthDay` for profiles. *Tradeoff:* one form for team and profile, so readers treat them alike, but a `02-29` start falls back to the readers' handling in common years. The old civil-time regex took `02-30`; that is now refused.
3. **Who may read: `team_fiscal_year` is a look every class may ask, the stranger included, as with `team_zone`.** *Tradeoff:* the team's website can label budgets without a session. The fiscal year is not confidential.
4. **Reader scope: `contributeReader` is specific to contribute, not a reader for any capability.** *Tradeoff:* it is the minimum FOLLOW-UPS 6 asks for. A publish or create-projects reader would be a later additive item.
5. **No capability for machines: the reader answers `false` for every non-session caller, an assistant acting for a contributor included (`16bxxq`).** The old code skipped the check for non-session callers, which admitted them. Money's, organisations' and analysis's switches are a joined participant's act (`tzr9r5`), so a machine never switches.

## Questions

None for Bob. On decision 5, technical: confirm against `86wenk` that an assistant acting for a contributing member must not switch a detector for them. The recommendation is that it must not, as `16bxxq` reads, and the code follows that.

## Fixes

From the blind verifier's findings (`instance-authority-followups-verify.md`).

- **V1, fixed in code; a canon fold is owed.** The finding is real: `y830vm`'s closed list names correcting the zone but not stating the fiscal year, `a7dtpp` is about the zone alone, and `xsghym` does not say who sets it. The `a7dtpp` citations on the fiscal-year sites (contract, the handler, two workerd cases) are dropped. `y830vm` is cited there instead, because it is the entry whose change this code waits on. The administrator-only admission is kept, as FOLLOW-UPS item 5 states it (the founder at setup, an administrator after). The coordinator should fold `y830vm` to list "state the team's fiscal year, which the founder states at setup", and `xsghym` to name who states it. Until then, the code is ahead of the canon.
- **V2, real; a canon fold is owed, so nothing is changed here.** The key list in `CLAUDE.md` is generated from `vkm3zt`'s `implements` links and is never written by hand. The coordinator should fold `vkm3zt` (title and body: "… the team's time zone and fiscal year"; `implements` → `xsghym`), then run `canon package-keys packages/kernel/instance`.
- **V3, fixed.** A new workerd case does this: it binds the 1.0.0 declaration (three tables), writes the team, the profiles and the zone as 1.0.0 wrote them, then reopens the store under 1.1.0. It checks that the fourth table is migrated in, that the fiscal year reads none through the op and the reader, that the team, profiles and zone are kept, and that a fiscal year can then be stated (`h6t7f0`).
- **V4, fixed.** Rewrapped to 120 columns: `kernel/instance` contract head (line 2) and the `FiscalYearMalformed` doc comment, and `kernel/authority`'s `contributeReader` doc comment.
- **V5, fixed.** `xsghym` is now cited above the `arguments_malformed`/`fiscal_year_malformed` case, matching the `02-29` case.

After the fixes, instance has 39 passing tests (was 38) and authority has 71. Typecheck and tests pass (14 tasks), and `biome check` is clean on both packages.
