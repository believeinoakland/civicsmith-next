# Blind reading b: pull request 951 (b2b3c2409) and the unit on it (a0318d910)

Everything marked "run" was run against the worktrees' own code (`lookingBy`/`looked`/`Unheaded` of slice/renditions, `redactFile`,
`Contacts`/`headed`, `staffDirectory.parse`), with the profile oakland-alameda; "main" is the merge base 92f34d9af. N = "612 345 678".

## A. Pull request 951

A1. **A number under a row's heading that is over several rows is lost; main finds it.** found/redaction `src/web.ts` (OpenTable.endRow) with `src/beside.ts` `#beside` (`row` = first filled cell of this row only); a slide likewise (`src/find.ts` amongCells).
  Web: `<tr><th rowspan=2>Phone</th><td>612 345 679</td></tr><tr><td>612 345 678</td></tr>`. Main covers both; now the second is neither covered nor told (`unheaded` empty). Slide: `Phone` with rowSpan=2 beside two numbers: main both, now the first only.
  Who: a member publishes a contact page with home and mobile under one "Phone"; the second goes out. Breaks vkn739 and "what main gets right stays right". Run. NEW. Same loss in Word tables (old).
  Mend: carry a cell that is over several rows into the later rows' `row`/`before` (web: from `#taken`; slide: `UnitCell` needs the span, or the row's first cell from the vMerge row above).

A2. **A text's rows with no heading in their own block are "settled" and the member is told nothing.** slice/renditions `src/covering.ts` gather (`beside !== null` -> settle), found/redaction `src/values.ts` rowsIn/partedIn (a new Table after every blank line, and after a line that isn't parted).
  `Name,Home phone\n\nAna,N\nBo,612 345 679\n` as text/plain (also tab, and markdown rows after a gap, and "Page 2" between rows): found [], unheaded []. A single row after the gap IS told, two or more are not. As text/csv the same bytes are found.
  Who: member checks the document, sees nothing, both home numbers are published. Breaks grd3vj and HeadingUnread's own purpose. Run. The miss is old, the silence contradicts what this change promises.
  Mend: settle a cell only where a heading of its column was told (`beside.column.length > 0`); better, let the table go on over a gap when the rows after it are parted alike.

A3. **In a plain text, a number that a tab divides is no longer found; main finds it whole.** found/redaction `src/find.ts` amongRows (drops what crosses a tab), slice/renditions lookingBy drops phones of a "row".
  `Name\tCode\tNumber\nAna\t510\t555\t0142\nBo\t+44 20\t7946 0958`: main ["510 555 0142","+44 20 7946 0958"]; now ["+44 20"] and unheaded []. So one number goes out whole and of the other only the code is covered. With "Phone" in the text it is told, else silent.
  Breaks vkn739; main right before. Run. NEW (a declared .tsv does the same on main).
  Mend: keep a find over a tab where it has a country's code or a telephone's shape (3-3-4), i.e. where the finder finds it with the tabs as single blanks and no cell of it is found alone; or at least tell the place.

A4. **Time grows with the square of the numbers found: `Unheaded.without`.** slice/renditions `src/figures.ts` without(): every figure is reduced over every settled number (`settled.reduce(... replace ...)`), and `[...known, ...told]` is sorted again for every place. Synchronous, no yield.
  Run, processor seconds, comma text "name,number,fund": 5,000 lines look 1.6 + without 0.6; 20,000 lines 5.4 + 8.9. Main, 20,000 lines: 0.8 in all. The same with tab text (5.3+8.7), blanks (1.0+8.3), paragraphs (1.1+8.1), so not of comma text alone.
  100,000 lines with a number each (2.8 MB): look 25.2 + without 229.7 = 255 s, one Node process holding 769 MB. A call has 30 s by default and 300 s as configured (`found/runtime-limits` cpuMs), and the object answers nobody meanwhile. Main, same file: 3.0 s, 293 MB (it found none); as text/csv on main, all 100,000 found: 21.0 s, 345 MB. So yes, it worked on main. No configuration in the repository sets `cpu_ms`. NEW. Of the memory in workerd nothing was measured.
  Mend: ask each figure by its own substrings in a Set of settled digits (whole figure first, then runs of 7 to 15 digits), sort `known` once.

