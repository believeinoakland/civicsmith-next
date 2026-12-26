# fg-money: account

Branch claude/fg-money (worktree /home/user/fg-money), on claude/fg-money-name (762) with origin/main at 760 merged in. Committed, not pushed. `pnpm check packages/substrate/money` passes; biome is clean on money and money-sums. `qcy604rqg` is answered "As recommended." It lands only with claude/fg-money-sums: money-sums doesn't compile now, by design, and edge/words' tests (they read every contract's codes) can't run before it does. New codes: `not_one_figure`, `same_standing`; that landing runs them.

**Done**
- Moved up by `git mv` and by script, unbound: src/checks, detectors, sums; cut out of money's files into money-sums/src: tables.ts (7 tables), declare.ts (parsers, ops), model-uses.ts, readings.ts, handle.ts, reads.ts (`namedRows`, `summableRun`, `reconcileRun`), events.ts (`eventsConcerning`, `eventsRelated`), citations.ts (`readCites`), resting.ts (`statedBy`). Cases: checks, detectors, sums, acts; support.ts is a copy of money's old world and still starts money alone.
- Left out of the tree, in git at e1002b09c: money's start.ts lines that register the consumer and provide the ten ops; the slot `position` and `contribute` in state.ts; `markDetectorsDue` (gone, `moneyMoved` replaces it); the told codes `check`, `denominator`, `derivation`, `share`, `input_unstated`, `not_a_share`, `output_no_share`.
- New in money: src/standing.ts, src/alike.ts, src/figures.ts, src/together.ts; tables `standing_said`, `same_said`, `same_fact`; four columns on `fact` (migration 4).
- Tests: figures.cases.ts, three cases. A few lines were added to two resting cases, not new ones, for what `factsResting` and `factsOutside` newly tell. The money lane's put-off case was split from the moved schedule cases. `src/together.ts` was tried once by a scratch case that passed and isn't committed: the case that proves it is money-sums'.

**Contract** (88,177 bytes, bound): the paper of 758 word for word, but that `MoneyStart` keeps `scheduler?` and `contribute?` until claude/fg-money-worlds, as fg-money-contracts.md says. Users and who must act: docs/engineering/slices/port/owed/fg-money.md.

**Notices:** none closed. The eighteen of item 714's fold, `nzc6x7mf5` and the later rewordings on `bb0wwv` stand on what money-sums builds. Stale citation titles (`vkn739`, `avgcqd`) are rewritten.

**Technical decisions, each with its tradeoff**
1. What two facts concern tells them apart only where each names an event (or line, or entity) that the other, naming some, doesn't; a subset only states less. A member is asked somewhat oftener, and a payment is not silently counted twice.
2. Identifiers of one space are compared in the space's normal form (`found/id-spaces`, a new dependency); two written in different forms of a space are left open, since only a crosswalk could tell.
3. A fiscal label that isn't placed can't name a period that isn't a year beginning in the label's year or the one before; labels of one body written alike with other numbers are two periods.
4. An older act still holds where a later one that said more was parted: after B=C, then A=B=C, then A and B two, B and C stay one. It follows the algorithm of fg-money-contracts.md.
5. `factsResting` tells also of facts whose standing is their table's, where that passage is in the documents, and of a withdrawn fact whose own standing is; a list may be long for a ledger. `factsOutside` answers `loses` for a fact whose standing's passage goes.
6. "Where that governs", of what was said of two facts: some act on two facts always governs, so each fact from elsewhere that an act names with one that goes is told, unless it is withdrawn.
7. A fact resting on another fact doesn't take that fact's standing, nor its table's: it reads `not_read` until somebody says.
8. `moneyOf`'s position is `start|first id of the figure|id`; a figure stands at its earliest placed state's period.
9. A refusal for a telephone number or an address in a party's words now names the field too, since a standing's words can be refused by the same code.
10. `stringsIn` goes to any depth, as `hypothesisNamed` promises; it stopped at 16.

**For whoever writes money-sums**
- `moneyMoved` moves for the years stated, not for a body that gains an alias by which its label is placed. So it was before, and the contract promises no more; a detector's result left `period_undetermined` for that reason waits for the next movement.
- `dateOf` stands in money's handle.ts for the lane and in checks.ts for the schedule: no contract item gives it.
- `not_a_quantity` stays money's (`recordFact` tells it); fg-money-name.md counts it among those that move.
- `yearsBear` and `yearsRead` are money's now, so `mustRun` and `runDetectors` in detectors.ts name two functions that are gone.

**Possible questions for Bob:** none.
