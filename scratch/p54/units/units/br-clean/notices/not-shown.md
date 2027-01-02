(flaw, found/images, item `cleanDocument`; asked for by Port #44 on claude/br-clean, 1 January 2027; weight 2: a member can publish what they never saw, and a case once published can't be taken back from those who have it)

A cleaned copy goes out with what its file holds and no page shows, and the member who sends it isn't told. The sentence `screen.case.cleaned-without` says what a copy leaves out, and nothing says what it keeps.

What goes out so:
- **Content that isn't shown.** PDF: layers that are off, text that is white, covered by a picture or outside the page. Excel and OpenDocument: hidden sheets, rows and columns, the rows stored with a pivot table (often the whole table, people's names among them), the values kept of another workbook. Word: hidden text and tracked deletions. PowerPoint: hidden slides and speaker's notes.
- **A property's value in a field.** Word: one that only a condition reads, or in a header that no page uses; in Word and OpenDocument, words older than the property they stood for.
- **The topic of an old live link (DDE)** in Excel and OpenDocument, which can be a path.
- **Names.** Of fonts, of Word's bookmarks, styles and content controls, of Excel's sheets, defined names, tables and connections, of PowerPoint's tags, of the kinds of a PDF's structure. Any can hold a person's name or an office's.
- **Web links that name somebody.** `mailto:`, a personal share (`.../personal/vera_colt_.../`), and the same address where a workbook is linked to one kept there.
- **Paths in formulas.** `HYPERLINK("C:\Users\...")` in a cell.

None of it may simply be taken out: a hidden sheet is often what a shown figure is reckoned from, and a reader of the case may need it.

To mend:
- `cleanDocument` answers, beside the copy, what the copy holds and doesn't show: each hidden sheet by its name, the count of hidden rows and columns, each layer that is off, each pivot table with stored rows, hidden slides and notes, hidden text, and each web link or name in which an address of a person stands.
- The case's documents and a docket entry before it is signed show that list, each item leading to where it stands, and the member says that it may go or leaves the document out.
- Hidden content is looked through like the rest, for where a person lives and for telephone numbers.
- Until then one sentence beside `screen.case.cleaned-without` would tell the member: "It may still hold what no page shows, such as a hidden sheet or layer."
