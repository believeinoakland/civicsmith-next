# w6-acquisition: nothing is left; all four parts are pushed (710525471). account.md beside this has everything.

The world (test/workers/world.ts): `standing(document, who)` is `textOf`; `calibrate(letter, probe, more)` is `recordCalibration`; `putBack()` leaves what a team's copy put back would hold and runs the three rebuilds; `meanwhile.changes` hooks the reading listener. t.sh runs one case (F=<file>).

# w6-acquisition: parts 1 to 3 of 4 are written, tested and pushed (branch claude/w6-acquisition, worktree /home/user/w6-acquisition)

origin/main, claude/w6-text and claude/w6-interpretation are merged in (both pieces beneath are written whole; no item called is `later`). Merged again by part 2, up to fd5294103 and 853006532. Read first: the head of src/state.ts (who answers each fact; the tables of states of all four parts) and "How it is built" of the package's CLAUDE.md.
Bound: `startAcquisition`, `registerWorkOrder`, the declaration, `STEP_TRIES` and the like. All else in contract.ts is still `later`.
Tests: test/reading.test.ts, test/workers/reading.cases.ts (15 cases, "can land no further" among them, 23 s, all passed). t.sh beside this runs one case: `t.sh "<words of its name>"` (F=<file> for another cases file).
The world (test/workers/world.ts): `world(state, env, { reads, afterwards })`; `w.meanwhile` {reads, indexes, judges, isScanned} hooks what happens in the midst; `lost`, `threats`, `alter`, `mend`, `spoil` (the saved state reads no more), `rowsOf(table)`, `found(document)`. `afterwards: cut` starts a second program over the same storage, as after the platform ended one.

