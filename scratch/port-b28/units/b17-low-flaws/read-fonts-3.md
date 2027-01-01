# 0256a3f63, read 30 December 2026. Mended in 3ba53f46d. SOUND with it

## The bytes, by the formats (read, by the offsets from memory of the specification; no validator was at hand)
- head (54 bytes), hhea (36), maxp 1.0 (32): every field stands at its place; the long form of loca is stated and written; as many full
  widths as glyphs in hhea and hmtx; the directory, its search numbers and each table's sum are right.
- MENDED: head's sum of the whole file was left nought. Most readers pass over it, strict checkers of PDF and fonts don't.
- Bits 2 to 4 of head's flags are those about instructions, and stay only where a glyph left has some. The first glyph counts, so this is
  mostly the same whatever was covered. cvt, fpgm and prep go and stay with them; maxp's limits are then never less than the font's own.
- The limits by the glyphs (points, contours, parts, depth, longest instructions; those of a composed glyph behind its last part) are right.
- Lines: 0.8 and -0.2 em, more where a glyph left is higher. The descriptor says the same as the program.
- Compact: operators, the five-byte numbers, the two own texts (391, 392), CIDCount, charset, FDSelect, places and lengths are right; a
  Private of two noughts is allowed; every glyph states its width, which with a nominal width of nought is the number itself. Without a
  FontMatrix in the wrapped or named kinds the part has none and the top's holds.

## What still told of the covered letters
- MENDED: a font whose encoding lists its letters without a base stood as that list, where one with Windows' encoding stood by that name.
  A program that lists them only where a letter isn't in Windows' (as Ghostscript does, from memory) so told of one. One form now, where
  each code left was listed. Third variant added to the case.
- MENDED: whether a font leans or has serifs was judged with the letters before the plus still there: "CMTIZZ+Arial" leaned. The made-up
  name of the case has such letters now. The plain font of a field too.

## The contract
Its new clause was true but not readable ("so that one with a letter that ..."). Said in sentences by itself. "Nor do the fonts by themselves"
is "Nor does what stands in a font".

## Runs, and one avoidable
`pnpm check`: 178 of 179; the one was an old case of pdf-lines, "letters that stay keep their shapes in a font that says little of them",
which looked for the letters by their old codes. It has failed since the fonts are numbered anew, not by these mends; left.md had not listed
pdf-lines' as unread, but it was misread there, and by this reader too. The next run stopped at the second half of the same case: its drawn
font had no glyph for the "s" of "tolls", which refuses the copy now (`font_tells`); the font has one now. Reading the rest of the case
before that run would have spared the third (`pnpm once` of the one file, green).
Kept as it is: a drawn font without a glyph for a letter shown refuses. By the letter alone it can't be told whether a program finds the
glyph under another name; pr.md says so now.
