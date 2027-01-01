flb2-pdfin: done and committed (d9556b93d, f66e20825) on claude/sm-b4-pdfin in /home/user/sm-b4-pdfin; not pushed, no pull request opened. `pnpm check packages/found/formats-pdf` passes on the final code; `packages/edge/words` and the typecheck of the dependents passed after the first commit's types were in place; the later mends (encrypted links, unread pages) changed no type and those were not run again.

DONE (notice n5ebpyxhx, taken)
- New src/files.ts finds every file once, by its keys alone; no stream is decoded to find one. src/links.ts and src/active.ts both tell from it.
- Told now as a link (source null) and as `embedded-file`: /AF of any object; files named by actions (GoToR, GoToE, Launch and others), rich media, movies, renditions; an attachment annotation on no page (link added); /EF streams beside the first; /RF related files; a specification or a /Type /EmbeddedFile stream that nothing names; either of them replaced by a later saving.
- Bytes before the header, and after any end of the PDF (a ZIP, a second PDF, before a later saving too), are told as the active part `joined-bytes`, where.key `%PDF-` or `%%EOF`.
- The table of every way is /tmp/claude-0/s/033419828868/scratchpad/p19/small-pdfin/flb2-pdfin/design.md.
- Found and mended on the way: a 3D model's script (/OnInstantiate) is told as `javascript`; a value nested deeper than 256 is told as `unread`/`over-bound` with the note `links-unread`, before it was passed over; readPdf gave the links of an encrypted PDF, with locked text for addresses and the hash of locked bytes for files; now it gives none, as the contract said ("an encrypted file has none looked for") and as the reading by ranges does.

- Also mended (src/text.ts): the words of a link on a page whose content, or a form on it, can't be decoded were said to be `no-text-in-rect`, as if every letter had been placed; now `text-not-read`, or `positions-unknown` and `partly-unplaced` where some text was read. No contract change.

CONTRACT (found/formats-pdf, 47.6 KB)
- ActiveItem: new kind `joined-bytes`; its comment names what isn't looked for. Users: found/reading, intake/file-safety.
- Comments alone: IntraLink, LinkSource, LinkWhy (one code), PdfReading, ActiveWhere, UnreadPart `over-bound`, PageRange, PdfRangeReading.
- found/formats, found/reading, intake/text and edge/words are unchanged: the kind passes by type (ReadActive, BesideItem.kind is a string) and the screen shows it as an identifier, so it needs no word. ActiveItem is listed in edge/words' unmet types already.

BEYOND REACH, named in the contract on ActiveItem: /PieceInfo private data, metadata, a signature's bytes, a script's text, comments, bytes between two objects of one saving or after a stream's data, an untyped stream that nothing names, an object stream since replaced. XFA is told as `xfa` only.

965 MUST: in src/unfree.ts of slice/case-checks add "joined-bytes" and "xfa" to FILES_WITHIN (read by holdsFiles). Nothing in isUntold or Texts changes. It is on the page docs/engineering/slices/port/owed/flb2-pdfin.md with "Must act".

TESTS (test/active.test.ts): a table of 14 ways with links, hashes and the range's answer, and the locked file; joined bytes, with files as programs write them that must have none; the 3D script and the deep value. Two old assertions changed, please read them: test/anchors.test.ts asserted that an encrypted PDF's links are read, which the contract contradicts (it now asserts none, and `text-not-read` is shown by a page that can't be decoded); and a specification that nothing names was asserted to be untold, and is now a row of the table that tells it, as the notice asks. readActive was also run over about 28 PDFs that were on this machine: none shows `joined-bytes`.

DECISIONS, with tradeoffs
1. `joined-bytes` as a new kind, not `unread`: `unread` would make intake/file-safety grade every PDF with a stray byte as not examined. Cost: 965 must name the kind.
2. Any byte but white space counts; no least size. Cost: a member may look at a PDF with a few stray bytes, only where the team holds a sold standard.
3. Files named elsewhere than by the list or a page's annotation have no page in their link, and come with the range that reads the first page. Cost: the page of a page's /AF is told by the active part alone.
4. Where a specification and the stream it names were both replaced, the link says `embedded-filespec-unresolved`, since which stream was its can't be told.
5. The first look for files walks every object once more, in slices as before. Cost: time on a large file's first range; not measured.

LEFT AS IT WAS, for whoever lands it to know
- intake/file-safety looks for a joined ZIP only; other joined bytes don't change its grade.
- The dependents' own tests (found/reading, intake/file-safety, found/redaction) were not run; `ci` runs them.
- The case of `positions-unknown`/`partly-unplaced` on a partly read page, and a file attached unfiltered with its length in another object, have no test of their own.
- The notice n5ebpyxhx is still open in the canon: whoever lands this closes it.

FOR BOB: nothing.
