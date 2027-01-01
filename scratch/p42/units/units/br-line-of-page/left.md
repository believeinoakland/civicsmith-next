# Left by br-line-of-page

**No test was run.** Types and biome are clean in every package touched, in app/plane, dist/bundler and slice/norm-answers too; key lists are right; main isn't merged in.

**To run** (after main and money are in), new files first by `once`, each read line by line against the code:
1. found/formats-pdf `test/line-places.test.ts`
2. fleet/pdf-worker `test/line-places.test.ts` (older cases changed: three in `worker.cases.ts` compare pages without `lines`)
3. found/reading `test/line-places.test.ts`
4. intake/text `test/workers/lines.cases.ts` (named in `test/text.test.ts`)
5. slice/content `test/workers/lines.cases.ts` (named in `test/content.test.ts`); two older cases contradicted and were given a rectangle that cuts through the first line (`surviving.cases.ts`, `passages.cases.ts`)
6. ui/document `test/lines.test.ts` and `test/told.test.ts` (new: cells of a CSV file, a question reopened); then edge/words.
Due besides: intake/acquisition (`src/pdf.ts` changed), intake/interpretation (`src/given.ts`), app/plane (`src/in-text.ts`). No new case holds those three changes: each is a line or two that hands on or joins. Older cases with a `rect` were read in all packages above; no others contradict.

**The edge/words list** of `say.test.ts` holds the sentences of items and refusals alone; the two new ones with a placeholder ("Part of page {page}", "Choose: {words}") are a screen's, for which there is no list. Nothing to add.

**Notices.** `nmp7rp071` and `npb8npjm0` are met whole, with what br-walk-keeping did (this branch holds it); they stand in ids-final.txt. Row 12 is met. `n1w2k56g9` (D29) can now be built in ui/find. `n4shwp5br` stays open for one point alone: Find's theme filter, ui/find `src/find.ts:303`, offers `{ id, name }` of `themes.value.items` without `test`; to do: the test after the name, as `finder` of ui/document `src/picking.ts` has it (`says`).

**Known and not mended here:**
- Text turned by a quarter whose lines begin at one height is one line of text already (`baselineOf` of formats-pdf goes by height alone), so such a page offers no line. Mending it changes the words that are read: a unit of its own, if wanted.
- Of a part that is some lines, intake/interpretation says that it names what its page names (`isOnPage`, `src/running.ts`), as it did for any rectangle. A connection's grade doesn't rest on it: a mention at the page is "can't be placed" for a part.
- slice/case-checks `src/cited.ts:161` and slice/question-reading `words-cited.ts:29` join a passage's parts by a blank line, lines too. The words are the same, and the checker passes over spacing; only the look is looser. Changing it makes those two suites due.
- A page of more than 400 lines: the lines after the 400th can't be chosen on the screen, which says so.
- `lines_of` is asked with the page's words, not at a press, since selecting has to answer at once: one look more for each page of a PDF.
- While a PDF's reading is under way as this is installed, its stored state is of the older form (`reading-state/9`), and that reading begins anew, as after every such change.

**fleet/pdf-worker** goes out with the next version of that program, as its contract says: an older one leaves the field out, and its pages then have no lines. Nothing names a version to change here.

## Added by the first reader (1 January)
- Mended: 44103e98a8 (app/plane `dayReader`: a day cut by a line's end was told as lacking in the lines marked; now `null` where the page gives it. No case: the reader needs a whole text keeping, and the two functions under it have theirs). dcea9ce00d ("Reading the document again may change that" was said of scans too, where it can't; now only where the reading gave no line).
- Other screens say a place by its `ref`, so a passage of a CSV file is still "csv!A1:C3" there: ui/subjects `src/parts.ts:613`, `choosing.ts:181,228`, `timeline-page.ts:375`, `timeline-lanes.ts:487`, `timeline-forms.ts:149`, `due-date.ts:920`, `person-says.ts:233,302`; ui/matter `src/plan-dates.ts:53`; ui/case `src/review-file.ts:225`. ui/published names the sheet "csv" too (`src/rules.ts:116-121`). Mended at the root instead: found/formats `src/rows/delimited.ts:49`, whose name is part of every address cited, so not without a decision.
- Of a contradiction's question with more than 200 acts, whether it was reopened is told to stand on the question's page.

## Scans, built after the first reader (1 January, 7fad1e661d and de03d98ce8; read by nobody else)
No test was run; types and biome are clean. Some 210 lines of code; no suite due that the list above doesn't name.
- **New cases, by `once` first:** found/formats-pdf `test/picture-places.test.ts`, found/reading `test/picture-lines.test.ts`. Extended: intake/text `lines.cases.ts` (a scanned page), intake/acquisition `workers.cases.ts` (where the scan's line lands, in the first case).
- **Older cases:** none contradicts. The made OCR workers of slice/content, slice/find, slice/renditions and slice/norm-answers give `image: {}`, so their lines stay on the picture. found/reading `machine-pictures.test.ts` holds the state to 260 characters a page; the new field adds 5 to each row there, which fits: reckoned by hand from the rows' fields, 246.1 before and 251.1 now, of 260. A real scan's place takes some 60 to 80 more, which are taken from the rectangles' room since the second reader.
- **Several pictures on a page, one painted twice, marks drawn beside it:** fleet/ocr-worker refuses such a page already, so it has no lines at all.
- **Where a picture may be hidden or covered** (the second reader, 1 January): told as not known, so the page is marked whole: on a layer (`/OC`), under a soft mask or a mask, seen through (`ca`), painted over later, or under an annotation that shows something of its own (a stamp, a typed note, a form's field). Highlights and links leave the lines. What it costs: a scan with a stamp laid over any of it offers no line at all; and in a PDF read page by page (too large to be held), a scanned page with any annotation, a link too, offers none, since a page is cut without them.
- **A page read before** keeps its lines on the picture, so it is marked whole until it is read again. The screen doesn't offer that as a way to the lines: it can't tell such a page from one whose lines can't be placed, and reading a scan again costs.
- **The case checker and the packages that show a rectangle** need no change: the place is one of the page's own space, as of any line.
- **`OcrLine`'s comment** makes no suite due: the record leaves comments out (tools/build-cache/README.md, item 470; `src/uncommented.ts`).
- **A workbook whose own sheet is called "csv"** is told without its sheet too (ui/document `src/parts.ts`, `NO_SHEET`). Not mended: a place has the sheet and the cells alone, the same for both kinds of file, so it can't be told there.
- **Undecoded text beside a picture** now counts as text of the page's own: such a page's lines stay on the picture (found/reading `openPicture`).
