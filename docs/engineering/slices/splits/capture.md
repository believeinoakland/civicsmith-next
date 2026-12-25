# `intake/capture` split (222 KB, branch `claude/p10-capture`)

> **Five pieces, not four:** `intake/captured-files` stands beneath `capture`, which passes on its types and `CAPTURE_LIMITS` for good. `intake/review` takes attestations too. The contracts are in [`contracts/`](contracts/), and they hold where this drawing says otherwise: its sizes, and which piece has which item. `captured-files` is built first, then the other four together, once their users have the new handles ([`ORDER.md`](ORDER.md), wave 4).

> **Written anew, not moved** (item 530, 24 December 2026). The five pieces are written from their contracts, and nobody who writes them opens the branch's code or `main`'s. So the source figures below say how large that code is, not what is moved, and what is said of today's files and code tells where a fact or a call lies, for whoever writes the contracts. The order, and where each piece is cut next: [`ORDER.md`](ORDER.md).

> **Mended on reading all the drawings together, 24 December 2026.** It was drawn against `intake/fetch` undivided. `capture` calls `intake/attestations` as it files (`oweAttestations`), `gathering` takes hand-overs from `intake/member-sign-ins`, and `withholding` calls `intake/attestations` to forget and to cut. `review` and `withholding` take from `kernel/passages` what stood in `kernel/record`. The 10 KB of new promises are 17 functions; by what such functions take in this contract today (1,034 bytes on average) they come to about 19, so `intake/capture` to about **84 KB**: two checkers.

**In short**
- Yes, it can be cut: five packages of 27, 88, 81, 64 and 61 KB, as measured on the contracts. No piece passes 100 KB; `capture` and `gathering` take two checkers.
- `intake/captured-files` keeps the bytes: each file, whole or in parts, its kind and limit, which document names it, and when it is cleared. `intake/capture` keeps the document and its arrivals. `intake/gathering` brings things in. `intake/review` reads and releases. `intake/withholding` limits, redacts and removes.
- They use each other downward only, in that order. One new slot is needed.
- **Worst cost:** about 10 KB of new promises in the lowest piece, above all the one act by which a file becomes a document, which is private code today and becomes a contract that five routes above rely on.
- Contract size is not the only size. `gathering` has about 345 KB of source and `capture` about 300 KB. Whether a job can write that much without compaction is not known.

## The pieces

| Piece | What it holds | Contract KB | Source KB now | Asks of the others |
|---|---|---|---|---|
| `intake/capture` | The document and what is stated of it (weighing, source status, purpose, who holds it); the files, and which document names which file; the arrivals and their names; the grade; the feeds | 60.6 assigned (its binding included) + 4.5 head + 10 new = **75** | 300 | nothing |
| `intake/gathering` | Requests and their life; uploads; a page's plan and parts; an archive and its entries; the routes for a pulled, an imported and a register's file | 56.6 + 4.5 + 5.5 binding + 2 new = **69** | 345 | `capture`: 22 types, and the acts below |
| `intake/review` | What is worked out of a held copy (digests, repeats, the page as it looked, links and verdicts, folders); set-asides; origin declarations; signed accounts; suggestions; the whole view of a document; release | 46.1 + 4.0 + 5.5 + 1.5 = **57** | 130 | `capture`; `gathering` for how whole a page or an archive is |
| `intake/withholding` | Redactions and flagged places; what was removed and who still holds it; the acts that limit, open and hand over; the cut of a paid address | 49.8 + 3.5 + 5.5 + 1.5 = **60** | 95 | all three below |

"Assigned" is measured from the contract. "Head" is worked out by script from the names each piece's items use. "Binding" and "new" are estimates. Source is today's files by their main subject, before anything is written twice.

## What crosses

By script, over the types that items name: `gathering` takes 22 names from `capture`; `review` 19 from `capture`; `withholding` 16 from `capture` and 2 from `gathering` (`UploadUnknown`, `UploadIncomplete`). Eight names point upward and are ended so:
- Five stand in the startup type alone (`LargeArchives`, `SystemOfAddress`, `KnownSystem`, `KnownDemand`, `Redactor`). Each moves to the startup type of the piece that uses it.
- `HeldDocument` names three redaction types. What a redacted copy says of itself (what was withheld, who made it, what it leaves out) is stated as the copy is filed, so it is kept with the copy's arrival in `capture` and typed there.

