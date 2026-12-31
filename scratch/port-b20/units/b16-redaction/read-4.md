# n29t204p9 / item 1264, fourth reading: 6516f347b, e86c128d1, 2de6709b5 alone, and d2a4b7c91 of claude/sm-b16-line-ends

Method: the three commits against the code beneath them; 20 pairs of printed files (Chrome, LibreOffice, and both written again by cairo; five typefaces, two pages sharing fonts, every letter of the address elsewhere too), each copy drawn by poppler and by pdfium and held against its original; 15 made-up pairs (read4/syn*.ts).

## Found and mended (one commit)
1. LETTERS LOST (6516f347b): a sign that fills a line up became "anything but a letter, a figure or a blank", so the sign for an unknown letter counted too. Of eight letters of a font without a map, standing beside a covered address, the copy showed three and said nothing. Letters are alike now only where their codes are too.
2. LETTERS LOST (2de6709b5): a font drawn by contents of its own (Type 3) whose glyphs its encoding's base alone names (`/WinAnsiEncoding`) lost all glyphs when cut: every other line in it was blank in poppler and pdfium, with its text still there. Before 2de6709b5 only where a letter had gone from it. It stays whole now, or refuses the copy where a letter did go. Chrome and cairo name every glyph and are as before.
3. SILENT (6516f347b): rounding met its own edge. 60.125 went to 60.13 and 60.12499999999999 to 60.12, so the next line differed by address again wherever a line begins at a half of a hundredth (one in ten of those written in thousandths). The rest is taken off first now, in one function (`steady`, graph.ts), and the line set anew goes by it too (it rounded for itself).

## Right as it stands
- Font cut either way: all 18 pairs that give a copy show every letter left in both programs, on the page changed and the other; the differences that poppler shows elsewhere are letters drawn a fraction of a dot aside (67.499997 written 67.5). The two files refused (Inter by LibreOffice, `font_tells`; Inter by Chrome through cairo, `letters_unplaced`) are refused on paths the three commits don't touch. A font that can't be cut and loses nothing stays whole, and the copy is made.
- The amounts (`isPlace`): a needless column only ends the line and lists the place, never silently. Behind a list's sign a cell of a two-row table may still move, by less than a letter's height.
- What is listed now: each new test in `isFree` only adds. No refusal, and no slowness, of theirs.

## Left
- LARGER, and on main before this branch: a form's field with a value and no drawing of its own is shown by the reader's program in the form's font. Where a page shows text in that same font, carried in the file, and a letter is covered there, the font is cut to what the pages show and the field's other letters show as blanks ("Zebra puck" lost most of its letters in both programs). 2de6709b5 widens it to fonts that lost no letter. Rare: it needs a carried font, shared with the page's text, and no drawing in the field. Mend: count the codes of such a field's value (`V`, by the font its `DA` names in the form's `DR`) as shown before and after, before `cutFonts`; for a composite font by its map read backward.
- A program that goes over the words in several rounded steps and back in one leaves a true rest of a thousandth, which can still cross the edge of a hundredth. Chance, tells next to nothing; said in the contract.

## The line's end (d2a4b7c91)
- Place: right on `ui/document`: before approval, by the way to look at the copy, also of one that waits. But the copy that travels with a CASE is looked at in `ui/case` (`copySaid`, case-home.ts), and nothing says it there, though the case is what goes out. Asked for in br-1264.md, with nv8y23w3r.
- Sentence: true of a PDF's running text, a scan and a text with fixed lines. Of a table, a picture without words or an office file, whose lines the reader's program breaks anew, it says what can't be. And "You can cover a larger area by hand" isn't so on that page: it covers a passage or a whole page, no area. Proposed: "In running text, where a line ends can still show roughly how long the covered words were. To hide that, cover the whole passage or the page." True of every kind.
- Test: none holds it. The made copy in document.test.ts ("a redacted copy can be looked at before it is approved") takes one line: `assert.ok(usable.keys.includes("screen.document.copy-line-ends"))`, and the same of `held`.
- It merges with this branch without a conflict (merge-tree).
pr.md, the contract and br-1264.md are in line with Arch's ruling.

## Tests
pdf-lines.test.ts once by `pnpm once`, the package once by `pnpm check`: both green, for my own mends.
