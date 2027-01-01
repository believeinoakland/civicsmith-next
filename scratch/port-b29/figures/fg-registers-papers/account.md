# fg-registers-papers: account

Done, on claude/fg-registers-papers (three commits, not pushed; from b44ff1def, main has moved since). Documents alone; nothing under packages/.
Files: docs/engineering/slices/splits/contracts/slice-register-list.ts (new), slice-registers.ts, slice-register-imports.ts; splits/register-list.md (the drawing, 11.0 KB), splits/registers.md (head), splits/README.md (row, sizes, "Open"); port/owed/fg-registers-papers.md (new), w9-registers-contracts.md. ORDER.md isn't touched: its line is in w9-registers-contracts.md, "The plan of the splits".

Sizes, formatted / bound (binding made by script, then formatted):
- before: slice/registers 87,244 / 89,562; slice/register-imports 72,127 / 74,991
- after: slice/register-list 43,845 / 45,122; slice/registers 79,776 / 81,652; slice/register-imports 75,441 / 78,305
- Two checkers each for the last two. Halves: registers at "two files side by side", imports at "the rows of a reading". Undivided registers would be some 113,000 (estimated).

Checked: the papers type-check with every paper and the contracts of main, with found/civil-time of claude/fg-civil-time (38c02b20c) and substrate/time of claude/fe-datasets (25681ec6b); FigureStanding was declared in the scratch copy, since no branch had found/calc's. 25 errors before and after, the same, none in these papers. By script, of 224 items 172 read as they did, 51 changed, 1 gone; 49 moved to register-list (48, and UseLimit passed on), every one still offered by registers; registerRead and openRegisterFile now take the handle of register-list. No new name is another contract's. Not done: no second reader has read the papers or the drawing.

Changed items, their users and why. No package is a user today: these are papers. Users on paper: register-imports (R), case-evidence and case-checks (C), ui/find, edge/words, app/plane.
- register-list: ColumnRole (role `amendment`), StatementMalformed (that role), registerRead and openRegisterFile (R; its handle); RegisterFrom, RegisterHeld, RegisterStated (cross-references alone).
- registers, for the period, date and standing: SourceFile, RowId, RowVersion, RowStanding (both tables), RegisterRow, searchRegisters, readRow, RowExtract (C), RowMoved, rowsMovedAfter (C), sourceFileOf.
- registers, for placing in place of refusing (R): PartHeld, partStands, rowsMeeting, RowsAgainst, StretchCompared, setAgainstHeld (takes the call's context), markRows, RowsKeep, RowsKeptNow, keepRows, keptOf, rowsOfReading, noteRead, registerImportsSeen (a second reader).
- registers, for the cut: REGISTERS_PACKAGE, RegistersStart, RegisterRowsConsumer, startRegisters, registersRebuild, forgetNamedWords.
- imports: OlderFile gone; RegisterImportsStart, startRegisterImports, ImportPlan, ImportRefused, planImport, ReadingCut, ImportReading, RegisterImport, PlanStale, importRegister, readImportAgain, readingRows.
New: 19 in register-list, 16 in registers, 3 in imports, listed in the drawing; PartSettled, PlanFile and PeriodUnconfirmed are the imports'.

Notices taken: none closed, since papers close none. What the code will close is named under "For the scripts" (new10q472, ndxc5gnx7, nsf1swrdj; n4df3fj3s for askForWork's id).

Technical decisions, with their tradeoffs:
1. A row is of one part and period, so "gone" can't cross periods. One key in two periods is two rows.
2. Of two files that can't be ordered, as two of one day, the one that has a place keeps it and the other stands beside: which leads then depends on which came first. The row says how many versions stand beside; a finer date settles it.
3. Whether a file spoke of a row is judged by the import's filter, asked through a slot and never kept twice. Once an import is expunged, its files speak only of the rows something was written of.
4. No row comes in without a period confirmed, or that the list is "as it stands". One more step for the member; no import can be begun with its period undetermined.
5. A period corrected after rows came in carries over the rows kept from that file; the file speaks for no others until it is read again.
6. A case says that the team dated a file, not the member's name or reason.
7. For an unattended reading that finds an earlier state, the reason reads "none given yet".
8. Until intake/gathering takes the reason, slice/registers keeps it with the file.

Possible questions for Bob, for whoever lands this to raise, each ending "Do you agree, Bob?", after looking for an open one on the entry:
A. The cut (on 12yhgm; he must see it before code). What is divided: what registers there are, from the rows held of them, because the rule on a register's files made the package too large. Options: the registers alone beneath (88 KB left, at the line at once); the same with what a file says of itself (82; chosen); search of differences and evidence above (some 106 left, not enough alone). Cost: one package more to start, one slot. Undo: put the papers back into one before code. Nothing a member sees changes by it.
B. On jfhj0y: a file fetched from a register's own address that states no date, and whose source gives none. Options: (1) the moment the source gave it counts as its date, and is shown as that (chosen); (2) it is undetermined until a member dates it. Cost of 1: an old file newly put at that address would lead until a member dates it. Cost of 2: a watched register without dates never tells of a change, since every reading stands out of order.
C. On xrz93h: a difference is cited row by row, each with both files. Options: (1) that (chosen); (2) also the whole difference as one piece of evidence, such as "412 rows went". Cost of 1: many rows are cited one at a time, and the count itself can't be. Cost of 2: a new kind of evidence, through content, inquiry and the case file.
D. On xrz93h: citing a difference tells every member what both files say of that row, also where a hidden project's reading had only found it unchanged. Options: (1) that, with the screen saying so first (chosen); (2) refuse such a row. Cost of 2: the member can't cite what they see.

What the next one must know: look FigureStanding, CivilPeriod, comparePeriods and statedOrder up on main before the code. 0vxfpt has one sentence that is untrue today; the words for it are on the unit's page.
