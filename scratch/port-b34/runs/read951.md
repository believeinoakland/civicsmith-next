# Pull request 951, read blind (branch claude/sm-b4-heads)

"Run" = seen with the branch's own `findPlaces`, the look of `slice/renditions` and the profile test-port-ellery; "main" = the same script over origin/main. N = 612 345 678, F = a fund's 700 100 200.

## Written before the description was read

1. **HIGH, a regression. A home number that main covers goes out, and the fund number beside it is covered instead.**
   `packages/found/redaction/src/find.ts`, `WebTable.next` (`#taken`), used by `besideIn`; fed by `found/formats/src/html/paragraphs.ts`, which gives no unit for a row that shows nothing.
   A cell over several rows is carried on through rows that are no rows of its own: past the end of `<thead>` (a browser ends it there), and past a blank row, which `besideIn` never sees and so never counts down. The next row's cells then move right, under other headings.
   - `<thead><tr><th rowspan=2>Name<th rowspan=2>Phone<th rowspan=2>Fund</thead><tbody><tr><td>Ann<td>N<td>F`: N isn't found and nothing is told of it. With Name, Fund, Phone: N is found and F is covered too. Main finds N alone in both.
   - The same headings, then `<tr></tr>` or a row of one empty cell, then the rows: N comes only from the second pass over the page's markup, with no place, so the member can't cover it. Main covers it.
   - `<td rowspan=2>Parks`, a blank row, then the next department: that number has no place either, or with Name, Fund, Phone the fund number is covered.
   Broken: `vkn739`; "a heading only adds a reason to look". Sure: run on both.
   Smallest mend: tell each cell the headings of its place by its tabs (as main did) as well as those by the grid, each once; or end a span at a row group's end and count blank rows down, for which `found/formats` must say both.

2. **MEDIUM. On a slide (and in a header, note or text box) the figure in the next cell is covered with the number.**
   `find.ts`, `amongCells`: the whole passage is looked at, its cells parted by line breaks only, and the longest find wins; a find that reaches over two cells is kept beside the cell's own.
   Row "Ann | N | 2024" under Name, Phone, Case: finds N and also "345 678\n2024", so the case number is covered. "Ann | 510 | 555 0142" under Name, Fund, Phone: finds "510\n555 0142", and the fund's 510 is covered. The member sees one number that isn't on the slide, and if they say 510 is no telephone's they keep the home number too.
   Main finds the same stretches but could make no copy of such a slide (`place_kind`); this change makes the copy, so the loss is new in what is published. Broken: a neighbour's figure lost; `CellBeside`/`toldBeside`: "what is found must stand in the one cell". Sure: run.
   Smallest mend: of the whole passage keep no telephone find that reaches from one cell into another (addresses across a row come from the "row" look).

3. **MEDIUM. A computed number under "Phone" is kept in the team's data where the cell held something else before.**
   `packages/substrate/analysis/src/cell-contacts.ts:55`, `besideIn` keeps what stands beside a cell only if the *cached* text has five digits; `workbooks.ts:945` then asks it for the text the engine *computed*. A formula cell under "Phone" cached as "n/a" and computed as N: `cutIn` gives N back, and it is stored in `differing[].computed` and shown.
   Broken: `vkn739`; CLAUDE.md, "cuts only the texts it lists as differing". Sure: `cellCutter` run; the way into `differing` read.
   Smallest mend: keep what stands beside every formula cell, whatever its cached text.

4. **MEDIUM. Text files: numbers neither found nor told.**
   `packages/slice/renditions/src/covering.ts`, `looked`: `isPlain` is only `text/plain`. `found/formats` reads as text also `text/markdown`, YAML, mbox and more, and a file declared with no type or `application/octet-stream`. "Name Phone / Ann N" of any of these: not found, `unheaded` empty. The contract says "a paragraph of a plain text". And a comma file declared `text/plain`: "Ann,N,F" isn't told either, since `FIGURE` (`figures.ts:10`) refuses a figure with a comma and a digit after it.
   Broken: `grd3vj`, the contract of `HeadingUnread`. Sure: run.
   Smallest mend: go by the format read (text), not the declared type; let a comma that parts no thousands end a figure.

