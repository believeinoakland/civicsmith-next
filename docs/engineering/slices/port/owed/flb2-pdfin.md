# `flb2-pdfin`: every file that a PDF holds in it is told

The flaw notice `n5ebpyxhx` (`found/formats-pdf`).

## Met

- `found/formats-pdf`: `n5ebpyxhx`. A file is told as a link and an active part `embedded-file` wherever its specification stands: `/AF` of any object, an action, rich media, a movie, a rendition, an attachment on no page, or an object that nothing leads to; each stream of `/EF` beside the first, and each that goes with it (`/RF`); a stream that calls itself an embedded file; and one, or a specification, that a later saving replaced or took away, an object stream with the specification in it among what is replaced. Each earlier version of a file is told beside the one that stands. Bytes before the header, and after any end of the PDF, a second PDF among them, are told as the active part `joined-bytes`.
- `found/formats-pdf`, met on the way: a 3D model's script (`/OnInstantiate`) is told as `javascript`; a value nested past the depth that is walked is told as `unread`, `over-bound`, and `links-unread`; and `readPdf` gives no links of an encrypted PDF, as its contract says and as the reading by ranges does: their addresses were locked text, and the hash of a file that of its locked bytes. A test held the contrary. An object that is never closed is read again no further than the next one: `readActive` took ten seconds for a file of 50 KB made of them. And a link on a page whose content can't be decoded says that its words were not read, where it said that none stand there.

## Decided

- `joined-bytes` is a new kind of `ActiveItem`, and `found/formats` isn't changed. By the types alone it passes through `found/reading` (`ReadActive`) and `intake/text` (`BesideItem`, `kind`), its `part` being `/%PDF-` or `/%%EOF`. *Tradeoff:* the kind `unread` would have needed nothing new, but `intake/file-safety` would then grade as not examined every PDF with a stray byte after its end.
- Any byte but white space counts as joined, since what it is isn't looked at. *Tradeoff:* a PDF with a few stray bytes about it is looked at by a member where the team holds a sold standard.
- After an end of the PDF only white space, a comment of 255 bytes at most and a later saving may follow, or the words that close a stream whose data is a PDF. In a stream with no end, an end of the file is looked for among its data, since where the data stops can't be told.
- Definitions that were replaced are kept, 24 bytes each, and count with the others toward the ceiling of objects; past it the answer says `over-bound` and `links-unread`. *Tradeoff:* a file that replaces two million objects takes about 50 MB for them, where the objects of a file with as many that stand take more.
- Where a specification was replaced and the stream of the number it names stands but was replaced once too, the earlier stream is told by its hash, and the one that stands as `embedded-filespec-unresolved`.
- Each file that neither the list nor a page's annotation tells is told once, in the range that reads the first page, with no page in its link. *Tradeoff:* the link of a page's own `/AF` doesn't say its page; the active part does.
- A specification that nothing leads to is told, where a test held that it wasn't: its bytes go out with the file all the same.
- Not looked for, and said in the contract on `ActiveItem`: private data of programs (`/PieceInfo`), metadata, a signature's bytes, a script's text, comments, bytes between two objects of one saving or after a stream's data, and a stream that neither calls itself a file nor is named as one. An XFA form may hold files as text, and is told as `xfa` alone.

## What pull request 965 (`claude/sm-b4-docket`) must do

In `packages/slice/case-checks/src/unfree.ts`:

- `FILES_WITHIN`, which `holdsFiles` reads: add `"joined-bytes"`, and `"xfa"`, since such a form may hold a file that nobody looks for. Nothing else in `holdsFiles`, `isUntold` or `Texts` changes: `embedded-file` and `intra` come as before, and where a part is `unread`, `lookedFor` is false already.
- In its page `flb2-docket.md`, the line on `n5ebpyxhx` under "Found beneath, and told" is then settled.

## Must act

- `found/formats-pdf` `ActiveItem` -> `slice/case-checks`: count the active parts `joined-bytes` and `xfa` as a file within, in `FILES_WITHIN` of `src/unfree.ts`, once `holdsFiles` is on `main`.
- `found/formats-pdf` `ActiveItem`, `readActive` -> none: `found/reading` passes the new kind on by its type, and `intake/file-safety` grades by the kinds it lists: the flaw notice `ns3nzkw7x` asks that it take `joined-bytes` too. It now hears of more embedded files, which it grades as it did.
- `found/formats-pdf` * -> none: the other items' comments say which files are told, and where; no user reads less from them.
