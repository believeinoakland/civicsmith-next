# The four intake contracts brought to items 322 to 329: verification

Commit `832aa97`, read against the canon as it stood on 22 December 2026, harvest map §6 items 322 to 329, the table "Decided on 22 December" in `../contracts/integration-contracts-intake.md`, the four standards groups and the contracts of the dependencies. The four packages have no `src` and no test, so nothing was run, no refusal code could be checked for a test, and there was no code to judge for Workers safety. The changed parts were read whole, and the parts they lean on; the rest of the four contracts was not read line by line. The builder's report was opened while tracing dependencies, so this check was not fully blind; every finding rests on the source named, not on that report.

The capture rows are in `packages/intake/capture/contract.ts` unless another file is named.

## Defects

### V1 (defect) A paid result reads as "no newer version", though its history is not read
- **Where:** `packages/intake/capture/contract.ts:1355-1364` (`newerDocuments`).
- **What:** for a document whose address was cut back the reader "has none newer": it answers an empty list. `null` is the answer for a history that cannot be read.
- **Evidence:** `packages/kernel/record/contract.ts:322-332` (`NewerDocumentsReader`): "none where its address's history was read and holds no later one; or `null` when that history cannot be read". So the record sets `PassageRead.historyRead`, and says nothing newer is held, of a page that may have changed. `../contracts/capture.md` limit 43 means the opposite ("nothing says a newer one is held").
- **Breaks:** `pr6j14`. Answer `null` for a cut address; still never name a cut document as newer than another.

### V2 (defect) A cut leaves the whole address standing where a second arrival is unmarked, and the member is not told
- **Where:** `packages/intake/capture/contract.ts:2672-2680` (`cutPaidAddress`); `packages/intake/sources/contract.ts:1370-1380` (`markPaidResult`).
- **What:** "Where another arrival, unmarked, is of that very address, that one keeps it, and so do fetch and the log." The exception takes any unmarked arrival, the same member's own second look at the same paid page included, and one that came signed in, which `paidReader` (`sources`, 1409-1412) itself treats as paid until told otherwise. The words searched for then stay in the document, fetch and the log. The answer gives only the shorter address, so the member believes they are gone. `markPaidResult` promises "in every place that kept it", without the exception, and `packages/intake/capture/CLAUDE.md` says the cut address "is whole nowhere".
- **Evidence:** a member captures the same paid search twice (`AlreadyHeld` makes the second an arrival of the same document), then marks the first arrival.
- **Breaks:** `pv4be6`: "a mark made after the capture takes them out of every place that kept the address". At the least, an arrival of the caller's own, and any that came signed in, must not keep it; and where another member's public one does, the answer must say so.

## Gaps

### V3 (gap) `cutPaidAddress` promises what no dependency offers, and the contract's notes do not list it
- **Where:** `packages/intake/capture/contract.ts:2672-2690`; `../contracts/capture.md`, "What other packages must offer or change".
- **What:** it promises, in the caller's transaction, that the words leave the receipts of the document and of each file cut from it, and the log of looks. `kernel/provenance` and `slice/looks` offer no item that changes an address already recorded, and `slice/looks/contract.ts:41` says that its rows are append-only. In this tree `intake/fetch` offers nothing to cut an address either.
- **Evidence:** a search of the three contracts for any such item finds none. The table under "Blocks the implementation" has no row for it; only the unit's report names it.
- **Breaks:** `pv4be6`, and the rule that a contract's promise can be kept through its dependencies' contracts (`rzqj80`). Add the rows.

### V4 (gap) What becomes of unfinished work on an address that is cut
- **Where:** `packages/intake/capture/contract.ts:2674` ("the request"), with `RequestState` 613-645 and `retryCaptureRequest`.
- **What:** a document may be held while its request still has parts, a rendering or a login outstanding (`captured`, `needs_login`). The cut shortens the request's address too. Nothing says whether that work ends. As written, `retryCaptureRequest` would ask the source for the shortened address, which is another page, and file what comes under the paid document's request.
- **Breaks:** `rrsk3k` (only an address the member named directs a fetch). Say that a cut ends what the request has not done, and what its state then reads.

### V5 (gap) Other reads still match a cut address as if it named one document
- **Where:** `packages/intake/capture/contract.ts:396-405` (`Captured.earlier`), 535 (an address held "is asked conditionally"), 1661-1669 (`PageLink.target`), 1713-1716 (`WatchedReader`).
- **What:** only `heldAt`, `newerDocuments` and acquisition's `compareCaptures` say that a cut address names no one document. A page that links to the service's bare path would show the paid document as its target and, by `linkFrontier`, gain a `links_to` edge to it; a new capture of that path would name it as `earlier`.
- **Evidence:** `packages/intake/capture/CLAUDE.md` states the rule for every "version, comparison or watch", but these items don't keep it.
- **Breaks:** the promise of `HeldDocument.addressCut` ("names no one document"); `pv4be6`.

