# left.md: w14-action-dates, after writer 1 of 2 (26 December 2026)

Built and pushed on claude/w14-action-dates (from origin/claude/w14-action-keeping at 255a7e1c5, main 848 merged in).
Bound in contract.ts: ACTION_DATES_PACKAGE, CLOCK_ID, startActionDates; judgeClockBasis, stateClock, settleClock, clocks,
clocksProposed, remindMe, deadlinesFile; recordSent, recordReceived; readAction, actions, actionsAtAGlance, actionHistory,
actionWhole, clockOf, courseOf; and registerReplyFollower (its comment and ReplyFollower's mended: nzg03wq9j).
STILL DECLARED, part 2: ACTION_DATES_READINGS, actionDatesRebuild; beforeStarting; ACTION_WORK, askAboutAction,
proposeForAction, openActionProposals, acceptForAction, setActionProposalAside; expungeFromAction, datesExpungedUnderHold;
ACTION_DATES_ITEMS; recordSentFor, takeReminder, datesChangedAfter; registerOutwardActSource; outwardActs, openRequestsFor,
actionReader, actionDeadlines, markableActions, datesResting; the consumer `action-dates` (ActionDatesConsumer).

## Where things are (packages/slice/action-dates/src)
- state.ts: head = table of which place answers each fact; State, actRefused (who may act), positions. Its handle is State.
- tables.ts: storage for ALL parts. clock, deed (as_what/day/wrote), words (act, slot), taken, under_hold travel;
  reminder, proposal, kept never; feed is derived from deed (rebuild it, position in kept 'position', as the keeper does).
  proposal and taken are laid out for you and used by nothing yet: change them freely, nothing has landed.
- write.ts: `stateIn(state, tx, ctx, {action, entry, states, from})` writes a date for every way in: acceptForAction passes
  from "machine"/"member"; `did(...)` is the one line of history and feed (by null = the system, for date_passed, with day =
  the latest day told; that line is the mark that it was told). `wordsRefused` judges a text.
- letters.ts: `sentIn(state, tx, ctx, states)` is recordSentFor but for its answer (entry id).
- stands.ts: READS = the table of how a date stands; dueOf; daysDue. reminders.ts: table, reminderOf, askReminder, endReminders.
- teller.ts: teller(eyes, date) for toldBy, the Noticed item and holdsDay. startedBy takes its instant to the second (toSecond).
- shown.ts: readingOf, clockHeld, clockShown, stepOn (the step's own day), takenBack. eyes.ts: what a call sees; make a new
  Eyes inside a transaction. proposed.ts: ruleDates(eyes, kind, to, from) serves beforeStarting with `countedFrom`.
- page.ts: actionWhole, disclosed(state, ctx, discloses) for beforeStarting; everyAction, for the readers.

## What the next must know
- slice/action and slice/litigation-holds had no code: the cases run over test/workers/stand-in/{action,litigation-holds}.ts,
  put in their place by test/stand-in.ts. When both branches are written: merge them in, delete test/stand-in.ts and
  test/workers/stand-in/, the devDependency esbuild, "stand-in/*.ts" in test/workers/tsconfig.json; make each test/*.test.ts
  the usual `workersSuite(new URL(...))`; start both for real in test/workers/world.ts. `citesOf` in dates.cases.ts then
  becomes changeAction's `law_cited`. If letters are stated more strictly by the real entryIn, mend `letter`/`reply`.
- test/shapes.test.ts (tools/workers-test README) is owed: eight reads admit the assistant. It imports contract.ts in plain
  Node, which fails while slice/action only declares what src imports. Samples: clocks.stands etc. are closed words.
- origin/claude/w14-action-keeping is written since (4edc03e6b, with app/plane and words): merge it first. Its startup
  differs little; my world.ts starts the keeper itself.
- sql`` takes no statement inside a statement. A run of the tests takes 12 s a file; run one file at a time, memory is short.
- Whoever gives CustodyReader in world.ts: a stand-in names ann as administrator.
- actRefused order: session, capability, sight, position. Codes and facts: `inField(field, {size, bound})`.
- Reminder of an unseen action is only hidden while unseen (read each time); its item must ask sightOf for its member.
- `clockShown.toldBy` is worked out for one page at a time; startedBy is a promise, so never within a transaction.
- Case (d), the one that crosses the four, is not written: it waits for claude/w14-action and claude/w14-litigation-holds.
- app/plane, edge/words, ui/find untouched. New codes to word: basis_malformed, law_missing, day_not_of_law (has words),
  clock_settled, clock_unknown, proposal_unknown, and ClockStands, Disclosure, OwedBy.

## Contract changes (users): none in shape; two comments (ReplyFollower, registerReplyFollower) -> none must act.
package.json and tsconfig gained found/passages (an extent is judged by readExtent).
## Notices: nzg03wq9j mended; nhd415jyb asks nothing here (close both with the pull request); on slice/action nk3xv3mer and
na19nd85d are met here with tests; n6bf59vwn (outwardActs) and this package's part of n90awym4h are part 2's.
## Decisions with tradeoffs and contract gaps: docs/engineering/slices/port/owed/w14-action-dates.md (both headings).
## Questions for Bob: none.
