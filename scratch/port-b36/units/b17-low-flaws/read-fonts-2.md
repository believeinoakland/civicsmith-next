# 90e4452af and what stood as it was, read 30 December 2026. Mended in 0256a3f63

What is said of other programs is from memory; none was at hand.

## 1. 90e4452af
- Sound: the code 0 numbered (256 codes fit), `dotsection`, glyphs without an end, unknown widths refused.
- MENDED: a font whose map gives one-byte codes and that uses all 256 would have had one code past the byte. Refused.
- MENDED: `italic` was matched in small letters only, so "Arial-ItalicMT" was told as upright; "Century Gothic" was told as with serifs.
- REAL LEAK, MENDED (older than 90e4452af): an encoding whose listed names were all covered stayed as a list with only its base, where a font
  that never listed any had the base's name alone. It said that a covered letter had been listed. One form now.

## 2. Rows that stood as they were

| Row | Outcome |
|---|---|
| Type, Subtype, a code map's name (Identity-H and its like) | stay: a few words of the format, needed. TrueType's Subtype is stated |
| BaseFont, FontName | the name stays, without anything before a plus (not six letters alone); whether there was such went: always ours where a program is carried, else none |
| FontFamily, FontStretch, FontWeight, Lang, Style | dropped; no reader draws by them where a program is carried |
| Flags: written by hand, forced bold | by the name; dropped |
| CIDSystemInfo, in the font, its code map and the program | made: Adobe and Identity, or the language's collection by its latest supplement (a program may state the least that has the letters) |
| Encoding, BaseEncoding | Windows' wherever that says the same of the letters left; only what the base doesn't say is listed; none where codes are numbered anew |
| A Type 1 font that lost nothing and keeps its program | stays: all that its letters could tell are left |
| Type 3 FontMatrix, unitsPerEm, a compact FontMatrix | stay: the unit of the outlines, which would tell it themselves |
| PaintType, StrokeWidth | stay: else letters are drawn wrong |
| TrueType head: version, dates, bits, style, least size, direction | made. Of the bits, those about instructions stay where a glyph left has some |
| hhea: line heights, slope | made; higher only where a letter left is |
| maxp: what instructions need | one size for every font, more only where a font asks it |
| cvt, fpgm, prep | only where a glyph left has instructions; then as they were: some fonts (MingLiU) fall apart without. That one was reckoned from the letters can't be ruled out, but glyphs call its parts by number, so a changed one would misdraw |
| Compact Private: heights, stems, bold | dropped; seen only on coarse screens |
| Compact program's name | the font's |

Copies of report.pdf, type1.pdf and letters.bin were drawn by poppler before and after: they look the same.

## 3. The points noted before
- "The fonts tell nothing of which letters went" was more than is true, since that a font was cut says that a covered letter stood in it. The
  contract now says so among what isn't proved. The sentences a member sees (`fonts`, `font_tells`) hold.
- The contract said `font_tells` of carried fonts alone; it also comes of lists of one that isn't carried. Mended.
- The code 32 of a font that says of no letter which it is stays; under the same words of the contract. Left: other numbers would move the words.
- Whether a font has a map to letters at all can hang on the letters used. It can't be given one: the reader of pages that weren't changed
  would then read more there than before, and refuse the copy. Under the same words.
- pr.md spoke of pdfTeX and "many programs" without saying from where: said now.

## 4. The refusal of older fonts
Raised as nv6zyxj29 on `RedactDetail`. First raised on `redactFile`, the command added it to the open najfz6f92, which this unit closes; so it was
raised again where it stands by itself. Its text also stands under najfz6f92 now and needs nothing there.

## Runs
`pnpm once` of pdf-fonts-anew (green at once, new values and one new case) and the types. The whole package: not run, since a real leak was found.
