# ms-1: account

Finished and committed on claude/ms-1 in /home/user/ms-1: claude/cs-1 with origin/main (8f7efb324) merged in, no conflict. NOT pushed. This unit's own commits: 2 of its own and the merge, on top of e66b7ce51.
Page: /home/user/ms-1/docs/engineering/slices/port/owed/ms-1.md; from cs-1.md went "Owes" and its line on `recordSourceStatus` under "Must act" (ms-1.md has it now).

## For whoever lands: before closing `ndjebgje8`
My flaw report of 23:19 UTC joined that notice, since it stands on the same item (`recordSourceStatus`), and would be closed with it. Raise it anew once `ndjebgje8` is closed: `canon notice intake/capture recordSourceStatus /tmp/claude-0/s/053059964164/scratchpad/p19/small-p19-5/ms-1/n-removal.md --kind flaw`.
What it says: one REMOVAL that a follow and a watch both confirm still flags what cites the document twice. The coordinator's rule is that a call with no version flags each time, and a removal has none. `since` stays, so `slice/watches` tells it once. Comparing with the status alone would break the promise of `Look` that a removal is told again once anything was served since; the file gives a mend. So `nsqcq09ne` is mended for the instant and for changes, not for the second flag of a removal.

## Done
- intake/capture: `SourceStatus.since`; `recordSourceStatus` takes `served` last, after cs-1's `only`. One migration step on `DOCUMENT` with three columns: `source_since` (begins as `source_at`), `source_served`, `source_told`, the last two digests of an id.
  - The same version as the last change told flags nobody, whoever tells it. A source told unchanged or gone since makes it a new change; a shell between doesn't. No version: flags at each call.
- slice/operations: `stand` gives the look's document wherever `modified` is written. Nothing else.
- substrate/entities: `ConcernedDocument.since`; `RESOLUTION.first_at` by a second step, begun with the earliest `made_at`. `strongestAfter` reads it in one statement more a call, for all its documents. The rule of a report that stands is one function now, `reportsOn`, used by both.
- Tests: the two cases the task names, and the case of a follow and a watch in intake/capture (two callers, not the real packages).

## Contract
- intake/capture (94395 bytes, under 94,800): `SourceStatus`, `recordSourceStatus`. Users: edge/words, ui/document, intake/review, slice/following, slice/operations, slice/registers.
- substrate/entities (45,486): `ConcernedDocument`. Users: edge/words, substrate/ties, ui/document, entry, find, intake, settings, subjects.
- "Must act", as `canon merged --dry-run` prints it: slice/watches (`SourceStatus`, `ConcernedDocument`), slice/follow-readings (`recordSourceStatus`). No other.

## Run
- `pnpm check` of the three packages: 75 tasks, 0 failed, after the last change of code; main's merge touched none of them. biome clean. The users named above typecheck on the merged tree: 170 tasks, 0 failed.
- No test of the two migrations against the earlier shape (`h6t7f0`): the task allows no other case. The statement that fills `first_at` was tried once by hand in SQLite on made-up rows.

## Notices
Closed by the pull request, with 791's: `ndjebgje8` (see above), `nek537473`, `nrnjhygqn`, `nsqcq09ne`, `ndh0dt9nk`. Landed past: `nae866m3v`, `nfbztdag1`, and slice/following, which names no version on main until claude/w8-following-family, so a change it tells is flagged once more where slice/operations told it.

## Decisions, technical
1. Three columns, not two: the version last named (for `since`) and the last change told (for the flag) part where a look that settles late only flags, or a shell came between. One column would lose a flag there. Tradeoff: one column.
2. A version first told as undetermined and then judged changed is no longer flagged a second time on what cites the document, by the coordinator's later rule; the look's own `flagged` and news are as they were. Tradeoff: a citer isn't told that the doubt was settled.
3. A flag-only call for an older change becomes "the last change told". Tradeoff: a later version told again after it, by the other package, flags once more.
4. Reports and testimonies are read by document and no longer by reference, which uses their index and keeps the bound value small. Tradeoff: a few rows more are read of a document with many reports.
5. `since` of a document counts a reference as reported by its latest resolution, so one made again after the report counts from its first day.

## Questions for Bob
None.
