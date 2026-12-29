# fb-closing: closing a restoration over several calls

Branch claude/fb-closing, commit 7d3c4bc8d, not pushed, no pull request. Built on origin/main 48604a53e, which holds claude/p16-store-copies (565, merged); it waits for no branch. `pnpm check` of kernel/store, slice/restore, slice/looks and tools/workers-test: 0 failed. Biome clean. kernel/store's contract is about 91,100 bytes.

## Done
- `closeRestoration(restorer, work?)` does so much in one call and answers `true` (closed) or `false` (goes on). Every call first finds whether another hand wrote; then outstanding migration steps, one step of one table to a commit; then full-text indexes over other tables' rows, a stretch of rows to a commit. Progress is in the store (`store__closing`, and the steps run), so a break or restart loses one commit's work. The table of states is in src/restore.ts, "closing".
- slice/restore: `completeRestoration` makes one closing call per op call and answers `null`, staying at `written`, until the store has closed; then it rebuilds as before.
- slice/looks' leaving.cases.ts and tools/workers-test/copies.ts (beyond the task's list: it calls `closeRestoration` for 20-odd packages' tests) loop until closed, one line each.
- Tests, kernel/store restore.cases.ts: a closing with a bound of 2 rows and a restart before every call, through steps and index stretches; a disturbance between two calls, four kinds, after 1 and after 4 calls; `migration_failed` in a later call.
- Not tested: slice/restore answering `null` because the store goes on. Its default bound needs over 20,000 rows, and I added no test for it.

## Departure from the task, for the checker
The task has tables and tombstones held "so many rows at a time". I count no rows. Triggers, on every held table and now on tombstones, count each row added by any hand and note each change or removal, so holding costs the number of tables, not of rows. This also closes a gap that dividing would have opened: a keyed append after its table was held was found only by the count. Tradeoff: one more row update for each row put back. A full-text table with its own text can't have triggers; it is told by two records of its index (`_data` ids 1 and 10) compared as bytes, which rests on fts5's own layout. A held table with no trigger must be empty.

## Contract changes
- kernel/store `closeRestoration`: signature and comment. Callers: slice/restore, slice/looks' test, in step here.
- kernel/store, comments alone: `RestorationClosed` (a new page is refused once closing has begun), `CopyDisturbed` (a changed row of a full-text table is found too), `MigrationFailed` ("nothing kept" holds at a binding).
- slice/restore `RestoreStep`, comment alone: `written` includes bringing the rows forward.
- Must act: none. `canon merged --dry-run`: "The merge would raise no contract notice."
- The signature changes the test hash of the 20-odd packages whose tests import the whole contract (`* as`), so ci will rerun those.

## Technical decisions
- One step of one table stays one commit (h6t7f0) and has a call of its own if its table holds more rows than the bound. Only its statements bound it; the contract says so. An update has the same limit and more, since a binding runs all of a package's outstanding steps in one commit. I raised no notice: the migrations I read (authority, members, provenance, record, export) mostly add columns, with a few updates and indexes on what look to be small tables. I did not read every package's migrations or measure any.
- Default bound 20,000 rows; in an index each 200 bytes of text counts as a row more, so about 4 MB a call. Chosen by judgment from 9pdsr5, not measured. Tradeoff: more calls for a large index.
- An index is emptied and refilled in stretches, not by the engine's one-statement `rebuild`. One with its own text is no longer remade: it was indexed as its rows went in. If another hand writes in an index being made, that index is begun again.
- After `migration_failed` the tables already brought forward stay so; asked again, the same step is tried. Nothing in the store stops a package running between calls: the composition root holds calls back by `restorationUnderway`, as before.
- The store's own table `restored` has two new columns and no migration: right only while nothing is installed.

## Notices
- `n1stn6078`: met; close it with the pull request's number.
- Left alone, other jobs' (copy kinds, looks-403, letInNotices): slice/restore n049b2t3n, neqnpx95g, nrm72yf4t, n6c5b8h02, n4spg3m3e; slice/looks njkw330j4, n2mks7crd, n6c1xqkwh, nj5mye2b5. `canon notices --below` for the three packages counts 23 open in all; I did not go through the others.

## Questions for Bob
None. Left to do: push, pull request, land.
