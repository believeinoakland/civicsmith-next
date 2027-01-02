# flb2-head: a telephone number that only its column's heading names is found in a table

Takes the flaw notice `n7x9hdwj5` (`LookedAt` of `found/redaction`).

## Met

- `found/redaction` `LookedAt`, "whoever looks at a table's cell isn't told the column's heading" (`flb2-tel.md`): whoever looks is now given the headings of a cell and the words of its row, in the same pass. `slice/renditions` asks with them and reads no file twice for a row's word.
- `substrate/datasets`, `slice/register-list`: a cell is searched with its column's heading before it too (`headingLabel` of `found/jurisdictions`).

## Owed by others

- `found/formats` `Unit`: a slide's table is read as lines, with no word of which are cells, and a web page's cell doesn't say how many columns it is over; `found/formats-pdf` tells no table. So a number that only a heading names there isn't found (`nqh5zx0ct`; for a PDF `ny9y1cxte`, on `found/redaction` `findPlaces`).
- `found/register-files` `rowCutter`: it isn't given the headings of the columns, so "612 345 678" under "Home" or "Mob." stays in a register's row (`n45qf3qcc`).
- `substrate/analysis` `addWorkbook`: a workbook's cells are searched one by one, without the headings over them (`nq7gh8sab`).

## Must act

- `found/redaction` `findPlaces`, `LookedAt`, `CellBeside` -> none: `slice/renditions`, the only user, is brought into step here.
- `found/jurisdictions` `headingLabel` -> none: it is new, and its users are written here.
- `slice/renditions` `PrintedDetail` -> none: more numbers are found, by the items its users ask already.
- `slice/renditions` `PrintedDetails`, `printedDetails` -> none: they refer to `PrintedDetail`, and are as they were.
- `substrate/datasets` * -> none: more is left out of a cell of text, and every answer tells it as before.