A5. Names in JSON and XML more than two deep, and headings that stand apart from their rows, are missed and not told: found/redaction `src/values.ts` `under` (name and one holder only), `gather` (tells only of text and blank-parted columns).
  `{"phone":{"home":{"value":N}}}`, `<phone><home><nr>N</nr></home></phone>`, `<field name="phone">N</field>`, `{"columns":["Name","Home phone"],"data":[["Ana",N]]}`, `612&#160;345&#160;678` and "612\u00a0345..." under phone: found [], unheaded []. Run. Old as misses (main found none), but silent. JSON/XML is said to be covered "nested".
  Mend: give every holder's name as a heading of its own (not only the nearest joined), and let `gather` tell of JSON and XML too where a figure was not found.

A6. A web page's name beside a number outside a table: `<dl><dt>Home phone</dt><dd>N</dd></dl>` is neither found nor told. Run. Old. (`Home phone<br>N` is found.) Mend: give a `dd` its `dt` as a heading, or tell.

A7. Markup without any `<tr>` start tag for its first rows (`<table><th>Name</th><th>Phone</th></tr><td>Ana</td><td>N</td></tr>`) is one row to `webCellsOf`, so the number is lost; main finds it. Run. NEW, rare. Mend: a `</tr>` ends a row though none was opened (the scan must give stray ends), or fall back to tabs where the passages' rows and the cells' rows differ in number.

A8. figures.ts THOUSANDS: on a PDF page "Ana,612 345 678,214" (number, extension) reads "678,214" as an amount, and the page is not told. Run. Rare. Mend: TWO_CELLS also where three-digit groups stand before and nothing after.

Checked and right: colspan, thead, blank rows, nested tables, wide tables to 300 columns, unclosed td/tr/th, stray ends, split cells; slide cells, gridSpan, several paragraphs in a cell; quotes, uneven rows, a stray inch mark; fund numbers beside the phone stay; round trips (text, quoted, JSON, number in JSON, XML, CDATA, attribute, HTML, markdown, slide) leave nothing and take no neighbour; a covered copy looked at again finds nothing. rowCutter: headings with figures or numbers in them work. Workbook: formula text, cached and computed value, second sheet, numerals. Sight: nothing told rests on what is hidden from the caller (read).

## B. The unit on top (a0318d910)

B1. **A number under a telephone's heading or name stays in the team's data when a dash other than "-" or "–" parts it.** intake/interpretation `src/numbers.ts` JOINED `/^[\s().·\/–-]{1,3}$/u`: the number is told by its heading (`Told.#after`), then `numbersIn` can't find it in what is kept.
  Rows `Name\tPhone\nAna\t612‑345‑678` (U+2011, the non-breaking hyphen web pages and Word write), also "—", "‒", "−": the label "Ana 612‑345‑678 Clerk" is kept whole; and `fieldsAsWritten: {Phone: "612‑345‑678"}` too, the very case of nk34awmqs. Run. Not worse than main. Breaks vkn739 and the notice.
  Mend: `\p{Pd}` and "−" in JOINED, FOLLOWS, GOES_ON (figures.ts of A does so). Also in SIGN and FOLLOWS of recognisers' long-numbers.ts, where an unnamed one stays.

B2. **A comma-laid staff directory with an extension or a fund after the number keeps the home number.** found/recognisers `src/content/long-numbers.ts` ANOTHER_KIND `\d{1,3}(?:,\d{3})+`: in `Name,E-mail,Phone,Ext\nAna,u1@city.gov,612 345 678,214` "678,214" is hidden as an amount, "612 345" is too short, and the entry's line is "Ana,u1@city.gov,612 345 678,214". Same with ",700 100 200". Run. Main keeps it too; the notice nft64y7cd ("take out every number of seven digits or more where columns can't be told") is so not met for commas.
  intake/interpretation has the like: GOES_ON `[.,]\d` leaves "Ana,612 345 678,214" on a PDF page and in rows. Run.
  Mend: an amount only where no digits and a blank stand before its first group; and a comma right before three digits ends a number once it has seven.

