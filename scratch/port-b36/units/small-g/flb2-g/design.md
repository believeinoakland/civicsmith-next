# flb2-g: design

1. Two more feeds in `project-moves`, `factsChangedAfter` and `resolutionsChangedAfter`, each with a position a project keeps
   (`amounts`, `resolutions` in KEPT). A project follows the first while it is read (open, with a condition) and has a need
   with an amount; the second while it has a need of evidence that asks a letter on connection.
2. Bounded: one page of 500 of each feed a firing, read once from the lowest position among the projects whose turn it is.
   Every project behind the page's end takes it whole. What a page tells anew to one a little ahead costs a reading at most.
3. A long feed ends in one reading: a project that was touched but whose feed has more keeps that (`awaiting`), and is
   marked to be read again once it is at the end of both.
4. A reading reads all as it stands, so `project-gaps` moves a project up to the furthest position that any project had
   before the reading began. A new project, or one that asks for an amount again, doesn't walk the whole feed.
5. Which facts touch an amount: of the currency, kind and phase; one that concerns an entity `followed` finds, or an item
   that stands in the flow (`progressionsHolding`). A withdrawal in the currency touches every such need: another state of
   its figure or an adjustment of it may be what counted.
6. Which entities touch a connection: those the questions beneath are about, and those named in a document they are about
   or at an end of a derived connection cited; as at the last reading (table `linked`) or now. Too many to keep: any.
7. (2) of the task: neither the contract's readers nor pnt2q9, n7m2m0, g14nxg, z0917b, m3nb22 promise the same day;
   `concernsReader` says once a day. No feed is built, and `ProjectsConsumer` says in one place what the day's reading meets.

A firing at most: 500 facts, each read once, and 500 entities; 50 projects, each a transaction and the relations of at most
20 needs; the references of the documents that questions are about, once each; then 5 readings, as before.
