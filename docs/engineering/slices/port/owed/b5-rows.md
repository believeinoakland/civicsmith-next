# b5-rows: a telephone number that only the cell before it names is left out of tables, registers and workbooks

Takes the flaw notices `nv1vmzgtd` and `n45qf3qcc`, and the second report of `nq7gh8sab`.

## Met

- `substrate/datasets` `declareTable`, `found/register-files` `rowCutter` and `substrate/analysis` `addWorkbook` (`flb2-heads.md`): "5550142" under "Value" is left out after "Home phone" under "Kind". After "Telephone" alone, "1234567" stays, as a sum, unless a heading says "phone" or "contact". The rule and its words have one holder, `inRows` of `telephoneHeadings` in `found/jurisdictions`.
- In a register this replaces (6) of harvest map §6 item 966, by which a register's cell goes by its column's heading alone.

## Must act

- `found/jurisdictions` `telephoneHeadings`, `TelephoneHeadings` -> none: `inRows` is new; what the others answer is as it was.
- `found/jurisdictions` `LanguageWord` -> none: five values more of `list_heading_words`, which `telephoneHeadings` alone reads.
- `found/register-files` `rowCutter`, `PHONE_LEFT_OUT` -> none: the mark and the call are as they were; `slice/registers` gives it the kept columns alone, so a kind that no kept column holds says nothing.
- `substrate/datasets` `declareTable` -> none: more is left out of a cell, by the marks its users know.
- `substrate/analysis` `addWorkbook` -> none: the same.
