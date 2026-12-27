Mends what three tries found in `found/redaction` `redactFile` of a PDF (reports in the notice `njx2k57rv`): words that were asked to be removed stayed in a field or a comment that no page lists, in a page taken out of the file but still named, in packed streams under keys nobody reads, and in a cut picture under another of its names. Each such copy was answered as proved. It stands on `main` alone, with 1054 in it.

## Rulings

- **A copy is made of what its pages lead to, by one table.** `src/pdf/kept.ts` says from the catalog down what each object is, which keys it may have, and what each stream is for. What the table doesn't lead to is not written: form fields and comments that no page lists, pages taken out (a bookmark to one keeps its words and leads nowhere), second forms of a picture, a button's pictures, carried fonts no page shows text in, orphans, and any key the format doesn't know. Until now all was kept that wasn't on a list of what to drop. The tradeoff: a kind of thing that a later version of the format adds is left out until it is added there.
- **Where it can't be told what something says, no copy is made.** A picture on a page in a coding that isn't read here (LZW, Brotli) now refuses the copy, where it stayed unread. So does a stream that a page's colours, letters or figures are read by which holds a removed passage in codes or packed, or is a packed file; and so does a font's program or a colour profile that can't be read at all, which stayed unlooked at, a page's content that is itself packed, and nothing else: a mask that is no picture is left out.
- **A word or a figure that maps of codes and functions are written in is not looked for there.** Every other font's map holds `<2019>`, the apostrophe, and `(Adobe)`, and many functions a figure such as `0.2019`: a year or such a word asked for alone refused the whole file. In their remarks and texts a figure is looked for all the same (`OF_CODE`, `src/pdf/said.ts`).
- **What an operator doesn't show is not taken for shown:** a text given to `TJ` in no list, or as a figure to `"`. The names a form gives its fonts by in `DA` are changed with the fonts', and the choice a field stands at goes with its value.
- **`found/formats-pdf` reads a Flate stream that looks back further than its header says,** where the stream's own checksum proves it whole. The platform refuses such a one and other readers don't; one of the 1,360 files carries its fonts so, and would have had no copy.
- **The proof doesn't go by the table.** It goes through every object of the written copy. A string is one of those a page's annotations say, which are looked for there, or it repeats nothing; a stream is painted, or an annotation's text, or of a font, a colour or a shading, and else refuses the copy; and nothing stands behind a stream's end or a picture's last point.
- **A picture that is cut stays under no name.** What masks it draws a shape too: a mask that is whole beside another picture on another page is told as still shown.
- **Strings are read in the encoding the format gives them** (the sign for "fi" and the letters of Polish and Czech were missed), as numbers of letters, and a rich text also without its tags, since a tag may part a word. `findPlaces` reads a comment's rich text so too.
- **`hidden_words` says it also of pages, fields and comments that no page leads to,** and `program_data` of any key the format doesn't know. No new code: the words members see fit as they are.
- **Going through a stream for its end holds none of it,** and a file's streams may come to 2 GiB together for that, past which it is `too_large`. The bounds of memory are those of 1031 and 1045.

## Compared, old against new

1,360 PDFs: the test files of pdf.js and of six Python libraries, fetched anew (23 more than in the comparison for 1045), and those of this repository and the old one. `findPlaces` answers the same but for 12 files, whose comments' rich text is now read without its tags too: the same words by the other text's count of letters, and one place more. Of 532 files that had a copy before, 530 have one:

| | Files |
|---|---|
| Refused now, `picture_unread`: a picture in LZW, a picture in Brotli | 1, 1 |
| Copy byte for byte the same | 256 |
| Copy with something left out or its order changed | 274 |
| Newly told `program_data`: `LastModified`, `PTEX.*`, `AAPL:*`, `pdftk_PageNum`, `PieceInfo` in a drawing, appearances and addresses listed by the catalog, and the like | 72 |
| Newly told `hidden_words`: a field no page lists, a field's part that no page lists | 2 |
| A carried font no page shows text in left out | 16 |
| No longer told `active_content`, `hidden_words`, `text_descriptions`, `attached_files`: what those had been told of went whole with a field or an object that isn't kept | 9, 5, 2, 2 |

The 274 that differ look alike when drawn by PDFium, each page up to the fortieth; in one a single point differs, as it does between two drawings of the same copy. All other refusals are as they were. After the reading's mends all were gone through again: every copy is byte for byte the one before, but one whose fonts are now read, and one refusal rests on `still_hidden` instead of `copy_differs`. A page with a picture of 9,000 by 9,000 points takes 5 s more, since the picture is gone through to its end.

## Tests

`test/pdf.test.ts`: nine ways that something no page leads to is named; a picture under three other names, a mask, and words behind its points; the encodings, tags, codes and packed streams; an object that stands for two things; and a form, a structure, bookmarks and labels that stay whole. And a year, a word and what is hidden in a map or a function; a font and a profile that can't be read. `found/formats-pdf`: `test/pdfdoc.test.ts`, the stream with the narrow header. `test/heavy.test.ts` puts its heavy objects where the format has a place for them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcediBXqcp8mCLnGqNv5