Today's code has upward calls that types don't show. They end so:
- **Filing writes a page's parts and an archive's rows.** `capture` declares one slot, *what follows a filing*. `gathering` fills it, joins the same transaction, and answers how whole the page is.
- **Filing asks who else holds the same bytes, in archives, pages and waiting copies.** `captured-files` keeps one index: this document names this file, as its capture, an entry, a part or a waiting copy. Every piece writes to it as it names a file. The same index says which files may be cleared, which today is worked out from the rows of each part.
- **A grade is lowered where a page's part came unprotected.** `gathering` tells `capture`, which keeps that on the document.
- **Whether an archive is the team's own copy, and ways that no arrival says,** go by arrivals alone, so that is worked out in `capture`.
- **Giving way to a redacted copy** is called by a route in today's `received.ts`; it belongs whole to `withholding`.

New promises `captured-files` must write: put, read and read back files for the four above it; name a file and let it go. `capture` (about 10 KB): file a document in an open transaction; judge beforehand whether it may be filed; the slot after a filing; a feed of documents judged anew; who holds a document, and to pass that on; limit and open; forget a document; cut the address of arrivals; mark that something changed. `gathering`: how whole a page is; an archive's files; take an upload; stop and cut requests; forget. `review`: forget; cut links and folders.

One present rule is reworded: the bytes leave by `rawFiles`, "given to `intake/file-safety` alone". The three siblings are then given them too, by a handle of their own, and must keep that rule themselves.

## Acts that touch two pieces, and how each stays one act

| Act | Writes in | How it stays one |
|---|---|---|
| Any filing of a page or an archive | `capture`, `gathering` | the slot after a filing, in the same transaction |
| A request that brings its document in | `gathering`, `capture` | `gathering` opens the transaction and calls the filing |
| `admitPulled` from the inbox | inbox, `gathering`, `capture` | the inbox's transaction is handed down, as today |
| `openToTeam`, `limitToProjects`, `handOver` | `capture` (holder, limits), `review` (links seen) | `withholding` opens it, judges all, and calls down. It keeps no row for these; it reads archives and redactions to know what goes with a document |
| `approveRedaction`, `giveWayToCopy` | `withholding`, `capture`, `gathering` | `withholding` opens it and calls the filing, then the removal |
| `redactDocument` with a member's own copy | `withholding`, `gathering` (the upload), `capture` | the same |
| `expungeDocument` | all four, `intake/attestations` (`forgetDocument`), and every package above that keeps something | `withholding` opens it, calls the three below by name and the others by today's `registerDocumentForgetter` |
| `cutPaidAddress` | `capture`, `gathering`, `review`, `intake/attestations` (its one door, `cutAddress`, which reaches the other two pieces of fetch), the log, provenance | called in the transaction of `intake/sources`; `withholding` calls each |
| A set-aside | `review`, `capture` (its feed) | `review` opens it and marks the change |

## Facts with one holder

- `capture`: what a file is and who names it; how a document came and who brought it; its names for arrivals, also after a removal; its grade; its weighing; how its source stands; who holds it now; what it was captured for.
- `gathering`: where a request stands; which parts a page lacks and why; which files an archive holds.
- `review`: whether a document repeats an earlier one, and so which is the newer version at an address; whether it is set aside; which held document a link leads to; its origin system.
- `withholding`: what was removed, on what ground, and what of it must still be told; which redaction made which copy; whether a document may be opened, with all that goes with it.
- `setAside` leaves `DocumentFacts`: `review` holds it. A search of the packages on `main` found none that reads it there.

## Who uses it today, and which piece each will use

Counted by the canon's record of uses on `main` (items used of each piece: capture / gathering / review / withholding). Tests are counted too, and lean on `gathering` to bring a document in.

- `intake/file-safety` 15/8/4/10: `rawFiles`, `filesArrived`, `useJudged`, `registerFileUse` in `capture`; `whoMayOpen` and the forgetters in `withholding`. It stands above `withholding`.
- `intake/sources` 37/10/1/12: see its own drawing. `intake/acquisition` 20/6/3/4.
- `slice/content` 17/8/3/7, `slice/docket` 18/6/4/5, `slice/following` 16/13/5/6, `slice/operations` 21/17/7/5, `slice/find` 12/8/4/4, `slice/inquiry` 11/6/3/5, `slice/registers` 10/7/4/8, `slice/import` 10/6/2/8.
- `slice/contradiction` 7/4/4/6, `slice/steps` 6/5/2/4, `slice/standing` 5/7/1/4, `slice/restore` 7/3/4/1, `slice/case-drafts` 6/3/1/5, `slice/case-preparation` 3/0/0/0, `slice/assistant` 1/2/0/0.
- One item, all in `capture`: `slice/action`, `slice/projects`, `slice/understanding`, `tool/browser-capture`.
- Screens: `ui/intake` 9/12/4/0, `ui/document` 2/0/1/0, `ui/entry` 1/2/0/0, `ui/find` 0/0/1/0. `app/plane` 8/0/5/5 and `edge/words` 12/11/11/7 use all pieces they bind.

