On ui/published `publishedCase`, kind flaw. Weight 3.
Cells of a table that was read from a CSV file are told with "csv" as the name of their sheet: "csv" is no sheet of the file but the name that `found/formats` gives its one table (src/rows/delimited.ts), and tells a reader nothing.
Where: ui/published src/rules.ts, `placeIn`, its cases `sheet-cell` and `sheet-range` (lines 120 to 126), and the `label: extent.ref` of `readAt`; ui/case src/case-home.ts `placedAt`, and src/review-file.ts `thingNamed`, which say the place's `ref` as it is.
Found by reading the code on 1 January 2027; nothing was run.
Should: where the extent's `sheet` is "csv", tell the cells alone ("Cells A1:C3", "Cell B2"). ui/question, ui/projects, ui/matter and ui/action do so since nefa6r4ma (`placeOf`), as ui/document, ui/find and ui/subjects did before.
