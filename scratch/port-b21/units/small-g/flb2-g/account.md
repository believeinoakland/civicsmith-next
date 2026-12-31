flb2-g: done and committed on claude/sm-b2-g (one commit, ed0cfcdfe), worktree /home/user/sm-b2-g. Not pushed, no pull request. main has moved since (900, 902, 903): I haven't merged it in, nor compared what those change with this.

DONE
- slice/projects: `project-moves` follows `factsChangedAfter` (substrate/money) and `resolutionsChangedAfter` (substrate/entities), with positions `amounts` and `resolutions` kept for each project, and marks the projects whose needs a change touches. New file packages/slice/projects/src/reached.ts; changed: moves.ts, gaps.ts, feed.ts, kept.ts, amounts.ts, tables.ts (new table `linked`, never exported), CLAUDE.md, contract.ts.
- Part 2: neither the contract nor an entry it cites (pnt2q9, n7m2m0, g14nxg, z0917b) promises the same day for an event, a relation, an answer that no record exists, the local calendar, or what members say of facts that may be one figure. So no feed is built and no other package changed. `ProjectsConsumer` says it in one place, and that what a member is told of progress is never behind.
- app/plane needed nothing: `heal` of kernel/scheduler, run once a request ends, arms the alarm for a wake that has come.
- docs/engineering/slices/port/owed/flb2-g.md, with "Must act". The design is in design.md beside this account.

CHECKED
- One case added (test/workers/readers.cases.ts): "an amount recorded and a connection earned are in the order of work, and measured, before the day's reading". It fails with the two feeds switched off (tried once, then put back).
- `pnpm check packages/slice/projects` passed whole on the code as committed; biome is clean.
- No case shows: a feed longer than one page, several projects at different positions, a withdrawal, a connection through a document the question is about, or the positions in a copy put back. These were reasoned through only.

CONTRACT
- `ProjectsConsumer`: its comment alone. User: edge/words, which has nothing to do. `canon merged --dry-run`: no notice would be raised. contract.ts was 90,915 bytes when last measured, under 100,000.

NOTICES
- `nrsw9aafg` is met whole; whoever lands this closes it (`canon notices-done nrsw9aafg --by <pr>`).
- `canon notices --below slice/projects` lists 8 others, on kernel/record, kernel/record-declared, slice/case-drafts, slice/case-facts, substrate/entities and substrate/money. I read money's three (`nbpt7z43f`, `nk7v8fv17`, `ny5j1sk55`): they ask work of substrate/money, none of this unit. The other five I didn't read: whoever lands looks at them.

DECIDED (technical), each with its tradeoff
1. One page of 500 of each feed a firing, for all projects, from where the one furthest behind stands. A firing costs at most: 500 facts, each read once, and 500 entities; for at most 50 projects a transaction and the relations of at most 20 needs each; the references of the documents the evidence is connected by, once each; then at most 5 readings, as before. By reasoning, not measured. Tradeoff: a project a little ahead may be read once more than needed.
2. After a long run of changes a project is read again once, at the end (`awaiting`). Tradeoff: the first page's news waits for the last, some 200 firings for 100,000 facts.
3. A reading moves its project up to the furthest position any project had before it began, so a new project doesn't walk the whole feed. The first project of a team that asks for an amount or a connection does walk it, a page a firing; on teams installed already that happens once after this lands.
4. A withdrawn fact touches every need for an amount in its currency, since the fact doesn't name the other states or adjustments of its figure. Tradeoff: some needless readings.
5. A fact on an item placed in a stage touches every amount need on that flow, since `progressionsHolding` answers the flow and not the instance. Tradeoff: the same.
6. `linked` keeps the entities by which evidence was connected at the last reading, so that one a document ceases to name is still found. Over 10,000 of them, any change touches. Tradeoff: a table more.

QUESTIONS FOR BOB: none.
