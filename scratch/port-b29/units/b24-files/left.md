# To run (by the last reader, once)
- packages/found/redaction (whole; pdf-compact-rare.test.ts has passed by `pnpm once`; pdf-compact-names.test.ts was changed and not run)
- packages/slice/filings (own-words.cases.ts changed, not run)
- packages/found/jurisdictions, packages/found/recognisers, packages/found/rule-questions: they read `other_abbreviations`. By search no case of theirs rests on a sentence ending at "Stat."
- packages/edge/words (one sentence changed by the reader, 376a20f1f8; nothing run)
# Left
- The third kind of nf0p5q7fz: see pr.md; Arch to say whether the notice closes.
- PDF's own `MacExpertEncoding`, named by the PDF's font and not by its program, is still not known (font-table.ts `namedGlyphs`). Not in the notice; refused or shown by a reader's font, as before.
# For checking the lists again
b24-files/lists.py with b24-files/dl (sources fetched) and ours.json. It tells of expert code 43: that is a page's end in the text taken from the PDF, which has "43 238 onedotenleader".
