# ps-1: account

Branch claude/ps-1, worktree /home/user/ps-1, one commit (b1c70f74f) on claude/rw-2 (5283cc17a), which already held origin/main (aee492138). Not pushed, no pull request. The landing waits for claude/rw-2.

**Done**
- `substrate/time` `importSourceRows` takes `mark`. What it does for a row under a mark is kept in the same transaction in a new table, `source_row_done` (ROW_DONE in src/tables.ts, code in src/marks.ts): one row for each mark and attestation, with whether the event was written, moved or corrected, and a digest of what the row stated.
- `substrate/organisations` `importSourceLines` takes `mark`, kept in a new column `mark` of `line` (migration step 3). `before` is found through the withdrawal that names the line, so one expunged since is not named.
- `substrate/entities`: new read `identifiersHeld(entities, id)`: the standing identifiers by space and value alone, or `null`. `entityOf` is unchanged.
- The CLAUDE.md of each package and docs/engineering/slices/port/owed/ps-1.md say it.

**Checks:** `pnpm check` of the three packages, once: 9 tasks ran, 0 failed. Biome is clean. slice/following and edge/words type-check; the other users were not type-checked. Contracts: time 83,507 bytes, organisations 93,865, entities 45,201.

**Tests:** three new cases, one a package, as asked. The one in time also covers a merge, the one in organisations a `before` expunged, both an empty mark. Not tested: a split, a copy put back, and the migration step over a table that already holds lines (the task allowed three cases).

**Contract changes, with users**
- `importSourceRows`, `importSourceLines`: one optional argument and a paragraph in the comment. User on main: slice/following (gives no mark, needn't act); substrate/people uses the second in a test.
- `identifiersHeld`: new, no user yet.
- "Must act" names slice/follow-readings for all three. `canon merged --dry-run` raises exactly those three notices.

**Notices**
- To close with this pull request: `npj26shyn`, `n4abmhts1`, `ndh5n0xm9`.
- `nwky52gwc` (entities) is closed by rw-2.
- Left open, for whoever lands to look at: `n4ekap81t`, a flaw on `substrate/time` (the documents behind an event). It is outside this task, but it asks something of time's code, and item 440 stops a merge while such a notice is open. `ncev018xk` and `nps1w313k` (a reworded entry, cited nowhere in time or organisations) are open too.

**Technical decisions, with their tradeoffs**
1. A row that something was done for under the mark, and that states the same, is not brought in again, even where another import changed it since. Otherwise the stale row would move the event back and set the cascade off a second time. In time, only its larger event is still set where it lies in none.
2. A row that the mark found already held leaves no trace. If another import changes it before the rows are given again, the row is brought back to what it states and told as moved or corrected, as happens today without a mark. Avoiding that would take a kept row for every row of every reading.
3. After a merge or a split, time names the event that the row attests now. Two events written under one mark and merged since are therefore told as one.
4. In organisations, a row that states otherwise under the same mark is answered for each line written before and again for this call, so a key can come more than once. That happens only if a caller changes the rows under one mark; the "Must act" line says it.
5. A mark is any text of 1 to 200 characters (the packages' limit on ids), spaces allowed, so callers must digest long addresses. `null` counts as left out, as with the packages' other optional arguments.
6. The marks travel in an export with their rows, since they must outlive a copy put back. No read answers them.

**Questions for Bob:** none.
