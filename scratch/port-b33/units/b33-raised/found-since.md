On slice/understanding `noticedFindings`, kind flaw. Weight 4, before any screen joins events (items 1400, 1418). Read in the code, not run.

A project decided a finding of overdue duties, one of them set off by event A. A is then joined into event B. Nothing was found, yet the finding reads "decided, and more found since", and its item comes back. To who isn't told of a joining it hints at one.

Cause: an instance's key is a digest of the occurrence's key and the event's id (`readOverdue` and `instanceOf`, src/sources.ts), both made of the id that stands. `isFoundSince` (src/noticed.ts) holds it against the keys kept with the decision (`HAD`). `since` isn't the cause: substrate/obligations works it out from the due day (src/overdue-now.ts).

Should: of an occurrence set off by an event, also hold against `HAD` the key that the same instance has under each other id by which the call knew that event before any joining. That is each `id` of `eventIdsSeen` for which `knownBy(time, ctx, id, null)` lists something, with the occurrence's key by `occurrenceKeyOf` of substrate/obligation-forms. An id that the call never knew is left out, else the finding's state would tell of it. None of these ids is answered.

Why not in item 1418: it takes a new slot in `UnderstandingStart`, its line in app/plane, the made-up worlds of four packages (understanding, aspirations, project-journal, projects) and a new dependency on substrate/obligation-forms. Left over then: where an occurrence was met and came overdue again before the joining, `timesEnded` counts the changes kept under the id that stands alone, so its key may differ still.

Beside it, weight 3, ui/feed: an item that was set aside or marked done comes back once by the same ids (`isAside`, src/reading.ts; `doneBy`, src/marks.ts).
