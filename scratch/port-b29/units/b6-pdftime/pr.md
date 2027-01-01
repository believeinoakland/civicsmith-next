Mends the flaw notices `nv0f7djw4`, `ntjtxs6x5` and `nqs54v8c4` (`found/formats-pdf`).

## What a member is now told

A PDF made to keep the reader at work, by naming the same large parts of itself again and again, is answered at a bound, and the answer says what it didn't come to: the note `over-bound` with `limit.pdf.work_bytes`, the active part `unread` (so the file is graded high), and the page's own markers or `links-unread` for what is missing. An ordinary file reads as before.

| The file, reading its first range | Its size | Was | Is now |
|---|---|---|---|
| The flaw's: a page names two objects of 4 MB in turn, 20 times | 8 KB | 19.6 s | 2.7 s |
| Nine such objects in turn, 40 times | 37 KB | 169 s | 4.6 s |
| Two fonts, each with a map of every code, taken in turn 300 times | 1 KB | 12.5 s | 2.7 s |
| A form that opens into 66 MB, and so isn't held, painted 60 times | 68 KB | 11.8 s | 0.8 s |
| 60 pages that name one content stream of 8 MB (`readPdf`) | 22 KB | 48.4 s | 22.7 s |

Processor time, one run each. Before, each grew with the number of namings; now the last figure stands however many there are.

**Ordinary files:** the 1,388 real PDFs compared for 982, each read whole, by ranges as the steps read them, and by the facts of its first three pages: every answer is the same as `main`'s, byte for byte. The one that needs most comes to 19% of the bound, the next to under 7%.

**Small files that ran the reader out of memory** (`ntjtxs6x5`): a 4 KB PDF whose one object holds two million empty strings is now opened, with a heap of 110 MB. The object isn't placed, and the answer says `over-bound` with `limit.pdf.object_weight` and the active part `unread`. After this second change the 1,388 PDFs were compared with `main` again: no difference.

## How

- **What is parsed is kept by what it weighs** (`src/kept.ts`). Small objects are kept as they were last asked for. Those from more than 8 KB have a room of their own, where one that is still asked for isn't let go for another: a file that names more of them in turn than fit finds those that are there, where the old order threw out each just before it was named again. Fonts are kept the same way, their widths counted too, which they weren't.
- **Each part of a reading has a bound on its work.** For what is parsed it is 32 MB and 128 times the file's length, a reference followed, a stream begun and a code of a font counted at what each costs beside a byte parsed. For what streams hold it is what the largest page there may be (64 MB) costs to inflate and go through three times, and the same 128 times the length: such a page is read as before, from however small a file, and that is why the last file above still takes 23 s. The parts are what the pages show, what they link to, the files of the whole, and the boxes and what the document says of itself. So links that cost too much don't cost the page its text.
- **A range ends before the page that would pass the bound**, as it does for too many pictures or links, and the next begins afresh with that page. So by ranges a page is lost only where it passes the bound alone. `readPdf`, which has no next range, marks the pages it didn't come to.
- `resolve` throws to no other package: the bound lies on a view of the document that the reading makes for itself (`PdfDoc.within`), so another use of the same document meanwhile has none.

**Its like**, found by looking for whatever is parsed, inflated or gone through again for each naming, and mended here: a page's annotations, resources, fonts and boxes; the page tree, its lists of kids and the object streams at opening; content streams that many pages name; a form that doesn't decode, inflated at each painting; fonts of large maps in turn; a code looked for in a long list of ranges; the filters of a picture placed many times; the glyphs of a page, gone through for each of its links (now also some three times as fast); a stream with bytes after its end, inflated again at every place that looked like its checksum; the `/R` of what may be a security handler; and the pinned nodes of the list of files, which had no bound on their memory.

## What is held at most

By weight as measured in memory: 4 MB of small objects, 16 MB of large ones, and beside them the one large object last read that finds no room. The nodes of the document's list of files, 16 MB. Fonts, 125,000 codes, about 8 MB. The object streams held, 16 MB, are as they were. An ordinary file comes nowhere near these. A run of each hostile file above with a heap of 110 MB ends well.

## Decided

- The bound is a new row, `limit.pdf.work_bytes`, since the note `over-bound` names the figure that was passed; the note gives the one that held, for parsing or for streams. It grows with the length because what an ordinary file needs does.
- The files at hand pass the bound rather than being read whole where the objects named are too heavy to be held together: two of 4 MB weigh 38 MB, a third of a Worker's memory.
- `found/redaction` reads its copy again to prove what is gone. A reading that ended at the bound proves nothing, so such a copy is refused (`copy_differs`), and where places are looked for, every page of such a file is said to be unread.

## Tests

`test/work.test.ts` counts the characters the reader makes of a file, or how often it inflates, never time: large objects in turn are kept; more than are kept end at the bound and say so, the page's text read; pages that pass one range's bound are read whole by more; a form that doesn't decode is inflated once a look; fonts in turn. They fail on `main`. The same file shows what nested forms, a tree of names and saved states come to, and the trailer. Three tests in `found/redaction`: a file that costs too much, one with lost objects or heavy nested drawings, and the font without end.

