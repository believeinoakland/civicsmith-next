# Pull request 992 read blind (claude/sm-b5-rows, 79283ddde)

Main's side: the four packages at 544098e42 (origin/main at the branch's base; the same there as in /home/user/civicsmith-next at 3cd5a542c, which lacks this change), unpacked beside the scripts, since that worktree has no node_modules. "Run": the packages' own `rowCutter`, `leavingOf` and `cellCutter` on both sides, over the same tables, profile oakland-alameda; scripts in $S/p19/b5-read992. No suite, no Worker, and `addWorkbook`, `declareTable` and `slice/registers` only read. The mends below were not tried.

What limits all of it: only cells of text are at stake. Register columns of days, identifiers, amounts; cells that read as their number column's type in a declared table; numbers that a workbook stores as numbers: all stay (read). So a loss needs a "Value" column held as text: a register's column of words, a CSV declared as text, a workbook's numerals kept as text or a formula's text.

## Must be mended

1. **In a workbook a kind's heading goes on over the next table when no blank row parts them.** `substrate/analysis/src/cell-contacts.ts`, `besideIn`: `pairs = inRows(...) ?? pairs`, ended only by an empty row.
   "Type|Value / Home phone|5550142 / Item|Amount / Telephone|1234567 / Cell phone|2345678": both budget figures go; main keeps them. The same with a title row "Budget FY26" between, with "Account|Description|FY26" over "Telephone|1234567", with "Fund|Line|FY26" under "Name|Kind|Value" ("1010|Cell phone|2500000"), and "Permit|Number" over "Public telephone|2401234". Whoever adds the workbook loses them, in what is held and in `differing`. Breaks the contract's own promise: "Amount" names a thing of its own, so the cell before it doesn't speak. Run; also met by the random tables.
   Mend: a row of words alone, no figure in it and no "@", ends the pair unless it is one itself. Cost: after a row "Name|Ann Lee" the numbers below stay, as on main.

