# Unit O, the OpenDocument text and presentation readers: port report

22 December 2026, branch `claude/readers-odf`. Package `found/formats`. ODT and ODP open, give their units in pieces and their structure. ODS is unit T's.

## What was done

- `src/odf/`, shared: `tree.ts` (elements by namespace, always closed in order), `walk.ts` (paragraphs, white space, holders of text, what a part names to be fetched or run), `master.ts` (headers, footers, master text), `package.ts` (manifest, properties, embedded files, objects, macros, pictures), `document.ts` (one reading behind units and structure).
- `src/odt/body.ts`, `src/odp/deck.ts`: the two bodies. Each `index.ts` makes the elements, the envelope and the places a link names.
- Checked by hand on an ODT and an ODP written by LibreOffice 24.2 (tracked changes, notes, frames, first-page header, slide comment, table, click actions), and with 120,000 random trees: no reader threw.

## Tests: package 174 of 174; type check of it, `found/reading` and `substrate/analysis` clean

- The old `odf-reader` tests are 113. **Kept 44**, rewritten to the contract as part of 40 new ones: `odt.test.ts` 20, `odp.test.ts` 8, `odf-package.test.ts` 12. **Dropped 20**: detection (spine's), `parts()`, English notes, scan counts, module exports, trapped globals. **Left 49**: 43 are ODS (unit T), 6 the evidentiary digest (acquisition).
- Three expectations changed because the contract or the format says otherwise: a free text box's words are no longer also in its slide; a link in speaker notes is given, from the notes and never the slide; white space in markup is collapsed (a note's `"   "` line is empty, `&#9;` is a space).
- `ABSENT` in `open.test.ts` loses `odt` and `odp`. Nothing was taken out of `spine.test.ts`: its cases there are shared or about OPC packages.

## Contract change

`ActivePart`, kind `unread`: `code` widens from `PartDetail` to `PartDetail | Exclude<PartCode, "part-unreadable">`. A `styles.xml` that is malformed or undecodable was not looked into, and no `PartDetail` says so. *Users:* `found/formats` (`src/office/active.ts`, unaffected); `found/reading` holds `DocumentStructure` whole and reads no code of it. Nothing to change.

## Notices

`6w1c8a` has three open. `nydctk4qt` (`bqenb8`): taken for ODT and ODP, cited in both `index.ts`; it closes when W, D and T have done the same. `n7p3d0qab` (`2nan1z`) is unit T's; `nyyfqfv9s` (`xycnc7`) has no unit.

## Decisions, each with its tradeoff

1. **Element names are the old ODF reader's, exactly** (`readers-contracts.md`, "Kept exactly"): an ODT note, comment, deletion or box is named by its paragraph (`¶2`), a header `Standard (header)`; in a deck `slide 1 shape 2` (from zero), `slide 1 (notes)`, `Default (master)`. The old reader gave two pieces of one paragraph one name; now the first in the old order keeps it and later ones take ` #2`. *Cost:* they differ from DOCX's `footnote 3`, and `found/formats/CLAUDE.md` states only DOCX's form (below).
2. **All slides, then what hangs on each slide, then master text**, by `UnitsPiece` ("the parts outside the body after the body") and as the old reader did. Unit D should match.
3. **A paragraph in a cell is `table-cell` even if it is a heading**, so its cell is not lost. *Cost:* its level is. Unit W should match.
4. **A heading is `text:h`.** A `text:p` in a heading's style is a paragraph: LibreOffice reads it so.
5. **A drawing's words in a text document are a text box's**, whatever its shape; the old reader ran them into the paragraph. In a deck only a frame outside the layout is one, as before.
6. **White space follows OpenDocument** (runs collapse, none at a start). A space at a paragraph's end is kept, as LibreOffice does.
7. **New text the old reader missed:** slide comments (`slide 1 (comment)`), a deck's stated footer, header and date (`ftr1 (footer)`), comments written on a tracked change, handout masters, comments inside boxes, headings in deletions.
8. **Left out of text:** a drawing's title and description (question 1), a script field, inline base64, a deck's page-number placeholder.
9. **A link to a name the file does not hold is `place-absent`.** A name of a kind given no place (`Scope|outline`, a frame, a section) stays an `anchor` with `to` null.
10. **Embedded files are listed from the manifest and the directory both**, so one the manifest hides is given. Macro parts and `layout-cache` are the document's own, not embedded files.
11. **`active`:** one `script-event` a part, since the type holds no event name; a program a click starts is also an `external` of type `execute`; linked pictures, sections and DDE are `external`. An object kept as one member is `object`, a sub-document's parts `embedded-file`.
12. **An encrypted text is refused on opening**, `part-unreadable`, `member-encrypted`. A part with no text body is `part-malformed`, never an empty document.
13. **An absent `meta.xml` is stated** as `properties-unread`, `part-absent`, by `66ax1y`. DOCX states nothing in that case.
14. **`facts.parts` is `null` when a picture cannot be read**, since a missing hash would refuse a true citation. It lists members' names and pictures' hashes; units W, D and T should fill it alike.
15. **`content.xml` is walked once and kept** while the document is open. *Cost:* resuming in a new process walks it again; it is one part, so no reader could avoid that.

