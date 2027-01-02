# A file that goes out, and a document's page, hide nothing from the member

## What changed
- **What a copy holds and no page shows is listed, read from the copy's own file** (`n9kwmdb60`, third report). `findUnseen` of `found/redaction` lists hidden sheets, rows, columns, slides and shapes, the rows a pivot table keeps, cells kept of another workbook, paths in formulas, words formatted as hidden, tracked deletions, comments, speakers' notes, descriptions of pictures, layers that are off, letters and pictures of a PDF's page that don't show, notes shown nowhere, links that write to somebody, and names of bookmarks, styles, ranges, tables, connections, tags, controls, shapes and fonts. So are pictures and drawings that a PDF keeps and no page paints, a shape that stands beside its slide, and what a list in a form or beside a cell offers. Hidden rows and columns are told with what their cells say, looked through for homes and telephones too. Each has where it stands, its words, and what reads in it as a home address or a telephone number. What can't be told (something painted over a picture, a mask, a cut, words in white, a page not read, a web page's style sheet, a part not read) is listed as untold; a copy is never called clean then. Shapes of a slide are measured as they stand, in a group, turned or placed by a layout, in PowerPoint and OpenDocument; what lies beneath a box or a picture, on a slide, in a text or over a sheet's cells, is said to be untold. Words kept beside what shows are one line: a page's tags, tips, form help, the codes of Word's fields, a sheet's prompts and scenarios. What repeats is told once with how often, of each thing at most 20 homes are given and that there are more, and the screen opens the first five of a kind, those with a home first, and folds the rest. The look act `copy_holds` of `slice/renditions` gives it to whoever may see the document, and keeps it by the copy's digest (new table `unseen`, never exported, goes with the document).
- **Shown before it goes out.** In Case beside each cleaned or covered copy, on a press; on the docket's form always, and the form offers no signature while the list is still being read. Nobody has to tick anything: the owner's signature stands after the list.
- **A photo nothing in which can be covered** (`neb56w8ns`, `n5q042jw6` 3-9): `PhotoShown.uncoverable` says why, told by the head of its file before anything is marked (`whyNotCovered` of `found/images`). The photo's page and the Photos step of a case say it with the way on, and ask for no edges. On the docket the bar is `photo_not_coverable`, with the same way on.
- **A refusal to cover one cell of a CSV file** (`n81pp34cs`) names the cells over which the covered name still stands, as `still_shown`. Where the member allows words to stand elsewhere, that holds for these too.
- **A copy with parts covered** (`npeghwa7q`): its page says what it is, whether it was approved, and where to approve it; no risk is told of one that Civicsmith made, unless a threat was found in it. Saved, it is called "<name> (parts covered).<ending>".
- **An upload broken off** (`n6ba6t6mm` 4-8): `UploadOpen.sha256`; another file of the same size is refused before a byte is sent, and the upload stays. An empty file is refused before it is sent, and a document that is one says so and nothing else (4-6). A file held back, or not checked yet, is told so where it was added (4-7). A member's own account can be removed for good on a ground (4-17).
- **A refusal says where to look** (`nmwaccbt5`): "Each field is marked. Look up the page for the first of them."
- **A hold in the way** (`n5q042jw6` 4-4): a link to the litigation holds stands by the act, and the advice to limit says when it can still be done.
- Comment `nc7vnpwmp`: what may stay in a redacted copy, and a property name that may mean two.

- **What holds a file back** is told where it was added by its own cause: locked with a password, too large to check, no scanner; "hasn't ended" is said only while it waits.

- **The list is never called complete.** Beside it, whether or not anything was found, one sentence by the kind of file (`screen.case.holds-missed-*`, chosen by `UnseenRead.format`) says that it may not be everything, and what isn't looked for in such a file.
- **A box over a part of some words on a slide** is told, as one over all of them is; and places past the twelfth of one cause open on a press.
- **Whoever keeps other figures for a sheet (a scenario's user in Excel)** is taken out of a cleaned copy, with what Excel itself wrote of them ("Created by ... on ..."). Copies cleaned before are made anew (`clean-3`).

## For the folds
- `k8jkfx`: "cleaned of its hidden details" wants one sentence more: what a copy keeps and no page shows is listed to the member before it goes out, and what can't be told is said (`found/redaction/contract.ts` `findUnseen`, `slice/renditions/contract.ts` `copyHolds`).
- `wzpvt6`: that a photo can't be covered is told on its page before marking.
- `3m9ae9`: a name over two cells of a delimited file is told by both.

## What the code does NOT do
- It doesn't look in every place of every format. Those known are named in the contract (`UnseenRead`), and the member is told so beside each list.
- It doesn't hold a case or an entry until somebody ticks the list (tradeoff: no new bar that nobody asked for; the signature stands after it).
- It doesn't tell who a listed name is, nor whether a sheet's visible name tells somebody.
- The list isn't made by itself in Case, but on a press, since going through a long file takes a while. The sentence of warning stands there all the same.
- A PDF's descriptions for people who can't see the page are still left out whole (n9kwmdb60, second report).

## Must act
- `slice/docket-signing` `CarriedCopyTold.holds` -> `ui/case`, done here. `slice/docket-documents` `DocumentBar` has a new code -> `edge/words`, done here. `PhotoShown.uncoverable`, `UploadOpen.sha256` -> `ui/document`, `ui/intake`, done here.
