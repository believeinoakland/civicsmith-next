# Word before 2007 (`.doc`), and the compound file: port report

22 December 2026, branch `claude/readers3-doc`. Canon `xycnc7`. The old code had no reader of either: it named such files and held them whole. No new dependency.

## What was done

- **`src/ole/`**, for both legacy readers (the `.xls` branch already uses it): `openOle(source)` gives a tree of storages and streams, each stream read by range. Every chain of sectors is walked once as the file opens, so a loop, an early end, a sector past the file or one two streams claim is known before anything is read, and is a refusal of that stream alone. Beside it: the property set, embedded files by hash, drawings and pictures (`art.ts`), code pages.
- **`src/doc/`**: Word 97 to 2003, and Word 6 and 95. Read to the DOCX reader's contract: paragraphs in order, headings, tables with merged and nested cells, notes, headers and footers by section, comments, text boxes, watermarks, insertions and deletions with author and time, hidden words, list numbers, links, bookmarks, field acts, properties, pictures and embedded files by hash, macros by name, an attached template fetched from elsewhere.
- A file saved in haste is read in the document's order, its pieces' own changes applied.
- Office before 2007 is now told by what it holds, not by its declared type (`hwqetm`).
- `claude/readers3-open` is merged in (its two commits), since its `symbols-unread`, `picture-text`, `lead` and `hidden` are part of what "as a DOCX" means.

**Checked against another program.** LibreOffice 24.2 wrote `test/support/word/libreoffice.doc` from the `.fodt` beside it. Read as DOC, and as the DOCX LibreOffice writes of the same text, the two give the same words, kinds, cells, anchors and list numbers. Paragraph numbers agree too, except that a DOCX counts a text box's paragraphs among the body's. LibreOffice also opened two of the files the tests write, one Word 97 and one Word 6, and showed the same text, notes, changes, table and header.

**Not checked:** no file written by Microsoft Word was at hand. The details rest on the published format, on LibreOffice's files, and for Word 6 on LibreOffice's reading of files made here. A few real files from a team should be read before this is relied on.

**Measured** (Node 22, 128 MB of heap): 60 million characters in a 68 MB file, 3.3 s, peak 106 MB of heap and buffers; 100,000 paragraphs in 36 MB, 2.2 s, peak 109 MB. The file's own bytes were read from disk by range.

## Tests

- **Old tests:** none kept or dropped as `.doc` tests; there were none. The old suite's writer of compound files was rewritten, typed, with larger sectors and long tables.
- **Added:** `doc.test.ts` 30, `ole.test.ts` 8, `detect.test.ts` 1 (and one split in two), `formats-container/vba.test.ts` 2. They cover every refusal the reader gives, a source lost at every read, and 240 damaged files; 3,000 more were run once by hand, none throwing.
- **Final run:** `found/formats` 404 of 404, `found/formats-container` 95 of 95; type check of both and of every package that depends on `found/formats`; Biome clean. After it only `src/doc/` changed (words drawn by a picture in the text, Word 6's macros stated), and `doc.test.ts` was run again: 30 of 30.
- One earlier full run failed 1 of 401 (`units.test.ts`, a list `readers3-open`'s first commit had left stale); its second commit corrects it.

## Contract changes

| Item | Change | Users |
|---|---|---|
| `found/formats` `FormatKey`, `formatRows` | `doc` | `found/reading` (asks the rows; no change needed) |
| `UnreadFormat` | wording: `legacy-word` is now only Word before 6, or a damaged file | none |
| `openDocument` | wording, for `doc` | `found/reading` |
| `found/formats-container` `readVbaStreams` | new: a macro project whose streams are in the file itself | `found/formats` |
| `found/formats-container` `sha256Hasher`, `Sha256Hasher` | new: a hash taken as bytes pass, for a container that package does not open | `found/formats` |

## Notices

`nyyfqfv9s` (`xycnc7`, `found/formats`) is met for `.doc`; it closes when `.xls` lands. `nc3vx03a5` (`xycnc7`, `found/formats-container`) is met by `readVbaStreams`. `n7p3d0qab` (`2nan1z`) was met before, as `open-port.md` says. None closed here.

## Decisions

1. **Word 6 and 95 are read.** `xycnc7` says `.doc`, and theirs are. *Cost:* about 100 lines for a second form. Their text boxes are given as one unit with no anchor, and their automatic numbers are stated as unread.
2. **Places are named in the part `WordDocument`,** where all the text is: `footnote 1`, `section 1 header`, `text box 1`, `footnote 1 deletion`. Notes and comments go by order, since the file gives them no ids. *Cost:* the same document saved as DOCX names some of them otherwise.
3. **The mark that ends a table's row is no paragraph.** *Cost:* the numbers differ from Word's own count of marks.
4. **A cell's column is found from every edge any row states,** as Word does when it writes a DOCX.
5. **What is embedded is hashed as the file it is** where the storage holds one whole (`Package`, or a file a person inserted); else by the largest stream its program wrote, which `part` names. *Cost:* that hash matches no file held elsewhere.
6. **A packed metafile is hashed unpacked,** so the same picture has one hash.
7. **Two streams that claim one sector are both refused,** since nothing says whose it is.
8. **A field nothing ends hides no words:** they are given back as text, and that is stated.
9. **Encrypted files are refused** as `part-unreadable`, `member-encrypted`.

## Not read, and stated

Embedded objects (charts of that age are such) as `part-not-opened`; pictures; symbols; a template's own second document; Word 6's macros, which are in a form of their own.

## Questions (technical; the recommendation is followed)

1. `xycnc7`: should the entry say which Words? *Recommend* "Word 6 to 2003", with older ones held whole and named.
2. `pkj8qz`: Word 6's macros are stated in `unread` alone; `active` has no code that fits them. *Recommend* a later unit that reads their names.
3. `63h1kb`: a text over 67 million characters is refused though its file may be within 100 MB, as for DOCX. *Recommend* it follow `open-port.md`'s question 2.
4. **For `readers3-open`:** in `src/docx/index.ts`, a document with no numbering part counts a paragraph that states list 0, which means none, as `list-numbers-unread`. *Recommend* that list 0 be asked before the numbering, as `src/doc/index.ts` does.
