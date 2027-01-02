# `nb4kv94qp`: does a Word table's row need a field on `RecordPaper`? No, it is code alone
2 January 2027, a worker of Port B #36, by reading alone. Nothing of it is built.

**Why a row comes apart.** In a document's body each paragraph of a cell is a unit of its own with its own place (`found/formats`, `table-cell`), so to the assistant each is a page of its own in `RecordPaper.pages`, and a line of its own to an AI.

**What is there already.** `UnitShown.cell` of `intake/text` says for each such unit its table and cell (`doc-table`, `{table, cell}`), and a whole table is a place too: `{kind: "doc-table", table}` can be read, stated and opened (`found/passages`, `intake/text` `src/passages.ts`).

**Ruling.** `slice/assistant` makes of the cells of one table one entry of `pages`: `address` is the table's, `page` `null`, `text` its rows in their order, one line each, the cells apart by a tab, several paragraphs of one cell apart by a space. That is the form in which a sheet's and a web page's rows come already (`nwqfmwbyp`), so `sentencesIn`, the notes ("table_row") and `PaperSentence` take it as it is. The same stretch goes into what the run has read (`ReadInRun.own.parts`, which is address and words), so that the check finds the row at the table's address. No field in `found/ai-jobs`, `slice/answer-check` or `slice/run-kinds`.

**Tradeoffs.** A sentence leads to the table and not to its cell. Rows that weren't read aren't told between two that were, as with a sheet. The text of a row is the program's joining of the cells' own words, as of a web page.

**The other way,** a field `row` on each page and `cells` on `PaperSentence`, would reach `SentenceRests` and every place that holds a quote to one address: three contracts for a link to the cell.

**When.** LATER, before the job is offered: where pages are made (`searching.ts` `PageRead`, `using.ts` `own.parts`, `exchange.ts` `papersOf`), some 60 lines and 50 of cases*. It doesn't touch the types of 4a to 4c. Also there: pages are counted by address, so a table counts as one.
