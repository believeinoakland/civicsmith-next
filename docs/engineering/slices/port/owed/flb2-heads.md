# flb2-heads: a telephone number that only its heading names is found in slides, web pages, register files and workbooks too

Takes the flaw notices `ny9y1cxte` and `nqh5zx0ct`, and the first reports of `nq7gh8sab` and `n45qf3qcc`. It lands in one pull request with `flb2-tel2.md`.

## Met

- `found/formats` `Unit` (`flb2-head.md`): a slide's table is told as cells, and so is one in a deck's notes, a header, a note or a text box. `found/redaction` takes them, and reads a web page's cells over several columns or rows from the page itself.
- `found/register-files` `rowCutter` (`flb2-head.md`): it is given the columns' headings, by `slice/registers`.
- `substrate/analysis` `addWorkbook` (`flb2-head.md`): a cell's text is searched with the headings over it.
- `found/jurisdictions`: which signs stand between a number's digits, which words of a line head a column of telephone numbers, and which words before a figure say that it is another thing's, have their one holder there (`numberSigns`, `telephoneHeadings`), and `slice/renditions`, `found/recognisers` and `intake/interpretation` ask it.
- `found/redaction` `findPlaces`, of a page of a PDF (`flb2-head.md`): no table is read there; `printedDetails` of `slice/renditions` tells the member where a number may be left.

## Owed by others

- `slice/case-checks` `startCaseChecks`: a review copy quotes a table's cell without its heading, until a member has looked through the document (`n9v8469zv`, its second report).
- `found/register-files` `rowCutter`, `substrate/datasets` `declareTable` and `substrate/analysis` `addWorkbook`: a cell of a kept row is searched without the other cells of its row, "Home phone" beside "612 345 678", in a workbook a figure alone, "5550142" (the second reports of `n45qf3qcc` and `nq7gh8sab`, and `nv1vmzgtd`). One rule for the three; a value that another beside it names in JSON or XML, which a member is told of here, goes by it too.
- The screen of a document's covered copy, which nothing on `main` draws yet (`njmnczmqp`, on `slice/renditions` `PrintedDetails`): it shows `unheaded` of `HomeDetailsShown` beside `unread`, by the words of `heading_unread`.

## Must act

- `found/jurisdictions` `contactFinder` -> none: it finds a number whatever dash, dot or blank of Unicode parts it, ends one at the comma before the next cell, and takes "2345-1234" for no hours; whoever asks it is given more, by the codes it had.
- `found/jurisdictions` `numberSigns`, `telephoneHeadings`, `TelephoneHeadings` -> none: new.
- `found/jurisdictions` `languageWordKinds`, `LanguageWord`, `LanguageWordKind` -> none: one kind more, `list_heading_words`, which `telephoneHeadings` alone reads.
- `found/formats` `Unit` -> none: it gains a part that may be absent, which `found/redaction` takes here; the text and the places of every unit are as they were.
- `found/redaction` `findPlaces`, `Place`, `LookedAt`, `CellBeside` -> none: `slice/renditions`, the only user of the search, is brought into step here; characters of a slide's extent are taken where they were refused.
- `found/register-files` `rowCutter`, `PHONE_LEFT_OUT` -> none: `slice/registers` gives the headings here; `slice/register-list` and `substrate/datasets` use the mark alone.
- `substrate/analysis` `addWorkbook` -> none: more is left out of a cell, by the marks its users know.
- `slice/renditions` `PrintedDetails`, `printedDetails`, `PrintedDetail` -> none: `slice/case-evidence` and `slice/docket` are brought into step here.
- `slice/case-evidence` `HomeDetailsShown` -> none: it says more, and no screen draws it yet.
