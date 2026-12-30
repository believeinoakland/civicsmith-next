To run (the last reader, once, after all mends):
- pnpm check packages/found/redaction. Not run whole since the fonts are written anew. pdf-fonts-anew passed on 0256a3f63 and counts. All old cases of
  pdf.test.ts, pdf-lines.test.ts, pdf-fields and pdf-shared-fonts that touch fonts were read against 0256a3f63 and hold; none needed a change.
- Left to ci: slice/renditions (copy-text and its workers' tests make copies of small PDFs: a plain Helvetica, a composite font that isn't
  carried; neither expects anything of a font's entries) and app/plane (src/outside.ts passes redactFile on; no test of it looks into a font).
  edge/words passed before; no code of a contract changed since.

0256a3f63 mends one more real leak (read-fonts-2.md, 1) and takes out what stood as it was, so it is to be read once more: `git show 0256a3f63`.

Not to be closed by this pull request: nv6zyxj29 (a simple Type 1C font written anew). ids.txt has the two that are.
