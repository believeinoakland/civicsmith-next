# A structure in pieces, and what a case says of a calculation: the blind verification

22 December 2026, `claude/s-structure` at `8f3048c`, against the canon, the contracts and the four standards. The packages' tests were not run. The probes are this verification's own small programs. The port report was opened with the branch; where a finding is one of its stated tradeoffs, the finding says so.

Six defects, four gaps, one departure from a standard. Paths are from the repository's root; within one finding a later path is in the same package.

## V1 (defect)

`packages/found/formats/src/rows/held.ts:135-215, 286-315; src/rows/xlsx.ts (one PagedStrings for the opened document)`

Two pieces of one opened workbook asked for at the same time give made-up text. The paged shared strings are one mutable object (`row`, `rows`, `asked`, `held`, `leading`) for every section, and a second walk's `begins` clears what the first had asked for; a stand-in (`xxxx...`) is then given as the cells' own words, in a piece that says `ok`. The `.doc` reader takes readings in turn for this very reason; this one does not. Remedy: read in turn, or keep the state for each walk.

**Evidence.** Probe, the 70,000 strings of `many.test.ts`: `units(null)` and, 100 to 800 ms later, `units(<a later cursor>)` on one opening: 16 of 16 units of the first piece hold stand-ins (at 800 ms, 4 of 16 of the other too). Asked one after the other, both are right. Nothing in the contract forbids asking together.

**Source.** contract.ts `UnitsPiece` (the units are those of one reading) and `OpenedDocument` (the pieces are the same); 8gthb9; x48v7a

## V2 (defect)

`packages/found/formats/src/odf/document.ts:323, 332`

An OpenDocument file with one dense place is in effect never read to its end. The next stretch may be no longer than the last was (`from + size`, `size: next - from`), and nothing lets it grow again. After one paragraph that is a stretch by itself, every later stretch is one paragraph, and each walks the whole body two or three times. One `structurePiece` call also goes on through stretches until its piece is full, so a single call makes thousands of walks. The units beside the body use the same stretches. Remedy: let the size grow again (double it after a stretch that fitted).

**Evidence.** Probe, `odt`: a first paragraph of 100,000 comments, then 90,000 paragraphs of one each. The cursors are `["body",1,1,...]`, `["body",2,1,...]`, `["body",3,1,...]`, about 0.65 s each: some 16 hours for the rest. A call with no budget had not answered after 2 minutes. With 60,000 in the first paragraph the later stretches stay at 2,491 paragraphs.

**Source.** 8gthb9; 63h1kb

## V3 (defect)

`packages/found/formats/src/pptx/structure.ts:36, 63-72, 310-318`

A deck's structure is held by the number of its items and never by their length: `kept` counts items alone. The notes and comments of a deck are all held together however long, so memory grows with the document; and `structure()` answers what it should refuse. Remedy: count the texts (and links' addresses) in a `Gathered`, as the other formats do.

**Evidence.** Probe, a `pptx` of 2.9 MB: 2,000 slides, each with notes of 100,000 characters. `units` reads it in a heap of 128 MB; the first `structurePiece(null)` ends the program out of memory. In 4 GB `structure()` answers `ok` with 204,006,890 characters, three times `limit.office.decoded_chars`.

**Source.** contract.ts `structurePiece` (no more than a stretch held at once) and `structure()` (refused by `limit.office.decoded_chars`); 8gthb9; pwc60v

## V4 (defect)

`packages/found/formats/src/odf/document.ts:401, 494 (from 707-715)`

What is not read of a very large OpenDocument text or deck as a whole is stated again with every stretch: `unread[0]` holds the body's symbols, its part-partly-decoded and its markup-unterminated, which every walk finds. The same holds for the master pages' unread list numbers in `said[1]` (by reading). A reader who adds the counts, as the lists ask, gets a wrong count.

**Evidence.** Probe, `odt` with one symbol-font character and 200,000 comments: `symbols-unread`, count 1, is given five times by the structure's pieces and five times by the units. With 100 comments it is given once.

**Source.** contract.ts `StructurePiece` (the items of all pieces are those of one reading, each once); 8ghvb1

## V5 (defect)

`packages/found/formats/src/docx/index.ts:917; src/doc/index.ts:955`

In a later stretch an envelope item's number `n` begins at how many items the stretches before gave, not at zero among those of its kind with its part, anchor and name. `n` is part of the item's address, so the address of a tracked change rests on where the reader happened to cut, and moves with any change to a limit. The port report names this as a tradeoff; it is another package's contract. OpenDocument does it right for all that has an anchor. All that one paragraph names is in one stretch, so a change with an anchor can begin at zero; only comments, and items with no anchor, need the earlier ones of the same anchor counted.

**Evidence.** Probe, 200,000 paragraphs with one change each: 116,667 of the changes have `n` above 0, in `docx` and in `doc`; the only change of paragraph 200,000 has `n` 166,666. With 1,000 paragraphs all have 0. The same for 200,000 `docx` comments, each alone at its paragraph.

**Source.** packages/found/passages/contract.ts:164-166 `EnvelopeExtent`; vf3zdg

## V6 (defect)

