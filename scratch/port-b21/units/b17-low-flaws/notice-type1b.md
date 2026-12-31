Raised here, on the item that says why no copy is given (`font_tells`), so that it stands by itself: the same text on `redactFile` was added by the command to the open notice najfz6f92, which the change of `claude/sm-b17-low-flaws` closes for its own two causes.

`redactFile` promises a covered copy of a PDF. It refuses one (`font_tells`) where a letter was covered in a simple font of the older kinds (Type 1, Type 1C) that is carried in the file and still shows, in what is left, a glyph without a plain Latin name: "Th" as one glyph, a hyphen named by its Unicode number, Greek, a letter of Central Europe.

Why: the program of such a font isn't written anew, but left out, and a reader shows the letters in a font of its own by their names; a glyph without such a name can't be asked for so. Leaving the font as it was isn't open, since it would tell which letters were covered.

Whom it meets: as far as is known without a file of each at hand, PDFs from InDesign and pdfTeX, and OpenType fonts as LibreOffice and macOS (Quartz) carry them. A city's brochures and reports are often made so. Where no such glyph is left the copy is given, in a font of the reader's, and says so (`fonts`).

To mend: write a Type 1C program (FontFile3 of a simple font) anew as the compact programs of composite fonts already are (`src/pdf/compact.ts`): its glyphs found by their names through the program's charset and the standard names, or by the program's own encoding where the font states none; written out by code, and named in the font's encoding by their letters. About 120 lines and two cases. A Type 1 program (FontFile, pdfTeX) needs a reader of its own, and can follow.
