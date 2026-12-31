# `flb2-pdfin`: every file that a PDF holds in it is told

The flaw notice `n5ebpyxhx` (`found/formats-pdf`).

## Met

- `found/formats-pdf`: `n5ebpyxhx`. A file is told as a link and an active part `embedded-file` wherever its specification stands: `/AF` of any object, an action, rich media, a movie, a rendition, an attachment on no page, or an object that nothing leads to; each stream of `/EF` beside the first, and each that goes with it (`/RF`); a stream that calls itself an embedded file; and one, or a specification, that a later saving replaced or took away, an object stream with the specification in it among what is replaced. Each earlier version of a file is told beside the one that stands. Bytes before the header, and after any end of the PDF, a second PDF among them, are told as the active part `joined-bytes`.
- `found/formats-pdf`, met on the way: a 3D model's script (`/OnInstantiate`) is told as `javascript`; a value nested past the depth that is walked is told as `unread`, `over-bound`, and `links-unread`; and `readPdf` gives no links of an encrypted PDF, as its contract says and as the reading by ranges does: their addresses were locked text, and the hash of a file that of its locked bytes. A test held the contrary. An object that is never closed is read again no further than the next one: `readActive` took ten seconds for a file of 50 KB made of them. And a link on a page whose content can't be decoded says that its words were not read, where it said that none stand there.

- `found/formats-pdf`: that a PDF holds no file is now earned. Beside the reading of objects, the names by which a file is told (`/EF`, `/EmbeddedFile`, `/Filespec`, in any spelling) are looked for once in the file's bytes and once in each object stream's. One that stands anywhere but in an object that was read whole makes the answer `unread`, with the new detail `unaccounted`, and the note `links-unread`; what it is isn't guessed. So do an object or an object stream that the file's index names and that wasn't found, and bytes after the last object with no end of the file before them. A blind reading had shown seven ways in which a file went by in silence: each is now told, or said so.
- `found/formats-pdf`, from the third blind reading (pull request 967), each with a row in the suite:
  - A small file of very many specifications took the memory of the whole reader: 39 KB took 1.5 GB. At most 20,000 specifications are held to be followed, and a value longer than 256 KB isn't read a second time for its marks: past either the answer is `unread`. With a heap of 110 MB the same file is answered, at a peak of about 210 MB for the whole process.
  - An object that the index names in an object stream, and that the stream doesn't hold, is `unaccounted` even where an older object has its number. An object stream that counts more objects than its header places is `objstm-undecodable`.
  - A string, or a stream's data, accounts for no mark that stands after the word `obj` in it: it may be that of an object which begins there and wasn't read.
  - A `#00` in a name ends it, as poppler has it, so `/EF#00` is `/EF`. A stream's `/F` that is a name or a list is its filter where it has no `/Filter`, as poppler has it.
  - A stream with more than one Flate stage counts as undecodable. One stage alone was undone, and what was left was hashed as if it were the file.
  - A range of widths whose figures are 2^53 or more never ended, in a PDF of 1 KB: it is counted by its length now. The other loops whose length a PDF's figures set (`/N`, `/First`, `/Index`, `/Size`, a list of widths, a code map's ranges) were read, and end by what the file holds.

## Decided

- `joined-bytes` is a new kind of `ActiveItem`, and `found/formats` isn't changed. By the types alone it passes through `found/reading` (`ReadActive`) and `intake/text` (`BesideItem`, `kind`), its `part` being `/%PDF-` or `/%%EOF`. *Tradeoff:* the kind `unread` would have needed nothing new, but `intake/file-safety` would then grade as not examined every PDF with a stray byte after its end.
- Any byte but white space counts as joined, since what it is isn't looked at. *Tradeoff:* a PDF with a few stray bytes about it is looked at by a member where the team holds a sold standard.
- After an end of the PDF only white space, a comment of 255 bytes at most and a later saving may follow, or the words that close a stream whose data is a PDF. In a stream with no end, an end of the file is looked for among its data, since where the data stops can't be told.
- Definitions that were replaced are kept, 24 bytes each, and count with the others toward the ceiling of objects; past it the answer says `over-bound` and `links-unread`. *Tradeoff:* a file that replaces two million objects takes about 50 MB for them, where the objects of a file with as many that stand take more.
- Where a specification was replaced and the stream of the number it names stands but was replaced once too, the earlier stream is told by its hash, and the one that stands as `embedded-filespec-unresolved`.
- Each file that neither the list nor a page's annotation tells is told once, in the range that reads the first page, with no page in its link. *Tradeoff:* the link of a page's own `/AF` doesn't say its page; the active part does.
- A specification that nothing leads to is told, where a test held that it wasn't: its bytes go out with the file all the same.
- Not looked for where no such name tells of one, and said in the contract on `ActiveItem`: private data of programs (`/PieceInfo`), metadata, a signature's bytes, a script's text, comments, bytes between two objects of one saving or after a stream's data, and a stream that neither calls itself a file nor is named as one. An XFA form may hold files as text, and is told as `xfa` alone.

