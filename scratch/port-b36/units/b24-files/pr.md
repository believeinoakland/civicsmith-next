More files can have a covered copy, and "Stat." ends no sentence

**Compact fonts (`nf0p5q7fz`, found/redaction).** Two of the three rare kinds are read now:
- A letter made of two others (`endchar` with four numbers) is written out: the base, then the accent as far from the base's own beginning as the program says, in the width of the letter made of both. In a composite font too, where its program names its glyphs.
- The two expert lists of names and the expert encoding are known.
- **Not built: the third kind, a simple font whose program has codes for its glyphs and no names.** The notice says readers take such a glyph "by its place". Their sources say otherwise: PDFium, pdf.js, MuPDF and Poppler look it up by name or through a map, find neither, and show the glyph for what is missing. A copy that showed a letter by its place would show what the file doesn't. So the program is left out as before, and the copy refused where a letter has no plain Latin name.

**"Stat." (`nbpaxtmm3`, part 3, found/jurisdictions).** One word more in the shared English list `other_abbreviations`. No cutter changed: three packages read that list already.
- slice/filings: "Under Test Stat. § 1.100, ..." is one sentence of a draft, where it was two.
- found/rule-questions: the same in a question's text, in capitals or not.
- found/recognisers: the same for the sentences that say what somebody must do. In Oakland nothing changes there: its profile's own legal words had "Stat" already. Its reading of a law's sections takes another list, and is as it was.

Agreed by Port #43; item 1385.

**What a member is told (edge/words).** `font_tells` ends with what to do instead: "Try another copy of the document, or a printed and scanned one."


## Where the lists come from
Adobe Technical Note 5176 (4 December 2003), appendices A to C, and 5177, appendix C, for `endchar`: the PDFs in Adobe's own repository (github.com/adobe-type-tools/font-tech-notes). Every entry (391 names, both encodings' 256 codes, both lists) was held by a script against the note and pdf.js 4.10.38; the encodings and lists against FreeType's `cffload.c` too, and the names and lists against fontTools 4.69.1. All agree but for one: FreeType's table has 312 (Dotaccentsmall) at expert code 175, where the note and pdf.js have 313 (Macronsmall). We follow the note.

## Rulings (technical, the session's)
1. A letter made of two loses the stems of both (fitting to a coarse screen); its outline is the same. *Tradeoff:* a little less sharp on an old screen; stems of two letters can't stand in one glyph without being reckoned anew.
2. Not understood, as before: a letter made of two within another; one whose stems stand before its two letters are named; in one of the two, a line or a curve whose numbers aren't as many as its operator takes, or before any place to begin; one of the two that isn't in the program; a program of names with more glyphs than the expert list it names; and any made of two in a program by codes. In a composite font the copy is refused then; in a simple one the program is left out, and the copy refused only where a letter left has no plain Latin name. *Tradeoff:* a file some reader shows may still get no copy.
3. The third kind stays refused, as above. *Tradeoff:* such a file has no covered copy where its letters have no plain names.
4. "Stat" was added to the language's list; the splitter was not made to read a place's own legal abbreviations, which hold "Code", so that "under the Code. The board..." would be one sentence. *Tradeoff:* "Stats." still ends one; a sentence that really ends in "Stat." ("... under 5 Stat. We ask ...") runs on into the next in the same paragraph, as it does after "Ord.", "Sec." and "Cal." already; at a paragraph's end nothing changes; an approved letter cut otherwise loses its marks (item 1385).
5. `font_tells` says "try", and doesn't offer the whole page, as `letters_unseen` does: a font that other pages use too would still tell, so covering a page whole helps only where no other page has it. *Tradeoff:* a member whose font stands on one page isn't told of the quicker way.

## Canon texts for Arch
None. No contract changed.

## Notices
- `nbpaxtmm3`: met whole with this.
- `nf0p5q7fz`: met for two kinds; for the third its premise doesn't hold. Arch decides whether it closes so.

## Old cases changed
- `pdf-compact-names.test.ts`: its helpers moved to `test/compact-programs.ts`, which both files use; the third case's title says "of itself and another", which is what its data is and still isn't understood.
- `own-words.cases.ts` (slice/filings): one line more in the case of where sentences end; that one sentence needed no file of its own.
