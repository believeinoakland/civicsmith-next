# Blind read of 967 (head d82efd496, weight on c1c3de59c)

All paths are packages/found/formats-pdf. "Run" = readPdf/readActive over a small file made for it, outside the worktree.
"none" = `active: []`, no link, no `links-unread` note. Findings 1-8 were written before the pull request and the unit's page were read.

1. src/files.ts:152, 212 (`Follower.add` / `into`, "pairs") — cost, NEW with this change. A label is resolved and kept for every
   file. `/RF << /F [3 0 R 100 0 R 3 0 R 101 0 R ...] >>` whose names are all one 1 MB string (object 3) parses that string again
   for each pair (it is over the hot cache's cost, so each other object evicts it) and keeps a copy each. Run: 1.0 MB file, 100
   files: active 78 ms on main, 6.4 s here; 400 files: 74 ms on main, 24.4 s here and 1.08 GB resident (main 153 MB). Linear in
   pairs, so 2,000 pairs is about 2 minutes and 5 GB: the reader dies instead of answering (extrapolated). Main's own list of
   files with the same shape is quick (153 ms).
   Mend: keep each label string once by the object it stands in (or pin it), and cut/omit a label past INFO_STRING_MAX.

2. src/document.ts:209-227, 281 with src/values.ts parseWindow — a file untold in a well-formed PDF. The fence is the next
   `N G obj` text, also inside a string or a comment. `<< /Type /Filespec /F (s.pdf) /Desc (see 77 0 obj there) /EF << /F 60 0 R >> >>`
   is cut at the string, so /EF is lost; same for `/UF (Part 1 0 obj.pdf)` and `% 77 0 obj`. Its stream has no /Type, which is
   optional. Run, with a valid cross-reference table: "none", no note at all. In a FileAttachment annotation the item is told but
   its link is lost too. The fence is older than this change; the promise ("wherever the specification stands") is this change's.
   Mend: where a value is left open at the fence, read it on past the fence (bounded), or say `unread` `over-bound`.

3. src/document.ts:227 (`done = ... : j`) — joined bytes untold. A last object whose string never closes (`9 0 obj << /Title (Part \) >>`,
   or `(a`) is read to the end of the file, so `%%EOF` and a ZIP after it count as that object's. Run, valid cross-reference:
   "none", no note. An unclosed dictionary or hex string is caught, a string isn't. c1c3de59c mended this for streams only.
   Mend: where the value was still open at its fence, `done = bodyStart`.

4. src/document.ts:585 (`nums(2, "ObjStm")`), 578-581, 612 — "none" where the reader could not look. An object stream whose /Type is a
   reference, missing or misspelt, or whose /N or /First is missing, is passed over in silence; also when a valid cross-reference
   stream names it for the specification. Objects the chain names and that are still missing after the second try are not said
   either. Run: "none" with only `xref-reconstructed`. The same follows for the 65,536th distinct /Type name (object-table.ts:157:
   it is dropped, so an ObjStm after 65,535 made-up types isn't one; run, "none").
   Mend: load each stream that a type-2 entry names; where one can't be read or an object stays missing, note `objstm-undecodable`.

5. src/document.ts:210-228, src/values.ts parseValueSafe — a value nested past the stack (3,000 arrays; 2,500 is told) parses to null and
   is dropped in silence, while one nested 300 to 2,500 deep is told `over-bound`, as the contract says of every value past the
   tree-depth ceiling. Run: "none". Mend: a null parse at a header whose body is not empty is noted as over-bound.

6. src/document.ts:264-277, headerEndingAt/objHeaderAt — an object the cross-reference names, at a place the scan passed over, is
   never read and never said: inside another stream's data; a header with a comment (`50% \n0 obj`) or a NUL between its parts,
   both white space by the format. Run, valid tables: the specification is lost, "none" with only `xref-reconstructed`.
   Mend: there read the object at the offset given and `put` it; where that fails, say `unread`.

7. src/files.ts:242-262 — a specification written straight in a trailer dictionary (a classic `trailer << ... >>`) is not walked. Run:
   "none". Only a private key could hold it. Mend: walk `doc.trailers()` as well.

8. src/files.ts:253-262, 167-190 — cost, worse than before. Each object is parsed once more by this walk, before active.ts's own; and the
   follower asks for objects in the order they are named, so object streams of 12 MB inflated are inflated again for each.
   Run, 144 KB files, 240 objects over 12 such streams: active 11.9 s on main, 18.6 s here; with 20 specifications whose /EF and /RF each have 12
   definitions, 0.3 s on main, 18.7 s here; three times the objects ran past 100 s. The class was there before; the second shape is new.
   Mend: walk and follow in the order the object streams stand, or bound the bytes inflated for this and say `over-bound`.

Not findings: bytes such as 0x1A, a UEL or PJL trailer, `0`, a BOM before the header or a comment over 255 characters are told as
joined, as the contract words it. NULs, newlines, a second `%%EOF`, comments, savings and a stream index are not.
Same as before: an endless stream costs the square of the length on main as here (20,000 headers, 430 KB: 4 s on both).

# After reading the pull request's description and docs/engineering/slices/port/owed/flb2-pdfin.md

9. contract.ts ActiveItem (`joined-bytes` and "not looked for"), src/files.ts:297 — a limit nobody states. Bytes after the last object and
   before its index, and a ZIP joined to a PDF with neither `startxref` nor `%%EOF`, are not told (run, both "none"; the first with
   a valid table). The contract excludes only "bytes between two objects of one saving"; these are not between two. Low.
   Mend: say it there, or look for bytes that aren't white space from the last object on, whether or not an end came.

Tradeoffs, by the contracts:
- `joined-bytes` as its own kind; any byte but white space counts; the earlier stream told and the standing one unresolved; a file's
  link without its page; an orphan specification told: hold. 0x1A or a PJL trailer costs a member one look, as the page admits.
- "Not looked for, and said in the contract": holds for what it lists. It does not cover findings 2 to 7, where a named file is untold.
- "A value nested past the depth that is walked is told": fails past about 2,500 to 3,000 deep (5).
- "In a stream with no end, an end of the file is looked for": the same case for an unclosed string was left out (3).
- "Told wherever its specification stands": fails by 2, 4, 6 and 7.
- The memory tradeoff speaks of replaced definitions alone; the repeated labels (1) cost far more and are not named.

Told before, told now: main's active, embedded, anchors, revisions and range tests run against this source: two fail, both changes the
page states (an orphan specification is told; an encrypted PDF gives no links). Only those five files were run this way.
Notice n5ebpyxhx: its three ways are met (/AF, /GoToR with /EF, bytes after the end) in ordinary files. "Every stream that a file
specification embeds, wherever the specification stands" is not met whole, by 2, 4, 5 and 6.
