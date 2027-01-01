**One line of a PDF's page can be marked, cited and quoted** (first internal walk: item 5 of `nmp7rp071`, and in it the figures of F12; row 12; the choice of D31 on a document's page)

A line of a page is the rectangle it stands in on that page, a place that the grammar had already. Nothing of the grammar, of an address or of a chain changes, and every passage cited before stays as it is.

- **The two readers say where each line stands** (`LinesPlaced` of found/formats-pdf, `lines` of fleet/pdf-worker's page): from a quarter of the letters' size under the baseline to three quarters above it, from the first letter to the last, never by a letter's outline. All the lines of a page, or none: none where a font states no widths, writes downward or is a Type 3 of another measure, or a page has more than 2,000.
- **found/reading** takes them from the reader whose text won, holds them to that text, cuts them to the page, and gives them with each piece (`ReadingPiece.lines`, confidence "none"). Not of a page so long that its text is several units.
- **A scanned page's lines too.** What an engine reads on a page's picture comes with the rectangle on that picture. found/formats-pdf says where the one picture of a page is painted and what of it is seen inside its clip and the page's crop box (`picturesPlaced`); found/reading brings each line there, however the page or its picture is turned or mirrored. All the lines of a page, or none: none where the picture leans, is clipped to another shape or cuts a line off, where text of the page's own stands beside it, where it may be hidden or covered (a layer, a mask, something painted over it, a stamp laid over the page), or where some of what was read on it isn't told. Such a page is marked whole, and the screen says that its lines' places aren't known. What is quoted of a scan stays told as read by a machine. Lines of a scan, too, read together only where they follow each other. Scans read before stay as they are until they are read again. fleet/ocr-worker doesn't change.
- **intake/text** keeps them as rectangles alone. A rectangle of a page now reads as the lines that stand in it, with a quarter of their shorter side to spare, so that two readers' hair's breadth, or lines set close, change nothing. Where those lines don't follow each other in the page's text, it reads as the page, as before. `lines_of` gives them too.
- **slice/content**: what became of a line in a newer copy is looked for among its lines, and "Move the citation to this copy" leads to the line and not to the page.
- **ui/document**: selecting words on a page chooses the line or lines that hold them; "Choose only some lines of it", "The line before", "The line after", "One line more" and "One line less" do the same by keyboard and touch. Words that stand twice are asked about. Where nobody knows where a page's lines stand, or they can't be cited by themselves, that is said. "Part of page 3" is told from "Page 3".
- **app/plane, intake/interpretation**: the lines of one cited part are one piece of text, each on its own line, for whoever looks for a clause, a day or a name in it.

With it, on a document's page: "Amounts read in it" lists what was read from its words, each leading to its page; that no connection was found is told with that nobody looked for names in it, where nobody did; a theme is offered with its test.

Two notices on the same screens are met with it. `nmp7rp071`: a passage of a CSV file is "Cells A1:C3", without the made-up sheet "csv" (its other points were met by the walk's unit before this one). `npb8npjm0`: under "What was done" on a contradiction it stands when the question it was taken up as was reopened, by whom and why, and where that can't be told in full, this is said.

Where a day isn't found in some lines of a page and the page gives it, **app/plane** answers that it can't be told, and not that the lines lack it, since a line's end may cut the day in two.

A scan read before this stays marked whole, and the page says so, until it is read again.

PDFs read before have no lines until they are read again, at a member's word.

**Must act:** nobody else. `linesOf` and `passageText` of intake/text changed by their comments alone, and every package that asks them was looked at.

**Canon, for Arch, as one fold:** `ka4v3v`: "... a table on a PDF page is a rectangle whose text is that of the lines in it, where their places are known and they follow each other, and else the page's, with no claim about its structure." New under Extent (`3sz03j`): "A line of a PDF's page is cited by the rectangle it stands in", since a line's number changes with its reader and the rectangle doesn't. `8k2bkb`, row "Structure": page, line of a page, paragraph, cell, shape.
