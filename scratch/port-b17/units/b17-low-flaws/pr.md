## found/formats-pdf: what `Q` gives back (closes nq48rw1h9)

- `Q` gives back all that `q` saved of how text is shown: the font and its size, the spacing of letters and of words, the width, the leading, and the place on the page. Only the place was given back, so words read on in another font came out letter by letter.
- In the same place, two of its kind: a font that a graphics state names (`gs` with `/Font`) is the font now, where it was passed over and the text read on in the one before; and a form gives back no state saved outside it, nor leaves one of its own (one `Q` too many in a form took the page's, and moved all that followed).
- Text shown after `Q` where no font had been set before `q` is `no-current-font`, as the format has it, and no longer read by a font that isn't in force.
- A font written where a page, a form or a graphics state names it, and not as an object of its own, is kept by its own dictionary: it was kept by its name, so that a later page that wrote another font of the same name was read by the first one's letters.
- A saved state weighs 256 bytes toward the page's ceiling instead of 128, since it holds more: some 98,000 may stand open at once.
- The rendering mode and the rise aren't read here, before as after. The walk for pictures keeps the place alone, which is all it uses.

**What it means for a covered copy (item 1264).** Nothing covered before is uncovered. What is covered is decided by `found/redaction`'s own walk (`src/pdf/content.ts`), which gave back the whole state already, and which this doesn't touch. This reader is asked by the copy in three places. (1) `saidBy` and `proveText` hold the words of the pages that weren't changed, original against copy, both by one reader. (2) `proveReading` asks what lies in each covered area; the letters now stand where a program draws them, so that a letter wrongly placed no longer refuses a copy or passes for one that lies elsewhere. The walk's own proof stands before it, unchanged. (3) `findInPdf` gets words in their order. So an answer may change from refused to given only where every letter was out of the areas by the walk's own proof.

Tests: `test/saved-state.test.ts` and `test/written-fonts.test.ts` (new, each by itself), then the packages formats-pdf, reading and redaction once each. The other users of the reader run in ci.
