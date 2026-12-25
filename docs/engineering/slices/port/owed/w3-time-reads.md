# `w3-time-reads`: time's reads for the calendar, and the calendar's code in a folder of its own

## Met

- `substrate/time`: the new reads of [`substrate-time.ts`](../../splits/contracts/substrate-time.ts), word for word: `teamTime` with `TeamTime`, `TeamEvent` and `TeamDocument`, `eventListed`, `attestationSeen`, `eventGrade`, `noHypothesisCited`. Its three sections "reading events", "time as the whole team sees it" and "reads for the packages above" now stand on `main`, but for `eventsResting` and `eventKinds`, which keep today's words until calendar's part leaves them.
- `substrate/time`: the flaws `n7tfaedzg` (`Event.putOff`) and `namzcrbh7` (the governing attestation's grade in `relationOf` and `neighboursOf`), each with its test in `test/workers/team.cases.ts`.
- `substrate/time`: the flaw `n800w5111`: taking up a proposal of a date marked stale leaves the mark, which only `recordDatedFacts` takes away; its test is in `test/workers/proposals.cases.ts`.
- `substrate/time`: a limited document no longer changes what a call that may not see it is told of an event's day or of its being put off, after a source's row is read again, a status, a merge or a split: a status that puts an event off keeps everything that gave its day then and the statuses before it, and a merge keeps the kept event's day for every call. A choice of an attestation whose document was purged counts for nothing, so the choice before it governs. Three tables have a migration step (`attestation`, `event_when`, `event_stated`), each tested against the shape before.
- `substrate/time`: found on the way and mended: `Event.aliases` left out an event merged into one that was itself merged since; and `placed_in_stage` left out of a walk an event placed before it was merged. The walk gives the id the event stands under.

## Owes

For the builder of `substrate/calendar`, who moves `packages/substrate/time/src/calendar/` and `test/workers/calendar/`:

- `src/calendar/time.ts` is the one file that imports time's code: its exports become imports of `@civicsmith/substrate-time`. Every other file imports only `../../contract.ts` of time's, for types, which becomes calendar's own contract or time's.
- `src/with-calendar.ts` goes, and what it answers is bound from calendar's contract: `src/calendar/handle.ts` and `registerItems` (`items.ts`) already take calendar's handle. `Calendar` moves from `state.ts` to the contract; the second argument of `CalendarState`'s constructor (`alongside`) goes, with `calendar` in time's state and what `start.ts`, `declare.ts`, `readings.ts` and `put-back.ts` of time take from the folder.
- What one registration did for both is to be written for calendar alone: a dimension of its own, whose read pages `placementsOf` and names a hub (as `neighboursOf` of time does), and whose search wraps `searchedIn` in `searchOver`, with the fields `by` and `recorded`; `startCalendar`, over `provideOps` and `overdueScan`; `stagesResting`, which is `restingOutside` over `keptOn`; `calendarRebuild`, over `REBUILT`; and `PACKAGE_NAME`.
- Time then drops `Searched`, `recordTypes` and `recordsOf` (`searched.ts`), the argument `placements` of `neighboursOf`, the argument `above` of `restingWith`, `placed` in `KindNames`, and `TimeStart.traverse`.
- Five of time's cases still prove both, since one start, one dimension or one copy covers both: the kinds and the slots in `start.cases.ts`, the record types and the pages in `search.cases.ts`, and the copy put back in `rebuilt.cases.ts`. One of `calendar/scan.cases.ts` ("as held before this release") writes time's own tables to stand for data held before a release, which calendar's package can't do.
- The requirement notice `nj4eqstbz` (`vh3ss6`: an item taken out of a stage) and the flaw `nyxxf5yaz` (`overdueRaised`) ask something of calendar's code, and are not met here.

For the next unit of `substrate/time`: the flaw `n6kdt9e6v` (it needs a table beside the append-only `dated_fact`, and the paper's words for `recordDatedFacts`), and the sections of the paper not named above.

## Must act

- `substrate/time` * -> none: the new items have no user yet; no other item's words or shape changed, and what `EventRelation`, `Event.putOff` and `Event.aliases` answer now keeps what they promised.
