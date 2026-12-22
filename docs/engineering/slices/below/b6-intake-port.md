# The four intake contracts brought to what was decided on 22 December: report

22 December 2026, branch `claude/s-b6-intake`. `intake/capture`, `file-safety`, `sources` and `acquisition`: contracts, `CLAUDE.md` and notes (harvest map §6 items 322 to 329, and the table in `../contracts/integration-contracts-intake.md`). None has code.

**Checked.** The four type-check, and Biome is clean. Every citation's title matches the canon's. A type probe, since removed, shows that `waitingFile` and `forgetWaiting` fit each other's slots. **Tests:** none ported, dropped, added or run: there is nothing to test yet. A blind verifier read them after (`b6-intake-verify.md`); see Fixes.

## Contract changes

No package but these four uses any item of theirs, by a search of every contract and `src`.

| Item | Change | Why |
|---|---|---|
| capture `cutPaidAddress`, `AddressNotCut`; `HeldDocument.addressCut`, `AddressVersion.cut`; `newerDocuments`, `Transport` | A paid result's address is cut to the end of its path, or where the member cuts it, in every place that kept it | `pv4be6` |
| capture `adjacentFrontier` | The adjacency channel, read once for each folder through `intake/fetch` | `0jk819` |
| capture `startCapture`, `filesArrived` | A file put in parts is read back and held to its digest before anything names it | neither reading worker can be relied on to do it (`57kkxv`) |
| capture `requestCapture` | Takes a sign-in, for a login the run's member directed it to use | `129dhy`; fetch and provenance already allow it, and `level0-changes.md` asks it |
| capture `documentsGone` (`remains`), `CAPTURE_ITEMS`; sources `SOURCES_ITEMS` | Who is told of bytes removed elsewhere depends on the ground. An inbox item holding the bytes of a removed document is told of too, which was missing | `jar177`, `25dvvb`, `etn4a5` |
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
3. **A cut reaches every arrival of that very address that is the member's own or came signed in; somebody else's public capture keeps it, in fetch and the log too, and the member is told.** *Tradeoff:* the words can stand there as a public address; and another member's signed-in capture loses its address by a mark that was not theirs.
4. **Headers and redirects of a paid fetch go.** *Tradeoff:* no web archive file can be written of it.
5. **A warning's own engine ends its hold without a release** (`ended`). *Tradeoff:* nothing is shown beside the file later; the notes keep it.
6. **A warning is carried to another document of the same bytes as a finding is,** and each hold ends by itself. *Tradeoff:* two acts for one false alarm.
7. **A request to read again begins all it was shown, or none.** 200 documents at most. *Tradeoff:* one change shows the whole cost again.
8. **A folder is asked for once, and never for what was given or read behind a login.** *Tradeoff:* later copies in it are not listed.

**New to a member, for the coordinator to tell Bob:** marking a paid result cuts its address for good, on every capture of it that was theirs or signed in, and cannot be done while any litigation hold stands in the team; one request to read again names 200 documents at most and one reason, which each document's readers see; nothing here can read a picture beside text, so such documents stay "in part"; 1 and 2 above.

## Questions (technical)

- **`x48v7a`:** does a web page that shows pictures read "in part"? *Recommend:* no. Its pictures are files of their own (`1vxe1w`), listed by `partsOf`. The contract leaves it to what `found/reading` lists.
- **`kjq2q6`** (open): are a capture's parts checked against its whole digest? *Recommend:* fold it as decided: once, when it is stored.

**Waiting on Bob, each in one place:** originals (`OriginalKept`, `original_open`); limiting later (`limitedTo` at `beginUpload` and `pullItem`); confidential files to outside tools (`askDeeperCheck`, `askSafeCopy`); a file no scanner can clear (`useOf`).

## Fixes

22 December 2026, on the blind verifier's 19 findings: 19 fixed, none rejected. The packages have no code, so no test could catch any; each is a promise the package's tests will hold it to. The four type-check and Biome is clean. `acquisition` uses none of the changed items of capture; `sources` uses `cutPaidAddress`, `AddressNotCut`, `documentsGone`, `HolderTold`; `file-safety` uses `filesArrived`. No other package's contract uses any.

