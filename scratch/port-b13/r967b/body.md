A file attached to a PDF was told only where the catalog's list of files or an attachment annotation named it. One named by `/AF`, by an action or by nothing at all, or a ZIP archive after the PDF's end, went by without a word. So a whole copy of a standard that is sold could go out in a case or on a docket, and nobody was asked to look.

## What it does

All of it is in `found/formats-pdf`. It closes the flaw notice `n5ebpyxhx`.

- **Every file is told, wherever its specification stands**, as a link with its hash and as an active part `embedded-file`: `/AF` of any object, an action, rich media, a movie, a rendition, an attachment on no page, or an object that nothing leads to. So is each stream of `/EF` beside the first, each that goes with it (`/RF`), and a stream that calls itself an embedded file.
- **So is every earlier version**, which a later saving replaced or took away: its bytes still go out with the file.
- **Bytes that are no part of the PDF** are told as the new active part `joined-bytes`: those before its header (`where.key` `%PDF-`) and those after any end of it (`%%EOF`), a second PDF among them.
- **That a PDF holds no file is now earned.** The names by which a file is told (`/EF`, `/EmbeddedFile`, `/Filespec`, in any spelling) are also looked for in the bytes themselves, once in the file and once in each object stream. One that stands anywhere but in an object that was read whole makes the answer "could not look everywhere": an active part `unread`, `unaccounted`, and the note `links-unread`. What it is isn't guessed. An object or an object stream that the file's index names and that isn't found says the same, and so do bytes after the last object with no end of the file before them.
- **Looking costs no more than the file's size warrants**, and where it would, the answer says so in the same way.
- **An encrypted PDF gives no links from `readPdf`**, as its contract says and as the reading by ranges does. It gave locked text as addresses, and the hash of a file's locked bytes.
- **Mended on the way:**
  - a 3D model's script is told as `javascript`;
  - values nested too deep to be walked are told as `unread`, `over-bound`;
  - a link on a page that can't be decoded says that its words weren't read, where it said that none stand there;
  - an object that is never closed is read no further than the next one: `readActive` took 10.6 s for a hostile file of 51 KB, and now takes 12 ms.

## The second blind reading, and its mend

It found nine faults in the head `d82efd496`. All were real, and all are mended here:

1. A label that many files share was read and kept again for each: a file of 1 MB took 24 s and 1 GB. It takes 0.3 s.
2. An object's header written in a string or a comment cut the object there, and its file was lost. It is read on.
3. A ZIP after a last object with an open string went untold. It is told.
4. An object stream that states its type elsewhere, or not, or doesn't count its objects, was passed over in silence. It is opened, or said to be unread.
5. A value nested past what can be read at all was dropped in silence. It is said to be over the bound.
6. An object in another's data, or with a comment in its header, was lost though the file's index places it. It is read there.
7. A file named in the trailer went untold. It is told.
8. Object streams were inflated again for each object that names another: 20 s for a file of 140 KB. It takes about 2 s.
9. Bytes after the last object, before the index or with no end at all, went by. They are said to be unaccounted for.

The same mistakes were looked for elsewhere, and these are mended too: a list of names, or of its branches, that many nodes share; objects in a stream that all name one place; the length of object streams in all, and of the files hashed; streams with no end (14 s for 850 KB, now 0.2 s); and an index of many short runs (16 s for 1.5 MB, now 0.8 s).

## The third blind reading, and its mend

It found six faults in the head `fb9d9fdc8`. All are mended here, and each has a row in the suite:

1. A small file of very many specifications took the memory of the whole reader: 39 KB took 1.5 GB (340 MB on `main`), and 10 KB ended a reader with a heap of 110 MB. At most 20,000 specifications are held now, and a value longer than 256 KB isn't read a second time for its marks; past either, the answer is `unread`. With a heap of 110 MB the 39 KB are answered, at a peak of about 210 MB for the whole process.
2. A name that stood in a string or a stream's data counted as accounted for, though an object that the index places there wasn't read. It doesn't after the word `obj`.
3. An object that the index names in an object stream, and that wasn't found there, went unsaid where an older object had its number. It is said. So is an object stream that counts more objects than it places. A stream's filter is read from its short key `/F` too.
4. `/EF#00`, which poppler reads as `/EF`, was no such name. It is.
5. An attached file with two Flate stages was given the hash of half-decoded bytes, on `main` too. It is `embedded-stream-undecodable`.
6. A PDF of 1 KB with a width range at 2^53 never ended, on `main` too. It is counted by its length. The other loops whose length a PDF's figures set were read, and end by what the file holds.

## How it was checked

