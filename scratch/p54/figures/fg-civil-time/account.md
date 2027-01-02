# fg-civil-time: account

Done and committed on `claude/fg-civil-time` (38c02b20c, on origin/main b44ff1def), not pushed. The worktree is /home/user/fg-civil-time.
`pnpm check` of the three packages passes, `biome check` is clean, the key lists are current. The tests of edge/words ran in it.

## What was done
- found/civil-time (src/periods.ts, new; additions to contract.ts):
  - `civilPeriod({date, unit, jurisdiction})`: the day, week, calendar month, calendar quarter or year that holds a date. A date may be a bare `YYYY-MM-DD`. A date that may lie in several is undetermined, with the first and last as `candidates`. The jurisdiction is needed for a week only.
  - `namedPeriod(start, end)`: refused `range_inverted` or `date_invalid`.
  - `comparePeriods(a, b)` -> `{within, same, overlapping}`, each "yes", "no" or undetermined (compare with `=== "yes"`: an undetermined answer is truthy). `within` is true of equal periods; `overlapping` is of unequal ones, containment included (`avgcqd`). It takes a date-time, a bare day, or `{start, end}` (so a `CivilPeriod` or a `FiscalPeriod`).
  - `civilPeriodUnits`: the order from fine to coarse, without `named`.
  - Types `CivilPeriod`, `CivilPeriodUnit` (day, week, month, quarter, year, fiscal_year, named), `CivilPeriodQuery`, `CivilPeriodTrace`, `PeriodGiven`, `PeriodsCompared`.
  - Reasons: `spans_periods`, `period_imprecise`, `week_start_withheld`, `week_start_absent`.
- found/jurisdictions: the section `week_start` `{day, citation, status, basis}` (validated, combined and withheld as `weekend` is), with `week_start_invalid` and the conflict `week_start`. The test profile begins its week on Monday.
- edge/words: the reasons' words, and the vocabulary `civil-time.period-unit` for the units.
- Tests: test/periods.test.ts (5); rows for `week_start` in the tables of time-law.test.ts; its name in the lists of test/support.ts.

## Contract changes and their users
- `ReasonCode` (edge/words, brought into step here); `ConflictCode`, `ProfileFaultCode` (no user). The rest is new. `canon merged --dry-run`: the merge would raise no contract notice. "Must act" is `none` for both.

## No source found
- The profile of Oakland and its county has no `week_start`. Two web searches showed no law that names the day. By their results (the sources themselves weren't opened), Gov. Code § 6805 says seven consecutive days, and Labor Code § 500 the same day each week. A week there is undetermined, `week_start_absent`, until a source is found.

## Notices
- found/jurisdictions has one open: `nq4sp2nja` (`3gq50j`, register files of different periods). Read: it asks nothing of this package's code. Whoever lands this closes it: `canon notices-done nq4sp2nja --by <number>`.
- `canon notices --below` lists others on packages that this unit doesn't change; they aren't this unit's.

## Technical decisions
- `fiscalPeriod` and `civilPeriod` share one reading of a date's days (`daysHeld`). `fiscalPeriod`'s item is unchanged and its tests pass.
- A period with no zone is read in the other's; two days of two zones are compared by their instants, so they overlap and aren't the same. Tradeoff: figures for "2026" stated in two zones aren't "same". Give `{start, end}` to compare by days alone.
- An uncertain, approximate, unspecified or seasonal EDTF value lies somewhere within its bounds, so it is never "same" for certain, but may be "within". Tradeoff: "2026-03?" against March is undetermined, never equal.
- An interval with one uncertain end is loose at both, since the band's qualifiers are for the whole: more is undetermined than need be, never less.
- A quarter is the calendar's. A body's fiscal quarter is given by its two days.
- The units have a vocabulary of their own, since `day` in `civil-time` says "to the day".

## For the canon (in the unit's page)
- `cgwq62` could name the day a week begins on. No sentence of `nj9e72` is untrue by this alone.

## Questions for Bob
None.

## Names
As the task gives them (`CivilPeriod`, `CivilPeriodUnit`).