## Order of building

First the users take the new handles ([`ORDER.md`](ORDER.md), wave 4). Then `captured-files`, by itself; then `capture`, `gathering`, `review` and `withholding`, which land together. After that the inbox and acquisition families go on side by side. The families together make no cycle: `fetch` → `member-sign-ins` → `attestations` → `captured-files` → `capture` → `gathering` → `review` → `withholding`, then on one side `inbox` → `sources`, and on the other `file-safety` → `text` → `interpretation` → `acquisition`. Nothing passes between the two sides. What goes back down is by the present slots (`registerFileUse`, `registerPaidReader`, `registerDocumentForgetter`).

## What is not known

- Whether `gathering` (345 KB of source) and `capture` (300 KB) can be written in one job each without compaction. If `gathering` can't, archives part first (`unpack`, `archives`, `large`: about 50 KB of source, 6 KB of contract), then uploads. `capture`'s files are out already (`captured-files`, about 44 KB); no further cut of it is drawn.
- The cycle check goes by type names and by the imports of today's files, each file given to one piece. A few files (`acts`, `held`, `received`, `items`, `consumers`) hold work of several pieces and must be read by hand to see which piece answers for what; no function was traced beyond its imports.

## Questions for Bob

None. No answer a member sees changes.

## Every item, by piece

By the drawing in four, before `captured-files` was cut out: which items went there, and what else changed, the contracts say. By script: 293 items in the contract, 293 assigned, none missing, none twice. Sizes are bytes with their comments. The items of the present binding are counted with the piece named; every other piece writes a binding of its own.


### `intake/capture` (88 items)

- **binding** (9236): CAPTURE_PACKAGE, CAPTURE_READINGS, Capturing, captureRebuild, CaptureStart, RegistrationRefused, startCapture
- **the information document** (4798): INFORMATION_ID, InformationId, INFORMATION, InformationState, Classification, Criticality, Weighing, WeighingHeld, Purpose, PurposeUnknown, WORDS_MAX, REASON_MAX, WordsMalformed, DocumentUnknown, HeldFrom, DocumentNotInUse
- **what a copy is worth** (6798): FETCHED_CEILING, RECEIVED_CEILING, ReceivedLetter, LetterMalformed, GradeBasis, GapToA, GradeNote, gradeOf
- **how a capture came out** (9691): AddressCutBack, PartNotHeld, Completeness, ARRIVAL_ID, ArrivalId, Captured, AlreadyHeld, SizedKind, OverLimit, FilesUnavailable, CaptureLimits, CAPTURE_LIMITS
- **requests to capture** (847): PositionMalformed, CAPTURE_PAGE_MAX, CapturePage, CaptureFeedPosition
- **a file a member brings** (1275): PublicNotLimited, LimitRefused, DigestMismatch, HeldOpenly
- **material another package brings** (1268): WaitingFiles, waitingFiles
- **what the record holds of a document** (8431): SourceStatus, DocumentFacts, documentFacts, documentsAt, factsChanged, broughtByMember, weighDocument, ObservationNoted, observationsOf, Transport, transportOf
- **a page's parts, and the page as it looked** (444): PageUnreadable
- **comparing two copies** (921): ContentHash, stateContentHash
- **what a member says of a document** (224): NotTheCapturer
- **redaction** (433): RemovalClass, NothingCaptured
- **expunging** (1503): HolderTold, holdersOf
- **for the packages above** (14630): registerFileUse, Arrived, arrivalsOf, arrivalsUntold, ArrivalNamed, arrivalNamed, FileArrived, filesArrived, useJudged, recordSourceStatus, PaidReader, PaidReaderRegistered, registerPaidReader, RawFiles, FileAbsent, rawFiles

### `intake/gathering` (70 items)

