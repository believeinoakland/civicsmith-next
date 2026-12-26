# w6-acquisition: all four parts are written, tested and pushed (claude/w6-acquisition, 710525471); it lands with claude/w6-family
Rests on origin/main, claude/w6-text and claude/w6-interpretation, merged in. No pull request is open.
**Done.** Parts 1 to 3: the ground, the start, `text-reading`, the order of work; the workers, large PDFs, pictures; reading again, transcription, items. Part 4: `textOf`, `textStatesOf`; the calibrations (`calibrating.ts`, `measuring.ts`) with `text-calibration`; `restingOnWorse`; the log's repair reader; the forgetter (`forgetting.ts`); `acquisitionRebuild` (`rebuilding.ts`, with a kind of work `left`: a landing of pages that a copy left open, which is given up). Every item is bound; `src/later.ts` is gone.
**Tests:** `pnpm check packages/intake/acquisition` passed (24 s, all); biome is clean. New: standing.test.ts (6 cases: the walk of a text's states, an end that can't be written, a request over altered bytes, a copy put back, an expunging) and calibrating.test.ts (4). Not walked: "its reader refuses the file whole after pieces landed" and `no_capture`, which intake/text's own cases cover beneath.
**Contract changes:** none, bindings alone. **Must act:** none. The key list is what the canon says; no citation is stale. No code was added, so edge/words' tests were not run.
**For claude/w6-family** (docs/engineering/slices/port/owed/w6-acquisition.md has it all): `ACQUISITION_PACKAGE` in `WithholdingStart.forgetters`; readings and rebuild after those of the other two; words for six more acts and reads, their refusals and `TextRepair`.
**Raised:** the flaw n8ktw71e9 on found/reading (page boxes of the first range alone). Doesn't wait.
## Notices, all of the split and asking nothing of the code (close by the landing's number)
n0zwtcdgs n16wwxr31 n1n934d00 n1vx0023r n3cx6qkb4 n3fb9sseh n5k92fahz n736zarn5 n7zyr13hm n9k6705yy na52qc09t ngg835nez nh24jx2ad nh6w8rn87 njvvn30w9 nkcfmkmbt nnhw9c918 nqekvn6rt nt0sv4cvt nt7g2rpeq nvye54je8 nw7cv1jk9 nyt1p95n2 nz97qgqbb nzg5cefm2. n3k6yxaec is met by intake/interpretation. ndm92jdry: met by the declaration (what waits never leaves). nr3kac6vw: interpretation's. nnht6tt7j: met here for `MeasurementMalformed` (part 4).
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
24. Since when an engine is owed a measurement is worked out at each reading, never kept; `text-calibration` keeps only until when it has looked. It costs one wake an engine at each due date, which writes that alone.
25. An engine whose version another's measurement overtook is owed one since that was recorded; turned to another version, since that act; given another probe alone, as before.
26. A signal due before it was given counts from when it was given. Its `probeBy` is told as sent.
27. How two measurements stand (`Drift`) goes by their letters alone, and only by one probe and one meaning of the figures; two versions of an engine are compared.
28. Any `regrade` but `null` or `false` is refused; a signal is refused for a letter or scores of any value, `null` too.
29. The inputs and the scores hold 250,000 characters each, else `arguments_malformed`: both stand in one row of 2 MB.
30. `restingOnWorse` is ordered by a digest of the calibration and the document, so that a position is the same at every call and tells no count; a list by name is the screen's to make. All that rests is read for each page.
31. What a lost reading rested on goes in a copy put back with each document's first coming into use, not in the rebuild, which has no caller's sight to ask by.
32. The log is told the first reason a text could be read better; `textOf` tells them all.
## Gaps in the contract, left as they are
- `RereadCost.pages` is a number, and of a document refused whole nobody may know it: it says 0, and `about` goes by its bytes. *Recommended:* `null` where it isn't known.
## Possible question for Bob (whoever lands raises it on `153d8a`, unless one stands there)
- *Context:* once an engine's measuring is on, a measurement falls due every thirty days, or sooner by a signal. `153d8a` says that this is marked owed "and says so". `calibrations` says it to whoever looks; no item tells anybody. *Options:* (a) only where calibrations are listed: no cost, but it is missed by a team that doesn't look; (b) a To-do for the team, addressed to nobody: one more kind of item in the contract, the catalog and the words, and one more thing in every feed; (c) an item to whoever turned the measuring on: as (b), and lost once they leave. *Chosen, and recommended:* (a), as the contract stands; nothing is refused or read otherwise for an overdue measurement. Do you agree, Bob?
## By accident
`canon notices` printed names of files and declarations of main's acquisition (its "cited at" lines). Nothing was opened, by any part.
