# H1: the head and the sections before "a project and its questions"

H1-1 (defect) src/consumers.ts:109-129, 93-105, 155: `project-drawings` never reaches the projects after the 20th that has a stance.
  Every firing walks projectsOf (ORDER BY project) from the first, and `pages -= 1` is spent on each project that has a stance, whether or not its
  feed has anything new (`stancesMoved`, line 248-252, breaks before it spends one). With 21 or more such projects the first 20 use up PAGES at every
  run; the rest always take `else if (held.length > 0) isAll = false`. So: (a) `isAll` is never true, `drawingsAllTold` is never called, TO_TELL_ALL is
  never forgotten: in a copy put back `slice/inquiry` refuses every setting aside with `drawings_untold` for good (drawings.ts:169 there); (b) their
  place in "versions expunged" never moves, so an expunged claim or version is never told of in them; (c) `owesDrawings` stays true (hasMore), so the
  consumer wants a wake at every weighing though it does nothing; after a copy is put back `endedRows` is true at every run (hadAll), so the scheduler
  doesn't hold it either and the alarm fires without end.
  Breaks ProjectStancesConsumer ("Each goes through the projects", "once a round through every project left none untold, that all are", "wants no wake
  with nothing to do"), projectStancesRebuild, 6vd4ys, aqe6nw.

H1-2 (defect) src/consumers.ts:124-150: more than 50 stances of one project met in one page of the feed are never finished.
  The batch is cut before `isUntold` drops what was told already (132-135), and the project's place is not moved while any is left (150). The next
  run reads the same page, orders it the same way (rank, then since), takes the same first 50, all told, and leaves the same rest. The place never
  moves, the rest is never told, and as those 50 are the oldest they fill the batch before every other project's drawings. Met where one page of 200
  changes has over 50 questions of one project whose versions were expunged, as when a copy put back reads the feed from the start.
  Breaks the same item ("a bounded batch a firing with a position kept"), pnt2q9/n8zqgv (the longest waiting goes first, nothing starves).

H1-3 (defect) src/consumers.ts:191-205: cascades of one scope may be replayed out of their order, and one lost.
  `cascadesSetOff` gives them by position; the batch is sorted by `at`, and each replay keeps its own position as the place. The comment holds that
  sorting by the instant keeps the order, which fails where the clock was set back between two (readers.ts:99-101 provides for that very case). With
  p1 at 10:05 and p2 at 10:00, p2 is replayed and the place becomes p2; stopped there, or p1 cut off by the batch, p1 is never replayed and its
  dependents in that project are never flagged.
  Breaks ProjectStancesConsumer ("replays into each project's scope every cascade", "stopped at any instant"), tnxf4b, cqpe2q, p5p0rd.

H1-4 (gap) src/consumers.ts:192-197: `project-cascades` orders by the wait alone; what the work serves is never asked (`question: null`, no `inOrder`),
  though the contract says it of each consumer, and a cascade's source may be a question. Breaks ProjectStancesConsumer, pnt2q9.

H1-5 (gap) src/acts.ts:192: `falsifier_malformed` is refused with nothing told, though it is about one text that the act was given (a falsifier with a line
  break in it). The head's rule "what a refusal tells" has the `field` of a text at fault told as a fact; the same text too long tells it (194).

## From the account

H1-A1 (standard) contract.ts, `ProjectStancesStart` (a comment this unit reworded): it says that under the scheduler's context `whole` "nothing is written and
  nothing of another package's that is read is shown". src/rebuild.ts:69 writes the tables with that context's caller as the actor, and src/thinking.ts:42
  reads the question's words and the claim (`slice/inquiry`, `slice/citing`) under it and gives them out. The sentence is not true of its own code.
