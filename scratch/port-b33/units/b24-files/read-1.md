# Unit 5, the last reader's read: SOUND

Read: the notices, the whole diff against the merge-base with br-case-holds, then pr.md. No suite or test was run; the lists' script was run once.

## A. Font programs
1. **Nothing of a covered letter stays.** `writtenOut` is called for the glyphs of the letters left and for the one for what is missing, never for a covered one; no refusal asks for a covered glyph either. Parts called are written out, names, codes, widths and the encoding are made anew (`packNamedGlyphs`, `packCompactGlyphs`), stems and masks of a letter made of two are dropped. What "é" is made of stays only as drawing in "é". The glyph for what is missing may now be made of two, but is the same whatever was covered.
2. **Hostile programs end.** Two within another: refused (`drawTwo`, `isOfTwo`). Calls: depth 10. Steps: 200,000 a glyph, both letters counted in it, 30,000,000 a program, masks counted. Numbers that are none or too large: refused at the move. A code that isn't whole, past the encoding or not in the program: no letter, refused. The map by names is made once, of at most 65,535.
3. **`reachOf`** was held by hand against 5177 for every operator and both ends of the odd numbers of 26, 27, 30 and 31, and `flex1`: right.
4. **The accent** lands at the two numbers from the base's own beginning, as in 5177 appendix C and FreeType's `cff_operator_seac`; the width is that of the letter made of both, and the PDF's own widths are untouched; the unit outlines are drawn in is carried as before and holds for both parts.
5. **Lists:** lists.py compares the code's own tables (dumped anew from the branch: the same as ours.json) with the note, pdf.js, FreeType and fontTools. All agree but FreeType's 175; the 43 is a page's end in the note's text, which pdf.js and FreeType settle.
6. **The third kind:** borne out in the sources fetched: FreeType gives a program by codes neither names nor a map, so PDFium, MuPDF and Poppler come to glyph 0; pdf.js sets its encoding to null and finds no name among its codes. The refusal is right.
7. Seen, not of this unit, rare: readers of FreeType show code 175 of the expert encoding by another accent than the note; we follow the note.

## The refusal's sentence
Causes of `font_tells`: a font that can't be cut (not understood, written in place, over 256 letters, maps resting on others, widths unknown, glyphs drawn by contents with fonts or forms in them), a form that shows text in its page's font (recode.ts), and a field or note in such a font (fields.ts). It is shown after "No copy can be made in which all of this is covered." on a case's page. Covering the whole page helps only where no other page uses the font, so it isn't offered. Added: "Try another copy of the document, or a printed and scanned one." (376a20f1f8)

## B. "Stat."
- slice/filings: as meant. found/rule-questions: the same, in any case of letters; joining can only take a reading away there. found/recognisers: `requirementsOf` alone; Oakland's legal words had "Stat" already, so only other places change. `sections.ts` reads another list.
- Cut wrongly now: "... under 5 Stat. We ask ..." within one paragraph is one sentence, so one citation may stand for both. A paragraph's end is safe. The same holds for "Ord.", "Sec.", "Cal." already; accepted, and pr.md says it now.

## pr.md corrected
Where the accent lands; what each of the three readers of the list does (recognisers was missing); ruling 2 (what is refused, and that a simple font's program is left out first); ruling 4 (the wrong join told); ruling 5 added (the sentence). left.md: edge/words added to "To run".
