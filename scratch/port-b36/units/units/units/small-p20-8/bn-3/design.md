# bn-3 design: the results of a workbook, for a case (n5xgwc82b)

`WorkbookForCase.results`: { cells: {sheet, cell, value}[], more, untold, allRead }. Worked out at the read, from the envelope
that is held (its sheets and formulas are held under names that meet), so a workbook held already has them too, and nothing new
is stored.

Which cells: every formula cell that no other formula reads (its own reading of itself aside). By that rule alone a real budget
loses its total: `=B40-C40` or `=IF(B40=C40,"OK","")` reads it. So a cell that gives a number other than zero is one too where
the only formulas that read it come to no figure (a text, true/false, an error, zero) or stand in a hidden part. A chart or an
unused name is no formula.

Left out: a blank text; a hidden cell while a shown one is told; with standing bindings, a cell that surely rests on no bound
cell, through any run of formulas (a formula whose cells aren't known may rest on one); if that leaves none, the bindings don't
tell and all are told. `untold` counts those with no cached value, and those a mark was left in.
Bound: 1,000, numbers first; `more` says how many. `allRead` false: a formula unread, or one that works out its cells as it runs.

What the formulas read (the like of the flaw, rule 10): lint, the grade and now results share one reading, and today's misses:
OpenDocument's `[.A1:.B2]` (all of an ODS), runs of sheets (`Jan:Dec!B5`), a name scoped to a sheet or resting on a name, sheets
in other letters; and takes `[1]Sheet1!A1` of another file for its own Sheet1. One scanner replaces it for all three.

Against the contract: grade ("what a workbook's formula reads, undetermined where the file's formula could not be read") and
lint keep their words. `case-facts` wants {sheet, cell, value text}: `cells` is that as it stands. Sight: as for the workbook.
Cost: covering counted by a sweep (n log n); what rests on a bound cell by taking each rectangle once from an index.
