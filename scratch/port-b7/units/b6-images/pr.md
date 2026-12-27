Mends the flaw notices `nka772ee5` (`found/images` `cleanDocument`) and `n2vyfnx2y` (`found/formats-pdf` `readPdf`). It stands on 1031 and lands after it.

## What a member is now told

A small PDF made to hold more than a Worker's memory no longer ends the process that cleans it. It is cleaned, or refused as `document-too-large`. An ordinary file is answered as before.

| Cleaned with a heap of 110 MB | Before | Now |
|---|---|---|
| The notice's file, twelve lists of 75,000 strings, 5 KB | out of memory | a copy of 2.7 MB, 2 s |
| The same, each list with an entry that goes | out of memory | a copy, 2 s |
| Seven of the files made for 1002 (nested forms, trees of names), 5 KB to 1.2 MB | out of memory | a copy, 2 to 10 s |
| Heavy annotations, fonts, or 480,000 entries that go | out of memory | refused, `document-too-large` |
| An object stream whose header is 31 MB of numbers, 31 KB | out of memory | read, 1 s |
| 23 MB of an inline picture's filters, 23 KB | not done in 170 s | read, 1 s |

The most that array buffers came to while a page near the ceiling was looked through (`q.pdf`): 171 MB before, 26 MB now, since that page is past the new ceiling. The heaviest page tried within it comes to 79 MB.

## Rulings

- **No object is held while a PDF is cleaned, a changed one neither.** What the cleaning does to an object depends on nothing but the object, so the walk rewrites each, looks at it, measures what it comes to and lets it go, and the writer reads and rewrites it once more. So there is no bound on what is changed, as `found/redaction` needs. Every object that the copy keeps has been looked at, and what is written goes through the same rewrite again. The tradeoff: each is parsed more often, 16.0 s of processor time for 1,337 real files against 12.1 s.
- **A copy may come to 32 MiB**, twice the largest document cleaned; past that it is refused. None of 1,337 real files comes near.
- **A PDF that costs more to read than its length allows is refused as `document-too-large`,** by the bounds of 1002.
- **`PdfDocument.revision()` stands in place of `objects()` and `pdfRevision`.** Nothing is left that gives all of a PDF's values at once.
- **A page's content may come to 24 MiB, where it was 64** (`limit.pdf.page_content`). It stands in memory beside one of its own strings, a form that it draws or its parts joined, so 64 could not be read in a Worker in any case. The largest of 1,327 real files is some 3 MB. Past it the page is told as unread, as before, and its document isn't cleaned: it is refused as `document-too-large`. A picture keeps its 64, as `limit.pdf.picture_stream`.
- **A stream that comes to more than 4 MB is inflated once for its length and once more into its place,** and a predictor is undone in place. The tradeoff: large ones are inflated twice.

- **The bitmaps of a JBIG2 picture that live at once may come to 84 MiB** (`limit.image.bitmaps`), and what is drawn in all to four times the largest picture. Each was held to 120 MB alone and nothing counted them together. A letter page at 600 points an inch, its content and one more picture over it, stays within; a picture of which more is held could not be read in a Worker in any case.
- **A JPEG 2000 file whose orders name its packets a hundred times over is refused as `corrupt`,** and one whose packets state more than 250,000 segments as `image-too-large`.

## Mended after the blind reading

- A PDF that held a second definition of an object in an object stream, or bytes after its end or before its signature, was answered as carrying nothing to remove, so what it hid would have travelled. It is rewritten now.
- A JPEG painted inline whose entries are parted between two of a page's contents was not seen. It is refused now.
- A predictor undone in place changed the bytes of the file itself, where a cross-reference stream stands under no filter.
- A copy of a PDF whose objects begin from 0 could be cut short.
- One list of annotations or glyphs named by 60,000 objects was gone through for each (650 KB: not done in 60 s; now 5 s). The comments of 24 MB of a JBIG2 picture's globals were taken out by a list of its segments.
- Hostile JPEG 2000 files: one of 82 bytes was decoded without end; one of 200 KB with 81,000 precincts, and one with a segment for each pass, ran out of memory. Hostile JBIG2 files: 13 MB of empty segments ran out of memory, and 147 KB of stripes ran without end. Each is now decoded or refused within two seconds.
- A page's one content was still held twice by `found/redaction`; a member of a ZIP took the room its directory declares, whatever it holds.

## Mended on the way

- An object stream that states where its objects begin by a reference to an object that the document uses too was not looked into, so a file with something left in it was answered as carrying nothing to remove.
- An OpenDocument manifest whose quotes never pair threw, where the contract promises a refusal.
- A part of an office file was held twice as it was unpacked (`found/formats-container`).

## Compared with the branch's base

1,337 real PDFs: every answer of `cleanDocument` the same, 665 copies byte for byte; every reading of `readPdf` the same; every place found and every redacted copy (328) the same.

## Tests

`found/images` `test/heavy.test.ts`: twenty heavy lists, each changed, are copied in a process with a heap of 110 MB; and a copy that would be too large is refused. One case each for the object stream and the manifest, and for each fault that the blind reading found. Two tests of `found/formats-pdf` that stated the ceiling of 64 state 24.

## Looked for in its like

Every other place that opens a PDF, a picture or an office file whole was gone through. One is a unit of its own: `redactFile` of a Word, Excel or OpenDocument file holds every part and its markup, and files of 12 to 95 KB end it: `njx2k57rv`. The decoders of JPEG 2000 and JBIG2 were tried with hostile files after the blind reading (above).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedioVDbsu6ue5ZyAux
