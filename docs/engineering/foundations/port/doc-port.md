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

## Fixes

From the blind verification (`doc-verify.md`): 21 findings, 21 fixed; one part of V12 rejected. The published form itself could not be reached, so points of format were checked against three open readers' sources (LibreOffice, wv, Apache POI) read for facts only, and V6 and V7 by having LibreOffice open files made here.

| Finding | | Why |
|---|---|---|
| V1 | fixed | A paragraph may lead to 4 long lists in all, each of at most 16,290 bytes (the format's own bound, from knowledge of it), one page's paragraphs to 256 KB; the host's yield is awaited at each. What is past that is stated as `part-malformed Data`. |
| V2 | fixed | Words and shapes of drawings in the text count against the office limits, in units and structure alike. Drawings that together take more than twice their stream's bytes overlap, and are stated as damaged. A drawing of over about 120,000 shapes failed the reader (`reader-failed`); mended in `src/ole/art.ts`. |
| V3 | fixed | The fields still in their code are kept apart, so each run of text asks one. |
| V4 | fixed | Words after a field nothing ends keep their run's change and hiding, and go back to both. The code of a whole field inside it is no longer given as words. |
| V5 | fixed | Such words are a paragraph in the row's last cell, and `part-malformed` is stated. |
| V6 | fixed | Settled: two bytes a character of the code page, first byte in the higher half (LibreOffice and wv agree; LibreOffice reads the test's file the same). Where no East Asian page is known, `part-partly-decoded`. |
| V7 | fixed | In order: the run's character set, its font's, its styles', then the head's (256 is the Macintosh's, by the format's description quoted in LibreOffice's header), then the language's. A symbol font's characters are counted in `symbols-unread`. |
| V8 | fixed | `head.encoding` tells a Word 6 or 95 file's code page, `assumed` where only the language gave it. |
| V9 | fixed | A code page not known is never read as another: what is not ASCII is `null` and `properties-unread` with `encoding-undetermined`; the other properties are still given. |
| V10 | fixed | Each macro stream is held to `structural_part_bytes`, and all of them to a file's own limit; over it, `over-limit`. |
| V11 | fixed | 0xF801 is in no list (Apache POI agrees); a higher number names the list of the opposite number. That second half is from knowledge of MS-DOC's `sprmPIlfo`: LibreOffice shows no number there. |
| V12 | fixed, one part rejected | A bitmap or an unknown kind makes `images` null with why; kinds 1 to 7 are metafiles too. Rejected for kinds 94 and 99: they hold a file's name and no picture (LibreOffice), and the contract's `images` are those the container holds. |
| V13 | fixed | `active` has a `macros` item with `macro-not-read`. Question 2 above is answered so; reading their names is still not done. |
| V14 | fixed | Stated as `part-not-opened`. |
| V15 | fixed | Words in the separators and notices are units of kind `footnote` or `endnote`, named for what they are. |
| V16 | fixed | The headers' drawings are asked too. |
| V17 | fixed | A style's own numbering is asked, through the styles it is based on. |
| V18 | fixed | 0x6645 is read as 0x6646 (LibreOffice takes both). |
| V19 | fixed | The chosen entry is read and given as the field's text; one that cannot be told, and Word 6's, are stated. |
| V20 | fixed | A test for each of the above. |
| V21 | fixed | Cited where a test proves a requirement; those that prove only a contract promise stay without. |

**Contract changes** (wording only, no type changed; used by `found/reading`'s contract): `DocumentHead` (V8), `MacroUnreadCode` `macro-not-read` (V13), `UnreadCode` `properties-unread` (V9).

**For the DOCX reader:** it still drops the words of note separators and notices, and says nothing of a form's drop-down list (V15, V19).
