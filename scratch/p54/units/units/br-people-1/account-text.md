# br-people-1: the text of a covered copy, account of the one who took the cause away
Commits of mine, read by nobody else: 825e5ceec and 8e22fc7ab.
- What decides: `renditions/src/copy-text.ts` reads the finished copy's file (after cleaning) by the readers of found/formats and formats-pdf, the same by which found/redaction reads back. found/redaction's contract is untouched. Kept in the new table `covered_text`, by document and the file's digest, once for good; `by_hand` of `covered` is dropped by a migration.
- The original is read beside it for the places alone: `fitted` (rows by number, runs by `recut`, a mark in a gap by `markedAtGaps`). A wrong guess there can put a mark or a seam wrong, never a word that isn't in the file.
- Out: `soughtIn`, `runningOn`, `short`, `withheldIn`, `mayHold*`, `cellsOf`, `ToCover.found`, `CoveredCopy.of`, `textCopy` by two marks, the chart rule. Back as on main: case-checks' three callers, renditions' copies.ts.
- Of eb2b7679c: kept are the envelope filter (now in `unitsIn`), the reading in `placesKey`, `lookedAt` in case-evidence (read; right; still without a test).
- What stays from the original (`withOtherReadings`): a page that a machine read, or whose letters no font tells; only with nothing covered on it, and no covered letters in it.
- `untold`: an area marked by hand on a page that still shows a picture or unknown letters leaves the page out (a hidden layer may lie elsewhere than it shows).
- Copies from before have no text: `copy_unknown`. No case rests on one, since a look from before counts for nothing.
- `standingAt` tells by-hand from found by the place alone now: letters of a machine's number go with a page on which something was marked where nothing was found.
- Changed on purpose: "Elm Street, Oakland" in one cell: Oakland was in the text and never in the file. Its table isn't carried now (beneath.cases.ts).
- One old test went ("a page read otherwise, by one letter"), with `recover` of the test's support: letters decide no text any more.
Checked against the leaks: with the original read in the copy's place, and the reading out of `placesKey`, the leaks' tests and all 12 formats failed.
