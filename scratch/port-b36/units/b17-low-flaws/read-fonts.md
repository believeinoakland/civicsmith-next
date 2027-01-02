# 8ad9582bd and 49225df1f, read 30 December 2026: two real leaks, mended; one large cost to usefulness, described

What is said of other programs is from memory of their sources; none was at hand to look up.

## A. Can two originals be told apart?

MENDED
1. **The code 0 stayed 0** (`numbered`, recode.ts), as if it were always "missing". cairo gives the code 0 to the first letter
   used in a font drawn by contents (Type 3), and a map of a file's own may too. If the letter that stays had it, the copy said
   that no other came before it in the covered words. All codes are numbered now; only a blank at 32 stays, since words are
   spaced by it. New case ("be"/"eb" covered, the same letters left).
2. **The serif flag, the italic flag and ItalicAngle** were `whole`. Ghostscript reckons them from the glyphs used: serifs by "I"
   being much wider than ".", the slant by where ":" stands over ".". A covered "Ivan" may be the only "I". Now the name alone
   tells, as it told the weight. For a font whose program stays in the copy this changes nothing that is drawn. The same flag
   chose the plain font of a form's field (`plainFor`): by the name too. The two files of the test differ in both now.

HELD, by my own list of the format's entries
- Compact Private entries, cvt/fpgm/prep, the rest of head/hhea/maxp, FontMatrix, FontFamily, FontWeight, Style: the subsetters I
  know copy these. Sound as `whole`.
- `areOwn`: decided by the codes left alone. A rank could pass for a letter's own code only if every code left did so.
- Type 1 fonts that keep their program lost no letter, so their program and CharSet name only letters that the copy shows.
- Order and numbers of objects: `writePdf` numbers each as it is first named, from the catalog on; glyph procedures by the new
  names. File length follows. Tags by the number of cut fonts before.
- A refusal goes to who covers, who has the original; the copy that a reader gets says nothing of it.

NOTED, not mended
- Whether a font was cut at all says that a covered letter stood in it. A name that needs a second font ("Zoë" where the font
  has no "ë") so differs from one that doesn't. Only cutting every font of every file would end it.
- The code 32 stays also where the font doesn't say which letter it is (no map, no name). By rank it would be the 32nd letter used.
  Kept, since it is mostly the space, and other numbers would move the words where they are spaced by it.

## B. Real files (by the code; none was run)

| Written by | How it fares |
|---|---|
| Word, LibreOffice (TrueType), Chrome/Skia, Google, macOS Quartz (TrueType), cairo (TrueType, compact with codes) | Cut; own look, widths, search and copying stay. No new refusal |
| Scanner with OCR: Tesseract | Codes are the letters' own: pages stay, widths are written out |
| OCR over plain fonts that aren't carried; ClearScan (Type 3) | Cut, no refusal |
| Acrobat forms (Helv, ZaDb) | Not carried. Helv's own encoding is cut to the letters left; fields keep it or get a plain font. ZapfDingbats untouched |
| pdfTeX, InDesign, LibreOffice and Quartz with OpenType fonts, Ghostscript's Type 1C | Simple older fonts: see 1 |

1. **The one large cost. NOT MENDED, too large.** A simple Type 1 or Type 1C font from which a letter was covered loses its
   program and is shown in a font of the reader's, on main as here (the copy says `fonts`). New is the refusal: main kept such a
   font whole where it couldn't be cut and every covered letter stood elsewhere, which is the usual case for body text. So a
   brochure from InDesign with one name covered is REFUSED now where the name's font still shows a glyph without a
   plain Latin name: "Th" as one glyph (every Adobe text font), `uni2010`, Greek, "č". Leaving the font whole would tell, so the
   refusal protects something; but it isn't needed: the program could be written anew as the composite ones are. Recommended, for
   FontFile3 without ROS: glyph by name through the charset (needs the 391 standard names, 229 will do) or by the program's
   own encoding where the font states none; then `packCompactGlyphs`' outlines under a dictionary without ROS, FDArray and
   FDSelect, names from `encodingOf(one, "by letters")`, always stated as Differences. About 120 lines and two cases. FontFile
   (pdfTeX) would need its own reader and is rarer in a city's files.
2. MENDED. Compact glyphs refused for nothing: `dotsection`, which older fonts still have and which says nothing, and a glyph that
   doesn't state its end. Both in the test's program now.
3. MENDED. A composite font whose widths aren't known here (a predefined map but Identity-H) was written with widths of 0, on main
   too: its letters would stand one on another, untold. Reached only where it shares a part with a cut font. Refused now.
4. Type 3 refusals: only glyphs that show text themselves, forms without resources of their own, and glyphs that state no size in
   a font whose box is taller than a line. None of the usual programs writes these. Left.
5. A font written where it is used, carried and with a covered letter: refused now also where every such letter stands elsewhere.
   Rare; left.
6. 32 MB is of compressed bytes made (`MADE_MOST`): some thousands of pages of text. Only maps or plans of tens of megabytes of
   lines, whose labels use the cut font, come near it, and are then told too large, truly.
7. Fonts that lost nothing and share nothing are left untouched (`isCut` alone decides). Widths, map and glyph come from the code
   that each had: right.

## Tests
The four old cases of pdf.test.ts: read against the code, they hold. By `pnpm once`, green: pdf-fonts-anew, pdf-fields (its font is
named by its serifs now), pdf-shared-fonts. The package whole did not run, since leaks were found. No needless run.
