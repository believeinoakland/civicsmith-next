# Blind read of pull request 967 (fb9d9fdc8), found/formats-pdf

Read at 502857cbd and in the whole diff to origin/main. Files made for it and a comparison over 1,730 public PDFs
(pdf.js, pikepdf, pymupdf, pyhanko, ocrmypdf, pdfminer and others): scratch `p18/r967b` (mk*.py, hog*.py, r.mjs, cmp.mjs).
"Opened by" is pypdf's `attachments` giving the file's 21 bytes and/or poppler's `pdfinfo -dests` showing what stands in
the same hidden object. Mends marked "tried" were run on a copy in the scratch folder, not in the worktree.

## 1. A small hostile PDF now ends a 128 MB worker that main lives through (new; run)
`src/files.ts` Look.steps (`standing`/`replaced` keep every dictionary with `/EF` or `/RF`) and Look.know -> keptOf
(parses the same value a second time while the first is held).
- 39 KB (one object stream, 20 arrays of 90,000 `<</EF<<>>>>`): peak 1,497 MB and 19 s; main 340 MB and 10 s.
- 10 KB (5 such arrays): 420 MB; main 294 MB. With a heap of 110 MB: branch dies out of memory, main answers.
- 0.96 MB, 200,000 objects `<</EF<<>>>>`: 334 MB, dies at 110 MB; main 172 MB, lives at 60 MB.
Of bytes alone (30 MB of white space or names in a stream) the branch is no worse than main (180 against 195 MB), and
20 arrays of 200,000 `<<>>` cost about 550 MB on both: that part is old.
Who sees what: whoever sends such a file to a docket or adds it stops the reading with no answer. Breaks "looking costs
no more than its size warrants" and the ceilings. Only a hostile file. Sure.
Smallest mend (tried: 347 MB and 10 s, answers at 110 MB with `unread`): count the specifications held and past 20,000 say
`over-bound` and keep no more; and in `know` leave a value of more than 256 KB unaccounted instead of parsing it again.

## 2. A stale object hides one whose object stream reads as garbage: complete silence (run)
`src/document.ts` loadObjectStreams, `this.misplaced.every((n) => this.objs.has(n))`. The index names object 10 in object
stream 5; the reader decodes 5 wrongly, finds no 10, but any other object 10 anywhere (an earlier saving's) makes it "found".
The marks aren't seen, since the bytes decoded are garbage. No `unread`, no `links-unread`. Ways that do it:
- `/Filter [/FlateDecode /FlateDecode]`: decodedSync and decodeOrThrow undo one of the two and call the rest data
  (opened by pypdf and poppler);
- `/Filter /FlateDecode /Filter null` (pypdf); the short key `/F /FlateDecode` (poppler), which filterNames doesn't know.
With no stale object it is silent as an active part too wherever the index isn't used for some other, unrelated wrong
row (loadMissing returns at `!xr`): only the note `links-unread`, or none.
Breaks the contract's "where the file's index names an object that wasn't found" and the rule. Main silent too. Only by
intent or an odd writer. Sure.
Mend (tried, closes the first two in full): in loadMissing, `unseen.add("unaccounted")` whenever `missing.size`; and treat a
chain of more than one Flate as undecodable (or undo each). For `/F`, and where the index isn't used: an object
stream whose header holds fewer pairs of figures than `/N` says is `lostStream` (read, not tried).

## 3. A mark is taken as accounted for by the string or stream that an object stands in: main told the file, the branch says none (run)
`src/values.ts` parseValue (a string is among `kept.spans`) and `src/document.ts` dataBefore/headerEndingAt.
`6 0 obj (10 0 obj <</EmbeddedFiles ... /EF ...>> endobj) endobj`, the index placing object 10 inside the string, and one unused
row of the index wrong, or its rows spaced another way (`%09d  %05d n`: poppler reads them, TABLE_ROW doesn't and drops
them without a word). The index isn't used, object 10 isn't read, and its marks count as text of object 6. Main gave the
file with its hash; the branch gives no active part (and no note where a stale object 10 stands). The same inside a stream's
data where the header has a NUL or a comment in it (`10\0 0\0obj`), which objHeaderAt reads and headerEndingAt doesn't
(main silent there). Opened by pypdf and poppler. New for the string. Only by intent. Sure.
Mend (tried, closes all of them): a string, or a stream's data, accounts for no mark that has the word `obj` before it in it.
Over 1,536 public PDFs mends 2 and 3 together changed two answers, both of files made broken (pyhanko broken-objstream3 and 4).

## 4. `/EF#00` is `/EF` to poppler and nothing here (run for `/Names#00` and `/Dests#00`, read for `/EF`)
`src/values.ts` readName. Poppler ends a name at `#00`; `pdfinfo -dests` lists what stands under `/Names#00 /Dests#00`. So
readers built on it (Okular, Evince) should show the file of `/EmbeddedFiles#00 .. /EF#00 << /F#00`; readPdf: no part, no note.
The rule says "in any spelling". Main the same. Only by intent. Mend (tried): readName ends its name at a NUL.

## 5. A file with two Flate stages is given a wrong SHA-256 and size as if right (old; run)
`src/document.ts` decodeOrThrow. `/Filter [/FlateDecode /FlateDecode]` on the attached stream: `intra` with 29 bytes and the hash of
the half-decoded stream; the file has 21. Breaks pkj8qz (recorded by their hash). Rare. The mend of 2 makes it
`embedded-stream-undecodable`.

## 6. A PDF of 1 KB never ends (old, beside this change; run)
`src/fonts.ts`, the `/W` of a CID font: `[9007199254740992 9007199254740992 500]` makes `for (code = c; code <= last; code++)` endless,
since 2^53 + 1 is 2^53. pdf.js's own test file bug2099432_w.pdf hangs readPdf for good, main too. Anyone who can add a PDF
can stop a worker. Mend: skip a range whose figures aren't whole numbers from 0 to 65,535.

## 7. Ordinary PDFs that now say "could not look everywhere"
22 of 1,726 newly do; about 15 are fuzzed or broken on purpose. Four are whole files re-saved by a tool that dropped an
object and left its row pointing at the next object's header (Word 2013, Word for Microsoft 365, Adobe PDF Library 15,
AFSPDF: annotation-polyline-polygon, demo-table-empty-cell, issue20453, test_4790). Nothing is hidden there: the place is
read, as another object. A member is asked to look for nothing, for about 1 in 400. The contract allows it. Optional mend: a row whose
offset is the header of an object that was read isn't "not found". Signed, linearized, saved in steps, LaTeX, scans, browser and
form PDFs in the set don't say so; encrypted ones say `encrypted`, as before.