B3. **On a page of a PDF one figure in the heading line makes it no heading, and the number stays.** `src/beside.ts` isHeading `!/\d/`: "Name Phone 1 Phone 2" or "Name Phone 2025" over "Ana N": kept. Run. `headingLabel` strips figures for just this ("Phone 2"), and in rows it works. The contract says "any heading shortly above". Not new. Mend: isHeading refuses only a line that hasLong, or whose digits outnumber its letters.

B4. **On a PDF page a heading of another thing takes a file's number, a fund's or an amount out of what is kept.** `src/beside.ts` underLines/columnsOf: every word and pair of a heading line counts, for up to 12 lines on and as long as such numbers go on. "Mobile Home Rent Board" or "Telephone or Zoom" over an agenda: "File 2400125" -> its key is null, "Fund 700 100 200" -> "Fund", "amount 1200000" -> "amount"; "Home Loans Program" over "Loan 1200000 for repairs" -> "Loan for repairs". Run. NEW: main keeps them. Breaks "no neighbouring figure is lost". Said openly in the contract for figures, not for keys.
  Mend: take single words of a line only where the line names several columns that the number's row could fill (as many or more parts), never of a line whose telephone word is followed by another noun; keep a key that the reader found as an identifier.

B5. A web page's row of another width than its headings loses its sum: `Name|Phone|Fund`, then "Grand total | 9200300": the total is left out of what is kept (underAny). Run. NEW, small. Mend: take the row's own first words into account, or ask only cells left of the last heading.

B6. In a directory "2345-1234" under "Home" stays: finder and ANOTHER_KIND both take it for hours; under "Phone" it goes. Run. Small. Mend: no hours in a cell with a telephone's heading.

Time: 60,000 rows 3.9 s, straight in the number of rows. Sight: `contactsOf` reads the units with the caller's ctx (read). Nothing found there.

## The notices
- `ny9y1cxte` (PDF): met by telling, for a page with a figure of 7 digits or more; not for A8's shape. No table is read, as the task decided.
- `nqh5zx0ct` (slide, web spans): met for headings over a column; but A1 loses what main found under a row's heading over several rows. Not whole until A1 is mended.
- `nq7gh8sab` (workbook): met whole.
- `n45qf3qcc`, first report: met whole.
- `nft64y7cd` (staff directory): not whole, B2 (comma-laid lines); met for tabs.
- `nk34awmqs` (field names): not whole, B1 (dashes other than - and –).
- `n990hegzh`: asks nothing more of the code; right to leave to its own job, or to mark done.

## After reading the descriptions and pages: the tradeoffs judged
- 951, "100,000 lines of a comma-parted text 34 s, as main takes for a .csv": true of the search alone. `without` is left out of it and is the larger part where the lines hold numbers (A4). Fails.
- 951, "on tabs in a text ("510" beside "555 0142") they are better than main's": true of a fund's figure, false of "510 | 555 | 0142" and "+44 20 | 7946 0958" (A3), which vkn739 wants found. Fails, and nothing says so but the contract's half sentence.
- 951 (1), "a web page's columns are told by HTML's rules"; "on the web tables the answers are main's": not for a row's heading over several rows, nor rows without `<tr>` (A1, A7). Fails.
- 951, "neither searched as rows nor told" mended: not where a blank line or a page's line parts the heading from two rows or more (A2). Fails.
- 951 (3), names in JSON and XML: "nested" holds for two names, not three, and nothing is told (A5). Not said. Fails in part.
- 951 (4) to (7): hold by item 881 and 935; (4)'s needless places are said. (5): "Home phone" beside "5550142" kept as text in a workbook stays in the team's data; main keeps it too, but `substrate/analysis` has no notice of its own for it as `found/register-files` and `substrate/datasets` have. Raise one.
- 951: that `heading_unread` is shown by no screen yet is said on the page, not in the description.
- B (1), (2), (4), (6): hold. (2) also takes a five-digit extension's digits out of "File 83301 Grant" (run); said.
- B (3): "amounts and numbers in a docket's shape stay" is untrue of an amount run together ("amount 1200000") and of a docket's number run together ("2400125", whose KEY is lost) (B4). The description says a figure near "Phone" may go, not that "Mobile Home Rent Board" is such a heading nor that a thing loses its key. Fails.
- B (5): holds; a proposal only.
- B, "Left open: nothing": untrue while B1 to B3 stand.
