# The covered copy of a list of people: edited, or written anew?
Read in the code of claude/br-people-1 (a816c74f7) and claude/br-people-2b (a716afa24), and in the canon. Nothing was run. Sizes are estimates.

## Recommendation
**Write it anew, as a last step after the editing, and only where `listed_person` (later `person_fact` too) is covered.** 1208 lands as it stands; the step is a unit of its own, after 2b and before the first case.

`redactFile` makes and proves its copy as today, but that copy stays in the team as a working file. What leaves is made of only two things: **a drawing** of the working file's pages, and **the words our own readers read in it**. A width in a font, a glyph number, a spelling mark, a box in the markup or an id is neither, so it can't get in, known to us or not.

Drawing the *edited* file, not the original with areas painted over it, matters: the letters are gone before anything is drawn. So the drawing needs no alignment with the areas, a JPEG keeps no ringing of them, and all of the finding, the refusals and the proof still serve.

**What the platform has.** The Worker can't draw a page: pdf.js in `fleet/pdf-worker` gives text alone, and `found/images` decodes scans but draws no letters. **`fleet/file-scanner` can.** Its container (`container/renderer.mts`: LibreOffice, Poppler) already turns a PDF, Word, OpenDocument text or slide file into a new PDF of one JPEG a page, "holding nothing else of it", at 150 dpi, up to 500 pages and 32 MiB. `found/formats` has `writeSpreadsheet`, which writes a minimal workbook from values.

## By kind
| Kind | (a) Edited: what still tells | (b) Anew: how | What a reader loses |
|---|---|---|---|
| PDF with letters | Operators, fonts, structure: no end in sight | Working file drawn, with an unseen layer of its words, by `pdftotext -bbox`, places rounded | Sharp enlarging, links, bookmarks, form fields; a larger file |
| Scanned PDF | The same, and hidden layers | The same; no words on a page marked by eye, as the copy's text has it now | Some sharpness (200 dpi rather than 150) |
| Word, OpenDocument text, slides | Styles, runs, ids, drawings | The same, by the renderer's `office` route | Editing, comments; lines may break elsewhere |
| Workbook | Styles, widths, names, filters, caches | Values at the same addresses, by `writeSpreadsheet` | Formulas, number formats, colours, charts, notes |
| CSV | Little: quotes, blanks | Fields written by one rule | Nothing that says anything |
| Web page | What the allow list of `page.ts` keeps: ids, links, drawings | Plain page of our own: headings, paragraphs, tables | Its look, links, pictures |
| Text, JSON, XML | The words themselves | Stays edited | – |
| Picture | Nothing known: `coverAreas` already writes a fresh file | Stays | – |
| Mail | No copy is made (`kind_not_redacted`) | Not opened by this | – |

**By nature, in every shape:** a row's place in a sorted list, totals beside it, and on a PDF's page a column's width and the gap before words that stay (`followed` of 2b). In Word files and slides the gap goes, since the mark has one length.

**One flaw found, which neither shape cures by itself.** Where a name is found *by its words* on a PDF's page, the black box is as wide as its letters, to a hundredth of a point (`linesAt` and `areaOf` in `pdf/find.ts`, `black` in `pdf/redact.ts`). The box thus tells the width that the sixth reading's mend took out, also where nothing follows. In 1208 names are marked by hand only; **2b finds them by words, so 2b must widen the box**: to steps of half an inch, or to the next letter that stays. It is no notice yet; the coordinator tells 2b.

## The three ways
- **(a) As it is.** Of the seven readings the first three found leaks mostly in the copy's *text*, whose one cause is gone; the fourth stopped halfway. The traces in the *file* are from the last three: one, one, then nine at once, as readers came to look there: rising, not falling. `src/` is some 14,000 lines in 41 files, and a reader has to know what each format *may* keep.
- **(b) For every covered copy.** It would take the look, links and formulas from any document with one telephone number in it. `vdyj3p` wants documents whole but for what is covered, and there the traces matter less.
- **(c) The mixture, recommended.** A list is where names of a known set can be tried, and where a fact about a person hangs on it.

**What of 1208 stays: all.** The kinds, the look, the sayings, `copy-text.ts` and `covered_text` are untouched. The mends of traces (`recode`, `font-cut`, `office-telling`, `settle`) go on serving home addresses and the copies that members redact themselves (`app/plane/outside.ts`), but no longer carry the safety of a list. `sight.ts` stays needed: it keeps unseen words out of what is read. **Of 2b all stays**, `followed` too.

## The unit
1. `fleet/file-scanner`: an op beside `safeView` that draws a covered copy: crop box, 200 dpi, runs of pages, the layer of words. Some 200 lines. `safeView` and its canon (`3yfz11`: never cited) are left alone.
2. A new pure package, `found/plain-copies`: workbook, CSV and web page from what was read. Some 300 lines.
3. `slice/renditions` `covering.ts`: the working file is named, handed over and cleared; the result is read back, and no covered words may stand in it, by the search that `redactFile` was asked for. Some 200 lines. No drawing means no copy, to be tried again; never the edited file in its place.
4. Words: `leftOut` gains that it is a drawing, or values alone; the published case says so.

No third-party package. Some 700 lines and their tests, about 250,000 tokens, and one blind reading of about 100,000. *Not settled:* how many pages fit at 200 dpi, since 32 MiB may hold only about a hundred; a long list then goes in several runs or at 150 dpi. Memory of the Worker is to be watched there.

**What a reader must read to be sure:** what goes into the drawing and what the writers may take. That is about 6 files and 1,000 lines: the renderer's op, the new package, `write.ts`, the step in `covering.ts`. The question is closed ("may this enter?"), not open ("what else might it keep?"). That the covered *letters* are gone still rests on `redactFile` and its proof (the fifth reading's D was a fault there, since mended by `sight.ts`), and the search in step 3 looks once more.

**Against going on as today:** each further reading and its mending is a worker of its own, up to the 500,000 tokens one may use, and may be followed by another. The unit costs less than one or two of those, and ends the row.

## Order
1. **1208:** one last reading, of the seventh's mends only (7537349e4, a816c74f7), for two things: are all covered letters gone, and does the file still open and look right? No hunt for more traces. Then it lands. Not in 1208: it would grow by a container and a package, and 2b is built on it.
2. **2b** goes on, with the wider box.
3. **This unit** after 2b, since both open `covering.ts`; its parts 1 and 2 can be built beside 2b. Then 3a and `material-trait` as planned.
4. The hold on the first case, and on review links with such a list, gains this unit. Copies made before it count for nothing.

## For Bob
How the published copy looks, and that a workbook's formulas go, is his: `question-shape.md`. The rest is technical. Nothing before step 3 waits for his answer.
