# Left (br-cells, 1226)
- Lands after claude/br-public (1266) and claude/br-after-x (1224), both to be merged in again if they move; no pull request opened. body.md is its text.
- Suites not run, by the task: slice/renditions (covering.cases.ts: two cases changed by the writer, one new, "a home whose number and street stand in two cells"; src/covering.ts now passes `together`), slice/case-checks, slice/case-document (one word, one shape), edge/words (one word). All typecheck.
- slice/case-facts' LeftOutOfCopy has a new value, `whole_cells`; if br-public touches the same lists the merge is one line in each of four files.
- Covered copies made and kept before this lands keep what their formulas gave: they are found by the places asked, not by how they were made. Matters only where a team already has such copies.
- Structured references (Table1[Payee]) are never followed, so in a workbook whose formulas are written so, all of those lose their results once anything in it is covered. Following them would need the tables' ranges and headings.
- An Excel "camera" picture of cells is a picture: told in `unread`, as any other, not taken out.
- In a table of separated values, an address that stands again over two cells of another row, unmarked, refuses the copy without saying which row (`still_hidden`); before, it named the cells. printedDetails lists all of an address's places together, so only one who picks some of them meets it.
- `canon notices --below` before the merge, for notice nam833n7m: the lander's.
