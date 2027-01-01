# Left by br-line-of-page

**No test was run.** Types and biome are clean in every package touched, in app/plane, dist/bundler and slice/norm-answers too; key lists are right; main isn't merged in.

**To run** (after main and money are in), new files first by `once`, each read line by line against the code:
1. found/formats-pdf `test/line-places.test.ts`
2. fleet/pdf-worker `test/line-places.test.ts` (older cases changed: three in `worker.cases.ts` compare pages without `lines`)
3. found/reading `test/line-places.test.ts`
4. intake/text `test/workers/lines.cases.ts` (named in `test/text.test.ts`)
5. slice/content `test/workers/lines.cases.ts` (named in `test/content.test.ts`); two older cases contradicted and were given a rectangle that cuts through the first line (`surviving.cases.ts`, `passages.cases.ts`)
6. ui/document `test/lines.test.ts`; then edge/words.
Due besides: intake/acquisition (`src/pdf.ts` changed), intake/interpretation (`src/given.ts`), app/plane (`src/in-text.ts`). No new case holds those three changes: each is a line or two that hands on or joins. Older cases with a `rect` were read in all packages above; no others contradict.

**The edge/words list** of `say.test.ts` holds the sentences of items and refusals alone; the two new ones with a placeholder ("Part of page {page}", "Choose: {words}") are a screen's, for which there is no list. Nothing to add.

**Notices.** `nmp7rp071`: item 5 and the part of F12 are met; its other items stand, so it stays open (ids-final.txt is empty). Row 12 is met. `n1w2k56g9` (D29) can now be built in ui/find. `n4shwp5br`: the choice in ui/document is met; Find's theme filter remains.

**Known and not mended here:**
- Text turned by a quarter whose lines begin at one height is one line of text already (`baselineOf` of formats-pdf goes by height alone), so such a page offers no line. Mending it changes the words that are read: a unit of its own, if wanted.
- Of a part that is some lines, intake/interpretation says that it names what its page names (`isOnPage`, `src/running.ts`), as it did for any rectangle. A connection's grade doesn't rest on it: a mention at the page is "can't be placed" for a part.
- slice/case-checks `src/cited.ts:161` and slice/question-reading `words-cited.ts:29` join a passage's parts by a blank line, lines too. The words are the same, and the checker passes over spacing; only the look is looser. Changing it makes those two suites due.
- A page of more than 400 lines: the lines after the 400th can't be chosen on the screen, which says so.
- `lines_of` is asked with the page's words, not at a press, since selecting has to answer at once: one look more for each page of a PDF.
- While a PDF's reading is under way as this is installed, its stored state is of the older form (`reading-state/9`), and that reading begins anew, as after every such change.

**fleet/pdf-worker** goes out with the next version of that program, as its contract says: an older one leaves the field out, and its pages then have no lines. Nothing names a version to change here.
