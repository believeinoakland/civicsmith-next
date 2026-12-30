# `substrate/money`: blind verification of the follow-ups (harvest map §6 item 296)

Branch `claude/sub-l2-money`, change `902dfa4` (with the folds in `16c2c35`). Checked against canon `xsghym`, `08rvry`, `m6svhy`, `p80hn5`, `g2kmmr`, `bh5774`, `fhgtbq`, `2t9rhc`, `vg7kd8`, `hbjsae`, the contracts of money, `kernel/record` (`RowResolver`) and `substrate/traverse` (`Hop`, `Walked`), and the four standards groups.

## Checks

- `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-money`: 34 tasks succeed. With `--filter=...@civicsmith/substrate-traverse`: 44 succeed (traverse 36, ties 55, time 82, money 73 pass, none fail).
- `pnpm exec biome check packages/substrate/money` and `packages/substrate/traverse`: clean.
- Probes: workerd cases in `/tmp/claude-0/s/637556212764/scratchpad/money-followups/` (`probe.cases.ts`, `probe2.cases.ts`), run from the package's folder.

What the probes show is correct: a named body takes its own profile year among several (Port in October, Town in July), even with a team statement. A named body with no profile year is refused even when the team states a year. A label naming no body takes the team's statement. A restricted root document, and a fact resting on one, do not resolve for a member who cannot see them. A table fact resolves only while its binding resolver answers it seen. A chain of authority with two authorizing events and a cycle lists each upward hop once. Change orders take only events that amend the award.

## Findings

### V1: defect. A table row's fiscal label is put down to its payer, so the team's statement never places it
- **Where:** `packages/substrate/money/src/record.ts:215` (`fiscal: { label: value, body: payer }`), read by `src/period.ts:112-124`.
- **What is wrong:** a bound table's period column such as `FY2026` names no body. `rowFact` still gives it the payer as its body. Since the change, a label that names a body is placed only by that body's profile year. So for table rows, (a) a team's own statement is never used, and (b) a row whose payer has no year in the profiles (a vendor, a foundation, a refund to the town) is refused `period_malformed`. Before this change, the team's statement placed such a row.
- **Evidence:** `probe2.cases.ts`. With Harbor's profile and a January year stated by the team, the row paid by the Town is placed `2025-07-01/2026-06-30` (the Town's year, not the team's). The row paid by Acme Paving is `{"row":"4","refused":"period_malformed"}` both before and after the statement.
- **Breaks:** `xsghym` ("The team's statement places a fiscal label that names no body; a withdrawn or unstated fiscal year leaves such a label to the profile of the team's own jurisdiction"). It also breaks the `writeFactsFromTable` and `AccountingPeriod` docs, which say a label naming no body is placed by the team's statement.

### V2: defect. "Same precision" is judged by interval width alone, so differently stated precisions are named `amount`
- **Where:** `packages/substrate/money/src/sums.ts:102-107` (`samePrecision`), used at `sums.ts:132` after `loose` turns an approximate figure into a rounded one.
- **What is wrong:** `08rvry` names `rounding` "only where the two readings are stated at different precisions". `found/calc` states a figure's precision as `exact | rounded | approximate | range`. The code compares only the widths of the two intervals. So an approximate figure against a rounded one, or a range against a single figure, counts as "the same precision" whenever the widths happen to match, and the result is named `amount`.
- **Evidence:** `probe.cases.ts` P3. `about $2 million` against `$4 million` gives `amount`. `about $2 million` against `about $4 million` gives `amount`. `$1-2 million` against `$5 million` gives `amount`. Each of the first and third pairs is stated at different precisions. The port report raises only the range case, as a question. The approximate case is neither raised nor tested.
- **Breaks:** `08rvry`, and the contract's `ReconcileDimension` / `reconcile` docs ("`rounding` where two stated at different precisions differ beyond the coarser one's").

### V3: defect. A hub met by the chain of authority is reported as a `fanout` cut
- **Where:** `packages/substrate/money/src/flows.ts:187`.
- **What is wrong:** `cutOf(found)` is true when the walk met a hub (`found.hubs.length > 0`) even though nothing was truncated. The code then sets `cut = "fanout"`. Traverse keeps the two apart: a hub is a node "too common to walk" (`HubMet`, canon `n3kccs`), and `fanout` is a truncation past `FANOUT_MAX` (`Truncation`). An event that authorizes many others, such as an appropriation, is answered as cut by fan-out when the real reason is that it is a hub. The earlier code did not report hubs at all.
- **Evidence:** code reading of `flows.ts:109` and `:187`, and `packages/substrate/traverse/src/walk.ts:127,171-176`. No case covers it (see V7).
- **Breaks:** `AuthorityChain`'s promise ("A walk cut by a bound says which"), and `2t9rhc` / `n3kccs`, which name the bounds.

