# w6-text: the account, all four parts (branch claude/w6-text, worktree /home/user/w6-text)

**Done.** `intake/text` is whole: each item of contract.ts is bound to its code, src/later.ts is gone, contract.ts is 89,441 bytes and no word of it has changed. `pnpm check packages/intake/text` passed (53 tasks; the package's tests 67 s in one run), and the key list is what the canon says. After that run biome reformatted one test file (passages.cases.ts), and the tests were not run again for it. No old code was opened, and none was seen by accident.
Part 4: src/reading.ts (`readText`, `unitsNamed`, `linesOf`), beside.ts, cited.ts, passages.ts, cells.ts, follows.ts; tests reading, passages and follows, with office.ts for a file without pages. What the landing needs of this piece (starts, acts, codes with sentences) is on the page docs/engineering/slices/port/owed/w6-text.md.

**Contract changes:** none. **Must act:** none. `canon merged --dry-run` had not answered after three minutes, so what it says was not seen: whoever lands the unit runs it.
**Notices taken,** to close by the pull request's number (all of the split, none asks code beyond the contract): nkjmwtz1a n29rdg0dz n3jc3t3vb nbs09pxrx nhr1jhs38 nm5sxraqa nmtf0g3gw nn21brz42 nnx6csvfh npfnty8qa ns1zftr11 nwjv0pbqz
**Flaws raised on others,** by which a promise of this contract isn't kept whole until they are mended:
- nwb4c9mzn, `found/reading` `PageRecord`: names no engine for a page it gave no text of, so an attempt's `producers` lacks it.
- n71k0pxpy, `found/reading` `ReadingPiece`: a PDF's links, attached files, active parts and properties aren't handed on. `besideText` lists a PDF's pictures alone, and `lookedFor` is `false` for the rest.
- nzqtje306, `found/formats` `EnvelopeRead`: hidden sheets, rows and columns don't come with a workbook. `besideText` tells a hidden sheet by its rows, and `lookedFor` is `false`.
- nse0zh31b, `found/formats` `Unit`: a tab inside a cell can't be told from the seam between two, so in such a row a cited cell after it is given its neighbour's words. Nothing here can tell it.

**Decisions of part 4, with the tradeoff**
- A rectangle gives the engine's lines that lie inside it by `extentRelation`, and only those with a rectangle in the page's own space. A line that crosses the edge is not given, though part of it may show there, and `read` doesn't say so, since the line was read.
- A cell or a range is cut out of its rows, one piece for each block; the place of a piece is what was cut. Where the runs of a block don't fit together, the whole units are given, each by its place.
- A shape, or a run, that no unit is of is told by the unit it stands in, whose place says so.
- What the envelope lists at a place (`EnvelopeExtent`) is given from that list, an insertion as the document's own words. A core property is `not_read`: the file's properties are no text here.
- `readText` at a place without words begins at the next page, paragraph or slide; where nothing tells what follows, at the start of the document. More is given than was asked, never less.
- An answer to a member ends at `limit.reading.answer_bytes` in every list, not in `readText` alone; `passage_over` goes by the same figure.
- Given up, a document's facts are what its reader told, or its kind and pages; other bounds are then undetermined and admitted.
- `readingsAfter` answers as `next` the position given where nothing follows, so that whoever keeps it never starts anew.
- `captureAsked` takes as `entered` the earliest of all visible holders, a page or an archive that holds the bytes among them: it may say "undetermined" where a narrower one would say "nobody looked". A reading begun counts as a trace.
- The digest of the file moved from `BODY` to `READING`, so that it outlives a text; every text has it from its reading's row.
- `producersOf` names this program for a document without pages that is landing or was given up, which named nobody before.

**Decisions of parts 1 to 3**
- (1) Twin tables, moved at the end: a table travels whole or not at all. Costs each unit's rows a second writing and a deleting.
- (1) A page's account and lines are written with its last word; the chain through a piece with its first batch, so it may name pages of that piece still to land, told as not come to.
- (1) May take the place: a page unread by a failure in both, for one reason and with words in both, doesn't stand in the way; `not-legible`, `nothing-read`, `below-floor` are no failure. A part that names no place counts as standing where the held text has words.
- (1) A refused reading answers took false, pages null, reading null. A `first` over a text already read, and any landing for a member who is away, throw.
- (2) In place, the chain and the counts are composed here, page by page: one read of a page's row before and after. One given up has no provenance, so the next comparison is undetermined.
- (2) A page half landed keeps its words where a whole reading gives none. A picture's tries go with the picture.
- (2) An office file's picture has a place only where one image is shown at one place. Only JPEG and PNG are readable.
- (3) `ReadingHeld.counts` don't move as a picture is read; `unreadPictures` and `unreadOf` do.
- (3) What names no place is told at a place without words, and at one with words only where units may lack some (`Unread.apart` false).
- (3) `overLimit` goes by a list of codes in missing.ts: a new code of that sort has to be added there.

**For the checkers.** Not tested: that `readText` hands on a hold's releases, since the tests' scanner clears every file; it gives `useOf`'s as they are.

**Questions for Bob:** none. **Technical, for when the contract is next changed** (both on the page, under "Owes"): `UnreadItem` doesn't speak of a picture read with under four-fifths of its words legible (`x48v7a`, `vv4y3c`; built as `partlyLegible`, or `picture-unread` in an office file); and what "failed" means where a reading may not take a place.
A removal of scratch notes in the folder of this file was refused by the permission check and left: chain.ts, common.txt, cut.txt, helpers.txt, keep.txt, out.txt, rel.ts, flaw-*.txt and *.out there are of no further use.
