# sf-reading: two flaws of `found/reading` mended in one change of its contract

Branch `claude/sf-reading` (worktree /home/user/sf-reading), two commits, not pushed, no pull request. It was cut from main at 606 and main has not been merged in; main has since changed `edge/words` and other files, but nothing in found/reading, intake/acquisition or the two papers.

Checks: `pnpm check` on found/reading, intake/acquisition and edge/words passed (148 tasks, dependents' type checks included); Biome is clean; the 3 key lists match the canon. Only papers and the unit's page changed after that.

## Done
- Both flaws were confirmed in the code.
- (a) `nc94tqyb9`: new code `pdf-worker-failed`, owed. It is said of a page whose undecoded text the PDF worker was needed for, when that worker couldn't be reached, failed, refused the file, or left the page out of its answer (`refusal` "page-not-answered"). Tier 1's text stands meanwhile, as for `file-unavailable`.
  - What ends it: a range the worker was ended on is asked for by halves. A page with no text that ends it alone at every try is `reader-ended`, settled. A page over its bound stays `page-over-bound`, settled.
- (b) `ne0rqxjts`: a model's `ReadPart` has `cap`, `measuredBy` and `calibration`, each `null` with no calibration. The machine asks `CalibrationStep` once for each model and version that answered, before the text lands. A letter is never stronger than the conversion's.
- (c) The state's form is now `reading-state/7`: a state kept from before is refused as `state-unreadable`, so that reading begins again, as the contract says.
- (d) intake/acquisition: `isOwedWhole` (landing.ts) takes the new code, so such a page is asked for with the whole document and never as a picture. This also mends encrypted pages, which were offered to the OCR worker. Its calibration step needed no change. edge/words has the sentence.
- (d) `gaveLess` (finish.ts), a like flaw mended: a whole reading made again while the PDF worker failed would have replaced better text held. It now fails with `pdf-worker-failed` and the held one stands. No test covers this line, since tests were limited to found/reading.
- (e) Papers changed: intake-text.ts (`UnreadItem`); intake-acquisition.ts (`startAcquisition`, `transcribePages`). intake-interpretation.ts needed nothing.
- (f) Tests: one new for (b), in machine-reread; for (a), the test in machine-pages that held the old behaviour was rewritten. Others only follow the new code, the new fields or the new step.
- Read for the like and left: `readPicture` (an engine is measured on pages, so no letter), held chains (they keep the letters they have).

## Contract changes and users
- `PageUnread`: `pdf-worker-failed` added; `worker-failed` is now the OCR worker's alone. Users: edge/words and intake/acquisition, both changed here.
- `ReadPart`: the model's three fields. No other package uses it.
- Comments alone: `answerStep`, `StepFailed`, `Classifiable`, `CalibrationStep`, `CalibrationAnswer`, `TranscriberAnswer`, `composeChain`.
- Must act: none. `canon merged --dry-run` would raise no notice.

## Notices
- To close with the pull request's number: `nc94tqyb9`, `ne0rqxjts`, and `n98w20rpg` (r90enf reworded: with no floor measured there is none; the code already does so with `confidenceFloor` null).
- `canon notices --below` lists many more: those on intake/acquisition are left to wave 6, the rest are on packages it uses. None was taken here.

## Technical decisions
1. A code of its own, not a wider `worker-failed`: one code then names one worker, the words stay true, and the caller knows whether to ask for the picture or the whole document. Cost: one more code and sentence.
2. A final refusal of the file by the PDF worker (such as `document-unreadable`) is owed too, as `refused` is for the OCR worker: a later build may read it, and the machine can't tell it from a failure whose tries ran out. Cost: such a page stays listed until a member asks, and that read may fail the same way.
3. Halving only where the worker was ended, not where it is unreachable. Cost: tier 1 reads the halves again, and a page that ends the worker takes several steps to find.
4. A page with some text that ends the worker alone counts as read, its undecoded marks standing, as for `page-over-bound`.
5. `TranscriberAnswer` still names one model for all its pages: the slot in acquisition's paper does too, and w6-acquisition-contracts.md records it as a limit. Versions may differ between answers.

## For whoever comes after
- On main, acquisition's drive.ts takes a PDF worker that was ended for one that doesn't answer (`gaveUp`). So after a range of several pages ended it, the halves are not really tried and the pages stay owed; only a range of one page is settled as `reader-ended`. I left the code, which wave 6 replaces; its paper now says to tell the two apart by whether the worker still gives its version, and the unit's page says so.
- The first `pnpm check` failed one acquisition test, "a word-processing table's cells are read from its paragraphs" (`document_not_in_use`). It passed in the second run, before which only a citation comment in found/reading had changed. The cause is not proven. Acquisition's tests still have their own copy of the clock, which `nfbztdag1` is open for (fb-clock.md), so I raised no new notice.

## Questions for Bob
None.
