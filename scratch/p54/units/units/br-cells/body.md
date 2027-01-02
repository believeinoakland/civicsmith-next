In a sheet, a table of separated values or a table of an office file, only the house number and street, or the telephone number, are taken out of a cell. The town, the ZIP code, the neighborhood and whatever else the cell says stay, in the copy's file and in the text that goes with it. Before, the whole cell went. (Harvest item 1226; notice nam833n7m; canon vdyj3p.)

- One mark of fixed length stands for what went, the same in the file and in the text.
- Of an address that stands over several cells of a row, each cell loses only what of the address it holds: the street goes, the town stays.
- A workbook's cell goes whole, as before, where it holds a number, a date, a formula or what a formula gave, a heading its table names its column by, or words the format writes by codes. Where more went that way than was to be covered, the copy says so: a new reason, "whole cells of a sheet, and results of its formulas, that could tell what is covered", stands among what a copy leaves out besides, on the case's page and on the screens.
- The copy is still proved by reading it back: each cut cell must say exactly what it said with marks in the gaps, and what was covered is looked for in every other cell and hidden part. It is now looked for by itself, not with the rest of its cell, so it is also found where another cell holds the same address among other words. Such a copy is refused and says where, as for a document's paragraphs.
- A house number and a street that stand in two cells are looked for as one address, not each by itself: a street called Main refuses no copy that says "Main contractor", in a sheet, a table of a document or a page. `redactFile` takes this as a new option, `together`. A piece that is an address by itself too, or that says several things, is still looked for by itself.
- **What a formula gave, and what stands beside the cells, by two short lists.** Before, `=LEFT(A2,6)` kept a piece of the street and `=LEN(A2)` its length. Nothing is followed to find that out: what isn't on a list goes, so the rule can be checked by reading it once.
  - A formula keeps its result only where it is made of numbers, texts, signs of reckoning and comparison, single cells, ranges with both ends written, and these functions: `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `COUNTA`, `COUNTBLANK`, `PRODUCT`, `MEDIAN`, `ROUND`, `ROUNDUP`, `ROUNDDOWN`, `INT`, `TRUNC`, `ABS`, `SIGN`, `MOD`, `SQRT`, `POWER`, `IF`, `IFERROR`, `AND`, `OR`, `NOT`, `TRUE`, `FALSE`, `ISBLANK`, `ISERROR`, `ISNUMBER`, `ISTEXT`, `LEFT`, `RIGHT`, `MID`, `LEN`, `TRIM`, `UPPER`, `LOWER`, `PROPER`, `CONCATENATE`, `VALUE`, `DATE`, `YEAR`, `MONTH`, `DAY`; and where none of those cells is covered or lost its own result.
  - Of every other formula a mark stands for the result, and the formula stays, so that a program works it out again when it opens the copy.
  - A chart, and a shape that shows a cell, keep their figures and words only where all they are drawn from is such ranges with nothing covered and no lost result in them. Else a chart keeps its form and where it is drawn from, and loses its titles too.
  - Of the parts beside the cells only those of a known kind stay, and only where the workbook leads to them.
- With these go a filter's values, and the row heights and column widths that a program had fitted to such cells.
- Covered copies of workbooks (XLSX, ODS) made before this are made anew, since they kept what formulas gave; a case that stated one lapses, as with PDFs.

**Limit: which results are lost though they may tell nothing, once any cell of the workbook is covered.**
- Every total and count over a range with a covered cell in it, and whatever is worked out from it.
- Every formula with anything beside the list above, whatever it reads: a named cell or range, a look-up (`VLOOKUP`, `XLOOKUP`, `INDEX`, `MATCH`), a sum or count by a condition (`SUMIF`, `COUNTIFS`), `SUBTOTAL`, `TODAY`, `TEXT`, a table's column by its name (`Table1[Payee]`), a whole column or row (`B:B`), an array or a spilled range, another workbook, several sheets at once, a table of trial values, an add-in's function. *Tradeoff:* a workbook written with these shows marks in many places until a program works it out again; the copy says that results were left out.
- A chart drawn from a named range, a whole column or figures of its own loses its figures and words.

**Limit: what else goes from such a workbook.** What a form's controls were set to (in OpenDocument of those linked to a cell), scenarios, queries and connections, named sheet views, what the workbook kept of other workbooks' cells and of live data, properties linked to a cell, the fields of a linked data type, and pictures placed in cells, which then show as an error. A dynamic array becomes an array of the older kind.

**Limit: which workbooks give no copy once a cell in them is covered.** The member is told that the file can't be copied, and may give another, such as the sheet saved without that part.
- One with a pivot table, whatever is covered (in Excel as before; in OpenDocument new).
- An Excel workbook with an ActiveX control, a sheet of old macros (Excel 4) or old dialogs, drawing by hand in ink, or any other unknown part that its sheets name.
- One with a linked ("camera") picture of cells, unless they are a plain range with nothing covered.
- An OpenDocument workbook with a scenario, or with an object in it that is neither a chart nor a formula.

A workbook in which nothing is covered is copied as before.

A cut cell is written as plain words in the cell's own look: a bold word within it is no longer bold.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
