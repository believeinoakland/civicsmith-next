# The four intake contracts brought to what was decided on 22 December: report

22 December 2026, branch `claude/s-b6-intake`. `intake/capture`, `file-safety`, `sources` and `acquisition`: contracts, `CLAUDE.md` and notes (harvest map §6 items 322 to 329, and the table in `../contracts/integration-contracts-intake.md`). None has code.

**Checked.** The four type-check, and Biome is clean. Every citation's title matches the canon's. A type probe, since removed, shows that `waitingFile` and `forgetWaiting` fit each other's slots. **Tests:** none ported, dropped, added or run: there is nothing to test yet. Nobody has checked these changes blind.

## Contract changes

No package but these four uses any item of theirs, by a search of every contract and `src`.

| Item | Change | Why |
|---|---|---|
| capture `cutPaidAddress`, `AddressNotCut`; `HeldDocument.addressCut`, `AddressVersion.cut`; `newerDocuments`, `Transport` | A paid result's address is cut to the end of its path, or where the member cuts it, in every place that kept it | `pv4be6` |
| capture `adjacentFrontier` | The adjacency channel, read once for each folder through `intake/fetch` | `0jk819` |
| capture `startCapture`, `filesArrived` | A file put in parts is read back and held to its digest before anything names it | neither reading worker can be relied on to do it (`57kkxv`) |
| capture `requestCapture` | Takes a sign-in, for a login the run's member directed it to use | `129dhy`; fetch and provenance already allow it, and `level0-changes.md` asks it |
| capture `documentsGone` (`limitedTo`, `waits`), `CAPTURE_ITEMS`; sources `SOURCES_ITEMS` | Who is told of bytes removed elsewhere depends on the ground. An inbox item holding the bytes of a removed document is told of too, which was missing | `jar177`, `25dvvb`, `etn4a5` |
| capture `RawFiles.read` | `range_malformed` | the store gives it |
| file-safety `HeldWhy`, `UncheckedWhy`, `HoldFinding.is`, `ScanHold.warning` and `.ended`, `WarningEnded`, `HoldPlacedCode` | A warning places a hold; `suspicious` is no longer a cause | `jde5sn` |
| file-safety `ViewShown`, `WaitingView`, `waitingView`, `askWaitingView`, `waitingViewBytes`, `registerWaitingFiles`, `forgetWaiting`; sources `SourcesStart.forgetWaiting` | A waiting file's safe view | `1s31s9` |
| file-safety `OriginalOpens`, `ToolCatalogShown` | Nothing provisional; a log tool is never held back | `zwx918`, `vzbf9v` |
| sources `SourceTold.receipts` | The day (UTC), not the instant | `bas156` |
| sources `markPaidResult` | Takes the shorter address, answers the one kept | `pv4be6` |
| sources `setGatekeeper` | No longer provisional | `y830vm` |
| acquisition `TextComplete`, `TextState` (`onlyPictures`), `unreadOf` | A picture nobody read makes a reading partial; the state says whether pictures are all that is missing | `x48v7a` |
| acquisition `documentsNaming`, `DocumentNaming.stated` | Finds what members stated or accepted, labeled as theirs | `hptb16` |
| acquisition `rereadCost`, `readAgain`, `RereadAsked`, `REREAD_DOCUMENTS_MAX`, `DocumentsMalformed`, `RereadCost` | Several documents to a request, the cost of each and of all | `3j1kf7` |
| acquisition `InterpretedPart` | A date is told to whoever sees the document; stale names, dates and memberships are marked | `f49wsh`, `h9qzv4` |
| acquisition `declineReading` | `SettingAside` and `ProposalSetAside` | `b386fv` |
| acquisition `BesideItem`, `CellShown`, `compareCaptures` | Hidden sheets, rows and columns; a formula that cannot be written out; a cut address is not compared | `vkfdk1`, `found/formats`, `pv4be6` |

