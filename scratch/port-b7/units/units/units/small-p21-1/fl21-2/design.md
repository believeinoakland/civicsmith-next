# fl21-2: a copy tells which tables don't stand at one moment (nywcx5n3f)

One moment held for the whole copy: no. The object's SQLite gives no read that outlasts a request, going back in time
restores the whole object, and a copy taken at the start, or rows kept as they were by triggers, costs a second record
or a write more on each write of a member, for up to 14 days. So the copy tells.

kernel/store (added part): `ExportedRows.writes`, and `exportWrites(exporter, scope)`, a look at the counts now.
- Triggers (insert, update, delete) made when a page of a table is first read. The count grows only if it was read since
  it last grew (`is_read`): one row written per reading, and for every other write one look-up. No export: no trigger.
- `OR REPLACE` is seen by the insert; a migration counts as a write; full-text: null.
- A table of the store's own beside `moves`, so an object that has `moves` needs no migration.

slice/export:
- each page keeps the count it was last read at (`PAGES.writes`). A table stands now if all its pages were read at the
  count it has now. All tables that stand now stand at this moment: that is the moment.
- `exportProgress.written`: taken whole, doesn't stand now, asked at most twice (counted at page 0 of a taking again,
  `rewrote`; `rewriting` until its last page, so one broken off is asked still). Not after completion; not where
  `moved` or `removed` says more. Its pages are asked again without being dropped, so same pages stay the same.
- the manifest does NOT wait for them (an older program would never end, and a team acting all day): it names them:
  `apart`. Not those in `unsettled`, which says more. The moment is the manifest's making, so a write after it changes
  nothing and doesn't unmake it; a table named that stands again since does.
- remark `table_apart`; a manifest without the field: unchecked `moment_unstated`. slice/restore the same.
- an act in several commits may stand as between two; locked parts are of their own making: contract says both.
- own tables: LOG is written before anything is read, COMPLETIONS after the manifest, RENDERINGS once a format, and the
  asking is bounded.
Like flaws in the package: markers and removals are read up at the manifest (fine); ids at its making (fine).

tool/team-copy: once pages, files and parts are had, takes the tables told as written again, then files, a bounded
number of passes; then the manifest.
