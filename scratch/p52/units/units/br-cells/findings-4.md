# Findings of the fourth reading (br-cells, 1226), Port #34
Read: 27bde617c1 with formulas.ts, cells.ts, office*.ts, found/formats' workbook, xlsx and ods walks. Mended in c35c7311d3 (read by nobody else):
1. SUMIF/AVERAGEIF with INDEX, XLOOKUP, TAKE or DROP begins further on than the range it names, so it read cells past what was followed; a name that calls one of these isn't followed. LOOKUP with a one-cell result goes to the right or down.
2. A name with two scopes, used in another name: not followed.
3. A form control linked to a covered cell kept its value (XLSX ctrlProp and VML; ODS state and selected).
4. A picture placed in a cell, or fetched by IMAGE(), is written as an error with vm: covered or reached, it now refuses.
5. A map chart's geoCache keeps the places asked for: goes.
6. ODS: a formula whose result was empty stayed without a mark, which told that it was.
No fault found in the rest of FOLLOWED (OFFSET, INDIRECT, CELL, FORMULATEXT, SHEET aren't on it; ROW()/COLUMN() read position alone) or of CARRIED.
Without cases of their own: 1 (but for the name), 2, 5.