2. **"Cell phone", "Mobile phone", "Phone/Fax", "Cellular telephone", "Phone (cell)" count as saying whose or which.** `found/jurisdictions/src/heading-lines.ts`, `phoneKind`: `isOnes: all.length > 1` counts words, though both are the telephone's own.
   So "Type|Value: Cell phone|1250000" goes (the guard for round thousands is skipped), and "Type|Number: Cell phone|4501235", a line of a telephone bill, or "Mobile phone|2401234". "Phone|1250000" and "Phone|4501236" stay. All three packages. Breaks the contract of `inRows`: "Under 'Number' it must say whose or which", "in no round thousands where the first says only 'Phone'". Run.
   Mend: `isOnes` only where a word of `whose` was met (set it in the loop's last branch), or a side word beside a plain one ("Home phone").

3. **The stated loss, "Type|Value: Telephone|1234567", must stay.** Same function; all three packages. Run: also "Phone", "Mobile" (a count of devices: "Mobile|5234567" beside "Desktop|6234567"), "Fax", "Cell", under "Field|Value", "Type|Details", "Label|Info". In a workbook it takes the unnamed total below too: "Telephone|2345678 / (blank)|3580245" loses both.
   The rules don't accept it. 934 (2) accepts a budget's line "Telephone" in `slice/renditions` alone, in a covered copy, and its tradeoff rests on "until a member says that they are no telephone's". 935 (3) is of a column's heading, "until a member says that they are no number". 935 (6), the one on a declared table, speaks of "its heading" and adds that "a sum in a column of numbers stays"; it says nothing of a cell in the row. Mend3's table, which governs: at the head of a row, in what is kept, "seven or more, **but no sum**; elsewhere not asked". Seven digits run together after a bare "Telephone" can't be told from a sum, so doubt keeps them. (881, Bob's, is of a figure where nobody has said what it is, so it doesn't settle this.)
   966, the latest, says it outright: of what the team keeps nobody can say no, "so doubt keeps the figure, unless a ruling says otherwise"; and (11), "in a proposed table a run-together figure is a sum unless its heading says otherwise".
   One thing for the other side: in a declared table a member can say beforehand that a column's contacts are nobody's (`Column.contacts`), and the captured file isn't changed. A register's rows and a workbook have no such word.
   Mend: where the cell says neither whose nor which, and neither heading says "phone" or "contact", leave a figure of 7 or 8 digits run together: `isOnes || isOfContacts || !/^\d{7,8}$/`. "Home phone|5550142", "Contact type|Contact: Phone|5550142", "Telephone|612 345 678" and ten digits still go. Cost: "Kind|Value: Phone|5550142" stays, as on main.

4. **Round thousands after a kind that a budget has too.** Same function, `isNumberAlone`: the guard is off wherever two words stand. "Type|Value: Emergency telephone|2500000", "Public telephone|1250000", "Business phone|1250000", "Office phone|2345000" go; main keeps them. These are ordinary budget lines, and the round figure is the sign by which the branch itself tells a sum. Run.
   Mend: ask `ROUND` of every kind (drop `isOnes ||`). Cost: a real number that ends in 000 stays.

5. **A runaway of time on one cell.** `heading-lines.ts`, `isNumberAlone`: `digits.replace(extension, "")`, whose `,?\s*` begins anew at every blank. A cell "5550142", many blanks, "Z" under "Kind|Value" beside "Home phone": 40,000 blanks 1.9 s, 100,000 blanks 11.4 s; main 0.03 and 0.1 s. It grows with the square, so the 500,000 blanks of `register-files`' own test ("However long a cell is") would come to about 5 minutes (reckoned, not run). A register's file or a CSV from outside can hold it; it blocks the object. Run.
   Mend: after the trim, no cell longer than `KIND_CHARS` is a number alone.

## For the coordinator to say

6. "Business phone|4501234" and "Public telephone|2401234" under "Type|Number" (a bill's account, a permit's number), and an exact sum "Emergency telephone|2512345" under "Type|Value", go; main keeps them. The contract says so ("must say whose or which"), and the words do name a telephone, so I don't call it a must. But "business", "public", "emergency", "main" and "office" say it of a line of a budget or of a permit as much as of a person's number. Narrower: under "Number" only a word for a person ("Owner's cell") or "home", "personal", "private", "work". Run.
7. "Contact method|Details: Phone|2401234" goes. A contact method is how a request came in, which the contract itself keeps out under "Source"; "Contact type" is told from it by nothing. Run. Mend: leave "contact method" and "contact means" out of the kinds, or ask for whose under them.

8. 966 (6) says "a register's cell goes by its column's heading alone". This change to `register-files` ends that. If it is meant, the new ruling must say that it takes the place of (6); else the cell beside is not to be asked there. Read.

## Small, not a must

9. "Telephone|1234567-", a sum less than nothing with its sign after it, goes: `FIGURE` knows the sign only before. Mend 3 doesn't cover it; let `FIGURE` take a sign at the end. Run.
10. Two rows of a register with no key that differed in such a number alone read alike afterwards, and a row held before reads as changed (`slice/registers/src/cells.ts`, `knownBy`, `isAlike`). So with any number that the finder learns to find. Read.

## Looked at and right

- 9,000 random tables through all three, 329,628 cells: nothing that main leaves out is kept, and no crash. 202 kinds of loss, every one after a telephone's word; in registers and declared tables all under a pair of headings that the contract names, in workbooks also under finding 1's.
- Kept as on main: "Category|Amount", "Account|Description|FY26", "Item|Amount", "Expense type|Value", "Type|FY26 Value", "Service type|Account number|Value", "Case type|Details", "Permit type|Permit no.", "Value ($)", "Value 2025", "Value FY26"; a filled cell between the two; "Total", "Subtotal", "Telephone expense", "Phone system", "Mobile home", "Cell phones".
- Figures kept: decimals of any length, days in every order, years, dockets, "1,234,567", "(1234567)", "-1234567", EIN, coordinates, a parcel's "012-0345-006-00".
- Workbooks: headings don't pass from sheet to sheet, nor to a table beside; a blank row ends them; a kind over several rows is told down to the next row with words of its own; "Total" and "Permit" below are left.
- `inLine` is unchanged by the move of "main", "direct" and others to `which`, in 14 lines of headings tried.
- Time else: 50,000 rows 5.4 to 7.1 s (declared table), 5.4 to 7.0 s (register), 8.8 to 11.1 s (workbook); 2,000 rows of 300 columns, 23 to 37 s. No runaway.
