st-1: slice/project-stances tells the record's flag event by event (nhz76abt1's rest, qk-1.md). Branch claude/st-1, pushed, no pull request. Main merged in once (841 with it).

Done, point by point of qk-1.md
- project-cascades keeps, in the transaction that replays, for every bundle flagged (whichever package keeps it) the instant its flag gained and `at` of the CascadeSetOff: new table `replayed`. Each of several replayed at one instant is its own event. Rows of events no longer under the flag go at the next replay.
- `flagEventsSeen` (new, src/flag-events.ts) answers each event under a flag: `seen`, `withheld`, `nobody`, or `not_asked` (no act on a question). It asks `movesSeen` by the instant of the cascade.
- One withheld is in no cause of LookAgain, StanceListed.lookAgain, stanceFlags, item, `last`, stamp, raised instant or refusal, and doesn't set `withheld`.
- A look settles by name the events shown (looked_again, concluded, and now flag_looked_at keeps `settled`). The record's flag is cleared once every event was settled or is nobody's; else it stands, unsaid.
- The like of it in the package: `lookAtStanceFlag` cleared the whole flag, and an event on another question (a stance whose version was expunged) told when it moved. Both follow the rule now.

Contract changes (no signature or shape changed; 92 KB)
- New: `flagEventsSeen`, `FlagEventSeen`. Reason: qk-1.md has what the replay kept answered to every package of a project. Users to come: slice/project-journal, slice/projects.
- Comments: LookAgain, FlagStands, stanceFlags, lookAtStanceFlag, lookedAgain, ProjectStancesConsumer, projectStancesRebuild, PROJECT_STANCES_PACKAGE, PROJECT_STANCES_READINGS (one table travels).
- gate, lifeOf, stancesNow, tools/world-stances: untouched.
- Must act: docs/engineering/slices/port/owed/st-1.md. slice/project-journal (being written: its src/flags.ts asks thingsSeen alone) and slice/projects must ask flagEventsSeen. Tell the journal's writer: no notice reaches it.

Notices: none open for the package.

Technical decisions
- The table is `exported`: the record replays no cascade twice, so in a copy put back the mapping could not be made again and the flag would be told to nobody. Cost: one table more in an export, that says nothing a check follows. The rebuild leaves it alone; tested.
- One name for each event, the same for every reader, not one name for the flag. Cost: a longer stamp where many events stand.
- `cleared: true` is answered though the flag stands on for others: anything else would tell that something withheld stands. The contract says what it means.
- Only a flag on a question the caller may not see sets the page's `withheld`; one under which only withheld acts stand is left out unsaid.
- An act on a question with no row kept is `nobody`'s: told to nobody, holds nothing back. None arises, since only a replay brings one to a project.
- Two events that a member is told of with one source, cause and instant are one entry in `moved`.

Tests
- New, in look-again.cases.ts: a member who sees the leg and one who doesn't, over a conclusion and a stance not concluded, two cascades replayed at one instant, each one's look, a copy put back.
- The cases that made up a cascade over a question now reword it (nobody is told of an instant that no act has). The case in told.cases.ts that left out the flaw (`flagged` filtered for bo) asserts it whole.
- feeds.cases.ts, the clock set back: extended, since my first tidying of the table lost an event under a clock set back; mended.
- stances.cases.ts, the walk of every act: on this machine under load (20 to 50) it was reset three times, "storage operation exceeded timeout", at about half a minute without a wait. It now lets the storage end its writes at each step; no assertion changed.
- `pnpm check packages/slice/project-stances` passes whole on the last commit; biome is clean. Dependents were not typechecked (nothing they use changed but comments): ci does it.

Possible questions for Bob: none.
