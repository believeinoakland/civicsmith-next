# Findings of the fifth reading (br-cells, 1226; pull request 1288)
Read whole at 45a59e446a: formulas.ts, beside-cells.ts, cells.ts, office-parts.ts, office-telling.ts, package.ts, found/formats' XLSX and ODS walks, and the tests against them. Mended in d767961b12 (read by nobody else).

Proven by the reading, after the mends:
- Every function on the list reads its arguments alone. Names, intersection by @, spill (#), arrays ({} or t="array"), data tables, 3D, other workbooks, R1C1, whole rows and columns, prefixed or localized functions, structured references and ranges worked out (:) all fail the pattern. A blank or a comma between two ranges only makes more be taken as read than is. Implicit intersection reads a part of the range written.
- Shared formulas are judged as shifted to their own cell; an array's by its whole range. Loss goes on by a queue in which each formula is lost once, so chains and cycles end; past the limit all are lost.
- Shared strings no cell shows are emptied, runs and phonetics with them; fitted heights and widths go for lost results too; filters likewise. A whole address pasted as a value is found by the search.
- Strays go with their relationships and content types; one the markup names refuses.
- Ordinary workbook: totals, chart, table, comments, form control, styles still give a copy (the fixtures and cases); freeze panes and filters stand on the list (sheetViews, autoFilter), by reading alone.

Holes mended, each by a shorter list or a narrower pattern:
1. A name that looks like a cell passed as one: A0/A01, or TAX2020 from a program with fewer columns (LibreOffice before 7.4). Also a number run into a sheet's name (2020Budget!A1).
2. An unknown addition (ext) deeper than the sheet's own stayed; now all are judged, a condition's number (id) being allowed.
3. A hyperlink's display attribute kept what its cell showed, a lost result too.
4. A newer chart's name formula (nf) wasn't asked whether it is clean.
5. An emptied chart kept where its legend, title and axes stood. In OpenDocument these are reckoned from the width of the words (the fixture shows it); in XLSX the layout goes.
6. A shape fitted (spAutoFit) to the words of an unclean cell kept their size: refuses now (part_unread).
7. OpenDocument: form:properties of a linked field, a chart's cell-range attribute, and unknown things in a sheet beside its rows.
Without cases of their own: the cell-range attribute of 7.

Limits left, not mended:
- OpenDocument keeps cells of another workbook as sheets (table-source); they are shown and read as sheets, so a piece of an address in one stays as in any plain cell. The contract's line that such cells go ("the cells it kept of other workbooks", program_data) holds for XLSX only.
- A formula whose own text holds the address as a literal is emptied, but a piece that it gave (LEFT("12 Elm Street",6)) stays, as a pasted value would.
- A result a program never worked out anew (manual calculation) is judged by its formula, not by what it once was.
For the pull request's text: a shape fitted to the words of a covered or lost cell refuses the copy; an emptied chart is laid out anew.

Runs: test/office.test.ts by once (passed first time), then the package's one check (passed). Nothing else.
