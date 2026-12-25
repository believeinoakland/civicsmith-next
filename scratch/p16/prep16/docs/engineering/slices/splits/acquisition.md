# `intake/acquisition` split (177 KB, branch `claude/p10-acquire`)

> **Written anew, not moved** (item 530, 24 December 2026). The three pieces are written from their contracts, and nobody who writes them opens the branch's code or `main`'s. So the source figures below say how large that code is, not what is moved, and what is said of today's files and calls is for whoever writes the contracts. The order, and where each piece is cut next: [`ORDER.md`](ORDER.md).

> **The contracts are in [`contracts/`](contracts/)** (561). That bytes were altered is `intake/file-safety`'s to say, and not `text`'s; the one slot also answers the order of work; `NothingReads` and `TextLookStands` stand in `text`: see [`w6-acquisition-contracts.md`](../port/owed/w6-acquisition-contracts.md). How the pieces are started until their code lands, and how a test's world starts all three: [`w6-starts.md`](../port/owed/w6-starts.md).

**In short**
- Yes, it can be cut: three packages of about 74, 69 and 64 KB. None passes 75 KB. Two pieces would have to be about 95 KB each, cut where no fact divides.
- `intake/text` keeps what was read. `intake/interpretation` says what it means and what of it was asked for. `intake/acquisition` does the reading.
- They use each other downward only. One small new slot is needed.
- An earlier study found that "reading doesn't divide". It looked for seams between sections. This seam is between the text as it is kept and the work that produces it, and today's code already lies mostly that way.
- **Worst cost:** the landing. Every piece of a reading is written by `acquisition` into `text`, and the last piece into `interpretation` too. That is private code today and becomes about 9 KB of new promises that must be exact.
- Source is 220, 304 and 295 KB. Whether a job can write that much without compaction is not known.

## The pieces

| Piece | What it holds | Contract KB | Source KB now | Asks of the others |
|---|---|---|---|---|
| `intake/text` | A document's current reading and its past ones; its units, pages, lines, pictures and tries at them; what was not read; what stands beside the text; its chain; whether the reading held is landing or ended; whether its bytes were found altered; the index and the listener that follow it | 55.7 assigned + 3.8 head + 5 binding + 9 new = **74** | 220 | nothing |
| `intake/interpretation` | What the reader of a document's kind found, and the words names are found by; parts interpreted and for whom; proposals; readings members state; the comparison of two captures | 55.4 + 4.1 + 5.5 + 4 new = **69** | 304 | `text`: 10 types, and the text at a place |
| `intake/acquisition` | The work: what waits, its claims and tries; the saved ladder; requests to read again; transcription by a model; how faithful each engine is; what members are told of a reading | 58.5 (the present binding included) + 4.3 + 1 new = **64** | 295 | `text`: 11 types and the landing; `interpretation`: the reader of a kind |

"Assigned" is measured from the contract. "Head" is worked out by script from the names used. "Binding" and "new" are estimates. Source is today's files by their main subject.

## What crosses

By script, over the types that items name: `interpretation` takes 10 names from `text` (`AcquisitionPage`, `DocumentProfile`, `NoText`, `PlaceFinding`, `PlaceOutside`, `PlaceRefused`, `ReadingUnderWay`, `TextComplete`, `TextLookBound`, `TextWaiting`); `acquisition` takes 11 from `text` and 1 from `interpretation` (`ViewReader`). The only name that points upward is the handle, `Acquiring`; each piece has its own.

