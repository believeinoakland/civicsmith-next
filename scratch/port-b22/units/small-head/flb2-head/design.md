# flb2-head: design
- found/redaction: `look(text, of, beside)`; `beside: CellBeside | null`, given with each cell: `column` (headings above it), `row` (first cell of its row where that has words), `before` (row from the nearest words before it), `after` (next filled cell).
- A column's headings: cells with words above it that stand in a row of words alone, or over the column's first figure; heading rows one right above the other also joined; an empty cell of such a row takes the words at its left (span), not a lone title in the first column; first six + last six, each once, <= 120 characters. State per column, so one pass, linear in cells.
- csv/xlsx/ods: rows of readCells. docx/odt: units' `cell`, by table (goes on over pages as one). html: `table-row` units, rows that follow each other as one table; each cell a passage, the row a "row". pptx/odp, PDF, pictures: found/formats and found/formats-pdf tell no cells -> none told; said in the contract, flaw notice.
- found/jurisdictions: `headingLabel(heading)`: how a heading is put before a cell for `contactFinder` ("– Home: "). Colon, since "Home" and "Work" alone over a column are labels; a dash first, so that "Number" alone is no contact line's.
- slice/renditions: asks the finder of the cell alone, under each heading, and with its row's words; results are joined, never taken away. Second pass and `ToldByRow` go.
- substrate/datasets `leavingOf`, slice/register-list `cellsRead`: have the heading, use the label.
- Notices: register-files `rowCutter` and analysis workbooks are given no heading.
