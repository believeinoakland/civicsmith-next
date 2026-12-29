# br-people-1: hidden words on a page marked by eye (findings-5, D)
## Shape
`RedactOptions.bySight`: indexes of the places somebody marked by eye. `slice/renditions` coverDocument gives `byHand` of standingAt.
On a PDF page where such a place meets a picture, or lies on no letter that shows (words drawn as curves, too), src/pdf/sight.ts goes through the page once, before it is rewritten, noting letters and paintings in order. Each letter is seen, not seen, or can't be told. Not seen: goes from the file. Can't be told: no copy (`letters_unseen`; the whole page can be covered). Left out is told as `hidden_words`.
Weighed and dropped:
- All text of the page goes: simplest, but takes stamps, page numbers and the report round a photo, which the member sees.
- Every letter not proved visible goes: the same loss for white on a gradient and the like. Refusing instead loses nothing in silence.
- Only mode 3 and beneath a picture (as proposed): leaves white ink, clear ink, clips, off page, layers, boxes drawn over.
## Ways of not showing, and what becomes of each
Gone: mode 3 and 7; alpha near 0; under 1 point; off the page; clipped away (form boxes too); beneath an opaque picture, filled box or thick line, or an annotation's drawing; colour of its ground; layer off; glyph without outline (TrueType, Type3); annotations hidden, off the page or of no size. Forms are walked in place, so all holds inside them.
ActualText, Alt, E: were already taken out of a changed page's content and structure tree. Mended: a form whose resources alone held such words kept them.
Refused: light ink on a picture, letters beneath a partly clear picture or irregular shape, inks not known, soft masks, odd blends, clip by letters; hidden letters in an annotation that shows.
## Not told
Dark letters on an equally dark part of a picture; Type 1/CFF glyphs without outline; a font whose map names other letters than it draws. Office files: their hidden words are read as the document's, to be found by words (2b). Pictures alone, texts, web pages: nothing alike.
Hidden words that go are not looked for elsewhere in the file (nor were those under a mark by eye before).
## Proof
provePdf asks the written copy the same: none may be left, nor an annotation shown nowhere.
## Tests
found/redaction test/pdf.test.ts, last two; slice/renditions covering.cases.ts, "a name covered by eye on a scan...".
Words also changed: edge/words letters_unseen; case-document "hidden words that may repeat what is covered".
## Check
One `pnpm check` of the 14 packages: 215 tasks, 81 held as passed, 133 ran and passed, one failed: slice/success-records#test, 4 cases, each "Durable Object storage operation exceeded timeout ... overloaded", with memory at 90-99% of its limit. No assertion failed. Not run again; ci runs it.
