# 8f008c167 in pull request 1210, read by one who didn't write it (29 December 2026)

**Judgment: harmless, but no mend. The unbroken write is elsewhere, and most of its length is a flaw that 1201 brought to `slice/action-dates`.**

1. **What the test shows is as it was.** Three calls of `rested(state)` (`state.storage.sync()`) and an import. No assertion weakened, dropped or passed over; no timeout raised.
2. **The rests change nothing.** In this package's test world every `done`, `ask`, `refused` and `settle` already begins with `state.storage.sync()` (`apart`, world.ts), and each of the three stands just before such calls, or after one.
3. **Where the write is.** `await w.pass(2 * DAY)`, which isn't made apart, is one unbroken stretch: 64 firings of the scheduler. Measured with the commit in place, on this machine: 17.6 and 20.0 s of the test's 20.5 and 22.9 s. ci's failing run took 52 s for the test; the limit is 30 s for one write. I couldn't read the green run's time (its output files are on a host the network refuses), so that it went green shows only that it stayed under the limit that time.
4. **1201 made each firing three times as dear.** The same test, the same 64 firings:
   - sources as before 1201: 5.6 s (it then fails on what 1201 added, as it must);
   - as they are on main: 17.8 s;
   - as on main, `isOver` never asked in `passing` (src/consumer.ts): 5.7 s.
   `overForAll` works out under two sights whether the law of EVERY open date ended, however far off its day, and `passing` is run some five times a firing. This is with ONE stated date. It is asked of each open date, so it should grow with their number; I didn't measure that.
5. **The better mend is in the code:** ask only of a date whose day is over, which is when it would be told: `one.over > state.instant() || !isOver(...)` in `passing`. Tried in a scratch copy: 6.1 s for the 64 firings, the test passes, and so do all 8 of told.cases.ts. What changes: a date whose law ended is woken for once on its day and nothing is told, and while its day is ahead it is looked at daily. The patch: `proposed-mend-consumer.patch` beside this file. It has not been through `pnpm check`, and the rest of the package's cases weren't run with it.
   Beside it, `pass` in the package's test world may be made apart as its neighbours are, a firing or an hour at a time, since in production each firing is an event of its own.
6. **Should the commit stand in 1210? No.** It has nothing to do with that pull request's subject, and its message says it mends what it doesn't. But it does no harm: 1210's own work isn't touched by this, and ci is green. If 1210 is merged as it is, the test can break off again on a busy runner, as it can on main already. The mend belongs in a pull request of its own on slice/action-dates, which should also take the three idle rests out.

## Afterwards

- The revert, 7b36dbb6f on claude/br-open-words: its tree is that of 5340e9b0e, with an empty diff.
- claude/br-dates-cost, read uncommitted: the code is the line tried here, and the comment of `passing` says what is so. `CLAUDE.md` of the package needs no change. I ran no check on that branch.
- The flaw notice: nnjt8754h, on `ActionDatesConsumer` of slice/action-dates.
