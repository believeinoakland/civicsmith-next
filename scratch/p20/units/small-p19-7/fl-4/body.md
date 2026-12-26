Whether an adjustment goes with an amount that counts is judged in one place, `adjustedCounts` of `substrate/money-sums`, and `substrate/analysis` asks it in place of its own copy (BUILDERS.md, rule 12). It is the unit claude/fl-4, for a flaw met while building.

## What it does

- **`substrate/money-sums`**: `adjustedCounts`, with `AdjustedReader`, takes a fact and how the asker reads others, and answers the facts by which the amount it adjusts counts, or `null` where that amount doesn't. The code is in `src/adjusted.ts`; the sums of this package ask it too, and answer as before.
- **`substrate/analysis`**: `moneyCounted` asks it, and its own recursion is gone. A calculation's answer changes in three places, each of them a promise its contract made already and the code didn't keep:
  - An adjustment of a withdrawn fact counts where another state of that fact's figure gives the same amount and counts. It was left out.
  - Where the input names that withdrawn fact too, which of the states that are left counts is settled first: the calculation waits, or the adjustment goes by what was chosen. The withdrawn fact stays counted apart, with no other state in its place.
  - A calculation waits (`one_or_two_unsaid`) where an amount that a named adjustment adjusts, and that the input doesn't name, may be one payment with one that it does name. It was computed.

What is owed: `docs/engineering/slices/port/owed/fl-4.md`. It lists nothing for others.

## How it was checked

- `pnpm check` of both packages passed on the branch. After `main` was merged in, at 803 and without conflict, `pnpm check` of `substrate/analysis`, which both sides changed, passed again. `ci` runs the rest.
- Another worker read the unit blind against its contracts. Its three findings are mended. Those mends had no second blind reading; whoever landed the branch read them.
- Three new cases in `figures.cases.ts` of `substrate/analysis`, one for each broken promise. The last two were not run against the code before the mend.

## Contract changes, and who must act

- `substrate/money-sums`: new `adjustedCounts` and `AdjustedReader`. Nobody else must act: `substrate/analysis` takes them up here.
- `substrate/analysis`: the rule on which figures a calculation counts names their holder, and promises the same. Nobody must act.

`canon merged --dry-run` raises no notice.

## Technical decisions, for harvest map §6

**One holder of whether an adjustment counts** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) The rule is held by `substrate/money-sums`, and not by `substrate/money` as the notice `nhxxe6ccj` proposed. *Tradeoff:* `substrate/analysis` depends on one package more. (2) `adjustedCounts` answers the facts by which an adjustment counts, and not yes or no, since a calculation tells which facts it rests on that its input doesn't name. (3) Which state of a figure counts stays the asker's to settle, while the function runs; it may ask the function again meanwhile. *Tradeoff:* the asker must keep what it has settled, but each package keeps its own way of choosing. (4) In a calculation a withdrawn fact that is named counts nothing and is told as withdrawn, though another source still gives that payment; an adjustment of it is judged by the states that are left. *Tradeoff:* by its code (read, not run) a sum of money counts the state that is left there, so the two differ on the payment itself, and agree on the adjustment. (5) Facts that the input names and that may be one payment are waited for even where both are left out. *Tradeoff:* a member may be asked something the result doesn't turn on; a sum of money doesn't ask there.

## Left open

Nothing. No question was raised for Bob.

Known faults of what this branch adds: none.

## Notices

Closed by this pull request: `nhxxe6ccj`, on `substrate/money-sums`.

Met by this pull request too: `nn8nc0t8q`, on `substrate/analysis`: a calculation now waits where the notice shows it computing. The unit's instructions name only `nhxxe6ccj` to be closed, so closing this one is left to the coordinator.

`canon notices --below` names no other for the two packages.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
