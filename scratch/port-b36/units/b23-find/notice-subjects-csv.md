On ui/subjects, kind flaw. Weight 4. The part of n5nfnn1eh (second report) that ui/find's mend leaves.
Cells of a table read from a CSV file are named "csv!A1:C3". "csv" is no sheet of the file but the name that `found/formats` gives its one table (src/rows/delimited.ts:49), and tells a member nothing.
Cause: a place is said by its `ref` as it is: src/parts.ts:613, choosing.ts:181 and 228, due-date.ts:920, timeline-page.ts:375, timeline-lanes.ts:487, timeline-forms.ts:149, person-says.ts:233 and 302.
To do: one way of saying a place, as `placeOf` in ui/find src/parts.ts: "Cells A1:C3" (`screen.document.cells`, which comes with ngr6pbg2n's mend).