- `pnpm check` passed on the final code with `main` merged in: `found/formats-pdf`'s tests and those that go with it. Other packages' own tests weren't run: `ci` runs them.
- A blind verifier read the unit and found 12 faults, all real. Eleven are mended here. The twelfth is in `intake/file-safety` and is the notice `ns3nzkw7x`, below. The mends of those eleven had no blind check of their own; the lander read them against the contract and found no fault.
- About 100 PDFs, and as many copies of them without their pictures, were read: of LibreOffice, Chrome, ReportLab, qpdf, MuPDF, pypdf and Adobe's programs, with attachments, object streams and later savings among them. None is said not to be looked through, and none shows `joined-bytes`.
- About 1,700 PDFs from the public test files of pdf.js, pikepdf, PyMuPDF, pyHanko, OCRmyPDF, pdfminer.six and others were read, on `main` and here. 25 are newly said not to be looked through: most are broken on purpose, and four are whole files whose index still names an object that some program took out. Pages, text, images and metadata are the same, but for one fuzzed file.
- Each finding, and each of its like, is a row of the suite, with a file made for it. Shapes that cost too much are held to a ratio as they grow, and one to a heap of 110 MB.
- The third blind reading was the check of the mend of the nine. The mend of its six was made by that same reader, so it has had no blind check of its own.
- Three older tests were changed. One holds now that a PDF cut short within an object says `links-unread`. Two held the contrary of the contract or of the notice: that an encrypted PDF's links are read, and that a specification which nothing names is untold.
- *No test of their own:* a link's words on a page read in part; a PDF attached unfiltered with its length in another object; the ceiling on replaced definitions, which was run once by hand with 2.1 million.

## Contract changes, and who must act

- `ActiveItem`: the new kind `joined-bytes`, and its comment names what isn't looked for.
  - `slice/case-checks` must act: count `joined-bytes` and `xfa` as a file within, in `FILES_WITHIN` of `src/unfree.ts`, once #965 has brought `holdsFiles` to `main`. The merge raises its notice.
  - Its branch has both already. "It can't be told" is any active part `unread`, which reaches it as `lookedFor: false`, and `holdsFiles` counts that already.
  - `found/reading`: nothing, since it passes the kind on by its type.
  - `intake/file-safety`: nothing for this change. `ns3nzkw7x` asks it to take the new kind.
- `UnreadPart`: the new value `unaccounted`. `found/reading` passes it on by its type, and `intake/file-safety` grades any `unread` part as not examined. Nobody must act.
- `IntraLink`: a label past 8,192 characters is not given, and the list of files is told up to 65,536 places. Nobody must act.
- `Note`, `ActiveWhere`, `IntraLink`, `LinkSource`, `LinkWhy`, `PageRange`, `PdfRangeReading`, `PdfReading`, `UnreadPart`: their comments alone, which say which files are told and where. Nobody must act.

## Decisions, as the text of a harvest map §6 item

> **Every file that a PDF holds is told, and so are bytes joined to it** (26 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) *Reading* of `pkj8qz`: an embedded file is any stream that a file specification embeds, wherever that stands, or that calls itself one, and every earlier version of it. It is found by the keys of dictionaries; nothing is opened to find one. (2) Bytes that are no part of the PDF are a kind of their own, `joined-bytes`. *Tradeoff:* `unread` would have needed nothing new, but every PDF with a stray byte would be graded as not examined. (3) Any byte but white space counts, except a comment of at most 255 bytes, since what it is isn't looked at. *Tradeoff:* a member may be asked to look at a PDF with a few stray bytes, only where the team holds a standard that is sold. (4) A file that neither the list nor a page's annotation tells has no page in its link, and comes with the range that reads the first page. (5) Where a specification and the stream it named were both replaced, the one that stands is `embedded-filespec-unresolved` unless it calls itself a file, and the earlier one is told by its hash. (6) Replaced definitions are kept, 24 bytes each, and count toward the ceiling of objects; past it the answer says so. *Tradeoff:* about 50 MB for two million. (7) *Reading* of `8ghvb1` and `86xy7f`: that a PDF holds no file is said only where every name that would tell one was accounted for; anything else is `unread`, `unaccounted`, with `links-unread`. *Tradeoff:* a PDF with such a name in a comment, in a string or a stream after the word `obj`, or in a dictionary that states a key twice, is looked at by a member, though it may hold none. (8) Looking is bounded by the file's size: a walk by 16 MB and three times what the file and its object streams hold, inflating by 64 MB and 16 times the file's length, hashing by 128 MB and eight times it; and at most 20,000 specifications are held. *Tradeoff:* a small PDF with very large files packed in it has some told without their hash.

## What is left open

- **Not looked for where none of those names tells of it, as the contract says on `ActiveItem`:** a program's private data (`/PieceInfo`), metadata, a signature's bytes, a script's own text, comments, bytes between two objects of one saving or after a stream's data, and a stream that neither calls itself a file nor is named as one. An XFA form is told as `xfa` alone.
- **`ns3nzkw7x`** (flaw, `intake/file-safety`): a PDF with bytes joined to it is graded as checked unless they are a ZIP near its end. It was so before this change, which doesn't touch that package. It can be mended only once this is on `main`, since it needs the new kind.

## Known faults

None known in what this changes but its time, which is mostly older: a hostile file of 139 KB that opens into 64 MB of small dictionaries takes about 20 s on `main` and 30 s here, by hand, since each object is parsed again whenever it is walked. It is bounded by what is inflated.

https://claude.ai/code/session_012hdw2V5FsWT1qzwwK4G9Qq

---
_Generated by [Claude Code](https://claude.ai/code)_
