# Account: `substrate/money` (branch claude/p14-money, commit e2212bab, not pushed, no pull request)

All six items are done. `pnpm check` on money, edge/words, slice/contradiction and slice/inquiry: 144 tasks passed, 0 failed. After it Biome re-indented one test file of money (`test/workers/start.cases.ts`, white space alone), and nothing was run again: `ci` will run money's tests once more. Every package that depends on money type-checks. `contract.ts` is 90,862 bytes.

## Contract changes
`canon merged --dry-run`: no notice would be raised; "Must act" says none, since all users type-check as they are.
1. `Noticed.version`, `Noticed.found`: read from the result's row; `null` for an amount check.
2. `acceptMoneyProposal` without `ContactInText`. A proposed fact has a judge of its own (`judgeProposed`), which shares the judging of the amount and of the passage with `recordFact`'s, in the same order. Its type can't answer a party's refusal. `recordFact` keeps every refusal.
3. New types: `PassageAsked`, `PeriodAsked`, `PartyAsked`, `BuysAsked`, `SourceAsked`, `CitesAsked`, `PopulationAsked`, `ConditionAsked`, `ParameterAsked`; `writeFactsFromTable` takes `BoundRow`; the inquiry is `string | null`. The parsers are as they were. `ui/find` needed no mend.
4. New look `factLabelsOf` (`money_fact_labels`), with `FactLabel` and `SideLabel`.
5. New `factsChangedAfter`, with `FactChanged` and `FactPosition`.

## Other packages touched
- `edge/words`: `FactChanged` listed in `test/unmet-types.ts` as told between packages.
- `slice/contradiction`, `slice/inquiry`: the test helper `PARA` was typed `JsonValue`, which is not an extent; one line each.
No change to tools/workers-test.

## A fault met and mended
A detector's result held undetermined because no fiscal year was stated stayed undetermined after the year was: the same facts give the same key, and the run left a held row alone. It is now held anew when it is settled (or the other way round), with its own `found`. A test proves it.

## Notices
None is open on money, so none was taken. Because two test helpers were touched, the pull request must name those on slice/contradiction (n0febwv3y) and slice/inquiry (nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae): only a line of a test helper changed there, none of what they are about. The command also lists notices on packages beneath these; none is on an item this unit changed.

## Technical decisions, each with its tradeoff
- The feed has no table: two columns on the fact's row (migration step 3) hold its positions. They travel in an export and need no rebuild wired in `app/plane`. An older copy's facts are placed when the step runs over the rows put back. Tradeoff: the step reads the withdrawals too, so their table is declared first. The step was tested on a store of the old shape, not through `slice/restore`.
- A position is the clock's milliseconds times 1,000, or the last plus one. Tradeoff: past 1,000 in one millisecond it would run ahead of the clock; a call writes at most 500. Facts held before are numbered from 1 in the order of what was done.
- The feed's limit counts to 500, and one below 1 gives an empty page, not a refusal, since it has no codes.
- `SideLabel` gives the entity, else the fund, else the account; else the words, else the identifier. Tradeoff: words written beside a named entity are not in the short name; `readFact` has them.
- `PassageAsked.extent` is the grammar's own type, not any JSON. Tradeoff: a caller that holds an extent as loose JSON must type it (the two helpers above).
- Closed lists (kind, precision, a population's subject) are typed `string`, as `recordFact` already had them: the op judges them.
- `acceptMoneyProposal` still lists other codes that no proposed fact can meet (`LineUnknown`, `ConcernsObligation` and the like); only `ContactInText` was asked for.

## Left for others (docs/engineering/slices/port/owed/money.md)
- `ui/find` uses `factLabelsOf`; `slice/contradiction` reads `factsChangedAfter`; `slice/understanding` uses `version` and `found`.
- Money is not told when a fiscal year is stated, so an undetermined result waits for the next run, which comes with the next change in money. Stated under "Owes": mending it needs a signal from `kernel/instance` and the profiles, or a run on a clock. Whoever lands this should decide whether it is a fault to mend now.

## Questions for Bob
None.
