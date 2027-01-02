# b28-event: what is left (head 1e71d6e80, pushed)
Contracts: substrate/money 99,618 bytes (382 left, 223 of them promised to another unit); money-sums 54,595.
Joined events in money are built (arch-answers.md, 1); commits 51f27d70e and 613feed3c have had no reader yet.

## To run, once, after the reader
packages/substrate/money, substrate/money-sums, slice/projects, ui/subjects, edge/words (`pnpm check`); substrate/obligations too, since it reads `concerns`, `concernsWithdrawn` and `standingFactsOn`, whose answers changed for joined events alone.
Types of everything that uses money are green on the merged tree (229 tasks). 1e71d6e80 adds `undone: []` to four made-up answers of ui/subjects; three of the files are as claude/sm-b28-went has them.
Passed by `pnpm once`: money joined, money-sums joined, projects event-joined. money tying passed before 613feed3c and not since: its shared part moved to test/workers/ties.ts.

## For others
1. **obligations, occurrences.ts:542 `factDate`** (the builder of obligations): where the facts are read by another sight (`by`, the whole record) than the events, `concerns` has events that the reader's own sight isn't told of by a joined id, and `eventOf` of the reader answers them. So the day of a figure kept by a hidden joined event can date a payment for somebody who sees only the other. Mend: skip a target that `factOf(state.money, ctx, fact)`, where it answers, doesn't have in its `concerns`. Read from the code, not tried.
2. **`moneyMoved` and the feed tell nothing of two events being joined or parted**, so a detector's result and a project's amount that held two sources apart stand till a figure next moves. Sums asked for on a page are read afresh. It was so before, of an event withdrawn too. Not raised as a notice: the coordinator's to decide.
3. `factsResting` and `factsOutside` go by ids as kept, under no call's sight; `eventsOutside` was not read for a joined id.
