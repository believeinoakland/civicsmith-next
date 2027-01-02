# Findings of the third reading (br-cells, 1226), Port #34
Read: 78d94bd93, the merge's two places, formulas.ts, cells.ts, words.ts, covering.ts whole, office.ts where it calls them, found/formats' workbook, cell list, XLSX and ODS walks, renditions' tables, copies, covered-text, forget.
(1) The shape. Following references is right in itself: a formula was already kept only where every sign of it was understood. Two things were lists of what is bad, and are now lists of what is good:
 - Functions: any not in FOLLOWED (some 200 that read only what they are given) loses its result. Before, an unknown one (an add-in's, a new program's) was taken to read nothing.
 - Parts of an XLSX: any whose outermost element isn't in CARRIED stays behind once a cell is covered (real ways out: a named sheet view's filter values, results kept of live data in volatileDependencies.xml), and so does a sheet the workbook doesn't name. Pivot tables under any name, macro sheets and ActiveX controls refuse.
Other ways out mended:
 - ODS charts, filters and form fields drawn from several ranges of which one is a whole column, or a sheet written in other letters, were held not to be drawn from the cell. One reader (References.isDrawnFrom) for both formats now; the ODS pattern is gone.
 - A chart or drawing was known by its file's name; now by what it is. A chart label that says what a cell does goes.
 - A scenario's value for a covered cell; an ODS list box's items made of covered cells; an ODS chart's labels.
 - A linked ("camera") picture of covered cells: refused (picture_unread). Before, only told as an unread picture.
 - A value of several fields (linked data type) in a covered or reached cell: refused, since its fields stand elsewhere.
 - An ODS pivot table over a covered cell itself: refused, as XLSX is, not only over a result that went.
No fault found in words.ts (settle), standingAt, nor in the merge's two places.
(2) The migration step: right. `format` is there from step 1, and values are as found/redaction gives them ('xlsx', 'ods'). It stands after br-after-x's step as a step of its own, so a store at any step runs only what it lacks. A case under way that stated such a copy lapses (carriageLapsed, copy_unknown), and is made anew. A published edition isn't touched: publication holds its files itself before the act (read by br-after-x's third reader too). The file is removed by the consumer once no row names it. br-after-x's step has no case, so this one was given none.
Runs: test/office.test.ts by `once`, passed first time on the final code (once-3a.txt). Typecheck of found/redaction. Nothing else run.