- **V1** fixed: `newerDocuments` answers `null` for a cut address.
- **V2** fixed: the cut reaches every arrival of that very address that is the member's own or came signed in, in any document. Only somebody else's unsigned, unmarked one keeps it, and the answer says so (`AddressKept.wholeElsewhere`). Cutting that too would let one member's mark take a public capture's address from another.
- **V3** fixed: a row in `capture.md` for `kernel/provenance`, `slice/looks` and `intake/fetch`, with how an append-only log is cut.
- **V4** fixed: a request so cut asks the source nothing more; its parts read `address_cut_back`; one with nothing yet ends `withdrawn`; `retryCaptureRequest` refuses it.
- **V5** fixed: `Captured.earlier`, the conditional ask, `PageLink.target`, the `links_to` edge and `WatchedReader` each leave a cut address out. An edge written before the cut stays: it names no address.
- **V6** fixed: `markPaidResult` states the irreversible rung, why it takes no reason, and what a hold does: any that stands in the team, or cannot be asked, refuses it, as the confidential ground is refused (`5qbxm3`, which counts the words kept with a look as covered by any hold). `cutPaidAddress` takes the hold's answer.
- **V7** fixed: both are `address_not_cut`.
- **V8** fixed: such a file is given with `FileArrived.sound` false, and `intake/file-safety` holds it as `file_altered`, a cause it already had. Sending the file again mends it.
- **V9** fixed: `expungeDocument` says what is kept beside the tombstone, for what and until when; `documentsGone` answers it as `remains`, `null` once nothing holds the bytes, so that what was cleared never reads as "open to the team".
- **V10** fixed: `archiveEntries` answers `waits` (`ArchiveWaits`).
- **V11** fixed: a page with no text read is never a picture here.
- **V12** fixed: acquisition promises nothing of who sees a date, and points at `substrate/time`, whose change stands in `acquisition.md`. T8 there said the opposite of `f49wsh` and is marked decided otherwise.
- **V13** fixed: the row is in `acquisition.md`; `claude/s-b6-found` is making the change.
- **V14** fixed: `UnitShown.hidden` and `BesideItem` say it of a slide the order leaves out (the reader gives it as `hidden-slide`), and where hidden rows and columns are told.
- **V15** fixed: `removeSecurityTool` points at `releaseHold` and says when a removed tool's warning can end.
- **V16** to **V18** fixed as asked. `capture/CLAUDE.md` counted its rules wrongly too: seven.
- **V19** fixed: each open notice was read; below.

**Contract changes in this round:** capture `cutPaidAddress` (`hold`, `AddressKept`, two refusals), `AddressCutBack` in `PartNotHeld`, `documentsGone.remains`, `FileArrived.sound`, `ArchiveWaits` and `archiveEntries.waits`, `RedactorCode` `still_shown`, `CopyRefused` and `redactionsOf.refused`; sources `markPaidResult` (its answer, two refusals). In file-safety and acquisition only what comments promise.

**Notices, ready to close with the pull request besides those above:**
- capture: `nbezrs42r` (`3m9ae9`: `still_shown` and `redactionsOf.refused` show each place), `nhcw6a4fv` (`grd3vj`: `CopyTold` told it already, and now cites it), `nrzq7wycb` (V10), `n666mygn6` (V16). Nothing to change: `nm6c9bhcy`, `nyn71snpk` (the contract names every kind the entries now do, and an archive with something after its end is among `ArchiveRefused`), `nk3x71wt5`, `ntkkahrfx`, `nwz54yvvh`, `nxxn7e479`, `nz0q883fa` (contract items capture only passes on, or whose new routes it asked for).
- file-safety: `n5m8kafhd` (V17); nothing to change for `nc0f6nf8h`, `nnz7jzpjy`, `nq1h69n2g`. sources: nothing for `nayf6mp82`. acquisition: nothing for `n3770rkgp`, nor `ncy2xjn0a` (`8gthb9` binds the readers of formats; the contract refuses no document for its structure).

**Other packages must change, besides the list above:** `fleet/archive-worker`'s client joins `CaptureStart` once its contract merges.
