# w3-time-reads: account

Branch claude/w3-time-reads, two commits, not pushed, no pull request. `pnpm check packages/substrate/time`: 223 tests passed. After that run only an import order in test/workers/reads.cases.ts, the package's CLAUDE.md and the unit's page changed; it was not run again. Biome clean. `canon merged --dry-run`: no contract notice.

## Done
- New in contract.ts, word for word from the paper: `teamTime` (`TeamTime`, `TeamEvent`, `TeamDocument`), `eventListed`, `attestationSeen`, `eventGrade`, `noHypothesisCited`. `teamTime` is src/team-time.ts, the others src/handle.ts. "Reading events" already equaled the paper. `eventsResting` and `eventKinds` keep today's words, since both still cover calendar's part.
- `n7tfaedzg` mended: `dayPutOffFrom` (src/events.ts) uses the kept day only where the call sees the attestation that gave it; else it works the day out from what the call sees, by the choices made up to then. One function for `Event` and `TeamEvent`.
- `namzcrbh7` mended: `governingGrade` (src/relations.ts) takes the call's context, so `relationOf`, `event_concerns` and `placed_in_stage` answer undetermined where the governing attestation is unseen.
- src/calendar/: the seven files moved (git shows them as renames) and calendar's half of the divided files. src/calendar/time.ts is its only import of time's code, by the reads named in the task and the constant `EVENT_ID` for an id's form. No statement there names a table of time.
- src/with-calendar.ts answers the contract's calendar items through time's handle; one dimension and one start still register both.
- Tests: test/workers/calendar/ has the six files moved, and calendar's cases of citing, search, sight, resting and links. Cases that mixed both were cut in two, each half keeping its assertions (search totals divided, 6 into 4 and 2, 11 into 9 and 2). New: test/workers/team.cases.ts (the two flaws, `teamTime`) and one case for the merged placement below.
- Found and mended: `Event.aliases` left out an event merged into one itself merged since; a walk left out the placement of an event merged after it was placed (it now gives the standing id).
- CLAUDE.md: key list regenerated, "Calendar's part" added. Page: docs/engineering/slices/port/owed/w3-time-reads.md, with what the calendar's builder removes and writes.

## Contract changes
Five new functions and three types; no user yet. No other item's words or shape changed, neither paper changed, and nobody must act. edge/words and app/plane needed nothing.

## Notices on substrate/time
- To close with the pull request's number: flaws `n7tfaedzg`, `namzcrbh7`; and, asking nothing of the code, `n5g4bfkda`, `n9dcd0grj`, `ngf28z2ky`.
- Still open, not this unit's: flaws `n6kdt9e6v`, `n800w5111` (time's next unit), `nyxxf5yaz` (calendar); `nj4eqstbz` (`vh3ss6`, takeOutOfStage, calendar). By item 440 an open notice that asks something of the code holds the merge of its package, so the lander must settle that. substrate/calendar's own entry has 2 open, which I did not read.

## Decisions, with tradeoffs
- An index on an attestation's passage's document (table `attestation`, migration step 3), since `teamTime` asks what a document attests one document at a time, up to thousands in one lateness reading. Cost: a little space and one more migration. No test against the previous shape was written for it.
- `teamTime` keeps each event and document it answered for the one reading. The daily scan now reads whole team events where it asked only whether one is seen: some more indexed reads a day.
- `eventsResting` asks `eventsOutside` of every event placed, as the paper says, instead of finding them by table. Slower the more is placed; it runs when a document is limited.
- Small plumbing (shapes, dates, outcome, citing, parsers) is written in both, as the contracts' page says: duplicate code until the folder is a package.
- `CalendarState` takes a callback that closes time's slots when calendar serves, since one contract promises both. It goes with the move.
- Lateness and team meetings now date an event by the attestation that governs among the open ones, where a limited one governs overall. Before, such an event read as put off or undated.
- Five cases stay in time's files because they prove one start, dimension or copy for both; one case of calendar/scan.cases.ts writes time's tables. The page lists them.

## Questions for Bob
None.