## Changes others must make

- **Coordinator, `found/formats/CLAUDE.md`:** add `src/odf/` to the spine, and to Notes that an OpenDocument piece's element is its paragraph or slide, not `footnote <id>`.
- **Unit T:** `readManifest`, `readMeta`, `embeddedOf`, `activeOf` and `picturesOf` in `src/odf/package.ts`, and `opensOdf`, serve ODS as they are, but for cells.

## Questions, all technical

1. `x48v7a`: a picture's alternative text (`svg:title`, `svg:desc`) is in no unit and no `UnitKind` fits. *Recommend* a kind `picture-text`, for DOCX and PPTX too. Until then it is neither read nor stated.
2. `66ax1y` says the reader does not open an OpenDocument file's properties and list of embedded objects. It opens both now. *Recommend:* "Where either part is absent or cannot be read, that is stated; a count of zero there would mean not looked."
3. `63h1kb`: a file within its limit is never refused for its size, but `office.retained_objects` (250,000) counts every paragraph shown, so a text of about 250,000 paragraphs, some 5,000 dense pages, is refused `over-limit`. *Recommend* raising the row once measured. The figure is shared by all office readers.
4. `t6wzfm` names DOCX alone. *Recommend* "(DOCX, ODT)".

## Fixes

22 December 2026, from `readers-odf-verify.md`. 20 fixed, none rejected, 2 left to the coordinator (V16, V22). No contract change. New file `src/odf/changes.ts`: tracked changes, one code for a text's body and for its headers.

- **V1, V2** fixed. Deletions and comments in a header, footer or master are units and envelope items of `styles.xml`, named `Standard (header, deletion)`, `Default (master, comment)`.
- **V3** fixed. Each open holder keeps whose words it holds, so a link's place is found in one step.
- **V4** fixed. Every line kept is counted as an object.
- **V5** fixed. An element that never closes, at the part's end or inside one that closed first, is `markup-unterminated`. Two expectations in `odt.test.ts` that held the silence now hold the statement.
- **V6** fixed, in the slides' notes, comments and masters too. An object a header draws has the header for its place.
- **V7** fixed. An encrypted `styles.xml` is `part-unreadable`, `member-encrypted`; one with no `office:document-styles` is `part-malformed`; each is `unread` in `active`. `meta.xml` is held to the same.
- **V8** fixed. A frame is asked once, when it closes, in both formats.
- **V9** fixed. A count past what a number holds exactly is refused with size `null`, as the contract has it for a size not measured.
- **V10** fixed. Notes, comments and boxes that stand in no other are named first, then deletions, then the kinds the old reader did not know. *Cost:* ` #2` is no longer always the later in the text.
- **V11** fixed. The first drawing wins, by the member's name.
- **V12** fixed. A shape by its name is an anchor to its slide and number; a bookmark in a header or master to that unit, `null` where it has none.
- **V13** fixed. A link to a member is `intra`, from where the link stands, and the file is not listed a second time. A relative address naming no member stays `deferred`.
- **V14** fixed with V3.
- **V15** fixed. An applet is `external`, type `applet`; `meta:auto-reload` is `external`, type `auto-reload`; a `Dialogs/` member is `macros`, not read.
- **V16** open: no `UnitKind` or `UnreadCode` fits, and Word and decks share it (question 1 above).
- **V17** fixed. A manifest over `structural_part_bytes` is `links-unread`, `over-limit`, before it is inflated.
- **V18** fixed. Every name kept is counted in characters; namespace prefixes once they pass the length of one tag.
- **V19** fixed for these formats: `Places` trims a name before `PartPlaces` sees it. The spine still compares names untrimmed for the others.
- **V20** fixed. An inserted text holds the words of boxes and notes within it, and never a comment's, as the old reader had it and as a deletion's text does. One expectation gained the note's line.
- **V21** fixed. The cases named have tests, but for `structural_part_bytes` of `styles.xml`, which holds text and is under `streamed_text_bytes`.
- **V22** open, for a fold: question 2 above.

**Changes others must make.** *Spine:* `PartPlaces.place` compares trimmed names. *Coordinator, `found/formats/CLAUDE.md`:* a comment or deletion in a header or master is named by it (`Standard (header, comment)`), and in an OpenDocument text the kinds first cited keep the plain name. *Unit T:* `readMeta` and `encrypted` now take the manifest, and `activeOf` takes lists.
