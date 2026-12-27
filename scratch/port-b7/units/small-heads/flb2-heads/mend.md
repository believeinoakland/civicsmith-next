# Mend of 951: each finding, true or not, the mend, and where its like can stand

Asked of the finder first (words.mjs): "phone value:" makes a number of what follows, "home value:" and "home parcel:" don't; it leaves out dates, times and amounts with commas by itself.

1 TRUE. One table of columns, in found/redaction alone (new src/web.ts): the page's markup is read once, each cell gets its column by HTML's rules (spans end with their row group, blank rows count, rowspan 0 to the group's end, a table inside a cell has its own columns and the outer row goes on). A row of a passage finds its cells by the probe that redactFile uses already. Unit.over of found/formats goes: a reading in pieces can't carry the columns in its cursor. Like: the pass over menus and footers (same table now), cells after a nested table (8), <caption>.
2 TRUE. A slide's text outside its tables and each cell are looked at apart; what crosses from one cell to another comes from the row's look alone. A table of one cell parts nothing. Like: "Phone" ending one row and a fund beginning the next; tab-parted lines of a text.
3 TRUE. What stands beside every formula cell is kept, blank ones too; texts quoted in a formula are cut with the cell's headings. Like: a formula cached as "" (not in the table at all).
4 TRUE. A text's lines that the delimited reader parts alike (comma, semicolon, tab, pipe, so a markdown table too) are searched as rows; every other figure of a text is told. By the format read, not the declared type. Like: lines set with tabs in a Word or OpenDocument paragraph or a slide: told.
5 TRUE. Figures with points, hyphens, slashes and brackets are candidates; the finder says, by the document's own heading, whether each could be a number; decimals, dates, years no. A comma ends a figure.
6 TRUE. One walk over the whole file for JSON and one for XML, not a paragraph at a time; a value is told its name, and its name after those around it ("phone value"); lists of lists are rows.
7 TRUE, notice: the cell beside can't be told from a request's channel ("Phone" | request 5550142).
8 "Home phone | 5550142" as text stays: "Telephone | 1250000" is written alike, and a row's sum must stay. The rest with 1 and 3.
9 TRUE. A person's initial, and a word such as "Home" or "Text" before a small-letter word, are no heading.
10 with 1. 11 = 7.