### V6 (gap) A cut cannot be undone, destroys what was observed, and says neither its rung nor what a litigation hold does
- **Where:** `packages/intake/sources/contract.ts:1370-1399` (`markPaidResult`).
- **What:** the act now removes for good the address, the headers and the redirects of a fetch, on any document the caller captured. Its comment gives no rung, where `expungeItem` states "irreversible"; it takes no reason; and it asks no hold, though `expungeDocument` does. The service of a mark made in error can be taken back; what the cut destroyed can't.
- **Breaks:** `rtryvj` and `5qbxm3` are silent on it, `nnapet` allows removal only by purge and expunging, and `pv4be6` orders this one. State the rung, and decide the case of a standing hold.

### V7 (gap) `markPaidResult` leaves two of its inputs unanswered
- **Where:** `packages/intake/sources/contract.ts:1371-1375, 1383-1399`.
- **What:** `keep` given with `service: null`, and `keep` given for an arrival of no address, are ruled out in the comment ("`null` ... with no service") but no code says how they are refused or whether they are ignored. `AddressNotCut` (`capture`, 2663-2666) does not cover either.
- **Breaks:** `19f91f`, `xh1y8s`.

### V8 (gap) A parted file that never matches its digest reads for ever as waiting for its safety check
- **Where:** `packages/intake/capture/contract.ts:186-195` (`startCapture`), 2602-2617 (`filesArrived`).
- **What:** the read-back happens in the consumer, after `finishUpload` answered `captured` and the document is held. A file that is not its digest's bytes "is put again from the parts it came in, which are kept until it is". Nothing says what is told when that goes on failing, or when a part itself is bad. Such a file never reaches `filesArrived`, and `useReader` answers `awaiting_scan` for a file it holds nothing of (`file-safety`, 333-338), so members read "held for its safety check".
- **Breaks:** `e7qaa1`, cited there: what cannot be established is stated as undetermined with its reason. A cause of capture's own is needed in `HeldFrom` or beside it.

### V9 (gap) `documentsGone` needs more kept of a removed document than the contract says is left
- **Where:** `packages/intake/capture/contract.ts:2429-2437` (`expungeDocument`), 2484-2511 (`documentsGone`).
- **What:** the feed, readable from its start, now gives the projects a removed document was limited to and, where the same bytes wait in the inbox, its digest. `expungeDocument` says what is left is "that it was done, on what ground, by whom and when". Neither says that the other two are kept, for how long, or that the digest goes once the inbox's file does.
- **Breaks:** `d5kpaf` lists what a tombstone carries, and neither is on it. Say that they are kept apart from the tombstone, and until when.

### V10 (gap) An archive that waits for memory is not said to wait, nor why
- **Where:** `packages/intake/capture/contract.ts:1516-1521, 1538-1560` (`ArchiveRefused`, `archiveEntries`).
- **What:** one that needs a window over 32 MiB "is not refused: it waits". Before it is opened it has no entries, so the answer is no counts, `refused: null` and an empty page, the same as an archive with nothing in it.
- **Breaks:** `k2b07q`: "the member is told that it waits and why" (open notice `nrzq7wycb`; with `2r9zeb` and `w55c14`). Outside the table given, but the notice stands on this package.

### V11 (gap) "Only pictures" would be said of a scan none of which was read
- **Where:** `packages/intake/acquisition/contract.ts:384-391, 413-418` (`TextState`).
- **What:** `picturesUnread` is "whether pictures nobody read are among what is missing" and `onlyPictures` "whether they are all of it". A page that is only a picture, owed because there is no OCR worker, is a picture nobody read. Read so, a scan whose every page is owed has `onlyPictures: true`, and is told as a report that only lacks its photographs. `UnreadItem` tells `page` from `page_in_part.unreadPictures` and `part`; the state's comment does not say which it counts.
- **Breaks:** the purpose the comment itself gives; `x48v7a`; `6jpmbz`. Say that a page with no text at all is a lost page and never a picture here.

### V12 (gap) Who sees a date: the contract cites `substrate/time` for what it does not do
- **Where:** `packages/intake/acquisition/contract.ts`, `InterpretedPart` ("A date is seen by whoever sees the document, as `substrate/time` answers it").
- **What:** `packages/substrate/time/contract.ts:480-492` answers a date "only to a call that sees something it was drawn for".
- **Breaks:** `f49wsh`, which this contract follows and `substrate/time` does not yet. The change is `substrate/time`'s (listed in `../contracts/acquisition.md`); until it merges the promise is false.

### V13 (gap) `x48v7a` rests on readers that do not state every unread picture
- **Where:** `packages/intake/acquisition/contract.ts:369-377, 598-600` (`TextComplete`, `unreadOf`: "every picture unread is here").
- **What:** `found/reading`'s `completenessOf` judges from its counters, and `whole` there is "nothing left out, owed or failed". No row in `../contracts/acquisition.md` asks `found/reading`, `found/formats` and `found/formats-pdf` to count a picture beside text; the integration table names them only in passing, and the unit's report does.
- **Breaks:** the promise of `unreadOf`. Add the row to the contract's notes.

