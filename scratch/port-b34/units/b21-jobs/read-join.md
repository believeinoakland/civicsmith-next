# Joining, and the reading of the table job
SOUND after the mends.
## Joined
rule a57d5053a0, editions 4a5c569663, table f3109e45db, origin/main. Conflicts: JobName, contract, words, CLAUDE.md, owed page; all kept. The lockfile differs by the packages' own links.
## Table: mended (13a1fc825f; 042e6fe58d in the exchange)
1. **A grand total kept beside its subtotals, or beside a part of a part, was added in without a word.** Now a fault where the cells show it (`sumRowsOf`).
2. **"Department | Amount ... Total" (two columns): a total kept with all its parts was no fault and nobody was told.** Now `twice`; also for a total at the top, and for a count of rows.
3. **An AI's "no" to what came out was lost,** and the member saw the figure alone. Now `stands: false`.
4. **Cells that weren't read ("(500)", "€7") and that the AI left out were passed over in silence.** Now `unread`.
5. **A right recipe on a column of "€5" or "5.1.2041" was called wrong,** firmly, against ruling 4 of pr-table.md. Now it isn't.
6. **"€1,000", "€200" were put in order by letters** and shown as what came out. Now nothing comes out.
7. **"13/5/2041" beside "5/6/2041":** the second was read as May. Now neither is read.
8. **"None" as the right answer had no result** (item 1337). Now no rows, no groups, 0 or $0.
## Table: judged right
Negative numbers as "-$5" are read, "(5)" isn't; currencies and bare numbers don't mix (found/calc refuses); ties on a day all come out; hostile cells, headings and titles stay on their line; every figure shown is found/calc's; what is done apart is needed, since its grammar has no top row and no order of words. Time: at most 60 rows and 20 columns, so thousands of rows are refused before anything is made.
## The four places in the sisters (296ebd4827)
- **Blank document:** two editions with one blank said that every sentence is "gone" or "new". Mended (`unread`); an old case held the fault as right and was changed.
- **Second difference hidden:** another account told of the first clashing paper alone, and a rule of the first untold day alone. Mended.
- **Fault unsaid:** the table's "no" (above). **Days beside sentences without them:** no other job has it.
## Arch, item 1338 (3b9e42df3e)
Nothing hangs on the AI's own sentence about another account: `atWill` in the exchange, five forms in one case.
## Run
`pnpm once` of table-figures, every-fault, later (each green at first) and another-account; `pnpm check` of ai-exchange, ai-jobs, edge/words; then ai-exchange and ai-jobs again, since item 1338 came in while the first was running. Not run again: edge/words, since no code of a contract changed after it.
