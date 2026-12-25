# w6-acquisition: part 1 of 4 is written, tested and pushed (branch claude/w6-acquisition, worktree /home/user/w6-acquisition)

origin/main, claude/w6-text and claude/w6-interpretation are merged in (both pieces beneath are written whole; no item called is `later`). Read first: the head of src/state.ts (who answers each fact; the tables of states of all four parts) and "How it is built" of the package's CLAUDE.md.
Bound: `startAcquisition`, `registerWorkOrder`, the declaration, `STEP_TRIES` and the like. All else in contract.ts is still `later`.
Tests: test/reading.test.ts, test/workers/reading.cases.ts (15 cases, "can land no further" among them, 23 s, all passed). t.sh beside this runs one case: `t.sh "<words of its name>"` (F=<file> for another cases file).
The world (test/workers/world.ts): `world(state, env, { reads, afterwards })`; `w.meanwhile` {reads, indexes, judges, isScanned} hooks what happens in the midst; `lost`, `threats`, `alter`, `mend`, `spoil` (the saved state reads no more), `rowsOf(table)`, `found(document)`. `afterwards: cut` starts a second program over the same storage, as after the platform ended one. No worker is stood in for yet: `pdf` and `ocr` are null, startText's `ocr: false`; make them parameters.

## Part 2 (workers)
- src/workers.ts: `workersOf` says which are there; `askWorker` is `later`: it answers `Given` (stepping.ts): `gave`, `failed` (a StepFailed; `again: true` stalls, and after the third try is stated by drive.ts), `stands`, or `judge` (the instant of a worker's word). drive.ts `pass` throws on `judge`: put there `judgeBytes`, `WORK.judged_since`, stalled `under_way`, tries - 1; `altered` is `clearAltered` of following.ts.
- A PDF over `boundOf("pdf", "bytes")` is NOT intercepted yet: `OpenFile` (stepping.ts) would have it read whole. The step `format`, too, goes through it.
- `Beside.checked` becomes `digestChecked` of the piece and is reset after it lands; nothing sets it yet. The pages a worker gave rest on calibrations by `restPages`, untested till now.
- Encrypted PDFs, and the pictures (table in state.ts); `logReading` takes `pictures`.
## Part 3 (what members ask)
- `text-asked`: `doWork(state, ctx, "asked")` and `nextWork`/`dueWork` in turns.ts take it already; register it in start.ts. A row with `asked_by` is its own; `turned` orders what had the least read first.
- `begin` in drive.ts makes the purposes `ocr-pages` and `transcribe-pages` from `wants` (a list of pages); `pictures` has no ladder and must be branched off before `drive`. `sent`, `project`, `account` of WORK are laid out and unused. A transcription whose state is lost ends by `end(…, null)`.
- A document refused whole and asked again: `beginBody` in the member's act, then row `whole`; reads as `first`.
- `TOLD` is written at every end (telling.ts); `member` null means whoever brought the document in. Items: say how it stands by asking, not by the row. The forgetter must take TOLD too (it has `document`).
- `PACE` (seconds told beforehand) is laid out, and nothing writes it.
## Part 4
- `Stalled` = `stalled` with the later of `next_at` and `claimed_until`; with `landingReady` not true it is that code and `next: null`, and then documents in use may have NO row: `waiting` since `useOf(...).since`. `about`: from `paced_at`, `paced_read`, `moved`, `progress_*`; null while stalled.
- Repair reader, item producers, forgetter (`registerDocumentForgetter`; until then an expunging throws in this world), `acquisitionRebuild`: KEPT never travels, so both feeds are read from their start: that alone makes a row for each document of which nothing is read, but none for one that is `landing` (`howHeld`), which `begin` would meet with `reading_under_way` and throw.
- `calibrationFor`, `liveRow` (calibrations.ts) answer the ladder; `liveCalibration` is `liveRow` shaped. `RESTS` counts where `reading` is the one told. ACQUISITION_READINGS makes itself from TABLES.
- The walk of the tables of states: what reading.cases.ts leaves out: nothing at an end that can't be written for a day; `beginAnew` of a request.

## Contract changes: none (bindings alone). Must act: none.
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
## Possible questions for Bob: none so far.
## By accident: `canon notices` printed names of files and declarations of main's acquisition (its "cited at" lines); nothing was opened.