New promises:
- **`text`, for whoever lands (about 9 KB):** begin a body; land a batch of units, pages, lines, pictures and what is beside; end a reading, or give it up; put pictures' words; whether a landing may still write; what a body that is to take another's place may do (today's one table of page states); how a page stands and by whom what it lacks can be read; mark the bytes as altered and as sound again; forget. The index and the listener are called inside these, so that nobody can land and forget them.
- **`text`, for whoever asks:** whether a document is in use, and its text landing or ended; the units at a place, their chain and cap; how much of a place was read.
- **`interpretation`, for `acquisition` (about 4 KB):** judge what kind a document is; read it as its kind, before the commit; land what was found, in the commit; what follows once a reading or a picture ended; what goes when bytes were altered; whether its readers are newer.
- **The one new slot:** `interpretation` asks whether the program that proposes a table has a live calibration. That fact is above it, in `acquisition`, which fills the slot. Until then a proposed table is refused as `table_engine_unmeasured`, which is today's answer for an engine nobody measured.

`text` is told at startup whether this copy has an OCR worker, since a picture's `askable` says so.

## Acts that touch two pieces, and how each stays one act

| Act | Writes in | How it stays one |
|---|---|---|
| A piece of a reading lands | `text`, `acquisition` (its row of work), the index | `acquisition` opens the transaction, asks `text` whether it may still write, lands, and moves its row |
| A reading ends | `text`, `interpretation`, `acquisition`, `slice/content`'s listener, the document's hash in `capture` | the kind's reader runs before the commit; then one transaction calls `text`, `interpretation` and `capture`. So names never lag behind the text |
| A picture's words land | `text`, `acquisition`; `interpretation` looks again at agendas | the same |
| Bytes found altered | all three | `acquisition` opens it and calls down |
| A document proves to be a register's file | all three | the same |
| `acceptReading`, of names or of parts | `interpretation` alone | one package |
| `readAgain`, `transcribePages` | `acquisition` alone; the cost is worked out from what `text` answers | one package |
| `recordCalibration` | `acquisition` alone | which readings rest on a calibration is kept there, written as each lands |
| A document is removed | all three | each gives its own forgetter to `intake/withholding`; all are called in the one transaction |

## Facts with one holder

- `text`: which reading is current; what each unit is and where; what text is missing, anywhere; whether text is a machine's; the chain and the cap at a place; whether a document is in use here.
- `interpretation`: what a document names, and whether its kind's reader was given all the text; how a part stands and for which reasons; what is proposed, taken up, set aside, stated or withdrawn. `documentsNaming` searches both what was read and what members stated, and both are here.
- `acquisition`: why a document waits, how far a reading has come and what holds it up; who asked for a reading; which calibration is live, and which readings rest on a worse one.
- `textOf` and `textStatesOf` put the first and the third together, so they stand in `acquisition`, the top piece. What kind a document is judged to be is worked out by `interpretation` and kept with its reading in `text`.

## Who uses it today, and which piece each will use

Items used on `main` (text / interpretation / acquisition), by the canon's record of uses, tests included:

- `slice/find` 12/8/11: the index, `unitsHeld`, `readingsAfter` and `passageText` in `text`; `documentsNaming` in `interpretation`; `textStatesOf` in `acquisition`.
- `slice/content` 10/1/8: `citedFacts`, `passageText`, the listener in `text`; `interpretCited` in `interpretation`.
- `slice/following` 5/3/5 (`kindsTold` and `compareCaptures` in `interpretation`), `slice/operations` 5/3/5, `slice/inquiry` 5/4/5, `slice/registers` 3/2/5, `slice/contradiction` 3/3/5.
- `slice/docket`, `slice/import`, `slice/case-drafts`, `slice/steps` 2/2/4 each, `slice/standing` 1/1/4: mostly the start of their test worlds.
- `slice/projects` 0/2/0 (the words of a purpose); `slice/assistant` 0/0/2 (the transcriber); `slice/case-preparation` 0/0/1; `ui/document` 1/0/0; `ui/find` imports the package but no named item is recorded.
- `app/plane` 2/2/8 and `edge/words` 11/10/11 bind all three.

## Order of building

After the four pieces of `intake/capture` and the change of imports in `intake/file-safety`: `text`, `interpretation`, `acquisition`. Until the third stands, nothing reads a file, so the first two are built and tested on text that a test lands through `text`'s own promises. `intake/inbox` and `intake/sources` share nothing with these three and may be built beside them. The three families together make no cycle (the order is in `capture.md`).

## What is not known

- Whether 304 and 295 KB of source can be written in one job each without compaction. If `interpretation` can't, proposals and stated readings part first (48 KB of source, 19 KB of contract), at the price of one more package that `documentsNaming` must ask. If `acquisition` can't, calibration parts first (27 KB of source, 11 KB of contract) and can then stand lowest, which also ends the slot.
- The size of the landing promises is an estimate, and the least certain figure here. At 9 KB `text` stands at 74.
- The seam was checked by the imports of today's files. Of about 60 files, some 15 of `text` or `interpretation` call the queue or the requests today, among them `landing`, `bytes`, `standing/held` and `standing/shown`; in the new pieces those calls go the other way. No function was traced beyond its imports.
- Today one consumer, `text-asked`, takes both readings again and parts. It becomes two, so the order between a part and a rereading that wait at the same time is no longer one order.

## Questions for Bob

None. What members see stays the same.

## Every item, by piece

By script: 206 items in the contract, 206 assigned, none missing, none twice. Sizes are bytes with their comments. The items of the present binding are counted with the piece named; every other piece writes a binding of its own.


### `intake/text` (70 items)

- **binding** (1347): RegistrationRefused, TextLookBound, ACQUISITION_PAGE_MAX, AcquisitionPage
- **where a document's text stands** (6801): TextComplete, ReadingAsked, ReadingId, DocumentProfile, ChainShown, NoChain, ReadingHeld
- **what was not read** (15288): UnreadItem, TextNotRead, TextWaiting, NoText, unreadOf, PictureUnread, PictureShown, picturesOf, PictureTry, pictureTriesOf, PageShown, pagesOf, ReadingPast, readingsOf
- **reading the text** (8240): UnitNumber, ReadKind, UnitShown, ASSISTANT_READS, PlaceMalformed, PlaceOutside, PlaceRefused, PlaceFinding, readText, unitsNamed, linesOf
- **what a document holds beside its text** (4217): BesideItem, besideText
- **reading again** (871): NoOcrWorker, PictureAbsent, PictureNotReadable, ReadingUnderWay
- **for what cites a document** (7812): CitedFacts, citedFacts, PassageOver, PlaceNotText, PassageText, passageText, PassagePart, passageParts, textReader
- **the slots that follow a reading** (10920): UnitIndexed, TextIndex, TextIndexRegistered, registerTextIndex, ReadingReplaced, UnitsPosition, UnitsHeld, unitsHeld, RegisterFiles, RegisterFilesRegistered, registerRegisterFiles, ReadingChanged, ReadingListener, ReadingListenerRegistered, registerReadingListener, AcquisitionFeedPosition, readingsAfter, forgetText, captureAsked

### `intake/interpretation` (67 items)

- **binding** (489): ViewReader
- **the choice: what is always read, and what only when asked** (3161): AlwaysRead, InterpretKind, WHAT_IS_READ
- **where a document's text stands** (2870): KindTold, KindUntold, kindsTold
- **what a document says** (8555): Named, ContentUnread, contentOf, contentRead, DocumentNaming, documentsNaming
- **interpreting a part** (16229): PART_ASK_ID, InterpretStands, InterpretedFor, InterpretedPart, interpretedParts, openPart, interpretPart, interpretCited, PartProposed, PurposeWordsReader, PurposeWordsRegistered, registerPurposeWords, WordsUnreadable, proposedParts, PartNotInterpreted, NotCells, CellsUnreadable, CellShown, cellsIn
- **readings a machine proposes, and readings members state** (18763): NameStated, TableCellStated, ReadingContent, PartsToInterpret, ReadingProposal, ReadingWork, READING_WORK, askForReading, NAMES_MAX, TABLE_CELLS_MAX, CLEANED_MAX, PARTS_MAX, NamesRefused, ContentRefused, ProgramMisstated, NameGrade, proposeReading, ReadingProposed, openReadingProposals, ReadingUptake, StatedReadingId, Stands, StatedReading, ReadingTaken, ProposalUnknown, acceptReading, declineReading, stateReading, StatedUnknown, StatedWithdrawn, withdrawStated, statedReadings
- **two captures of one address** (5049): ChangeShown, AddressesDiffer, compareCaptures

### `intake/acquisition` (69 items)

- **binding** (14490): ACQUISITION_PACKAGE, ACQUISITION_READINGS, acquisitionRebuild, Acquiring, AcquisitionStart, startAcquisition, TextRepair, TextLookDetail, TextLookStands, STEP_TRIES
- **where a document's text stands** (9048): Progress, NothingReads, Stalled, TextState, Again, TextShown, textOf, textStatesOf
- **reading again** (9751): RereadWhat, CostSeen, RereadAsked, REREAD_DOCUMENTS_MAX, DocumentsMalformed, RereadCost, NothingUnread, PageAbsent, PageNotAPicture, PicturesMalformed, PictureIsPage, CostChanged, RereadRefused, rereadCost, readAgain
- **a page transcribed by a model** (7088): TranscriptionAsk, PagePicture, Transcriber, TranscriberRegistered, registerTranscriber, NoTranscriber, PageHasText, ProjectNotJoined, transcriptionCost, transcribePages
- **the slots that follow a reading** (954): Serves, WorkOrder, WorkOrderRegistered, registerWorkOrder
- **how faithful an engine is** (11347): CALIBRATION_ID, CalibrationId, Drift, Calibration, PROBE_CADENCE_DAYS, CalibratedEngine, calibrations, liveCalibration, MeasurementMalformed, LetterMalformed, MeasurementMisdated, CannotRegrade, recordCalibration, measureEngine, EngineUnmeasured, SignalNotMeasurement, signalEngine, RestsOnWorse, restingOnWorse
- **what members are told** (2754): ReadingItemCode, CalibrationItemCode, ACQUISITION_ITEMS