### V14 (gap) What the canon counts as hidden is named short
- **Where:** `packages/intake/acquisition/contract.ts:663` (`UnitShown.hidden`) and `BesideItem`'s `envelope`.
- **What:** `UnitShown` names a hidden slide, shape or sheet and words formatted as hidden; hidden rows and columns are given only in `BesideItem`. A slide that the deck's order leaves out is named in neither, though `found/formats` (`contract.ts:629`) gives it.
- **Breaks:** `vkfdk1` ("a hidden sheet, row, column, slide or shape, a slide the deck's order leaves out, and text formatted as hidden: each is read, and is said to be hidden").

### V15 (gap) What the removal of a tool says of its warnings is not what `releaseHold` says
- **Where:** `packages/intake/file-safety/contract.ts`, `removeSecurityTool` ("what it found or warned of still holds until members release it"), against `releaseHold` 689-696.
- **What:** a hold that rests on warnings alone also ends when the engine that warned finds the file clean, which the tool, added again, can do. The sentence it replaced said so.
- **Breaks:** `jde5sn`; the two items disagree.

## Standards

### V16 (standard) The rule that now governs who is told of bytes removed elsewhere is not cited
- **Where:** `packages/intake/capture/contract.ts` (`HolderTold`, `documentsGone`, `holdersOf`, `CAPTURE_ITEMS`); `packages/intake/sources/contract.ts` (`SOURCES_ITEMS`).
- **What:** `3d7khy` states exactly what these items do, and is cited nowhere; they cite `jar177`, `etn4a5` and `25dvvb`. What they promise agrees with it.
- **Breaks:** `jjnbmj`. Notice `n666mygn6` is open on capture.

### V17 (standard) A stale citation title
- **Where:** `packages/intake/file-safety/contract.ts:399`.
- **What:** "The six fleet members"; the entry `sppjdb` is now "The seven fleet members: what each does, what it reads, and how it runs". It was the one title of the four contracts found not to match.
- **Breaks:** `2807jn`. Notice `n5m8kafhd`.

### V18 (standard) Three `CLAUDE.md` files count their rules wrongly
- **Where:** `packages/intake/file-safety/CLAUDE.md` ("Four rules", then five); `packages/intake/sources/CLAUDE.md` ("Six rules", then seven); `packages/intake/acquisition/CLAUDE.md` ("Five rules", then six).
- **What:** each gained a rule in this change and kept its number, so a reader may take the last for a remark.

### V19 (standard) Notices still open on the four packages that the change does not meet
- **Where:** capture: `3m9ae9` (`nbezrs42r`), `grd3vj` (`nhcw6a4fv`), `2r9zeb` (`nm6c9bhcy`), `k2b07q` (`nrzq7wycb`), `w55c14` (`nyn71snpk`), `3d7khy` (`n666mygn6`), and contract notices `nk3x71wt5`, `ntkkahrfx`, `nwz54yvvh`, `nxxn7e479`, `nz0q883fa`. file-safety: `n5m8kafhd`, `nc0f6nf8h`, `nnz7jzpjy`, `nq1h69n2g`. sources: `nayf6mp82`. acquisition: `8gthb9` (`ncy2xjn0a`), `n3770rkgp`.
- **What:** some may have been raised after the commit. Of the requirements, V10, V16 and V17 say what is wanting. `3m9ae9` also asks that the member be shown each place where a passage still stands, and `redactDocument`'s refusal carries a code and items alone; `../contracts/capture.md` leaves that to the code. The others were not judged here.

## Looked at, and found to agree

- Two members to release a warning, neither alone; the first word lapses; a threat named after a warning is a new hold; a clean look ends a hold only where it rests on warnings alone, or, where the built-in scanner alone found or warned, by another engine (`a7gg5j`, `jde5sn`, `psrxfs`). A warning always has a name to be held by (`fleet/file-scanner`, `suspicious`, "never empty").
- A waiting file's view: through the slot, drawn by the team's own scanner, sent to no outside tool, gone when the item is pulled, cleared or expunged. `waitingFile` and `forgetWaiting` match their slots by shape and codes.
- An unnamed source's receipt gives its day, and nothing else in `SourceTold` tells the time (`bas156`).
- What is told of bytes removed elsewhere, by ground (`3d7khy`): on the confidential ground only to who could see the removed document; otherwise the ground and the date alone.
- `requestCapture`'s sign-in agrees with `intake/fetch`'s `Order` (`129dhy`, `x05tda`).
- `declineReading` has `kernel/work`'s shape, and its refusals are those of the shape's parser and of the accepting op (`b386fv`).
- `documentsNaming` finds what members stated or accepted, labeled, and no undecided proposal (`hptb16`). `rereadCost` and `readAgain` give the cost of each document and of all (`3j1kf7`).
- The generated key lists were compared by eye with `ptkff5`'s links, which match for acquisition. Every citation but V17's carries its entry's title. No old id, `TODO` or process text was found in what changed.