`packages/found/formats/src/structure.ts:41-48`

A piece's budget of bytes, and the limit on `structure()`, leave out the addresses and names in the active list: `wordsOf` looks at the item's own fields, and an external address is in `link.target`, a macro project's names in `macros`.

**Evidence.** Probe, `docx` with 50 DDE fields of 10,000 characters: `structurePiece(null, { bytes: 1000 })` gives all 50, 504,891 characters.

**Source.** contract.ts `StructurePiece` (a budget counts the bytes of the texts, names and addresses)

## V7 (gap)

`packages/found/formats/src/docx/index.ts:112, 121 (`readRelationships`, `linksUnread`); found/formats-container `walkRels``

The usual Word link, to a web address, is still lost where there are many. Each is a relationship, and a relationships part over 8 MB is not read, so none of the document's links is given. It is stated as `links-unread`, but the entry asks that they be read, and the port report puts it outside the work. The test uses links within the document alone, which hides it. `found/formats-container` has to read a relationships part by stretches, or this package to do so.

**Evidence.** Probe, a `docx` of 523 KB with 60,000 outside links: 0 links, `links-unread` with `over-limit`; `unestablished` is empty. With 1,000 links all are given.

**Source.** 8gthb9; 63h1kb; 2c79mb

## V8 (gap)

`packages/found/formats/src/rows/ods.ts:427; src/xls/index.ts:135, 207; contract.ts:855-863`

Files well within their limit are still refused whole, text and all, for how many things they hold. (a) An `ods` of many named ranges: `named` is one of the lists "each of any length", and the contract's list of what is still refused does not name it. (b) One sheet of an `xls` with many links or notes: the contract says so, but no entry allows it; 8gthb9 says however many. The coordinator should settle (b), with the other single things the contract refuses (one slide, one part of a deck, a text's headers together): build it, or fold it.

**Evidence.** Probes: `ods` of 713 KB with 260,000 named ranges, and `xls` of 13 MB with 260,000 links on one sheet: both `units` and `structurePiece` answer `over-limit`, `limit.office.retained_objects`. (Excel itself stops at 65,530 links a sheet.)

**Source.** 8gthb9; 63h1kb (never refused for its size); contract.ts `openDocument`, `StructureLists`

## V9 (gap)

`packages/slice/case-document/contract.ts:82-101; src/format.ts; src/calculation-shape.ts:273, 282, 329-337`

The format changed and kept its version. The contract says any change to a field or a fixed word is a new version and an earlier one is read as it was signed, and that a changed check is a new version of the checks. `kind`, `methodNote`, `checks` and 29 fixed words were added, `calculation_incomplete` and `calculation_misstated` judge more, and both are still `/1`. A case written before is not read as saying nothing of them: it is refused as malformed. The change before this one did the same, and no case is published yet, so nothing signed is broken; but nothing records that version 1 is open until the first case. The coordinator should record that, or the versions move.

**Evidence.** Probe: a case with the three fields left out answers `case_malformed` at `calculations[0].kind`.

**Source.** pmnrez; ndm7nh; zsn27p; contract.ts `CaseFormat`, `ChecksVersion`

## V10 (gap)

`packages/found/formats/test/many.test.ts:15-21, 268-282; test/support/small-heap.ts (`readBeside`)`

The tests of very large documents count the structure's items and check little of what they are, so V2 to V5 pass. Not shown for any document of several stretches: that `unread` is stated once (it is collected for the units and never asserted, and only counted for the structure); that `n` is what `found/passages` says; that a later structure cursor gives the same piece in a new opening (the small document tested is one stretch); items long and not many; and a structure cursor changed or of another document (only a units' cursor is tried).

**Evidence.** By reading. `readMany` asserts `alike`, `unanchored` and `astray`; each test then compares counts and facts.

**Source.** 2nzkzj (a test proves a promise of the contract); contract.ts `OpenedDocument`, `StructureCursor`

## V11 (standard)

`packages/slice/case-document/contract.ts:825, 876-880, 1433; packages/found/formats/src/rows/xlsx.ts:91; src/pager.ts:1`

Comments changed by adding to a line and not wrapped again: 130 to 169 characters in files kept to 120, with a short line left after (`that a second member made ... which is said too. Its`). The formatter does not touch comments, so it does not show.

**Evidence.** Line lengths 167, 155, 169 and 132.

**Source.** xh1y8s; the packages' own form

## Looked at, and no fault found

- `docx` comments and `odt` links, 200,000 of each: none lost, repeated or out of order, each at its paragraph and each link at its bookmark.
- `doc` with 300,000 footnotes: units and structure read in a heap of 128 MB.
- `stretch.ts`: every path ends, and what stands after the last paragraph is in the last stretch (by reading).
- Cursors: the form changed with their state, and those of units and of structure are told apart.
- No state outlives an opened document; no clock, randomness or words in `found/formats`; no old ids, no TODO, no foreign SQL.
- `slice/case-document`: the kinds and the check's outcomes are the record's own closed lists; a blank part of a method note is found; the want of a note, a kind or a check is no fault (`9aeeeh`); no sentence rests on a note; `slice/publication` reads each part as a team's words; the checker's specification states every new field.