- Whatever makes looking cost more than the file's size warrants ends in `unread`, `over-bound`, and `links-unread`: a walk reads at most 16 MB and three times what the file and its object streams hold; object streams are inflated to 64 MB and 16 times the file's length in all, past which they count as undecodable; and the files' bytes are hashed to 128 MB and eight times the file's length in all, past which a file is told without its hash (`embedded-stream-undecodable`). *Tradeoff:* a small PDF with very large files packed in it has some told without a hash.
- A file's label past 8,192 characters isn't given. *Tradeoff:* a file attached with a very long comment has the name that its specification states, or none.
- An object where the file's own index places it is read there, also within a stream's data or with a comment in its header. An object stream is one that says so, in another object too, that has both `/N` and `/First`, or that the index names.
- A PDF that breaks off within an object, with no end after it, is `unaccounted`.
- *Tradeoff:* an ordinary PDF with such a name in a comment, in a string or a stream after the word `obj`, or in a dictionary that states a key twice, is said not to be looked through, and so is one whose index names an object that isn't there. About 100 PDFs, and as many copies without their pictures, were read, of LibreOffice, Chrome, ReportLab, qpdf, MuPDF, pypdf and Adobe's programs: none was. Of about 1,700 PDFs from the public test files of pdf.js, pikepdf, PyMuPDF, pyHanko, OCRmyPDF, pdfminer.six and others, 25 are so said that weren't on `main`. Most are broken on purpose; four are whole files whose index still names an object that some program took out.
- What holds for the time of a reading is older than this: a file of 139 KB that opens into 64 MB of small dictionaries takes about 20 s on `main` and 30 s here, by hand, since each object is parsed again whenever it is walked. It is bounded by what is inflated.

## How "it can't be told" is known

By `ActiveItem.kind === "unread"`, whatever its `detail`, from `readActive`, `readPdf` and the first range; `links-unread` stands in the notes with it. Through `found/reading` and `intake/text` it is `lookedFor: false` in what `besideOf(…, "active")` answers, and `besideOf(…, "link")` for the note.

## What pull request 965 (`claude/sm-b4-docket`) must do

In `packages/slice/case-checks/src/unfree.ts`:

- `FILES_WITHIN`, which `holdsFiles` reads, needs `"joined-bytes"`, and `"xfa"`, since such a form may hold a file that nobody looks for. The branch has both already.
- Nothing for "it can't be told": `holdsFiles` takes a PDF for one that may hold a file where `lookedFor` is false, and the new detail comes that way.
- In its page `flb2-docket.md`, the line on `n5ebpyxhx` under "Found beneath, and told" is then settled.

## Must act

- `found/formats-pdf` `ActiveItem` -> `slice/case-checks`: count the active parts `joined-bytes` and `xfa` as a file within, in `FILES_WITHIN` of `src/unfree.ts`, once `holdsFiles` is on `main`.
- `found/formats-pdf` `UnreadPart` -> none: the new value `unaccounted` passes on by its type, and `intake/file-safety` grades every `unread` part as not examined.
- `found/formats-pdf` `ActiveItem`, `readActive` -> none: `found/reading` passes the new kind on by its type, and `intake/file-safety` grades by the kinds it lists: the flaw notice `ns3nzkw7x` asks that it take `joined-bytes` too. It now hears of more embedded files, which it grades as it did.
- `found/formats-pdf` * -> none: the other items' comments say which files are told, and where; no user reads less from them.