- **binding** (846): LargeArchives
- **how a capture came out** (5849): GoingOn, NotCapturedReason, BrowserStopped, CaptureStopped, CaptureUnfinished, FormatNotTaken, NotCaptured, CaptureOutcome
- **capturing an address** (8460): PageAs, MemberSignIn, RunSignIn, captureAddress, StandingOrder, captureUnder
- **requests to capture** (16839): CAPTURE_REQUEST_ID, CaptureRequestId, AskedBy, RequestState, CaptureRequest, RequestUnknown, askForCapture, RunMissing, requestCapture, captureRequests, RequestStanding, retryCaptureRequest, withdrawCaptureRequest, takeOverCaptureRequest, NamedRequestReaders, NamedRequestsRegistered, registerNamedRequests, RunReader, RunReaderRegistered, registerRunReader, requestsEnded, requestsUnder, requestsToPause
- **a file a member brings** (9967): Arrival, FileStated, UPLOAD_PART_BYTES, UploadId, UploadOpen, ArrivalMalformed, beginUpload, UploadUnknown, PartMalformed, putUploadPart, UploadIncomplete, finishUpload, openUploads, abandonUpload, recordUncaptured
- **material another package brings** (5416): Pulled, FileNotWaiting, admitPulled, admitImported, admitRegisterPart
- **a page's parts, and the page as it looked** (2699): PagePart, partsOf, PartUnknown, fileOnItsOwn
- **an archive's files** (5742): EntryState, ArchiveRefused, ArchiveWaits, ArchiveEntry, NotAnArchive, archiveEntries
- **what members are told** (506): CaptureEndedCode, RequestPausedCode

### `intake/review` (77 items)

- **binding** (693): SystemOfAddress, KnownSystem
- **what the record holds of a document** (8902): SetAside, HeldDocument, heldDocument, heldDocuments, stillWaiting, repeatsOf, AddressVersion, heldAt, newerDocuments
- **a page's parts, and the page as it looked** (2042): NotDerivedYet, NotAPage, PageOverBound, Companion, companionOf
- **comparing two copies** (2804): DocumentDigests, digestsOf
- **the links a page carries** (9183): LinkVerdict, VerdictBasis, VerdictGiven, Furniture, PageLink, linksOf, LinkUnknown, linkVerdicts, classifyLink, WatchedReader, WatchedReaderRegistered, registerWatchedReader, linkFrontier, adjacentFrontier
- **captures still held** (6850): NotInABatch, HeldCapture, heldCaptures, NotCollected, AsideAlready, NotAside, setAsideDocuments, restoreDocuments, AsideAct, asideActsOf, ContestedReader, ContestedReaderRegistered, registerContested
- **releasing a document** (6566): ReviewSeen, ReleaseCaution, reviewForRelease, GradeTooLow, NeverInABatch, AttestationsUnverified, ReleaseCode, BatchUnacknowledged, ReleaseGiven, releaseDocuments, NotVerified, retireDocument
- **a held capture that may bear on a question** (3843): SuggestionId, HeldSuggestion, SuggestionDismissed, suggestHeldCapture, heldSuggestions, SuggestionUnknown, answerSuggestion, wantSuggestions, suggestionsAnswered
- **what a member says of a document** (4872): SystemUnknown, declareOrigin, originReader, NotInHand, NotPosted, corroborateCopy, corroborationOf, SignatureRefused, CaptureAccount, addCaptureAccount, captureAccounts

### `intake/withholding` (58 items)

- **binding** (418): KnownDemand
- **material another package brings** (2016): GivingWay, giveWayToCopy
- **what was limited to named projects** (13448): OpeningTells, LimitedDocument, limitedDocuments, NotLimited, NotTheReceiver, openToTeam, CannotHold, handOver, heldInConfidence, MayOpen, whoMayOpen, LimitedAlready, BroughtByAnother, RestsElsewhere, limitToProjects, RestingReader, RestingReaderRegistered, RestingReaderUnexpected, registerRestingReader
- **redaction** (12820): RemovalPlace, Removal, RedactorCode, CopyTold, ShownElsewhere, Redactor, flagForRedaction, RedactionId, Redaction, CopyRefused, redactionsOf, passOverCandidates, CopyUnchanged, redactDocument, RedactionUnknown, CopyNotInUse, RedactionApproved, approveRedaction
- **expunging** (14031): DocumentExpunged, DemandKindUnlisted, expungeDocument, expungedUnderHold, documentsGone, PublishedPlace, PublishedReader, PublishedReaderRegistered, registerPublishedReader, DocumentForgetter, DocumentForgetterRegistered, DocumentForgetterUnexpected, registerDocumentForgetter
- **for the packages above** (4001): AddressNotCut, AddressKept, cutPaidAddress
- **what members are told** (2935): BytesHeldCode, CAPTURE_ITEMS
