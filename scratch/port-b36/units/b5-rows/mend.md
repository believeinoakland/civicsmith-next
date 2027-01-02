# A cell of the row that names its value's kind

The rule: the first cell speaks for the next only where that one's heading names nothing of its own. All three packages keep
the captured file but lose what they cut from their own rows, and nobody is asked: so all three are "kept", and doubt keeps.
One holder, `telephoneHeadings(view).inRows(headings)` of `found/jurisdictions`: it answers, of a row's cell, the label to
search it after, or "". The three only give it their headings and cells.

What the first cell is:
- **a person's**: a telephone's word with who it is of (`who`: "Owner's cell") or `own` ("Home phone", "Work phone", "Contact phone", "Phone (home)");
- **bare**: a telephone's words alone ("Telephone", "Cell phone", "Phone/Fax", "Phone (cell)"), or with "office", "business", "public", "emergency" or "main", which a budget, a bill and a permit have too;
- **none**: with any other word, or a total.

| Headings | First cell | Figure | What happens |
|---|---|---|---|
| either says "phone" or "contact" ("Phone type", "Contact method, Details", "Contact, ...", "Type, Contact"), over nothing else | a person's or bare; "Home", "Office" alone too where the first says "phone" | any telephone's | goes |
| "Kind", "Type", "Field", "Label" and "Value", "Details", "Info", "Entry" | a person's | any telephone's | goes |
| the same | bare | seven or more run together, not ten or eleven in all (1234567, 12345678, 1234567 1234568), no extension | stays: a sum |
| the same | bare | parted as a telephone's (612 345 678), with an extension, or of ten or eleven digits | goes |
| "Kind", "Type" ... and "Number", "No." | a person's | any telephone's | goes |
| the same | bare | any | stays |
| the next one's names a thing: Amount, Request, Permit, Account, Fund, FY 2025, 2025, Value ($), Value 2025, Total; or is blank, or there are none | - | - | stays |
| the first one's names a thing: Source, Item, Account, Name, Category, Work type, Permit type; or is blank | - | - | stays |
| any | none: "Complaint by phone", "Telephone expense", "Phone calls", "Mobile home", "Total phone" | - | stays |

Whatever the finder finds by the cell alone or by its column's heading goes, as on main.

A telephone's figure: 7 digits or more and nothing else but an extension, at most 60 characters. No telephone's, whatever
stands before it: signed before or after, in brackets, decimals, round thousands, thousands apart (1 250 000), money, %, words
after it, a day, years, docket, parcel, range.

| How the rows stand | What happens |
|---|---|
| a name in the first cell, the kind in a later one | the kind's column is the nearest before with such a heading; "Contact" is one only where no other stands before it |
| a blank cell between the two / a filled one between | next = next filled: found / stays |
| several numbers in a row (Kind, Value, Value 2) | the next alone |
| the kind's cell blank | datasets, register: a flat row, stays. Workbook: `CellBeside.before` hands it down |
| the file types the cell as a number, or the column is of numbers | stays, as 935 (6) |
| kinds across the top | the column's heading, as before |
| kinds down the side, people across the top | stays |
| workbook: which headings | the last row above with such a pair |
| workbook: what ends them | an empty row; a row of words or years alone, in which no number is told and no e-mail address stands: it may be the next table's headings. So below "Name, Ann Lee" a number stays, as on main |
