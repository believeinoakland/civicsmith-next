# w6-acquisition, for the description of `claude/w6-family`

## What it does

`intake/acquisition` reads captured documents once each is released for use. It drives the ladder of `found/reading` over this program's readers and the workers, lands each piece in `intake/text`, and has what the reader of the document's kind finds landed in `intake/interpretation`. It says where a text stands, how far a reading has come and what holds it up. It reads again, reads a picture beside a text, or has a page transcribed by a model, only when a member asks and has seen the cost. It keeps how faithful each engine was measured to be, and tells members how a reading they asked for ended. Its code is written from the contract; every item is bound. `src/state.ts` says which states a reading goes through and which place answers each fact.

## How it was checked

- `pnpm check packages/intake/acquisition` passed (56 s) on the code as it stands; biome is clean. No other package was tested.
- Two blind readings gave 20 findings; each is fixed, but for two halves that the contract itself answers: a rest lost to the storage is no `TextRepair`, which is for want of a reader; and an item about a document out of use is left out meanwhile, since such a document gives nothing of its text.
- The key list matches the canon. `canon merged --dry-run` leaves no change of this package for which who must act is unstated.
- No case covers: `unread` after a second version of the program gained a reader; why a register's file or a first reading ended otherwise, in the log (pictures and a request that can't begin have cases); that the content hash is stated on the document (how it is worked out has a case, in plain Node). A file refused whole after pieces landed, and `no_capture`, are cases of `intake/text`.

## Contract changes

`contract.ts` is 68,760 bytes. The page is `docs/engineering/slices/port/owed/w6-acquisition.md`; its "Must act" holds these:

- `RereadCost`: `pages` and `ocrPages` may be `null`, since nobody knows how many pages a document refused whole has. **Must act:** `ui/document`, whose `src/mending.ts` shows `all.pages`: for `null` it is to say that nobody knows. By reading, it type-checks as it is; that wasn't run. `slice/find` and `slice/content` read only `seen` of a cost: none.
- `MeasurementMalformed`: states the bound of 250,000 characters for inputs and scores, and tells `size` and `bound`. **Must act:** none; the words are owed by `edge/words`, on the page.
- `MeasurementMisdated`: tells `latest` or `earliest`, the instant. **Must act:** none; words as above.

## For `claude/w6-family` to do, all on the page

- `ACQUISITION_PACKAGE` stands in `WithholdingStart.forgetters`; `startAcquisition` after `startInterpretation`; `ACQUISITION_READINGS` and `acquisitionRebuild` after those of the other two; `items` bound with `ACQUISITION_ITEMS`.
- Words for the acts, the reads, the refusals, the codes of `Stalled` and `TextRepair`; for the facts `document`, `latest` and `earliest`; for `no-ocr-worker` as an attempt's code; and for pages nobody knows the number of.

## Technical decisions, as the text of a §6 item

**How `intake/acquisition` reads, waits and measures** (25 December 2026, a session, under Bob's delegation, items 208, 243 and 494; none of it Bob's words; for items 525, 528, 529 and 530). (1) The ladder's state is saved before every landing, so no engine is asked again whatever dies. *Tradeoff:* each piece is written twice. (2) A claim lasts 20 minutes, the waits between tries are 2 and 15, and a run takes up no step after 20 seconds. *Tradeoff:* a reading whose run died waits up to 20 minutes. (3) A run that throws is a try, `program_failed`, and not the consumer's failure. *Tradeoff:* the scheduler's report names no defect here. (4) Requests go in turns, a page or a picture each. *Reading:* what serves an objective goes first only among those not begun or equal in turn. *Tradeoff:* a PDF is opened again at each turn. (5) What was waited for in vain through one step is asked once for each later step, without a wait, until it answers. *Tradeoff:* a short early outage may leave later pages owed, to be read when a member asks. (6) A cost shown is sealed for the member who saw it, without its seconds; a transcription's holds for one request. (7) An engine whose version another's measurement overtook is owed one since that was recorded. (8) An overdue measurement is told only where calibrations are listed (`q8vg3sxr5`).

The rest, each with its tradeoff:

- The queue is ranked whole at each run: exact, at a cost that grows with a backlog. While nothing can be landed, neither feed is read.
- A landing that fails three times gives the reading up with what landed; a member can ask for the rest.
- A range on which the PDF worker was ended is tried next by halves, a page alone three times: more calls, and no other page's text lost.
- Once a PDF can't be opened here, that reading goes a page at a time to its end; a page that can't be cut out goes to the PDF worker. That a PDF opened is written once a reading.
- While file safety judges the bytes, it is asked again every 5 minutes.
- A text's digest is over the document's own words, a line feed between units; a table's over each sheet's name and rows; none without a word.
- A capture that Google Drive converted begins its chain with `convert` by `google-drive`, without a letter.
- The frontier's channel `held` is made from the record's own feed, so it knows what is held out of use too.
- How long a reading takes is told by averages of all this copy ever read: a faster worker shows slowly.
- A model is given 16 MB of pictures a call, and a picture file at 2,400 pixels at most: a step of more is several calls, and pages that another version answered are dropped, as the contract says.
- `unread` of a document refused whole reads it whole only where its file wasn't given, or this copy now has the reader it lacked, a PDF worker for an encrypted one included.
- A page with its own text is refused as `page_not_a_picture`. A request for pictures is told as stopped short where any gave no words.
- Since when a measurement is owed is worked out at each reading. A signal due before it was given counts from when it was given, and its `probeBy` is told as sent.
- `Drift` goes by the letters alone, and only by one probe and one meaning of the figures; two versions of an engine are compared.
- Any `regrade` but `null` or `false` is refused, and a signal with a letter or scores of any value, `null` too.
- `restingOnWorse` is ordered by a digest, so that a position tells no count; all that rests is read for each page.
- In a copy put back, what a lost reading rested on goes with each document's first coming into use.
- The log is told the first reason a text could be read better; `textOf` tells them all.

## Known faults

None of this package's own. Three flaws of `found/reading` stand open beneath it, all raised by this wave, and none can be mended here:

- `n8ktw71e9` (`FinishedReading`), met here alone: of a PDF read a page at a time, the page boxes of the first range alone are kept, so a rectangle outside a later page is told as `undetermined` and isn't refused.
- `nwb4c9mzn` (`PageRecord`): a page an engine gave no text for doesn't name the engine, so an attempt that ended in nothing names none.
- `n71k0pxpy` (`ReadingPiece`): a PDF's links, attached files and properties aren't handed on.

## Left open

- `RereadCost.about` of a document refused whole goes by its bytes, without the pages the OCR worker may be asked for. Left, since it is worded "about", and `ocrPages` says that nobody knows them.
- The starts, the words and the screen named above.
- Nobody meets `registration_refused`, `work_order_registered`, `work_lost` or `transcriber_registered`.

**Question for Bob, decided by the recommendation and raised:** `q8vg3sxr5`, on `153d8a`: who is told that an engine's measurement is overdue. Chosen: only whoever looks at the calibrations. It holds nothing up.

## Notices

**Met,** each read, to close by the pull request's number. On `intake/acquisition`:

- `ndm92jdry` (`j69h1r`): a source's tables travel locked in a complete copy, and without rows in a reduced one. The declaration keeps to it: no table here says who a source is, and what is waiting never leaves.
- `nvye54je8` (`ptkff5`, this package's own entry), of the fold that divided the packages, asking nothing of the code: the contract and `CLAUDE.md` say the same as the entry.
- Of the same fold, an `implements` link alone changed: `n0zwtcdgs` (`xjdx5a`), `n16wwxr31` (`dr9exe`), `n1n934d00` (`cjsybp`), `n1vx0023r` (`63h1kb`), `n3cx6qkb4` (`rvqh7x`), `n3fb9sseh` (`da01nk`), `n5k92fahz` (`syd3dk`), `n736zarn5` (`6y61z2`), `n7zyr13hm` (`edrfst`), `n9k6705yy` (`vxxwb2`), `na52qc09t` (`hptb16`), `ngg835nez` (`mt8r1v`), `nh24jx2ad` (`dwprqp`), `nh6w8rn87` (`c25vbg`), `njvvn30w9` (`a6w5vr`), `nkcfmkmbt` (`1q6wfe`), `nnhw9c918` (`ex1kd2`), `nqekvn6rt` (`m1s26h`), `nt0sv4cvt` (`xycnc7`), `nt7g2rpeq` (`6x5p7p`), `nw7cv1jk9` (`0r6ytc`), `nyt1p95n2` (`npj4vz`), `nz97qgqbb` (`ve4433`), `nzg5cefm2` (`602wa6`).
- `nnht6tt7j`: `MeasurementMalformed` tells `field`, `size` and `bound`. This package's part; it closes with those of `intake/text` and `intake/interpretation`.
- `n3k6yxaec` and `nr3kac6vw` are met by `intake/interpretation`, and described there.

**Left,** which `canon notices --below intake/acquisition` counts in the way of the landing: `n8ktw71e9`, `nwb4c9mzn` and `n71k0pxpy`, on `found/reading`, to mend there first.
