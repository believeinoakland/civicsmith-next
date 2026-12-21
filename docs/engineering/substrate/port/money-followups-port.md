# `substrate/money`: follow-ups after the first port (harvest map §6 item 296)

Branch `claude/sub-l2-money`, commit `902dfa4`. Four changes the coordinator decided under Bob's delegation. Each has workerd (or, for traverse, Node) cases that fail without it. This was checked by putting each changed `src/` file back to its earlier version and seeing its cases fail.

## What was done

1. **Row sight** (`src/start.ts`). Money's row resolver for `MNY` ids is now `(id, ctx) => seenRow(state, ctx, id) !== null`. A fact resolves through `kernel/record` only for a call that may see the root document it rests on, judged by `heldAndVisible` on money's hold, a restriction included. A table fact resolves only when the binding resolver answers its binding seen. This is the first port's rejected V2.
2. **Fiscal labels** (`src/period.ts`, canon `xsghym`). A label that names a body is placed by that body's fiscal year in the profiles (its own entry, else `*`), whatever the team states. A label that names no body (`fiscal.body: null`) is placed by the team's own statement. With no statement it is placed by the team's jurisdiction: its `*` year, else the one year its profiles hold or all agree on. It is refused (`period_malformed`) where they hold none or hold years that differ.
3. **Reconcile** (`src/sums.ts`, canon `08rvry`). When figures differ beyond the coarser one's precision, the result names `amount` if both are stated at the same precision, otherwise `rounding`.
4. **Direction**. traverse's `Hop` gains `forward: boolean` (`src/paths.ts`). `authorityChain` now walks one level at a time, through one-hop walks, and follows only hops that go against `authorizes` (from the event authorized to the one authorizing it). It keeps the walk's bounds itself: `DEPTH_DEFAULT` levels, `NODES_MAX` nodes, and hubs and fan-out as each walk reports them. Change orders (`eventsRelated`) take only events that amend the award, never one the award amends.

