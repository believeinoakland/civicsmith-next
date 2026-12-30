To run (the last reader, once, after all mends):
- pnpm check packages/found/redaction   (pdf.test.ts and pdf-lines.test.ts have not run since the fonts are written anew. The four old
  cases of pdf.test.ts that were changed were read through against the code by the reader of the fonts, and hold; pdf-fonts-anew,
  pdf-fields and pdf-shared-fonts passed by themselves after the reader's mends and count)
- app/plane and slice/renditions run in ci. edge/words passed before; no code of a contract changed since.

A real leak was found and mended by that reader (read-fonts.md), so its mends are to be read once more: `git show` of its commit.

Recommended as a unit of its own, not built: a simple Type 1C font (FontFile3) written anew in place of being left out
(read-fonts.md, B1). Until then such fonts are shown in a reader's own font, or refuse the copy.
