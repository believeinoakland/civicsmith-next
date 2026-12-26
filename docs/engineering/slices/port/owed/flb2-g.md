# `flb2-g`: amounts and connections reach the order of work by their feeds

`project-moves` of `slice/projects` follows `factsChangedAfter` of `substrate/money`, `resolutionsChangedAfter` of `substrate/entities` and `derivationsMade` of `substrate/ties`, and marks the projects whose needs a change touches to be read again.

## Met

- `slice/projects`, of [`flb2-f.md`](flb2-f.md), "Left to a flaw notice": `nrsw9aafg`, whole.

## Decided

- `slice/projects`: each of the three feeds is read one page of 500 a firing, once for all projects, from where the one furthest behind stands. *What one firing costs at most:* 500 facts, each read once, 500 entities and 500 derivations; for each of at most 50 projects a transaction, and the relations of its needs, at most 20; once each, the references of the documents that the evidence is connected by; then `project-gaps` reads at most five projects, as before. *Tradeoff:* a project a little ahead of the page judges some of it twice, which costs it a reading at most.
- `slice/projects`: of a long run of changes a project is read again once, at its end, and not at every page (`awaiting`). *Tradeoff:* what the first page tells waits for the last, some 200 firings for 100,000 facts, one upon another.
- `slice/projects`: the connection between two documents that name one entity is made by `substrate/ties` on its own schedule, at most a batch a firing, and later where a document wasn't in use. So a project may be read before it is there, and the feed of derivations has it read again. The feed of resolutions stays, since an entity that a question is about gives a letter with no derivation. *Tradeoff:* one change may cost a project two readings.
- `slice/projects`: a reading takes everything as it stands, so it moves its project up to the furthest position that any project had before it began. So a new project, or one that asks for an amount again, doesn't walk the whole feed; the first of a team's does, a page a firing.
- `slice/projects`: a fact withdrawn touches every need for an amount in its currency, since what counted may have been another state of its figure, or an adjustment of it, which the fact doesn't name. *Tradeoff:* a reading more of projects it has nothing to do with; withdrawals are few.
- `slice/projects`: a fact on an item that stands in a stage touches every need for an amount on that flow, since `progressionsHolding` answers the flow and not the instance. *Tradeoff:* the same.
- `slice/projects`: a new table, `linked`, keeps through which entities the evidence was connected at the last reading, so that one a document ceases to name is known. It never leaves the team.
- `slice/projects`: nothing the contract or an entry it cites promises needs a feed for an event, a relation, an answer that no record exists, the local calendar, what members say of facts that may be one figure, or a fiscal year stated or changed. `openGapReader` and `restingReader` answer from what was last kept, and `concernsReader` says once a day of a relation; `pnt2q9`, `n7m2m0`, `g14nxg` and `z0917b` set none. So no feed is built, and `ProjectsConsumer` says in one place what the day's reading meets. A fiscal year is told by `moneyMoved` of `substrate/money` alone, together with every fact recorded: to follow that would read each such project again at every fact.
- `slice/projects`: `measurements` promised each time a project's progress came to stand otherwise. No reading made at intervals can keep that, of a change undone between two of them, so it says what it is: each time `project-gaps` found it so, dated by when it did.

## Must act

- `slice/projects` `ProjectsStart` -> `app/plane`: it asks for `ties`, whose derivations are followed. Met in this unit, one line of `compose.ts`.
- `slice/projects` `ProjectsConsumer` -> none: its comment alone changed; what the readers it names answer is only sooner.
- `slice/projects` `measurements` -> none: its comment alone changed, to what it always answered; `slice/aspirations` shows a measurement by its date.
