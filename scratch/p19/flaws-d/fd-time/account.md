# fd-time: account

Done on claude/fd-time, one commit (c03165564), not pushed, no pull request. Package: substrate/time. It waits for no other branch.

**The flaw, confirmed in the code.** `eventsConcerning`, `eventsFor` and `statementsOf` placed (attestations and when) every event linked to the entity, and only then looked at the days. `timeline` went further: it read every event in full first.

**The mend**
- `event_when` has two new columns, `first_day` and `last_day`: the first and the last day that any of the event's attestations covers, each as written in its own zone (`daysCovered`, src/dates.ts). Only `rebuildWhen` writes them, in the transaction of the hold, attest, choice, re-import, merge, split or purge's rebuild. The table is derivable, so its rows never travel in an export, and `timeRebuild` makes them anew. There is no new table.
- `mayLieIn` (src/events.ts) keeps, of the events linked, those that may lie in the days for some call. `linkedEvents` asks it before sight and kinds are read. What is answered is then judged by `placeOf`, `within` and `givesNoDate`, as before.
- Found as before: a date open at an end; one in another zone (the days asked are widened by two on each side, by civil-time's own functions); an event with several dates; a merged one. An event whose when isn't held yet (a copy before its rebuild) is always kept.
- After a purge and before the rebuild, the columns still cover the purged day too, so they are too wide and never too narrow.

**Reads of this package**
- Narrowed: `eventsConcerning` with days, and with `{ undated: true }` (only events with an attestation that states no date, or with a status canceled, postponed or rescheduled); `eventsFor` with days, and each page after a position, with days or without; `statementsOf` with days; `timeline` with days.
- Left, since they need every event: `eventsConcerning`, `statementsOf` and the first page of `eventsFor` without days (the order of all decides the first ones); `timeline` without days; `teamTime.events`, which answers all of a kind.
- Left, since they aren't an entity's events in some days: `eventsListed` (pages by id); the search (found/query judges its conditions over every event).

**Tests.** `pnpm check packages/substrate/time` passes whole, and biome is clean.
- One case added (concerning.cases.ts): 32 events under one entity, a window that holds two, one of them by a notice that only Ann sees. Ann reads two and Bo one, and storage is asked of those two events alone for each.
- Two migration cases of team.cases.ts changed. `event_when` now has one migration, so the assertion on its old step 2 went with that step. Their rows are written in the table's shape of today; what they assert of the other tables is unchanged.
- One scratch run in plain Node, not kept: of 84,543 random dates that lie in a window, the index missed none.

**Contract changes:** none. No sentence there told the cost. "Must act": none (page docs/engineering/slices/port/owed/fd-time.md).

**Notices**
- `n49dy1pnm` is met. Whoever lands this closes it: `canon notices-done n49dy1pnm --by <number>`.
- Raised: `ntb2da31w`, a flaw on `eventsFor`, found by reading. A when before the year 0 or after 9999 gives a `next` that the next call refuses, and is put out of order. Not mended here: the task keeps every answer, order and refusal as it is.

**Technical decisions**
1. One span an event, not one row an attestation. Tradeoff: an event whose attestations give January and December is placed for a window in June too, and then judged out. It needs no second table to keep in step.
2. Days as written, not instants. Instants would rest on the runtime's zone rules, and a change of those could leave an event out. Tradeoff: an event up to two days outside the window is placed too.
3. The entity's links are still read in one statement, and each linked event's row of `event_when` looked up in one more for every 5,000. So a window still costs a little by every link; what is saved is the several statements, sights and dates of each event outside it. To save the rest, the days would have to be copied onto every participant and concern.
4. `event_when` has one migration, and the code for rows without `days` is gone. A store made by an earlier build isn't brought over; nothing is installed.

**Questions for Bob:** none.
