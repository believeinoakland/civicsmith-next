# 1205, the covered copy written anew: stopped before any code
Stopped on the coordinator's word (Bob's answer on covered lists). Nothing was written, committed, pushed or tested. Branch claude/br-people-anew is still origin/main (62d6e7e81). Only reading was done; `npm ci` was run in the worktree's tools/canon.

## If it is taken up again: what the reading came to (none of it built or tried)
**fleet/file-scanner**, `drawnCopy({target, route, from, wordless: pages | "all", note})` answers `{pdf, digest, from, pages, dpi, next: page | null}`.
- New image path `/copy` and a new file in container/ (add it to Dockerfile.renderer's COPY). `safeView` stays as it is.
- 200 dpi where the whole document fits 32 MiB (some 60 dense pages, a guess), else all of it at 150 dpi (some 100), in runs of at most 500 pages; `next` says where to go on. How several runs become one copy is not settled.
- `pdftoppm -cropbox`; words by `pdftotext -bbox`, written to a file, since `run()` breaks letters of several bytes at a chunk's end. Check first that the pinned Poppler 22.12 has pdftotext's crop option.
- Places rounded to 4.5 points across and 1 point down, ends of words too. The picture shows a letter's place to about a quarter of a pixel (0.09 to 0.12 points), so the layer is always far coarser. Independent rounding of each word gives no more than the picture's own.
- A word is left out where the picture shows one even tone at its place (under a black box, white on white).
- The layer's font: Type 3 with empty letters and a ToUnicode table, a space after each word, so nothing need be embedded.
- The note: a band under each page's picture, below the page's origin, so that no place on the page moves. Its words come from the caller.
- To judge: LibreOffice may put today's date in a Word file's date field, so the drawing could show a wrong date. Not tried.

**found/plain-copies** (needs a canon package entry, which `package-keys --check` asks for; edge/words' unmet-types.ts must name its refusal codes):
- Workbook from `readSheets` answers: same addresses, the note on a sheet of its own; cells whose value can't be told are answered to the caller, never silently empty.
- CSV: UTF-8, comma, every field quoted, every row padded, blank rows kept so row numbers hold. A value beginning as a formula gets an apostrophe, a plain number doesn't. The note as the last record: to judge, since it adds a row.
- Web page from units: headings, paragraphs, table rows alone, escaped, the note in a header so that paragraph numbers should stay (not tried).
- All: unseen characters dropped, blanks trimmed and joined, since padding after a mark tells a name's length.

**Part 3 (covering.ts, after 2b):** hand over the edited working file; pages marked by eye go in `wordless`; follow `next`; read the result back and search it for the covered words; no drawing means no copy, tried again later, never the edited file instead; clear the working file; the case says how the copy was made.
