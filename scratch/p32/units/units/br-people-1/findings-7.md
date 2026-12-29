# Seventh blind reading of pull request 1208 (head 22e5eea97)
Read whole so far: package, zip, redact, places, black, details, syntax, carried, names, refusal, platform, words, values, office, cells, office-parts, office-pictures, office-drawings, picture.
Candidates in office files (to be judged and mended):
- xlsx: `<hyperlink ref>` of a covered cell stays, with its target (cells.ts withoutCells touches only `c`).
- xlsx/ods: an autofilter on a covered column keeps its values; a name of three letters or fewer is not looked for (words.ts LEAST).
- docx/pptx: emptied runs, proofErr, smartTag, per-run properties stay: say which words the dictionary doesn't know.
- xlsx `col` bestFit width, docx gridCol/tcW, spAutoFit shapes: width of the longest name.
Read since: xml (first half), page, web, text, reading, said, images/cover (cover, geometry, jpeg, png), images bytes, exif.
FINDING A (png.ts finishRow): a covered PNG row is written with the ORIGINAL row's filter type. Encoders choose it by the row's content, so the bytes of ~15 rows of a covered name and the row below keep a fingerprint: render each candidate in the same font, run libpng's choice, compare. Screenshots of a list: likely.
Candidates: html ancestors of covered text keep title/aria-label/id (only `a` is cleared), svg textlength/per-letter x; text files keep the padding blanks after a covered name (its length in a fixed-width list).
Read since: pdf/content, pdf/pictures, pdf/scrub, pdf/said.
PDF, content.ts: what 22e5eea97 doesn't hold back: Tf, Ts, Tr, BT/ET, q/Q, cm, and a clip's box, each written once for each letter or word that went. Small capitals (Tf 12, Tf 9, Tf 12...), a page that moves itself for each word or glyph (cm), glyph outlines each in q cm Q, a picture of a name (q w 0 0 h x y cm /Im Do Q -> the matrix stays, its exact size).
Read since: pdf/redact, pdf/kept, pdf/sight, pdf/graph (writing).
FINDING? fonts whose codes are given in the order of first use (LibreOffice, Qt/wkhtmltopdf, cairo, Quartz): the codes that stay say where new letters began: "Jane Doe" first in the font is 1..7, and later visible words show a=2 n=3 e=4 o=7 -> "?ane ?o?e". To be looked at in font-cut.
Also: /Lang in BDC and structure elements; Phoneme.
Read since: pdf/font-cut, font-file, fonts. pdf/find not read (it only finds telephone numbers and the like).
FINDING B (the worst): codes given in the order of first use. LibreOffice, wkhtmltopdf/Qt, cairo, Quartz give a font's letters 1, 2, 3... as they first come. font-cut.ts keeps the codes. Where a covered name comes first in its font and its letters come again later, ToUnicode of the COPY reads 1=J 2=a 3=n 4=e 5=space 6=D 7=o: the name. In a list the first rows tell which new letters each name brought.
FINDING C: cutWidths keeps FirstChar and the length of Widths: LastChar 122 tells that the only z was in what is covered (Word). CIDToGIDMap's length likewise.
FINDING D: emptyCompactGlyphs fills a glyph in place: each removed glyph's length in bytes stays, and the charset still lists its number, which in an InDesign font is the letter's own number in the font. So the letters that stood in covered names alone can be read.
Read since: renditions copy-text, covered-text, covering, letters, sealing; case-evidence look, said, standing, material, confirmed; case-checks quoted, legs, calculations (second half), materials, persons, judge, covered, texts; the diff of case-document, checker and ui/case. No finding there that the paper doesn't give to a later part. The canon entry 6mfsp9 has moved since the branch was written: the race or the like is covered too unless a member said it is material; the branch's words and screen say it stays readable.
Read since: publication files, carry, taken, stated, case-files; review-copies cover; the rest of publication, review-copies, ui/published by search. No finding there.
Then the older notes (6, hidden, body). None of A-D, nor the office candidates, stands in them.
B SHOWN on the test file report.pdf (LibreOffice 24.2): its bold font's ToUnicode reads, in the order of its codes, "Complaint re": the line itself; another font reads "Mari ": the covered name.
Mending: B and C in font-cut/font-file with a new module; D by writing a compact program anew; the page's moves in content.ts; A in images/png.ts; office ones after.
MENDED so far (uncommitted): A, B, C, D, the page's moves/states/texts/clips per word, Tf/Ts/Tr, /Lang and sounds, a figure's BBox. pdf.test.ts passes (46). report.pdf and type1.pdf copies looked at by pdftoppm: letters right.
