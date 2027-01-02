# n29t204p9 / item 1264, first reading (7308ae7b8). Mends in one commit apart.

Method: 32 hand-written layouts, 26 printed by Chromium, 9 by LibreOffice, 8 of these turned, cropped or added to by a second save; each with a short, a middle and a long address (3, 3 and 6 words). Copies compared byte for byte, with `followed`; read by `readPdf`, pdftotext, pdftoppm (all 219 copies open), 20 pages looked at. Scripts: read/.

## Found and mended
1. SILENT: address alone on its line, in a block at the right (a letterhead) or in the middle of the sheet: the other lines' beginning told the width. The rule for a block's own beginning wasn't asked of such lines. Listed.
2. SILENT, and an amount MOVED: a table of two rows with cells close together was closed up as a sentence; "1,500,000" went from under "Rent" to under "Address". Now a column by one head alone, or by an upright line between two cells.
3. SILENT: a head centered over the address; the next column blank on its row; rules over and under a block; borders of other rows; a raised number; a note further off. Listed.
4. REFUSED where it wasn't before: a line leaning by less than one in a hundred ("still_shown"). Now black whole, and listed.
5. TEXT BROKEN: after a closed line in a file that tells its font once (any Chromium print) Civicsmith's reader read the rest of the page letter by letter ("w h o h a d"): it doesn't undo a font at `Q`. The copy tells the font again. The reader's own simplification stays, in found/formats-pdf `text.ts`, `case "Q"`.
6. LISTED NEEDLESSLY: with 0.6 inch margins a browser's clip to the page's middle counted as a box: every address on such a page was listed. A clip that holds all letters, and half the sheet each way, isn't one.
7. FONT: a browser's subset ends with its last glyph used; the copy kept that count, and OS/2's first and last letter. Cut to what is left.
8. The builder's silent case, the broken underline: which `Q` stands before which mark still differs. Listed, for every address with a line drawn beneath it (one that isn't broken tells as much).
9. Words: "cover the whole ... column" hides no column: "the whole table or page". Copies of PDFs kept by intake/withholding before this said nothing: each place of words is listed for them.

## Left, said in the contract
- Where a program marks each word as a part of the structure, the number of empty marks is the number of words.
- Line breaks (as planned). A table whose every cell nearly fills its column and whose cell beside is blank isn't told apart from prose.
- One bullet before the address counts as a column: listed needlessly.

## Checked, sound
Who sees `followed`: whoever sees the original (`isSeen`), as all else told of a copy; a copy whose document is gone gives nothing. Stored copies: `slice/renditions` deletes PDFs' rows (all, not only those listed), and a case that stated one is prepared again; the texts go by the file's digest.