## Notices met, to close with the pull request

- capture: `nktmwwaww`, `nncsh1rgt`, `nx1qq10sy`, `n25y1a35c`, `nkaa6dsfx`, `nsrg7dbxy`, `nwyneesnx`. file-safety: `n1508wp8t`, `n7870hts9`, `njpv5ew35`, `nm4r3frqm`, `nq89bakw7`. sources: `nchqxcs5b`, `nm86erm5v`, `nd83pzvs8`, `nt6syf9b5`, `nvz91p4yj`.
- acquisition: `n1h78rybv`, `n93nedz63`, `nf3mm3dxd`, `ngwz5xat7`, `nmt1k8y0q`, `n4kz1m7f9`, `n4tn6vxm8`, `nrty7z1bm`, `nt2zd3ne5`, `ntqnj54tw`, `n4y4y3nzz`, `nhq9aq8sh`, `nhx4mztzf`, `nrkdafa4g`, `ntjwz8gr3`.

## What other packages must change

- **`kernel/provenance`, `slice/looks`:** an item each that cuts an address back to a shorter one in the caller's transaction (receipts' locators, `retrievedFrom` and hops; subjects of looks). Neither offers it, so `cutPaidAddress` cannot be kept until both do.
- **`intake/fetch`:** its branch has `cutAddress`, `archiveFolder`, `forgetDocument` and `armAttestations`, which capture will call. Nothing more.
- **`substrate/time`:** `datedFactsFor` and every other read answer a date to whoever sees the document.
- **`found/reading`, `found/formats-pdf`, `found/formats`:** count an unread picture beside text as something not read. `picture-unread` is stated today only where a picture is a place's only content.
- **`slice/case-document`:** an unnamed source's receipt by its day. **The composition root:** `registerWaitingFiles`, `forgetWaiting`.

## Decisions (technical), each with its tradeoff

1. **On the confidential ground, only who could see the removed document is told that its bytes stay elsewhere; on the other three, whoever may act on them, with the ground and when.** This follows the recommendation in `integration-below5.md`, which was the coordinator's to confirm. *Tradeoff:* a member may hold bytes another team member judged confidential and never hear of it.
2. **A cut address is no version of anything.** *Tradeoff:* no "newer" for paid pages, against two searches read as versions of each other.
3. **An unmarked arrival of the very same address keeps it, in fetch and the log too.** *Tradeoff:* the words can stand there as a public address.
4. **Headers and redirects of a paid fetch go.** *Tradeoff:* no web archive file can be written of it.
5. **A warning's own engine ends its hold without a release** (`ended`). *Tradeoff:* nothing is shown beside the file later; the notes keep it.
6. **A warning is carried to another document of the same bytes as a finding is,** and each hold ends by itself. *Tradeoff:* two acts for one false alarm.
7. **A request to read again begins all it was shown, or none.** 200 documents at most. *Tradeoff:* one change shows the whole cost again.
8. **A folder is asked for once, and never for what was given or read behind a login.** *Tradeoff:* later copies in it are not listed.

**New to a member, for the coordinator to tell Bob:** marking a paid result cuts its address for good; one request to read again names 200 documents at most and one reason, which each document's readers see; nothing here can read a picture beside text, so such documents stay "in part"; 1 and 2 above.

## Questions (technical)

- **`x48v7a`:** does a web page that shows pictures read "in part"? *Recommend:* no. Its pictures are files of their own (`1vxe1w`), listed by `partsOf`. The contract leaves it to what `found/reading` lists.
- **`kjq2q6`** (open): are a capture's parts checked against its whole digest? *Recommend:* fold it as decided: once, when it is stored.

**Waiting on Bob, each in one place:** originals (`OriginalKept`, `original_open`); limiting later (`limitedTo` at `beginUpload` and `pullItem`); confidential files to outside tools (`askDeeperCheck`, `askSafeCopy`); a file no scanner can clear (`useOf`).
