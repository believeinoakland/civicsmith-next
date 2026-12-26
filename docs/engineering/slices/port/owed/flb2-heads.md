# flb2-heads: a telephone number that only its heading names is found in slides, web pages, register files and workbooks too

Takes the flaw notices `ny9y1cxte`, `nqh5zx0ct` and `nq7gh8sab`, and the first report of `n45qf3qcc`.

## Met

- `found/formats` `Unit` (`flb2-head.md`): a slide's table is told as cells, and so is one in a deck's notes, a header, a note or a text box. `found/redaction` takes them, and reads a web page's cells over several columns or rows from the page itself.
- `found/register-files` `rowCutter` (`flb2-head.md`): it is given the columns' headings, by `slice/registers`.
- `substrate/analysis` `addWorkbook` (`flb2-head.md`): a cell's text is searched with the headings over it.
- `found/redaction` `findPlaces`, of a page of a PDF (`flb2-head.md`): no table is read there; `printedDetails` of `slice/renditions` tells the member where a number may be left.

## Owed by others

- `found/recognisers` `Reading`: a staff directory keeps the line of each entry, and searches it without the headings over it (`nft64y7cd`).
- `intake/interpretation` `Named`: a fact given under the name that the document writes beside it is searched without that name (`nk34awmqs`).
- `slice/case-checks` `startCaseChecks`: a review copy quotes a table's cell without its heading, until a member has looked through the document (`n9v8469zv`, its second report).
- `found/register-files` `rowCutter`, and `substrate/datasets` `declareTable`: a cell of a kept row is searched without the other cells of its row, "Home phone" beside "612 345 678" (`n45qf3qcc`, its second report, and `nv1vmzgtd`).
- The screen of a document's covered copy, which nothing on `main` draws yet: it shows `unheaded` of `HomeDetailsShown` beside `unread`, by the words of `heading_unread`.

## Must act

- `found/formats` `Unit` -> none: it gains a part that may be absent, which `found/redaction` takes here; the text and the places of every unit are as they were.
- `found/redaction` `findPlaces`, `Place`, `LookedAt`, `CellBeside` -> none: `slice/renditions`, the only user of the search, is brought into step here; characters of a slide's extent are taken where they were refused.
- `found/register-files` `rowCutter`, `PHONE_LEFT_OUT` -> none: `slice/registers` gives the headings here; `slice/register-list` and `substrate/datasets` use the mark alone.
- `substrate/analysis` `addWorkbook` -> none: more is left out of a cell, by the marks its users know.
- `slice/renditions` `PrintedDetails`, `printedDetails`, `PrintedDetail` -> none: `slice/case-evidence` and `slice/docket` are brought into step here.
- `slice/case-evidence` `HomeDetailsShown` -> none: it says more, and no screen draws it yet.
