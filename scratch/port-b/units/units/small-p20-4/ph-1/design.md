# ph-1, design
(a) contacts.ts. The pattern finds each stretch that may be a number, joined to other digits or not; what is joined to
it by a dash or a point is judged after, in one function, by the whole run: nothing joined -> kept as found; all the run
is whole numbers -> each found; a parcel's (3-4-3, 3-4-2, 3-4-3-2, one same sign) or ten digits 3-3-4 with no valid area
or exchange (a 1 before them allowed) -> none; else the whole run is found. Blank-, slash- and parenthesis-parted tens
stay judged by the pattern, as 830 has them. A 3-4 parted by a blank and joined before (a parcel, then a house number of
four digits) isn't found where it begins with 0 or 1, or ends a parcel that begins so.
Like: ten digits run together with something joined ("5105550100-0107") were lost too: same rule; but digits after "0." stay a decimal.
Contract: only contactFinder's comment.
(b) datasets: extent in data_table holds the cut name and `at`, the sheet's place, for a sheet whose name is cut; found
again by place, a member's own name, or the cut name where one sheet alone has it. Only then is the workbook read for its
sheets' names. Money's passage of such a table is the whole document. No migration: extent is JSON.
analysis: envelope's sheets are held under cut names, "(place)" added where two would be alike, everywhere (cells,
formulas, names, lint, bindings, recompute); a member may bind by the file's own name. Proposals: cut as they are held.
(c) template: a document a hold keeps is set apart (`kept`, as understanding does), tried again a day later; feed goes on.
