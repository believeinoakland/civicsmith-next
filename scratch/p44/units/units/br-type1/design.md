# Type 1 fonts in a covered copy (n8tz6fynh)

**What such a program betrays of covered text**
- CharStrings: a subset holds the glyphs of the letters used, each by its name. Their number and order too.
- Subrs: which parts exist, and how they are numbered, hang on the glyphs kept.
- Encoding in the open part, and the PDF's Differences, CharSet, ToUnicode, Widths, FirstChar/LastChar: which codes, and the order in which letters first came.
- seac: an accented letter brings its base letter and its accent along by name.
- Private and the head: UniqueID, FontName's tag, FontBBox, BlueValues, StdHW/StdVW, FontInfo may be reckoned from the letters used.
- The encrypted part hides all of it from a search of the bytes, so nothing may be left "since nothing was found".

**What is cut out: everything.** The program is not edited. It is read (`src/pdf/older.ts`) for the outlines of the codes left alone, and those are written as a new compact program (Type 1C) by `packNamedGlyphs`, as Type 1C fonts already are. Of the old one only two things pass: each left letter's outline and width, and FontMatrix (the unit, `whole` in the package's rule). Every called part, flex and seac is written out as moves, lines and curves, so neither numbers nor names of parts remain. Stems and hints are dropped. Glyph names are made from the letter left, never taken over. Descriptor, widths, map and encoding go by the tables that stand (`font-table.ts`), CharSet by not being in them.

**How the copy is proved.** As for the other fonts: by construction (everything in the program comes from the codes left), then the package's reading back of the copy: each object that it holds is looked through, a stream without a known use refuses, the old program's object is in `spent` and may not be named by anything, the text is read again. The case proves the rest: two originals that differ in the covered word alone, in glyphs, parts, numbering and encoding, give the same bytes.

**What stays refused** (`font_tells`), where a letter left has no plain Latin name; otherwise the program is left out as before and a reader's own font shows the letters:
- no `%!`, no eexec, no FontMatrix, drawn as lines (PaintType not 0), PFB headers;
- two Subrs lists (coarse and fine screens), multiple masters, operators of the program's own but the standard flex, hint and counter ones;
- a stray number of operands, a line without a move, a setcurrentpoint outside a flex, a glyph without width;
- numbers that a compact program can't state.
- Compact programs not understood before (two-letter glyphs by endchar, codes in a simple font, the two expert lists): unchanged, see left.md.

**A malicious font.** Open part: 65,536 bytes read at most. Lists read once, forward, each length held against the end; 65,535 glyphs and parts at most; whole numbers of nine digits at most. lenIV: larger than a glyph gives an empty one, so none; below nought is read as not encrypted, as readers do. Calls 12 deep, 200,000 steps a glyph, 3,000,000 a font; 48 numbers waiting. Each part is decrypted once. A quotient is rounded to 1/65,536, infinite or NaN refuses; past 32,767 refuses.
