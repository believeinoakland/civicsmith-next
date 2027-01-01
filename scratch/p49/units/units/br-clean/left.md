# br-clean, what is left
Branch claude/br-clean, from claude/br-cover at 38b33d1f7d. Read three times (read-1.md, read-2.md, and the third reader's mends in the last commits). clean-unseen, clean and heavy pass (runs/, runs-told.md); no suite was run; `canon package-keys --check` wasn't run again after the merge of a2894e5a4c. The type checks, biome, the canon key lists and words-all were (words-all names one word, `screen.money.in-question-says`, which isn't this branch's).

## Open
- **Still in a cleaned copy, and the member isn't told:** hidden content, names of fonts, bookmarks, styles, sheets and defined names, web links that name somebody: notices/not-shown.md. Descriptions in a PDF: notices/descriptions.md. Neither is raised yet.
- Word, Excel and PowerPoint themselves weren't tried. One look by hand: hand/out/linked-clean.xlsx and hand/out/fields-clean.docx.
- A picture's description stays in office files and web pages.
- A property field whose kind is itself parted between two runs (`TIT` `LE`) isn't seen and may be drawn empty. What follows a part that was seen is now emptied (third reader).
- A property's value stays where a page may not show it: in a field that only a condition reads (`IF {DOCPROPERTY ..}`), in a header that no page uses, and where the words a field kept are older than the property. Word and LibreOffice may draw a page's head anew from the property, and the copy shows the older words. It can't be told from the file which was shown, and taking the value out would lose shown text. Added to notices/not-shown.md.
- A property field that kept no words (made by a program, never opened) stands empty in the copy, though Word might have filled it.
- By reading, not mended: the topic of an old live link (DDE) to another file can hold a path, in Excel's `ddeLink` and OpenDocument's `office:dde-topic`.
- LibreOffice sets some rows of a workbook about a pixel higher, since the copy doesn't say that Excel made it.
- Only the PDF's copy is read again as a whole.
- Cases published already hold the old copies. In a case being prepared, the older copy stands no longer and is made anew.
- A PDF takes about twice as long to clean, since the copy is read again. Not measured.
- **For the reader of br-cover:** in `found/redaction` src/pdf/kept.ts the headings in a layer list (`Order`, `SETTING`) are only searched for covered words, not left out. Here the list goes. And does a covered copy of an office file lose the text of a field that draws a property, as the cleaned one did?
- No case covers that older copies are asked for anew (`cleanAnew` in slice/renditions src/consuming.ts).
- The owed page isn't written; nobody must act.

## Files by package, lowest first
- found/images: contract.ts (comment); src/clean/pdf-unseen.ts and places.ts (new), pdf.ts, package.ts, xml.ts, html.ts
- slice/renditions: src/copies.ts, src/consuming.ts
- edge/words: src/words/screens.ts
- ui/case: src/case-documents.ts, src/docket-sign.ts

## New and changed test files
found/images test/clean-unseen.test.ts (new; 7 cases, two of them the second reader's)
found/images test/clean.test.ts
found/images test/heavy.test.ts
found/images test/clean-support.ts (helper)
