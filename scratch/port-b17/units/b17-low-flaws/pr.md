## A form's fields on a covered PDF, and what `Q` gives back (closes najfz6f92 and nq48rw1h9)

### found/redaction: words that a reader's program draws itself (najfz6f92)

- A field's value, a list's choices, a button's caption and a note without a drawing are drawn by the reader's own program, in the font they name. A covered copy had cut that font down, or left it out, so they lost letters, and nobody was told. Now they stay whole: where their font was cut, or isn't in the copy, and doesn't show every letter of them by what is left, they are given a font that every reader carries, as near to theirs as those are. The copy says so (`fonts`).
- Their letters are **not** counted among those that the font still shows, nor drawn by us from it, as the notice proposed: a font mostly holds only the letters its file used, so whether it could show "Zebra" would tell whether the covered name had a Z. What decides is the value and what is left on the pages, so two originals that differ in the covered words alone give the same copy. A case holds it.
- A value in letters or signs that no such font surely shows (Greek; a check box's sign whose font went) refuses the copy (`font_tells`), but not where nobody sees the field. The sentence a member reads says that cause too: "The letters the file brings along would tell what was covered, or a form's field or a note can't be shown without them."
- A font that shares its program or its map with one that was cut is cut too. It was left whole where nothing was covered in it, and so still held the letters that went in the other.
- Of what else tells the letters that went, found by the second reader and mended, each with a case of two originals that differ in the covered word alone:
  - Fonts that share the list of their letters' names or widths, as pdfTeX writes one for all fonts of an encoding: the font that lost nothing still named the letters that went in the other. It keeps there only its own. One that shares a cut font's glyphs, widths by glyph or map to glyphs is cut with it.
  - The six letters before a cut font's name are written anew: some programs reckon them from the letters that the font had, so a guess at the covered word could be tried by them.
  - A covered field or note was not counted in its fonts: a letter shown only there stayed in the font. Now it counts as any covered text, also where a program draws it.
  - A composite font's own map from codes to glyphs is cut to the codes left; the copy is refused where that map rests on another, or where a cut font set from top to bottom states heights by letter.
- A font written where it is used, whose every letter was covered, is left out and no longer refuses the copy.
- A caption or a value in Wingdings and its like counts as signs: it refuses the copy instead of showing letters in their place.
- The notice's other part, the sentence on cells of other workbooks, already says XLSX alone.
- After a `Q` within a text, where the format has none, the copy states where the pen stands, since programs differ on whether it goes back.

One old case of `test/pdf.test.ts` names another font for its form: its field now rightly gets a plain one in the font that was cut.

### found/formats-pdf: what `Q` gives back (nq48rw1h9)

- `Q` gives back all that `q` saved of how text is shown: the font and its size, the spacing of letters and of words, the width, the leading, and the place on the page. Only the place was given back, so words read on in another font came out letter by letter.
- In the same place, two of its kind: a font that a graphics state names (`gs` with `/Font`) is the font now, where it was passed over and the text read on in the one before; and a form gives back no state saved outside it, nor leaves one of its own (one `Q` too many in a form took the page's, and moved all that followed).
- Text shown after `Q` where no font had been set before `q` is `no-current-font`, as the format has it, and no longer read by a font that isn't in force.
- A font written where a page, a form or a graphics state names it, and not as an object of its own, is kept by its own dictionary: it was kept by its name, so that a later page that wrote another font of the same name was read by the first one's letters.
- A saved state weighs 256 bytes toward the page's ceiling instead of 128, since it holds more: some 98,000 may stand open at once.
- The rendering mode and the rise aren't read here, before as after. The walk for pictures keeps the place alone, which is all it uses.

**What it means for a covered copy (item 1264).** Nothing covered before is uncovered. What is covered is decided by `found/redaction`'s own walk (`src/pdf/content.ts`), which gave back the whole state already, and which this doesn't touch. This reader is asked by the copy in three places. (1) `saidBy` and `proveText` hold the words of the pages that weren't changed, original against copy, both by one reader. (2) `proveReading` asks what lies in each covered area; the letters now stand where a program draws them, so that a letter wrongly placed no longer refuses a copy or passes for one that lies elsewhere. The walk's own proof stands before it, unchanged. (3) `findInPdf` gets words in their order. So an answer may change from refused to given only where every letter was out of the areas by the walk's own proof.

Tests: `test/saved-state.test.ts` and `test/written-fonts.test.ts` (new, each by itself), then the packages formats-pdf, reading and redaction once each. The other users of the reader run in ci.

For `found/redaction`: `test/pdf-fields.test.ts` and `test/pdf-shared-fonts.test.ts` (new, each by itself first), then the packages redaction and edge/words once each. `app/plane` and `slice/renditions`, which use `redactFile`, run in ci: none of their files has a form or a note drawn by a program.
