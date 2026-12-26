fl21-2: a team's copy tells which tables don't stand at one moment (flaw `nywcx5n3f`). DONE.
Branch claude/sm-21-2, pushed, main merged in (851), no pull request opened. `pnpm check` of the five changed packages passed whole; biome clean; typecheck of slice/public-docket, slice/publication, ui/settings, app/plane clean.

What was done
- kernel/store: a table read by an export is counted by triggers (insert, update, delete), from the first page read. The count grows only where it was read since it last grew, so a table written in all day costs one row written a reading. `ExportedRows.writes`; `exportWrites(exporter, scope)` tells the counts now and writes nothing. src/moves.ts, one new table of the store's own a scope.
- slice/export: each page keeps the count it was last read at. `exportProgress.written`: taken whole and written in since, asked at most twice. The manifest's `apart` names the tables still so when it is made (not those in `unsettled`, which says more). Remark `table_apart`; a manifest without `apart` gives `moment_unstated` under `unchecked`. `ExportManifest` says what a copy promises of several tables, and what not (acts in several commits; a complete copy's locked parts). Tables `part` and `page` have a step 3.
- slice/restore tells both as it tells `table_unsettled`. tool/team-copy takes the tables written in again once pages, files and parts are had, up to four passes a round, then has the manifest made. edge/words: two codes, two program lines, in the lists beside `table_unsettled` and `parts_sealed`.
- The like, met and mended: a table taken again page by page could be judged `moved` halfway, which refused its next page and spent one of its two askings. While one is taken again for being written in, that is judged at its last page.

Contract changes and users (`canon merged --dry-run`: the merge raises no notice; page docs/engineering/slices/port/owed/fl21-2.md, "Must act: none")
- kernel/store: `ExportedRows` (+`writes`), `ExportedWrites`, `exportWrites` new. 93,619 bytes.
- slice/export: `exportProgress` (+`written`), `ExportManifest` (+`apart?`), `RemarkCode`, `UncheckedCode`; comments of `beginExport`, `ExportVerdict`. 91,186 bytes. Users beyond those changed here: ui/settings, which uses none of it.
- tool/team-copy: comments of `TeamCopyWordKey`, `runProgram`.

Notices: `nywcx5n3f` settled by this. Left open, since claude/w10-docket-family takes that code out: n2qfkhbnv, ne7nsrbde, ntzaj0qr3, n0y90dchw, nk772cjq9 (court orders).

Technical decisions, each with its tradeoff
1. No one moment is held for the whole copy: the store has no read that outlasts a request, and a second record or old rows kept by triggers would cost every member's write for up to 14 days. So a busy team's copy can still name tables.
2. The moment is the making of the manifest: nothing written later unmakes it, so a team that acts all day can complete. A table named that is taken again and found the same does have it made anew.
3. The manifest doesn't wait for `written` tables, unlike `moved`: an older copy of the program, which doesn't know the field, would never finish. A holder who takes nothing again gets a copy that names more tables.
4. `written` is asked twice at most beside the two of `moved`, so one table is taken up to five times in all at Civicsmith's asking.
5. A page taken before the upgrade, or of a full-text table (none travels), can't be told of: it is asked again twice, then named.
6. The triggers stay after an export ends, as those of `moves` do: a look-up for each row written from then on. A team that never exports has none.
7. An UPDATE that changes nothing counts as a write; its table is taken again for nothing.

Tests
- New: one case in kernel/store (the count), one in slice/export (an act in two tables on either side of their reading), one way in slice/restore's list of faults, assertions in tool/team-copy.
- Beyond what the task names: the existing migration case of slice/export covers the two new steps (canon h6t7f0), and one assertion each in slice/export and slice/restore shows `moment_unstated`.
- Changed: tool/team-copy's case of what work tears now plays a Civicsmith that doesn't tell `written`, since otherwise the tear is mended before the check finds it.

slice/docket-signing (claude/w10-docket-family) can't lean on this in code and keeps its own mend: no package is told which tables a manifest names. The person who puts the copy back is. The page says more.

Possible questions for Bob: none; all of it is technical (items 208, 243).
Not checked blind yet. Not walked, not measured.
