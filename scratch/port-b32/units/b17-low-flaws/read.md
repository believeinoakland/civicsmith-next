# 218305d88 (found/formats-pdf, nq48rw1h9), read 30 December 2026: SOUND, with two small mends

## The claim about covered copies (1264): true, checked in the code

- **What decides is `found/redaction`'s own walk** (`src/pdf/content.ts`), which shares no state with this reader. `q` pushes a copy of the whole `State` and `Q` puts it back: matrix, font, size, both spacings, width, leading, rise, mode, inks, clip and what the copy was last told. The text matrix is rightly not in it. A `Q` too many is dropped; a `q` left open is closed at the end; a form starts with a state of its own copied from outside and an empty stack, so it neither takes nor leaves one. The streams of a page are joined first, so a state runs from one to the next. `recode.ts` keeps the font by the same rule, and refuses a form that shows text before it names a font.
- **From refused to given:** both proofs by this reader (`proveText`, `proveReading`) stand after the walk's (`walkContent(check, ...)`, `proveLines`), which are untouched. So a copy newly given is one whose areas the walk found empty.
- **What the reader no longer reads** (text after `Q` with no font set before `q`) lies nowhere for a link, so `proveReading` alone would not refuse it (`positions-unknown`). The walk does before (`letters_unplaced` for any text without a font on a page with areas), so nothing goes by that way.
- **`stillShown` and what is found:** the walk's words and the reader's are looked through both, on every page. `findInPdf` adds to what the walk finds, and takes nothing away.
- **`slice/renditions`:** `copy-text.ts` reads the copy's own file, so says nothing that the file doesn't; `covering.ts` rests on `found/redaction`; `pictures.ts` and `copies.ts` use pictures and pages, not text. None decides by this reader what is covered.
- **Others** (`found/reading`, `intake/*`, `fleet/*`) take text, links or pages; none decides there what is covered.

## The state in this reader

Whole for what it reads. Rise and mode are not read, before as after, and are not needed for the words; the description says so. Nested, unbalanced both ways, in forms and across streams: right. The walk for pictures already kept a stack for each form.

## Findings

1. **MENDED. A font written where it is named was read by an earlier page's letters.** Fonts are kept for the whole document, and one that is no object of its own was kept by its name alone: `/F1` written in page 2 was read by the map of `/F1` written in page 1, silently. It is older than this commit, which put the fonts of graphics states into the same store by name (`gs:S`), with the same fault. Now each is kept by its own dictionary (`FontCache.keyOf`), and the tag for forms is gone. One new case, `test/written-fonts.test.ts`. Covering doesn't rest on it: the walk has a font by its object or by what it says.
2. **MENDED. An untrue comment** in `found/redaction` (`toldAgain`): "as Civicsmith's reader does". It says "as some do" now. The code stays, since other programs may read so.
3. **Noted, no fault.** `SAVED_WEIGHT` is 256 in the walk for pictures too, which holds a matrix alone: half as many open states as before, some 98,000. No file comes near it.
4. **Outside this unit, not mended, not proved.** `q` and `Q` within `BT ... ET` is not allowed by the format, and programs differ on whether the text's place goes back with it. Both of our walks say it doesn't (ISO 32000-1 9.4.1), and a copy keeps the letters after such a `Q` without telling their place anew (`show`, `isMoved`). In a program that puts it back they would stand elsewhere than the walk judged, in the original as in the copy. From memory of such programs, not tried. If wanted: have `Q` within a text set `isMoved`, so that the copy states the place; one line in `content.ts`. For the coordinator to decide whether a notice is raised.

pr.md: its claims hold; two lines on finding 1 added.