## Told before, told the same?
Pages, text, images, boxes, metadata and other active parts are the same in all 1,726, but for one fuzzed file. An encrypted PDF's
links, which main gave (11 in one), are no longer given: the contract now says so, and the `encrypted` note stands.

# After reading the unit's page (docs/engineering/slices/port/owed/flb2-pdfin.md)

- "In any spelling": fails by 4 (`#00`).
- "One that stands anywhere but in an object that was read whole makes the answer `unread`": fails by 3 (inside a string or a
  stream of an object that was read).
- "So do an object or an object stream that the index names and that wasn't found": fails by 2, where an older object has its number.
- "Whatever makes looking cost more than the file's size warrants ends in `unread`": the bytes read are bounded, the memory held is
  not (1). The page's memory tradeoff speaks of replaced definitions alone (24 bytes each), and not of dictionaries kept whole.
- "An ordinary PDF ... None was": holds for those programs' own files; four real files re-saved by other tools now say so (7).
- Hold: `joined-bytes` as its own kind; any byte but white space; the hash bounds; labels past 8,192; no links of an encrypted PDF;
  what isn't looked for (a ZIP put between two objects opens with unzip and is untold, but the contract says so).
- Known and noticed already: intake/file-safety passes over `joined-bytes` (ns3nzkw7x).

Notice n5ebpyxhx: its own three ways run and met (`/AF` of a page alone, `/GoToR` with `/EF`, a ZIP after the end). Met whole for
ordinary files; "every stream that a file specification embeds, wherever it stands" or else said, not for 2, 3 and 4.

After reading the pull request's description: "shapes that cost too much took at most about 2.3 s at 1 MB" fails by 1 (39 KB takes 19 s and
1.5 GB; main 10 s and 340 MB); "Known faults: none" fails by 1 to 4; "an active part `unread`, and the note" fails where only the note
is given (2 and 3 with no older object). The decisions (1) to (8) hold by the contracts; (8) should also bound what is held in memory.
The corpus was deleted after; the made files and scripts stay in `p18/r967b`.