5. **MEDIUM. A PDF's numbers written with points, hyphens or slashes are neither found nor told.**
   `figures.ts:10`. "612.345.678", "612-345-678", "12-34-56-78", "612/345/678" under "Home Phone" on a page: the finder finds them only with the heading before them, and `unheaded` stays empty. The member is owed the word wherever a heading could name the figure. The contract says "parted by blanks alone", but nowhere that these go out unsaid.
   Broken: `grd3vj`, `vkn739`. Sure: run. Smallest mend: ask the finder itself, `headingLabel("Phone")` before the figure, for figures parted by a point, a hyphen or a slash, less dates and amounts.

6. **LOW/MEDIUM. JSON as programs write it: a list of numbers on lines of their own is missed.**
   `find.ts`, `NAMED`/`amongNamed` look within one paragraph, and a JSON text's lines are paragraphs. `JSON.stringify([{home_phone:[N]}], null, 2)`: not found, not told; on one line it is found. Likewise XML `<phone>` with N on the next line, `<phone><![CDATA[N]]></phone>`, `{"phone":{"number":N}}`, and rows as lists under a list of headings. The contract says "of JSON and XML each value is given as a cell with its name as its heading". Main finds none of these. Sure: run.
   Smallest mend: carry the last open name over the paragraphs; or tell such files' figures in `unheaded`.

7. **LOW. A number quoted in a formula under a telephone's heading is kept.**
   `analysis/src/workbooks.ts:491`: `formulaHeld(one.formula, cut, …)` gets the plain cutter, so `=HYPERLINK("…","612 345 678")` under "Home" is held in `formula` though its cached text is cut. Broken: `vkn739`; the contract says of a formula's quoted text only what is found without a heading. Sure: read. Mend: cut quoted texts with the cell's headings too.

8. **LOW. A telephone's label at the side of a numeral kept as text.** `cell-contacts.ts`, `leadsOf`: "Home phone | 5550142" as text stays in the team's data (run); the contract says so, for a row's sum. A heading above it does cut it.

9. **LOW, told too often.** `figures.ts`, `#isHeaded`: "M. Lee", "H. Park", "Work plan", "Home rule" or "Text of the act" anywhere in a PDF pass for a heading, so nearly any document does; every page with "94607 2024" or "45 000 12 000" is then told (run). Nothing goes out by it. Mend: leave out single letters, and words that a colon alone makes a telephone's.

10. **LOW, not from this change.** A web cell that holds a table of its own: the cells after it lose their columns, "Name[table] | N | F" finds F and not N. The same on main (run).

**Sound (run or read):** merged heading cells and two heading rows on slides (pptx, odp) and in Word headers; repeated empty cells; numbers over runs and paragraphs; extensions; quoted separators and line breaks in CSV; notes, masters and layouts; a covered copy looked through again finds nothing. Time grows evenly with rows: 10,000 web rows 6.4 s (main 3.8), 10,000 slide rows 3.1 s, 100,000 text lines 3.4 s. Nothing told to one caller was seen to move by what is hidden from them. The sentences taken from the head of `substrate/analysis`' contract are said elsewhere in it (ports; `ryy53v`; `88xr2y`).

## After the description and the unit's page

- (4), "figures with commas, points or signs … are not [told]": **fails** (finding 5; its comma part is in finding 4). Item 881 lets a number stay readable "where nobody has said what it is"; here a heading says it, and items 934 and 935 count that. Points and hyphens are the commonest ways to write a telephone number. The words `heading_unread` reach no member who has such a page.
- (4), "a plain text" is narrower than the description and the contract say: only a file declared `text/plain` (finding 4).
- (3), "the name of a value in JSON or XML counts as its heading": true only where name and value stand in one paragraph (finding 6).
- (1), the wide cells: the description says a heading only adds a reason to look, but on a web page this change takes headings away that main gave (finding 1). Its test has no `<thead>` and no blank row.
- **11. LOW/MEDIUM.** (6), a register's row "Home phone, 612 345 678" under "Kind, Value" is kept in the team's rows. `vkn739` takes no person's number "into rows", and item 883's *Since* counts another cell of the row as beside the number. The notice `n45qf3qcc` asked for the column's heading alone, so this is a gap to raise on `rowCutter` rather than a fault of what was asked. Read.
- (5) is finding 8: the sum of a row is a fair reason for "45000"; "Home phone | 5550142" is still a number in the team's data. It stands openly in the contract. Low.
- (2) and (7) stand: columns are named by the register's reading, so the heading given is the same for each file; no team holds rows yet.
- The mend of the slide's characters (`office.ts`, `narrowed`) holds: the copies were made and looked through again. It is also what makes finding 2 reach a published copy.
