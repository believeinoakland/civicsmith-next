# br-clean, second reader
Read: `git diff 7a247ea987..HEAD` and all of found/images src/clean. No test was run. Type checks of found/images and edge/words pass. Files made by hand were cleaned by a script outside the repository (hand/) and opened in LibreOffice and poppler.

## Found and mended
- **Shown text was lost (weighs most).** Seen in LibreOffice: a Word header that draws the file's title (`TITLE`, `DOCPROPERTY`) stood empty in the copy, and so did every such field of an OpenDocument text, in the body too. read-1 had this open as "may". Word's fields now become `ADDIN`, a kind that isn't drawn anew, and keep what they showed; OpenDocument's give way to their text. The same `ADDIN` stands where a field named a path. Seen: all text is back.
- **An OpenDocument sheet linked to another named that file's whole path** in its formulas and in the name of the sheet that keeps its values. A number stands there now, the same in both.
- **Excel:** a path in a link's `display` or `tooltip`, in a data model's connection and in a local cube's. Word: in a link's `tooltip`.
- **A PDF drawn from an XFA form alone** ("Please wait...") lost the form and would have been published as that one page. It is refused as `document-unreadable`. Forms that have fields of the usual kind besides are cleaned as before.
- **A PDF whose tree of pages holds a part written in place** had its pages taken for removed ones, and would have been emptied. Broken files only.
- **The sentence `screen.case.cleaned-without` said too much:** "whatever else it says of itself" goes, while names of sheets and the like stay. It now says: properties, such as title, author and dates, and any digital signature.

## Opened, and the same as the original
- Excel linked to another workbook, with a formula and a defined name that name it, a connection and a preview picture: same cells and values in LibreOffice; no path left.
- PDF by hand with a colour profile, an inline picture, and fields of three kinds (one whose box stands apart from it): same drawing in poppler, pixel by pixel; fields, values and links kept.
- Four more PDFs, a Word, an OpenDocument and a PowerPoint file: each page the same as the original's.
- An Excel workbook of the city: same text. LibreOffice sets some rows about a pixel higher, since the copy no longer says that Excel made it. Left so.

## By reading alone
Relationships whose target went, content types, parts named twice, order of rewriting twice: nothing found.

## Not seen
- Word, Excel and PowerPoint themselves: none is here. Worth one look: the linked workbook hand/out/linked-clean.xlsx (address `x`, connection with an empty command line) and hand/out/fields-clean.docx.
- Chrome drew nothing of a PDF without a window here, so no browser was seen.
- An OpenDocument sheet linked to another shows Err:540 here, original and copy alike, since LibreOffice without a window fetches no links.
- f1040es.pdf and payments.ods are refused for what they have embedded, by rules older than this branch.

## Open
What goes out unseen: notices/not-shown.md.
