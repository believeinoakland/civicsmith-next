# `flb2-g`: amounts and connections reach the order of work by their feeds

`project-moves` of `slice/projects` follows `factsChangedAfter` of `substrate/money` and `resolutionsChangedAfter` of `substrate/entities`, and marks the projects whose needs a change touches to be read again.

## Met

- `slice/projects`, of [`flb2-f.md`](flb2-f.md), "Left to a flaw notice": `nrsw9aafg`, whole.

## Decided

- `slice/projects`: each of the two feeds is read one page of 500 a firing, once for all projects, from where the one furthest behind stands. *What one firing costs at most:* 500 facts, each read once, and 500 entities; for each of at most 50 projects a transaction, and the relations of its needs, at most 20; once each, the references of the documents that the evidence is connected by; then `project-gaps` reads at most five projects, as before. *Tradeoff:* a project a little ahead of the page judges some of it twice, which costs it a reading at most.
- `slice/projects`: of a long run of changes a project is read again once, at its end, and not at every page (`awaiting`). *Tradeoff:* what the first page tells waits for the last, some 200 firings for 100,000 facts, one upon another.
- `slice/projects`: a reading takes everything as it stands, so it moves its project up to the furthest position that any project had before it began. So a new project, or one that asks for an amount again, doesn't walk the whole feed; the first of a team's does, a page a firing.
- `slice/projects`: a fact withdrawn touches every need for an amount in its currency, since what counted may have been another state of its figure, or an adjustment of it, which the fact doesn't name. *Tradeoff:* a reading more of projects it has nothing to do with; withdrawals are few.
- `slice/projects`: a fact on an item that stands in a stage touches every need for an amount on that flow, since `progressionsHolding` answers the flow and not the instance. *Tradeoff:* the same.
- `slice/projects`: a new table, `linked`, keeps through which entities the evidence was connected at the last reading, so that one a document ceases to name is known. It never leaves the team.
- `slice/projects`: nothing the contract or an entry it cites promises needs a feed for an event, a relation, an answer that no record exists, the local calendar, or what members say of facts that may be one figure. `openGapReader` and `restingReader` answer from what was last kept, `concernsReader` says once a day of a relation, and `measurements` promises no delay; `pnt2q9`, `n7m2m0`, `g14nxg` and `z0917b` set none. So no feed is built, and `ProjectsConsumer` says in one place what the day's reading meets.

## Must act

- `slice/projects` `ProjectsConsumer` -> none: its comment alone changed; what the readers it names answer is only sooner.