## Part 2 (workers) is written, tested and pushed
- src/workers.ts: `askOcr` (a page or a picture), the PDF worker, `judge` (a worker's word on the bytes, by `judgeBytes`). Only `askTranscriber` there is `later`: part 3's; it answers `Given` (stepping.ts).
- src/pdf.ts: a PDF whole, from a copy without pictures, or a page at a time (`Beside.pdf`). src/waiting.ts: what a run does about a step that gave nothing (`over`, `isWaitedOut`, `silentAfter`, `tryLater`, `stand`). src/beginning.ts: `begin`, `conversionOf`, `stopShort` moved out of drive.ts.
- src/pictures.ts: a row `pictures`, one picture a run. `wants` of its row is `picturesWanted(places)`, the places as `picturesStand` gives them.
- `text-asked` is registered (turns.ts, `askedConsumer`), and asks anew after each turn what is due, by `turned`.
- Tests: workers.test.ts (9 cases, 22 s), pictures.test.ts (4, 9 s), all passed; reading.test.ts passed again. test/workers/workers.ts has the stand-ins `pdfStandIn`, `ocrStandIn`; `world(state, env, { ...pdf, ...ocr })`.
## Part 3 (what members ask, and are told) is written, tested and pushed
- planning.ts, asking.ts, transcribing.ts, transcriber.ts, page-pictures.ts, pace.ts, items.ts, positions.ts; `readAgain` and the rest are bound. Every case ran (asking.test.ts, 10 cases, about 60 s; the other three files passed again).
- **standing.ts has the whole of `textOf` and `textStatesOf`** (`standingOf(state, ctx, documents)`, up to 200): bind them to it, `textOf` for the assistant too.
- repairs.ts has `better`, all but one reason: a document refused for want of a reader (`no-reader`), or whose rest was left unread for one, that this program now has. `kindReadersNewer` alone is asked for `readers_newer`.
- drift.ts has `driftOf`, `foundWorse`, `restingOn`, `hasWorse`: use them for `recordCalibration`, `restingOnWorse` and the log's reader of repairs, and judge it nowhere else. `CALIBRATION` is added to by `append` of kernel/store. Both item producers are registered.
- positions.ts: `positionAt`, `orderAfter`, for each list by its name. `actRefused`, `lookRefused`, `reasonOf` in asking.ts. `provide` in start.ts, parsers in declare.ts.
- The world: `askAgain(who, documents, reason)`, `itemsFor(who)`; `standing` and `calibrate` reach into src: put `textOf` and `recordCalibration` in their place. `pdfOf(…, { isPlain: true })` paints a picture that decodes.
- What the pages of an OCR worker rest on (`restPages`) is now seen through the item `engine_worse` alone.
## Part 4
- `Stalled` = `stalled` with the later of `next_at` and `claimed_until`; with `landingReady` not true it is that code and `next: null`, and then documents in use may have NO row: `waiting` since `useOf(...).since`. `about`: from `paced_at`, `paced_read`, `moved`, `progress_*`; null while stalled.
- Repair reader, forgetter (`registerDocumentForgetter`; until then an expunging throws in this world), `acquisitionRebuild`: KEPT never travels, so both feeds are read from their start: that alone makes a row for each document of which nothing is read, but none for one that is `landing` (`howHeld`), which `begin` would meet with `reading_under_way` and throw.
- `calibrationFor`, `liveRow` (calibrations.ts) answer the ladder; `liveCalibration` is `liveRow` shaped. `RESTS` counts where `reading` is the one told. ACQUISITION_READINGS makes itself from TABLES.
- The walk of the tables of states: what reading.cases.ts leaves out: nothing at an end that can't be written for a day; `beginAnew` of a request.

## Contract changes: none (bindings alone, part 3's too). Must act: none.
## Raised by part 2: the flaw n8ktw71e9 on found/reading `FinishedReading` (page boxes of the first range alone). Doesn't wait.
## Notices, all of the split and asking nothing of the code (close by the landing's number)
n0zwtcdgs n16wwxr31 n1n934d00 n1vx0023r n3cx6qkb4 n3fb9sseh n5k92fahz n736zarn5 n7zyr13hm n9k6705yy na52qc09t ngg835nez nh24jx2ad nh6w8rn87 njvvn30w9 nkcfmkmbt nnhw9c918 nqekvn6rt nt0sv4cvt nt7g2rpeq nvye54je8 nw7cv1jk9 nyt1p95n2 nz97qgqbb nzg5cefm2. n3k6yxaec is met by intake/interpretation. ndm92jdry: met by the declaration (what waits never leaves). nr3kac6vw: interpretation's. nnht6tt7j: `MeasurementMalformed` is part 4's.
## Decisions, each with its tradeoff
1. The ladder's state is saved before every landing, a small one too: each piece is written twice, and no engine is asked again whatever dies.
2. A claim lasts 20 minutes; waits are 2 and 15 minutes; a run takes up no step after 20 seconds. A reading that died waits up to 20 minutes.
3. The queue is ranked whole at each run, `serves` asked of every row due: exact, at a cost that grows with a backlog.
4. A run that throws is a try (`program_failed`), not the consumer's failure: the scheduler's report names no defect here.
5. A landing that fails three times gives the reading up with what landed: a broken index costs the rest of a text, and a member can ask again.
6. The digest of a text is over the document's own words, a line feed between units; of a table over each sheet's name and rows. A document without a word gets none.
7. A capture that Google Drive converted begins its chain with `convert` by `google-drive`, without a letter.
8. While nothing can be landed neither feed is read.
9. The frontier's `held` channel is made from the record's own feed, so it knows also what is held out of use.
10. A range on which the PDF worker was ended isn't tried again itself: the ladder's halves are its next try, and a page alone is tried three times. A cut that would have passed costs more calls, no text.
11. A worker, or the files' storage, waited for in vain through one step is asked once for each step after it in that reading, without a wait, until it gives: a short outage early on may leave later pages owed.
12. Once a PDF can't be opened here, that reading goes a page at a time to its end. A page that can't be cut out is marked `page-unreadable`, so that the PDF worker is asked for it.
13. That a PDF opened is written once a reading, before its pages are read: one small commit, by which an opening that ends the program is told from a page that does.
14. While file safety judges the bytes it is asked again every 5 minutes.
15. A request for pictures is told as stopped short where any gave no words, a photograph without text too (`ReadingItemCode`: "gave nothing").
16. A cost shown is sealed for the member who saw it, without its seconds: another member's can't be given back; a transcription's estimate is part of it, so one that moved between asks for a look anew.
17. A request lets others go first after each page asked of an engine, and only where another waits; a whole reading after each piece: a PDF is then opened again at each turn.
18. How long is told by averages of all this copy ever read, never forgotten: a faster worker shows slowly.
19. A model is given 16 MB of pictures a call; a step of more is several calls, and pages of another version among them are dropped, as the contract says.
20. A picture file goes to a model at 2,400 pixels at most; a PDF's page as it was scanned.
21. `unread` of a document refused whole reads it whole only where its file was not given, or it is encrypted and there is a PDF worker now; else `nothing_unread`, and `whole` is still there.
22. A page with its own text is `page_not_a_picture`, never `page_has_text`, though the second's words name it too.
23. An item of a reading is left out while its document is out of use, but where it stopped short.
## Gaps in the contract, left as they are
- `RereadCost.pages` is a number, and of a document refused whole nobody may know it: it says 0, and `about` goes by its bytes. *Recommended:* `null` where it isn't known.
## Possible questions for Bob: none so far.
## By accident: `canon notices` printed names of files and declarations of main's acquisition (its "cited at" lines); nothing was opened.

## Landing, 25 December
Nothing was left to commit. description.md is written; the question is raised as q8vg3sxr5 on 153d8a. Lands with claude/w6-family.
