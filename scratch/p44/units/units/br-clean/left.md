# br-clean, what is left
Branch claude/br-clean, from claude/br-cover at 38b33d1f7d. Nothing was run but the type check, biome, the canon key lists and words-all.

## Open
- **Still in a cleaned copy:** names of fonts, of Word's bookmarks and styles, of Excel's sheets and defined names, and of a PDF's structure kinds; an office file's preview picture of its first page; a picture's description in office files and web pages.
- Only the PDF's copy is read again as a whole. Of an office file the parts with properties are replaced by fixed ones, so nothing of them can stay.
- Cases published already hold the old copies. In a case being prepared, the older copy stands no longer and is made anew.
- A PDF takes about twice as long to clean, since the copy is read again. Not measured.
- **For the reader of br-cover:** in `found/redaction` src/pdf/kept.ts the headings in a layer list (`Order`, `SETTING`) are only searched for covered words, not left out. Here the list goes.
- No case covers that older copies are asked for anew (`cleanAnew` in slice/renditions src/consuming.ts).
- The owed page isn't written; nobody must act.

## Files by package, lowest first
- found/images: contract.ts (comment); src/clean/pdf-unseen.ts (new), pdf.ts, package.ts, html.ts
- slice/renditions: src/copies.ts, src/consuming.ts

## New and changed test files
found/images test/clean-unseen.test.ts (new)
found/images test/clean.test.ts
found/images test/heavy.test.ts
found/images test/clean-support.ts (helper)
