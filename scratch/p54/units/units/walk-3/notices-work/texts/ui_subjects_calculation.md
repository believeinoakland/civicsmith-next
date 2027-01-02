On ui/subjects `calculation`, kind flaw. Third walk, A-1 and A-2.

**Third walk, A-1. Weight 3.** Seen by Ann on the page of their own spreadsheet, whose cell B1 they had tied as 75,000 to "The total price of the works is £72,000.": the page says that the figure wasn't found in those words, and two lines below "cells that agree with their source: 1".
Cause: src/calculation.ts:462 words the count of `comparisons` as "source" for every tie. Of a tie to a figure it is the cell held against the figure that the member entered, not against the document (substrate/analysis, `BindingComparison`); `typedDoubts(inText)` stands right above it.
Should: for a tie to a figure, "cells that agree with the figure entered: 1"; "source" only for a tie to a table. The same for those that differ. Two sentences in edge/words, one condition here.

**Third walk, A-2. Weight 3.** Seen by Ann, before and after tying: the page of a spreadsheet that the team bound shows no result. Its one formula gives B3 = 25,000 in the file; the page has "What went in", "formulas" and "This was worked out in a member's spreadsheet. Its figures are that spreadsheet's own.", and no number, nor which cell is the result, nor that it has none to show.
Cause: src/calculation.ts:1034 draws that one sentence in place of `cameTo`, and `workbookOn` draws no result, since `Workbook` of substrate/analysis (the answer of `readWorkbook`) gives none. Only `calculationForCase` has them (`WorkbookForCase.results`, made by `resultsOf` in src/workbooks.ts).
Should: the page gives the cells its results stand in, each with the value that the file holds, said to be the file's own and not worked out here; or says that there is none to show. So `Workbook` answers the same `results` as `WorkbookForCase`. To mind: what is kept from the call, and what a tool tells a model (src/model-uses.ts).

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
