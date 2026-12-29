An open flaw notice on `substrate/time`, mended before the next wave of the splits (harvest map §6 items 531, 533 and 557), with a second flaw found in the same read. What is owed stands in `docs/engineering/slices/port/owed/fd-time.md`: nothing.

## What it does

- **A window of an entity's events places only the events that may lie in it.** `eventsConcerning`, `eventsFor` and `statementsOf` placed every event linked to the entity in time, its attestations and when, and only then looked at the days; `timeline` first read each in full. `event_when` now holds the first and the last day that any of an event's attestations covers, and the events that lie in the days asked for no call are passed over before anything more is read of them (`mayLieIn`). What is left is judged for the call as before, so no answer changes: dates open at an end, in another zone, or several to one event, and merged events, are found as they were.
- **Events before the year 0 and after 9999 keep their order, and a page that ends on one is taken up from its `next`.** Their positions sorted wrongly as text, and `eventsFor` refused the ones it had given itself. A position now sorts as the instants do for every year; one of a year of four digits is written as before.

## How it was checked

- `pnpm check packages/substrate/time` passed whole after the last change to the package. `main` (up to #679) was then merged in without a conflict and without a change to this package, so nothing was run again; `ci` runs the rest.
- Added: 32 events under one entity and a window that holds two, one of them by a notice that only one member sees, where storage is asked of those two alone; and nine events from an open start through the years -50, -44, 2026, 17000 and 100000 to an undated one, read a page of one at a time.
- Two migration cases changed: `event_when` has one migration now, so the assertion on its old second step went with that step.
- Not measured: the time saved. The storage test shows what is no longer read.

## Contract changes, and who must act

None. `canon merged --dry-run` would raise no notice.

## Technical decisions, for harvest map §6

> **A window of an entity's events is found by the days each event covers** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) `event_when` keeps one span an event, the first and the last day that any of its attestations covers, written only where the when is rebuilt. *Tradeoff:* an event attested in January and in December is placed for a window in June too, and then judged out; a row for each attestation would spare that, and be a second table to keep in step. (2) The days are kept as written in their own zone, and those asked are widened by two on each side, so that no change of a zone's rules leaves an event out. *Tradeoff:* an event up to two days outside is placed too. (3) The entity's links are still read in one statement, and each linked event's span looked up in one more for every 5,000. *Tradeoff:* a window still costs a little for each link; what is saved is the statements, sights and dates of every event outside it. *Reading* of `rw0sg1`: that little doesn't slow an everyday read. (4) A position in the order of the whens is text that sorts as the instants do for every year. (5) `event_when` has one migration, and the code for rows without their days is gone. *Tradeoff:* a store made by an earlier build isn't brought over; nothing is installed.

## Left open

Nothing is owed. A read asked for no days (`eventsConcerning`, `statementsOf`, `timeline`, the first page of `eventsFor`) still places every event of the entity, since it answers them all in order; a later page of `eventsFor` places those from its position on. `eventsListed` and the search aren't reads of an entity's events in some days, and are untouched. No answer or promise of the contract fails by any of this.

No known fault. No question for Bob.

## Notices

Closed by this pull request: `n49dy1pnm`, `ntb2da31w`.

Passed by: `nxztk9rnq` (`substrate/entities`, only used here): streets in the lists of what agendas and minutes name, which this doesn't touch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
