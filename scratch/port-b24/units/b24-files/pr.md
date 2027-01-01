More files can have a covered copy, and "Stat." ends no sentence

**Compact fonts (`nf0p5q7fz`, found/redaction).** Two of the three rare kinds are read now:
- A letter made of two others (`endchar` with four numbers) is written out: the base, then the accent from where the base ended. In a composite font too, where its program names its glyphs.
- The two expert lists of names and the expert encoding are known.
- **Not built: the third kind, a simple font whose program has codes for its glyphs and no names.** The notice says readers take such a glyph "by its place". Their sources say otherwise: PDFium, pdf.js, MuPDF and Poppler look it up by name or through a map, find neither, and show the glyph for what is missing. A copy that showed a letter by its place would show what the file doesn't. So the program is left out as before, and the copy refused where a letter has no plain Latin name.

**"Stat." (`nbpaxtmm3`, part 3, found/jurisdictions).** One word more in the shared English list `other_abbreviations`. No cutter changed: slice/filings and found/rule-questions read that list already. Agreed by Port #43; item 1385.

## Where the lists come from
Adobe Technical Note 5176 (4 December 2003), appendices A to C, and 5177, appendix C, for `endchar`: the PDFs in Adobe's own repository (github.com/adobe-type-tools/font-tech-notes). Every entry (391 names, both encodings' 256 codes, both lists) was held by a script against the note and pdf.js 4.10.38; the encodings and lists against FreeType's `cffload.c` too, and the names and lists against fontTools 4.69.1. All agree but for one: FreeType's table has 312 (Dotaccentsmall) at expert code 175, where the note and pdf.js have 313 (Macronsmall). We follow the note.

## Rulings (technical, the session's)
1. A letter made of two loses the stems of both (fitting to a coarse screen); its outline is the same. *Tradeoff:* a little less sharp on an old screen; stems of two letters can't stand in one glyph without being reckoned anew.
2. Refused as not understood: one made of two within another; numbers that aren't as many as an operator takes; a part that isn't in the program; a program with more glyphs than the expert list it names; and any made of two in a program by codes. *Tradeoff:* a file some reader shows may still get no copy.
3. The third kind stays refused, as above. *Tradeoff:* such a file has no covered copy where its letters have no plain names.
4. "Stat" was added to the language's list; the splitter was not made to read a place's own legal abbreviations, which hold "Code", so that "under the Code. The board..." would be one sentence. *Tradeoff:* "Stats." still ends one; a sentence that really ends in "Stat." runs on into the next; an approved letter cut otherwise loses its marks (item 1385).

## Canon texts for Arch
None. No contract changed.

## Notices
- `nbpaxtmm3`: met whole with this.
- `nf0p5q7fz`: met for two kinds; for the third its premise doesn't hold. Arch decides whether it closes so.

## Old cases changed
- `pdf-compact-names.test.ts`: its helpers moved to `test/compact-programs.ts`, which both files use; the third case's title says "of itself and another", which is what its data is and still isn't understood.
- `own-words.cases.ts` (slice/filings): one line more in the case of where sentences end; that one sentence needed no file of its own.