### V4: gap. The chain of authority stops at the first cut and drops the branches it has not yet walked
- **Where:** `packages/substrate/money/src/flows.ts:185-208` (the `break` at `:206` and the loop condition `cut === null` at `:181`).
- **What is wrong:** the doc says "the walk's own bounds are kept here". Traverse records a fan-out cut and goes on expanding the other nodes and levels; only `nodes` stops it. `chainOf` stops at the first fan-out or hub. Upward hops from the other nodes at the same level, and from every level above, are left out even though no bound covers them. The answer is marked cut, so nothing is shown as complete, but less is answered than traverse's bounds allow.
- **Evidence:** code reading. Compare `traverse/src/walk.ts:120-158`, where the loop goes on after `cut.push`.
- **Breaks:** the `chainOf` doc comment (`flows.ts:156-161`), and `2t9rhc` as traverse applies it.

### V5: gap. "The profile of the team's own jurisdiction" is guessed from the combined view
- **Where:** `packages/substrate/money/src/period.ts:56-63` (`jurisdictionYear`).
- **What is wrong:** with no team statement, a label naming no body is placed by the `*` year. Failing that, it takes the one year the combined profiles hold, or a year they all agree on. A team that chooses its city's and its state's profiles (`kernel/instance` `chooseProfiles`), whose fiscal years differ, has every bodiless label refused. Canon instead places such a label by the profile of the team's own jurisdiction. Money is not given which profile or body is the team's own, so it cannot follow the canon here. It needs a decision: either `MoneyStart` gives money the team's own jurisdiction, or the canon accepts the refusal. The paths that accept a label are not tested: the `*` year, and several years that agree (see V6).
- **Breaks:** `xsghym` ("leaves such a label to the profile of the team's own jurisdiction").

### V6: gap. The fiscal-label cases miss the behaviour the change introduced
- **Where:** `packages/substrate/money/test/workers/facts.cases.ts:189-240`.
- **What is wrong:** no case shows a label naming a body that has no profile year being refused while the team states a year. That is the core of the change: before it, the team's statement placed such a label. Harbor's profile holds one year, so no case shows a named body taking its own entry over another body's (Port in October against Town in July). A regression that placed every named body by the jurisdiction's single year would pass. The `*` path and the several-agreeing-years path of `jurisdictionYear` are also untested. Probes P1 and P2 show the code behaves correctly today.
- **Breaks:** `sb2bzx` (`2nzkzj`, `gjgwft`), and the task's "each with workerd cases that fail without it".

### V7: gap. The new `chainOf` bounds are tested only for depth
- **Where:** `packages/substrate/money/test/workers/flows.cases.ts:114-153`. Code at `src/flows.ts:185-203`.
- **What is wrong:** `chainOf` now carries the walk's bounds itself. Only `depth` is exercised (a 9-hop chain). No case covers the `fanout` mapping, the hub mapping (V3), the `NODES_MAX` cut, or the early stop (V4).
- **Breaks:** `sb2bzx` (`2nzkzj`), and the contract's "A walk cut by a bound says which".

### V8: standard. Doc comments not rewrapped to the line width
- **Where:** `packages/substrate/money/contract.ts:488-489` (`recordFact`'s doc, one line of 193 characters), and `packages/substrate/money/src/period.ts:82` (122 characters).
- **What is wrong:** an inserted sentence was left on one over-long line, against the 120-column width the formatter sets (`biome.json` `lineWidth: 120`). Biome does not rewrap comments, so the check passes anyway.
- **Breaks:** `vg78jc` (one formatter, its width).

## Notes (no finding)

- A chain of exactly 8 hops answers `cut: "depth"` (probe P5). This matches traverse's own `atDepth`: nodes at the depth are not expanded, and nothing further is said of them. Not a departure.
- Canon `hbjsae` still lists the dimensions as "basis, period or rounding", without `amount`. `08rvry` is newer and lists `amount`. This is a matter for the canon, not the code.
- Workers safety: `chainOf` and `samePrecision` hold no state between requests, and the clock comes through `state.now()`. No lost promises. No old ids, TODOs or foreign SQL were found in the change.
- The traverse `Hop.forward` addition is additive and tested both ways (`traverse/test/walk.test.ts`). A notice is owed to the users of `Hop`.