## Must act

- `found/runtime-limits` `BoundNames` -> none: `pdf.work_bytes` and `pdf.object_weight` are new; their words are here.
- `found/formats-pdf` `PageRange`, `PdfRangeReading` -> none: a range may end sooner for the work too; every caller already goes on from `from + count`.
- `found/formats-pdf` `Note`, `UnreadPart` -> none: no new code.
- `found/redaction` `findPlaces` -> none: no new code; more pages are said to be unread, as above.

## What one parse makes (`ntjtxs6x5`)

- **An object is weighed as it is parsed**, by what each kind weighs in memory, and given up at 16 MB, an eighth of a Worker's memory. The heaviest object of the 1,388 PDFs weighs 2.2 MB. A list of figures or references passes only beyond 1.6 million or 290,000 of them.
- **What is held together is weighed together**: the trailers, the values read again by the file's index, the nodes that lead to a page, and all that the readers of an index and of one page keep.
- **An index of more than 250,000 runs isn't used**, nor one that names as many object streams; the file is then read by a scan, as for any broken index.
- **A page's content**: markers, glyphs and the characters one code stands for count towards the ceiling on a page (64 MB), past which the page is marked `page-over-bound`. On a page of more than 250,000 glyphs the words under its links are `text-not-read`; its text is read. One code map holds at most 4 million characters.
- Long names, strings, figures and the headers of object streams are made without the many times their size that they took.
- More than some 120,000 objects missing from where the index places them, or as many markers on a page, made the whole reading fail; they don't now.
- `found/redaction` treats an object left out for its weight, its length or the number of objects as it does work not done: the pages are said to be unread, and such a copy is refused.

Thirty-six files made for it, each read with a heap of 110 MB, end well: strings, dictionaries, lists, names, nesting, long texts, object streams, indexes, trailers and page contents.

## What is held together in a walk (`nqs54v8c4`)

- **The resources in scope of nested forms are weighed together** (`src/scope.ts`), the page's own among them, up to one object's ceiling, 16 MB. One dictionary met twice counts once, and what a form holds is given back as the walk leaves it. A form that would pass the ceiling isn't entered: the page says `form-text-unread`, its images are `images-unreadable`, whether it shows text is unknown, and the note `over-bound` names `limit.pdf.object_weight`. The walks for text, for images and for whether a page shows text all ask there.
- **Its like**, each of which ended the process too:
  - graphics states that a content saves and never restores (a file of 60 KB): each counts 128 bytes towards the page's ceiling until it is restored;
  - what stood before a form's name in each content of nested forms, held by the walk for images: it is let go first;
  - the nodes and values of a tree of names (named destinations, attached files; 8 KB): held to 32 MB and 16 MB, past which the link is `named-dest-unresolved` or the note `links-unread` stands, with `over-bound`;
  - the resources that `found/redaction` copies for each nested content: past 200,000 entries the page is unread, and no copy is given.

| With a heap of 110 MB | Before | Now |
|---|---|---|
| The notice's file, 5 KB: eight nested forms, each with resources of some 15 MB | out of memory | read in 0.7 s, the first form's text given, the rest said to be unread |
| The same with the resources in the forms themselves; with fonts and drawings in lists apart; with no text | out of memory | the same |
| States saved and never restored; long operands before nested forms; heavy trees of names (two shapes, and attached files) | out of memory | read, and what is missing is said |

## Mended on reading the second commit again

- A heavy value after the word `trailer` that is no trailer, as in a text in the file, took the trailers' room, and those after it were left out with nothing said.
- A form nested past the depth, which shows no text itself but paints another that may, was passed over in silence. It is `form-text-unread` with a count of 0 now.
- `found/redaction` judged a reading short by the names of some bounds, and passed over others: an object stream that doesn't decode, nesting past the depth, operands past their ceiling. It goes by `textLost` now, as the contract of `Note` asks, and by the two bounds of this pull request.
- `found/redaction` didn't say that a page is unread where the drawing of a note or a stamp on it can't be read.
- `found/redaction` never ended on a font whose widths run over numbers past 2^53. A test file of pdf.js, 1 KB, is one. A mask that masks itself could do the same.

**Compared with `main` again:** 1,337 real PDFs (the test files of pdf.js and of six Python libraries, and those in this repository and the old one), each read whole, by ranges and by the facts of its first three pages: every answer is the same. Places looked for and cut out in 1,326 of them by `found/redaction`: the same, but that six files have one more page said to be unread.

## Known costs of the bounds

- A drawing of 2 MB painted on each of 200 pages passes the bound of `readPdf` near its last pages, after some 59 s of processor time (`main` needs 78 s for all). By ranges nothing is lost. Redaction, which reads whole, refuses such a file.
- The bound on work grows with the length, so for a file of many megabytes it is minutes and not seconds.

## Raised

`nkt2rzrjt` on `found/redaction` `findPlaces`: it holds every object of a file as a parsed value from the start, on `main` too, so a file of 5 KB ends the process. Its mend is to parse them as they are asked for.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
