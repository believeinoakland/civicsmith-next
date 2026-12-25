# fe-datasets: which of two tables is the later (branch claude/fe-datasets, commit 25681ec6b, not pushed, no pull request)

**The flaw** (`n09de5ydk`) is real: `supersessionsIn` asked for `b.seq > a.seq`, and the old test showed a table declared second superseding the first with no date held of either document. The faulty case itself (an older file declared last) was not run on the old code.

**What was done**
- `substrate/time`: `statedOrder(time, ctx, first, second)` answers "earlier", "later" or "undetermined" (src/dated-facts.ts), by adopted, signed, entered, issued, published and edited; stale dates left out, like compared with like, and every pair must agree. A document the call may not see is as one with no date.
- `substrate/datasets`: `orderOf` (src/datasets.ts) decides every order: `statedOrder`, or for one capture at one extent the order declared. `supersessionsOf`, `supersessionSeen`, `Table.supersededBy` and the new `Table.unordered` all go by it. Nothing is stored; no table or column changed.
- `substrate/analysis`: `tableCauses` hands its context on; comments brought in line.
- `ui/subjects`: `unorderedOf` beside `newerOf`, in a table's row and on its page, as quiet; no button. `edge/words`: `screen.calculation.table-unordered`, "Another version of this table is held, and neither file's own date says which is the later:". It says "table" because a test of that package bars the word "data".
- Its like: nothing else in datasets or analysis takes the order of declaring for that of the sources. `rosterSource` and `tableValidOn` order nothing; the other uses of `seq` are lists, the latest recompute, or which declaration answers for a table.
- Docs: owed/fe-datasets.md; one clause on Calculation in ui-drawings.md; the CLAUDE.md of datasets and time.

**Contract changes and users**
- datasets `supersessionsOf` (takes ctx before the table), `supersessionSeen`, `SupersessionId` (comments): substrate/analysis alone uses them, changed here.
- datasets `Table` (field `unordered`): shown by ui/subjects alone, changed here.
- datasets, head: a new rule, "which of two tables is the later", which those four name.
- time `statedOrder`: new. `canon merged --dry-run`: "The merge would raise no contract notice."

**Tests:** datasets, analysis, time, ui/subjects and edge/words pass by `pnpm check`. edge/words failed once, on the word "data"; reworded, it passed. That wording came after ui/subjects' run, whose tests read keys alone, so it wasn't run again. Biome is clean, the five key lists are current, no citation is stale. Changed cases: the order (tables.cases.ts), two in datasets' fence.cases.ts, one each in analysis' fence.cases.ts and workbooks.cases.ts, one widened in ui/subjects. `statedOrder` has no test of its own in substrate/time, since the task asked for no more: datasets' cases show it with one `issued` date a document. Not shown by any test: dates that point both ways, overlapping bands, other kinds, a date marked stale.
The page was not drawn or set beside the design's picture: the sentence takes the same component as "There is a newer version:".

**Notices to close once the pull request has its number** (`canon notices-done <ids> --by <pr>`); none is closed yet:
- met: n09de5ydk, nv7hgxr5a (datasets); nje1wtc5c (analysis); nraeyc260 (time, by `statedOrder`)
- time, read, ask nothing of it: n42jxrg51, n61chv1kb, nbfgjkk5t, nbw5gkgjk, ncnd3r3mn, ncwpsnen4, nhxz3q76t, nrn5c73r8, ns2e8d41c, nsaenn6kn, nwf3zf7px, nzxev6qvk
- analysis' others stay open for claude/fg-analysis. `canon notices --below` lists many more, on items beneath; whoever lands this judges those.

**Technical decisions**
1. `statedOrder` answers bare words in its signature, with no exported type. Tradeoff: a second user repeats the union; for that, edge/words needs no entry for a code nobody meets.
2. `supersessionsOf` still tells of declarations the call may not see, as before (each is asked of `supersessionSeen`). Tradeoff: its one user must go on asking; for that, the hourly pass marks what holds only for a hidden project's members.
3. Of several tables that supersede one, `supersededBy` still names the one declared first, not the latest by date. Tradeoff: a reader may follow two links to reach the latest.
4. Two tables count as ordered if any declaration of one that the call sees is ordered against any of the other. Where the same bytes were declared from an early and a late document, with other data between, each table can read as superseded by the other, each by its own declaration, as could happen before.
5. Same vintage and period is now compared in SQL on the held canonical text, the same comparison as before. Every pair is judged afresh at each read, so a list of many tables of one vintage and period costs one look at dates for each pair; not measured.

**Questions for Bob:** none. The kinds that count, and that dates pointing both ways give no order, follow the task and `0f45ks`; the canon asks for no other list.

**For the canon:** the sentence of `nj9e72` on a table declared later goes (in the unit's page).

**Left for whoever lands it:** push, pull request, close the notices above. A member stating a source's date is claude/fg-datasets'.
