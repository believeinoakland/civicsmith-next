flb2-f: a feed of what is done to stages (flaw n3nxbtj6b). Built, checked and committed on claude/sm-b2-f in /home/user/sm-b2-f (1232de5cf and 57a594212), not pushed, no pull request.

DONE
- substrate/calendar: `stagesChangedAfter(calendar, after, limit)`: placed, taken_out, discharged (each with progression, entity, stage) and declared (a version of a flow, no entity or stage), one row an act, written in the act's transaction (src/feed.ts, new table stage_change). No sight, for packages alone.
- slice/projects: project-moves follows it, with a position kept for each project (`stages`), and marks a project whose flow need the change concerns; project-gaps reads it again in the same firing. projectsRebuild reads the feed on from its end.
- slice/projects, a fault found on the way and mended (src/gaps.ts, readAgain): what project-moves met while a project was being read for the FIRST time was lost until the day's reading, for questions and stances too. It can happen only where that reading outlasts a firing. No case shows it: none was asked for.
- app/plane and edge/words: nothing needed. The calendar's handle is given already, and there are no new words. The root heals the alarm after each request by every consumer's wake, so no act had to arm anything.
- Design with the table: design.md beside this file. The unit's page: /home/user/sm-b2-f/docs/engineering/slices/port/owed/flb2-f.md. Both CLAUDE.md files are brought up to date.

CONTRACT CHANGES
- substrate/calendar: new `stagesChangedAfter`, `StageChanged`, `StagePosition`. Must act: none.
- slice/projects: the comment of `ProjectsConsumer` alone (project-moves, project-gaps). Must act: none. The contract stands at 90,053 bytes.
- `canon merged --dry-run`, run on the first of the two commits (the second changes tests alone): no notice would be raised.

NOTICES
- Taken: n3nxbtj6b, still open: whoever lands closes it (`canon notices-done n3nxbtj6b --by <pr>`).
- `canon notices --below substrate/calendar,slice/projects` names nine others, open on packages beneath and not of this unit: kernel/record ng4zddcz1; substrate/entities nnkv475yw, np0cg8nfd; kernel/record-declared n6nye132s; slice/case-drafts n04n9c37c; substrate/money nbpt7z43f, nk7v8fv17, ny5j1sk55; slice/case-facts n5bvm445r. I didn't read them; whoever lands judges whether they hold it up.

TESTS
- `pnpm check packages/substrate/calendar packages/slice/projects` passes (143 tasks), and biome on both folders. Dependents were not run or typechecked: items were only added. ci runs them; slice/export and slice/restore meet a new exported table.
- New: one case in calendar (progressions.cases.ts) that walks the table's acts, and of what isn't told an event's status and time alone; one in projects (readers.cases.ts): a stage discharged for an entity reached by a relation.
- Changed: the older case in readers.cases.ts said that a placing is met within a day; it now settles where it let a day pass.

DECIDED, with the tradeoff
- A flow declared anew is told too, though the notice names only acts on a stage: it changes every instance of the flow. No act withdraws a discharge or a flow, so neither is told.
- A table of its own, not positions on the rows as money has it. Tradeoff: a row more an act; a placing would need two positions and moves to another table when taken out.
- The table names no item, document or member: an expunging finds nothing there, a purge of the store clears it, a complete copy carries it. Positions follow the clock, or go one past the last.
- What was done before the feed is not told: a consumer reads the instances first. For projects the day's reading does so.
- Which projects a change concerns is asked of `followed`, by which the reading finds its instances. Tradeoff: an entity's relations are read again at such a change.

STILL A DAY BEHIND, as ProjectsConsumer says, so more than time alone: an event's day or status, a connection's letter, what became of a placed document in the record, the local calendar, an amount, a relation. None of these is an act on a stage. substrate/entities and substrate/money have feeds (`resolutionsChangedAfter`, `factsChangedAfter`) that could serve for letters and amounts; I found none for events or relations. Not built, since the task names the calendar's alone.

FOR WHOEVER LANDS
- The branch started at 400f99df0; main has since taken 893, 894 and 895, none of which touches these two packages. Open pull requests when I looked: 883 and 888; I didn't compare their files.

QUESTIONS FOR BOB: none.
