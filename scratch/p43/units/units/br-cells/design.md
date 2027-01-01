# Cells cut in part (1226): design

1. `findPlaces` names a cell's stretch by its characters: `{ at: "extent", extent: <sheet-cell>, chars }`, `chars` counted in the cell's text as `found/formats` reads it. What stands over several cells of a row (sheet, separated values, Word table) gives each cell only its own characters: the street's cell goes, the town's stays, and a cell that holds street and town is cut.
2. `redactFile` takes `chars` on one cell (never on a range) and alone decides, since only it sees how the cell is written:
   - separated values: always cut; every field is text. The field is written again, quoted where it was or must be.
   - XLSX: cut where the cell holds words (`t="s"` or `inlineStr`), has no formula, is in no array of one, heads no table, and its words need no `_xHHHH_` escape. ODS: `value-type="string"`, no formula, in no matrix.
   - anything else goes whole. Where that takes words that no place named, the copy says so by a new `LeftOut`, `whole_cells`, told on through the case's own page and the screens' words as the others are.
3. A cut cell is written anew as plain words of its own: its runs, sounds and links go, so nothing of how the words were parted stays. The stored string is emptied once no cell uses it. Charts, filters, links, fitted widths, tables' headings: as for a cell that goes whole, cut or not. A pivot's own copy still refuses.
4. One mark of fixed length for each stretch; stretches that touch are one. A place without `chars` on the same cell takes it whole.
5. Proof: each cut cell must read back exactly as the original's text with marks for the stretches; each other cell as before. The words covered (not the whole cell) are looked for everywhere, which is stricter than now: "1234 Main Street" in another cell or a hidden part is found though the rest differs.
6. slice/renditions reads the copy's own file, slice/case-checks its lines: no change of theirs but tests that took a found place for the whole cell.
