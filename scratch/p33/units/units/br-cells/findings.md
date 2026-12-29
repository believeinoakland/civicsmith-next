# Findings (br-cells, 1226), blind reader and mender
Read: diff against origin/claude/br-after-x of found/redaction, slice/renditions, slice/case-document, slice/case-facts, edge/words.
The cut itself (leftIn, withoutCells, proveCells, inRow, takingOutOf, withoutStretches, separated values, ODS): no fault found. Rich text runs, sounds, links and shared strings go with the rewritten cell; a string another cell uses stays and is then found there.
Mended:
1. Formulas' kept results (named by the writer, on main too): src/formulas.ts follows references; see body.md. Array cells and spilled ones by the array's range; SUMIF/AVERAGEIF widened to the other range; a data table's cells always.
2. A row's fitted height (XLSX ht without customHeight; ODS use-optimal-row-height) told how many lines the words took; ODS use-optimal-column-width likewise. On main too.
3. A shape whose text is a cell's (textlink) kept a piece of it.
4. A chart drawn from whole columns beside another range, or from a sheet written in other letters, could be taken for not drawn from the cell (XLSX). Now by the same reader as formulas.
5. Common words: an address over two cells was looked for piece by piece ("Main", "1234"), so "Main contractor" or any 1234 refused the copy; cutting cells made that likelier ("Main Street" of "Main Street, Oakland"). Now `together`: the whole, and any run of pieces that is a house number with words after it. A piece alone, with its siblings unmarked, is still looked for by itself.
Looked at and sound: comments, validation lists, names, conditional formats, external caches, sheet views (all searched as hidden parts for the whole passage and four words together), pivot caches (refused), filters (gone).
The two changed cases of covering.cases.ts: right. The first marks A2 whole since the found place is now part of it; the second's new reading, "Jane [mark] or evenings 5550199", is what vdyj3p asks.
Words for whole_cells: changed, since results of formulas are among them.
