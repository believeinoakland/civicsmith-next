The extract of a cited register row now says which row it is of and which register, by the ids the feed `rowsMovedAfter` uses. So a package that holds a checked case can tell whether a move was of the row it states. This mends the flaw `n8y4qaswn` of `slice/registers`, one of those found on main that no job had (rulings 531 and 533).

## What it does

- **`RowExtract` gives `row` and `registerId`.** They are for the package that keeps them. Neither goes into a case or outside the team.
- **A row that loses a version to another row is told `period_corrected`**, also where it stays because other files hold it. A place cited in the corrected file shows another row from then on, and nothing told of that before.
- **A row looked for no longer (`not_read`) is told `changed`** when its last version comes to be another.
- **A file corrected to another period and back brings its rows back**, whichever of a row's files left or returned first. Before, a row could stay away though the contract says each is then as it was.
  - Where the row's key came in anew meanwhile, the row of that key takes the file's word, so one key isn't held twice.
  - Where a file has the key on more than one row, those rows are known by their cells, and the row corrected back is held beside them.
- **While a corrected file's rows are moved in parts**, a cited place goes on answering the row of the old period until that row's turn has come.

## How it was checked

- `pnpm check packages/slice/registers` passed on the final code, after `main` was merged in: 113 tasks, 0 failed.
- New cases: the ids compared with the feed; a cited place that comes to show another row and back; a row left by its two files in either order and corrected back; a `not_read` row that leaves and comes back; and a row corrected back where its key came in on two rows.
- A second agent read an earlier state and found the fault of the row that stayed away. The code that mends it was read again before this was opened. That found one fault, mended in `15a7ae68d`: with a key on two rows, the first was given what the file said of another. Nobody but its author has read `15a7ae68d`.
- 24 random runs of corrections found no row untold and no key held twice. They ran before the last two changes and were not repeated.
- `main` merged without a conflict and had not changed this package. `ci` runs the packages that depend on it.
- **Not tested:** what a cited place answers while rows are moved in parts, which was mended by reading. A `not_read` row told `changed` was tried once in a scratch case and has none of its own.

## Contract changes, and who must act

- `RowExtract`, `extractOf`, `RowMoved`, `rowsMovedAfter` -> `slice/case-checks`, in three places of its own, given in [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-21-4/docs/engineering/slices/port/owed/fl21-4.md). `canon merged --dry-run` raises this one notice.
- `RowStanding` -> none: its words on a corrected period, namely which rows are told and which goes whole under its own id.
- `edge/words` and `ui/find` import the package and have nothing to do.

## Technical decisions (text for a §6 item)

> **A cited row is known by its id, and a corrected period tells each row that loses something.** 26 December 2026, decided by the session that built it, under Bob's delegation (items 208 and 243); none of it Bob's words. (1) `RowExtract` gives the ids of its row and register, to be kept and never stated. An id kept is compared until `period_corrected` is told of it; then the extract is asked for again. *The other way:* a read of the id at each look, which would miss a row changed and changed back (`4v8k5m`). (2) `period_corrected` names the row and not which version went. *Tradeoff:* a held case that cites another file's version of that row is void too, though what its extract says of the other files changed as well. (3) A row keeps its own id in another period only where no other file ever had it; else a new row is held there and the first id names it. *Tradeoff:* a row more, against losing what the other files had said. (4) *Reading* of `RowId`: a row corrected back gives its word to the row that has its key by then only where the key is on one row of each, or where the two read the same. Otherwise each is known by its cells and both are held. (5) *Reading* of `2x4bv8`: neither id tells a member anything withheld, since a row's id is drawn and is the same for everybody, and the extract chooses the row by what is written of it alone.

## What is left open

- `slice/case-checks` has still to take the ids up. Until it does, it goes on as now: each move reads as not known until the case's preparer judges it again.

Known faults of this change: none. Questions for Bob: none.

## Notices

- `n8y4qaswn`: met whole. This pull request closes it, and no other.

Landed past, by item 533, since this branch doesn't touch what they speak of:

- `n2qfkhbnv`, `ntzaj0qr3` (`kernel/store`): changed requirements on court orders and published editions. Nothing here deals with a published edition.
- `nh3fz228s` (`slice/register-list`): that package registers no focus reader for its bundles. It is to be mended there, and an extract doesn't rest on it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
