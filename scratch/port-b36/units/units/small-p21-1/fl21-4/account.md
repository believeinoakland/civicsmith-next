fl21-4: `n8y4qaswn` mended in slice/registers. Branch claude/sm-21-4 in /home/user/sm-21-4, two commits over origin/main (849), not pushed, no pull request.

DONE
- `RowExtract` gives `row` (RowId) and `registerId` (RegisterId), as `rowsMovedAfter` names them, with the words that they are for the package that keeps them and never go into a case or outside the team.
- (a) Sight: no rule needed. A row's id is drawn and says nothing of time, number or project; everybody meets the same id in searches; `rowAt` chooses by what is written of a row, which is told to all, never by what a hidden reading alone found. A register with a row held is listed to all. So slice/case-checks needs no exception.
- (b) An id over time: the feed did not suffice, and is mended. A row that goes whole or gives way was told `period_corrected`. A row that STAYS because other files hold it, while the corrected file's version goes to another row, was told nothing, though the cited place shows the other row from then on; the same when corrected back. Now `period_corrected` is told of each row from which something goes. `RowExtract` says: once that is told, ask for the extract again and keep the id it gives.
- Likes of it, mended with it:
  - while a corrected file's rows are moved in parts, `rowAt` could answer a row of the other period, or of a third, before its turn, and that id could be told of by nothing later. It now goes by where the file stood until the row's turn has come (`homeOf` in src/moving.ts, as `worldFor` does). Found and mended by reading: not reproduced, and no test covers the state in between.
  - a `not_read` row whose last version came to be another was told no `changed`, against the contract's words at `RowStanding` and `RowMoved`. Now it is, and where a later date is the cause its files are set modified at their source, as for any row. Tried once with a scratch case that is not kept, since the task allows one case more: its mend has no test of its own. A row whose shown version is expunged, another being left, is so told `changed` beside `not_read`.

CONTRACT (90,275 -> 90811 bytes, under 91,500; no promise lost)
- `RowExtract`: two fields and a paragraph. Users on main: edge/words (its codes, unchanged), ui/find imports the package. Must act: slice/case-checks alone.
- `RowMoved`: comment, "or a version of it is, as another row's". `RowStanding`: one clause, "Each row from which something goes is told so".
- `canon merged --dry-run`: one notice, on slice/case-checks.

TESTS
- The case of `extractOf` in evidence.cases.ts compares both ids with the feed's `changed`. One new case for (b): corrected, changed after, corrected back.
- moves.cases.ts, "a file whose period is corrected leaves what later files found as it stood": it asserted that nothing is told, which was the fault itself; it now asserts two `period_corrected`. A changed expectation, not a weaker one.
- `pnpm check packages/slice/registers`: passed, 0 failed. biome clean. slice/register-imports, ui/find, edge/words and app/plane type-check.

NOTICES: `n8y4qaswn` is taken here and still open: whoever lands closes it with the pull request's number (`canon notices-done n8y4qaswn --by <pr>`). `notices --below slice/registers` names three more, not of this unit: n2qfkhbnv and ntzaj0qr3 (kernel/store), nh3fz228s (slice/register-list).

DECISIONS, each technical
- An id is kept, and compared until `period_corrected`; the other way, a read of the id at each look, would miss what was changed and changed back.
- `period_corrected` names the row and not which version went. Tradeoff: a case citing another version of that row is void too; what its extract says of the other files changed as well.
- What two rows of one data both hold (only after a `not_read` row's period went and came back) is answered as the one made last, always, where it was the one that shows it first: so the place's id doesn't move without a line.

FOR slice/case-checks: docs/engineering/slices/port/owed/fl21-4.md says exactly what `extractsStated`, `pins.rows` and the line `rows` of `TOLD` do. slice/case-evidence has nothing to do.

QUESTIONS FOR BOB: none.
