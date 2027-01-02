# Obligations: a source asked on each day that counts, what is still to come meets nothing yet, and a change stays when only its source's paper goes

## What was decided

- **1273. What met a duty counts only once its day has come.** Until then the duty stands as without it: "Not due yet", or "Overdue". Where it may have happened and that can't be told (a month still running), it is "Not due yet" until it is due, and undetermined after that (`match_unsure`). The match is kept and shown all the while, headed "Matched to" and not "What met it". One that a later match corrected doesn't come back. A calculation counts by the same rule, and one that meets the duty counts while the match is still to come. The relationship "was met by" holds from that day too.
- **A payment met a duty only where every figure of it stands and says that the money went:** not withdrawn, actual, and paid or collected. Else it isn't known, once the duty was due. A member said that it was paid, and the figure doesn't deny it, so the duty never reads as though nothing had been said. `matchOccurrence` refuses nothing new, since a figure can be withdrawn after the match.
- **Over several days a source was in force, or wasn't, only where it is so on each.** It is asked on the first, the last and each day between on which `inForceTurns` says that its answer may turn. What the answers rest on is named for each of them. The last day of a source that ended is found by the same days, and so are the duties that bind a person in a given month.
- **A recorded change goes with a document only where its state, or its day, was read there.** What its source was read to say is kept in a table of its own (`source_said`) and goes alone; the change stays in its place, so nobody is noticed of one lapse twice. Whoever saw the document keeps their "Overdue" too, with their own reading of the law beside it.
- **That nothing is owed is told to each by the documents that they have it by.** Readers who have it by another document get a row of their own, a second later, so the expunging of one paper takes it from its own readers alone.

- **Why it changed is told truly.** Where a figure that paid a duty is withdrawn, or the day of what met it becomes unsure, the change to "undetermined" says that what it rests on changed, and not that somebody matched something.
- **What a duty left undetermined by a figure rests on names each figure that may count,** since the occurrence doesn't say which did. The page says of a calculation of days not over that it hasn't met the duty so far, and not that it doesn't say whether it is enough.

## Stored projects

`source_said` is a new table with its own first step. Rows recorded before it hold the answer in their derivation, and are read and expunged as they were.

A duty adopted from an expunged text was noticed again, because its changes were written anew at the end of the order. For changes recorded from now on this no longer happens; rows from before are still written anew.

## Tests

New: `force-days`, `ahead` and `source-said` in `substrate/obligations`, `matched-to` in `ui/subjects`. Changed: three cases of `occurrences.cases.ts` matched an event after the instant asked, and now ask later; one of `parted.cases.ts` waits the second for the second row.

## Raised, not mended here

- `n6hv17szk` (`substrate/obligations`, `occurrenceAt`): part (2) of `nyrzdebv5`, which waits for `claude/ui-action`.
- `nzffn05w9` (`substrate/analysis`, `TargetReading`): a figure is judged against a limit that another rule displaced.

## For the canon

The texts for `nee22w`, `kqg8pf` and `rqr2w3` stand in `docs/engineering/slices/port/owed/b17-obligations.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
