Left over from `nv6zyxj29`, which mended this for compact fonts (Type 1C). `redactFile` still refuses a covered copy of a PDF (`font_tells`) where a letter was covered in a simple font whose program is of the oldest kind (Type 1, `FontFile`), and what is left shows a glyph without a plain Latin name: "Th" as one glyph, a hyphen named by its Unicode number, Greek, a letter of Central Europe.

Whom it meets: LaTeX (pdfTeX), and OpenType fonts as LibreOffice carries them (the fixture `type1.pdf` is one). Where no such glyph is left the copy is given, in a font of the reader's, and says so (`fonts`).

The same refusal is left for a compact program that isn't understood: one that makes a letter of two others (an accented letter of a converted older font), that has its glyphs by codes in a simple font, or that uses one of the two lists of names for expert fonts.

To mend: read a Type 1 program (its encrypted part, its parts and its glyphs' outlines, which are written in an older kind of code) and write its letters left as a compact program, by `packNamedGlyphs`' form (`src/pdf/compact.ts`): the outlines have to be turned into the newer code, flexes and accents of two glyphs among them. Some 250 lines and two cases.
