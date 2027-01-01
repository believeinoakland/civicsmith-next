# Findings of the second reading (br-cells, 1226), Port #34
Read: a30489f6a, 8a8bca039 and above all 23086b99a, with the readers they rest on (found/formats workbook, sheets, ODS).
Mended in 78d94bd935 (read by nobody but me):
1. A name past the last column (ZIP1, YTD2024) was read as a cell of that column, so =LEN(ZIP1) was held not to read A2. Now followed as a name.
2. A drawing whose cell is written without its sheet (textlink="$A$2", as Excel writes one of its own sheet) kept its words: worse than before the unit. Now marked.
3. A chart kept a series that a filter hides (its reference stands in an extension), and newer charts the name beside a reference (cx:v).
4. SUMIF's wider reach was not seen inside a defined name; LOOKUP has the same reach; a formula that the file leaves empty was held to read nothing.
5. OpenDocument: a form's field linked to such a cell kept its value; a pivot table over formula results that went kept words made of them (now refused).
6. "together": a place with several texts (a PDF's line under a comment) was joined with them, so that the address was looked for in a form that stands nowhere and could stay hidden unseen; such pieces are looked for each by itself again. A piece that is a finding by itself too is now looked for by itself (standingAt gives a list of one).
7. Covered copies of XLSX and ODS made before are deleted by a migration step, as after-x does for PDFs.
No fault found: chains, other sheets, ranges, whole columns, shared and array formulas and spills, data tables, external and structured references (all taken to reach), cached strings, table headings, filters, heights and widths, separated values, words in edge/words. Comments, validation lists and conditional formats are searched as hidden words, whole and by four words together.
Taken out for nothing, and left so since the formula stays: structured references; the criterion of a SUMIF or LOOKUP beside a covered cell; drawings on another sheet whose link names none.
Runs: test/office.test.ts and test/may-stand.test.ts by `once`, passed first time (once-1.txt). Typecheck of found/redaction and slice/renditions passed. Nothing else run; the migration step has no case of its own.