## Tests
- Kept: all existing cases. One expectation changed as the task asked: Harbor's FY2026 stays July to June after the team states a January year. That assertion moved out of the period case into a new fiscal case. The period case was renamed to drop "or by the team's own statement". No assertion was weakened.
- Added, money (workerd, 5): row sight through `heldAndVisible` (restricted document, a fact resting on it, table binding); fiscal labels (body vs team statement, no body by the jurisdiction's year, refused with no year, refused with two differing years); `amount` vs `rounding`; chain of authority direction (sideways and downward events left out, a 9-link chain cut at `depth` after 8 hops); change orders by direction.
- Added, traverse (Node, 1): each hop's `forward`, both ways. The hop shape in the existing deepEqual now carries `forward: true`.
- Counts: money 73 pass (5 new cases), traverse 36 pass (1 new), ties 55 and time 82 pass. `typecheck test --filter=...@civicsmith/substrate-money --filter=...@civicsmith/substrate-traverse`: 44 tasks succeeded. Biome is clean.
- Support: `world` takes `profile`, which changes the town's profile for a case. `tools/workers-test` was not extended.
- Old tests on old code: none were ported in this change, so none needed to be shown passing there. The old `reconcile` (`bio-plane/src/money/index.mjs:930`) already split `amount` from `rounding` by precision class.

## Contract changes (for notices)
- `substrate/traverse` `Hop`: adds `readonly forward: boolean` (additive). It is used by money (`src/flows.ts`), ties and time, whose suites pass. A deepEqual of a whole `Hop` in a user's test would now need the field; none failed.
- `substrate/money` `AccountingPeriod.fiscal.body`: `EntityId` becomes `EntityId | null` (a label naming no body). No other package uses it.
- `substrate/money` `ReconcileDimension`: adds `"amount"`. No other package uses it.
- Docs changed: `TeamFiscalYearReader`, `AccountingPeriod`, `recordFact`, `ReconcileDimension`, `Reconciled`, `authorityChain` (the "until they do" caveat is removed), and traverse's `Hop`.

## Notices taken
- `nst68pgv1` (08rvry) and `njpwj1thr` (xsghym), both on `bb0wwv`. They are taken in this change; the coordinator closes them.

## Decisions (technical)
- **"Same precision"** means equally wide intervals, from `found/calc`'s `figureReading`, with an approximate figure read as rounded. Tradeoff: this is finer than the old code's precision class, so "$2.1 million" against "$2 million" is `rounding`. Two ranges of equal width count as the same precision.
- **A label naming no body, with no statement**: the `*` year, else a single year or years that agree. Tradeoff: a profile with bodies on different years refuses rather than guessing between them.
- **Chain of authority walked one hop at a time**, not as one deep walk with a filter. A single walk keeps only the first-reached path into each node, so a wrong-way path could hide a right-way one. The cost is one walk per node; the bounds stay those of traverse.
- **`forward`** is named as a boolean on `Hop`, rather than a two-word code.

## Questions
- None for Bob. Technical, `08rvry`: should a range against a single figure of equal width count as "the same precision"? Recommendation: yes, as implemented, since the canon speaks of precision, not of form.

## Fixes (from the blind verification, `money-followups-verify.md`)
- **V1, fixed.** `rowFact` (`src/record.ts`) now gives a bound row's fiscal label `body: null`: a period column names no body, so the label is placed by the team's statement, else its jurisdiction's, whoever pays (canon `xsghym`). New workerd case: a Town-paid and an Acme-paid row both take July to June, then January to December after the team states a January year.
- **V2, fixed.** `samePrecision` (`src/sums.ts`) first asks that both figures are stated alike (`exact`, `rounded`, `approximate`, `range`), then that their widths match; approximate against rounded, or a range against a single figure, now name `rounding` (canon `08rvry`; the old code's precision class agrees). This reverses the earlier decision that a range of equal width counts as the same precision. New case: the verifier's three pairs.
- **V3, fixed.** `chainOf` (`src/flows.ts`) reports a hub as `hub`, and a fan-out truncation as `fanout`. Contract change: `AuthorityChain.chains[].cut` gains `"hub"`. New case: an appropriation authorizing 1,001 events is cut `hub`.
- **V4, fixed.** `chainOf` now walks on past a hub or fan-out cut, as traverse does; only `NODES_MAX` and `DEPTH_DEFAULT` stop it. Where several bounds met it, the answer names the first of `nodes`, `fanout`, `hub`, `depth`. The hub case also checks the two levels above the hub's sibling are kept.
- **V5, rejected as a code fix; question raised.** Money cannot know which profile is the team's own: `kernel/instance` names chosen profiles, not the team's own jurisdiction, and `MoneyStart` is given only the combined view. Refusing where bodies' years differ is the safe reading (never placing a label by a guess). Placing it as canon says needs `kernel/instance` (and so `MoneyStart`) to name the team's own jurisdiction, a contract change outside this package. The `*` and agreeing-years paths now have a case.
- **V6, fixed.** New cases: a named body takes its own year among several (Port in October, Town in July), before and after a team statement; a body with no profile year is refused even while the team states one; and, with no statement, the `*` year and agreeing years place a bodiless label.
- **V7, fixed.** New cases for the hub mapping, the walk going on past a cut, and the `NODES_MAX` cut (999 awards with 5 adoptions each: cut `nodes`, exactly `NODES_MAX` hops). The `fanout` mapping has no case: time's `authorizes` hub bound (1,000) equals `FANOUT_MAX`, so with one kind and one owner the read answers a hub before any fan-out cut; the mapping stays for traverse's `Truncation`.
- **V8, fixed.** `recordFact`'s doc (`contract.ts`), `readPeriod`'s doc (`src/period.ts`) and `rowFact`'s doc rewrapped to 120 columns.

Contract change: `AuthorityChain.chains[].cut` adds `"hub"`; no other package's contract uses `AuthorityChain`. Checks: money 79 pass (6 new cases); `typecheck test --filter=...@civicsmith/substrate-money` 34 tasks succeed; Biome clean.
