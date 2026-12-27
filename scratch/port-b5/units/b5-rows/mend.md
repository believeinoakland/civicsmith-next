# A cell of the row that names its value's kind

The rule: the first cell speaks for the next only where that one's heading names nothing of its own. All three packages keep
the captured file but lose what they cut from their own rows, and nobody is asked: so all three are "kept", and doubt keeps.
One holder, `telephoneHeadings(view).inRows(headings)` of `found/jurisdictions`: it answers, of a row's cell, the label to
search it after, or "". The three only give it their headings and cells.

| How the row stands | What is asked | What happens |
|---|---|---|
| "Home phone" under "Kind", 5550142 / 612 345 678 under "Value" | headings, words, figure | found |
| "Phone" (alone) under "Kind", under "Value" | the same | found; but a round figure ("...000") stays: a budget's |
| next heading "Number", "No." | the first cell must say whose or which: "Home phone", "Cell phone" | found; "Phone", "Mobile" alone stay: a request's way in |
| first heading "Phone type" | "Home", "Office" speak too | found; under "Kind"/"Type" they don't: a property's type |
| next heading names a thing: Amount, Request, Permit, Account, Fund, FY 2025, 2025, Value ($), Value 2025, Total | - | stays |
| next heading blank, or no row of headings | can't be told from a year's or a sum's | stays |
| first heading names a thing: Source, Item, Account, Name, Category, Work type, Permit type, or blank | - | stays |
| first cell more than a telephone's kind: "Complaint by phone", "Telephone expense", "Phone calls", "Mobile home", "Total phone" | every word must be a telephone's or say whose/which | stays |
| a name in the first cell, the kind in a later one | the kind's column is the nearest before with such a heading | found |
| a blank cell between the two / a filled one between | next = next filled | found / stays |
| several numbers in a row (Kind, Value, Value 2) | the next alone | first found, the second stays |
| the kind's cell blank | datasets, register: a flat row, stays. Workbook: `CellBeside.before` hands it down, up to a blank row | - |
| figures: under 7 digits, signed, in brackets, decimals, thousands apart (1 250 000), money, %, words after it, a day, years, docket, parcel, range | shape | stays |
| the file types the cell as a number, or the column is of numbers | - | stays, as 935 (6) |
| the sheet on its side: kinds across the top | the column's heading | as before |
| kinds down the side, people across the top (Field, Ana Lee, Bo Lund) | the heading is a name | stays |
| workbook: headings | the last row above that has such a pair, up to a blank row; so a budget below the table isn't of it | - |
