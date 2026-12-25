# w4-capture: `intake/capture`, written from its contract

Written whole on `claude/w4-capture`, by three writers one after another, and mended after its blind check. Two items of the contract have changed, `limitDocuments` and the comment on `PaidReader`; bound, it is 88,481 bytes.

## Met

- `intake/capture`, readings and rebuild: `CAPTURE_READINGS` and `captureRebuild`, by which every document is due anew once a copy is put back.
- `kernel/provenance`, `cutReceiptAddress`: "A file whose container is gone is given itself." Each arrival of a file cut from an archive keeps by which arrival, and at which address, that archive came, so `cutArrivals` gives such a file's receipt too.
- `kernel/provenance`, `cutReceiptAddress` (mended on `main`, `p16-below-capture`): a receipt that stays at its own address loses what says from which address a run made it. `cutArrivals` gives such receipts, each with its own address.
- `intake/withholding`, `limitToProjects`: an open redacted copy is limited with its original whoever holds the copy. `limitDocuments` takes such a copy, and what was cut from a document given, and the judge that `intake/capture` registers with the record allows it.

## Owed by others

- `intake/sources`: `paidReader` is asked of an arrival whose document a purge took, too. It goes on answering true for one with a mark, whatever it can still find of the arrival, and may answer `null` for one with none: capture then goes by whether that arrival came signed in, as `PaidReader` says.
- `kernel/provenance`: an item that judges an `Observation` without recording it. `recordReceipt` judges it only once a document is written, and capture must refuse before it writes. Until there is one, `judgeObserved` of `intake/capture` holds to the rules that `ObservationMalformed` states, so they stand in two places.
- `intake/captured-files`: the comments on `whyOutOfUse` and `registerFileUse` say that the reader is asked only of a page's part or a waiting copy, and that the record says it of a document's own capture. `useJudged` of `intake/capture` asks it of that capture too, having no call by which to ask the record, and is answered rightly; the comments should allow it. The composition root gives both the same reader (`useReader` of `intake/file-safety`).
- `edge/words`: the ops `weigh_document` and `observations_of` are now this package's. An observation's `route` is `publisher`, `other_route`, `drive` or `archive` for what was fetched, and otherwise as `kernel/provenance` names it (`upload`, `doorbell`, `own_browser`, `in_person`, `unpacked`, `with_page`, `redacted`, `imported`, `register_part`; `direct` is never told where the fetch was observed).
- `edge/words`: the codes of capture's check on a document's bundle, `capture_missing` ("A released document must hold its captured file.") and `capture_other` ("The file this document holds isn't the one that was captured."). A member meets neither unless something is broken.
- `intake/gathering`: calls `judgeFiling` in the transaction in which it calls `fileUnchanged`, which refuses only `document_unknown` and throws where the filing itself wouldn't be taken, as where the member has left meanwhile.
- `intake/gathering`: a filing names as `member` whom its fetch presents as, or nobody; a page's part names an arrival of the page that was fetched, by its member and instant, with `archivedAt` where an archive served that arrival and only there; and what is cut from a limited document, or served with it, is filed `as_source`. `judgeFiling` refuses anything else. It answers `document_unknown` too for a file cut, or a copy redacted, from a document of which the call may see no receipt, since every archive it came in is kept away from the caller, or gone: `kernel/provenance` builds no chain there.
- `intake/gathering`, `intake/review`, `intake/withholding`: an act of a member who is away is refused by them, before they file, cite or cut: `fileDocument`, `fileUnchanged`, `fileCitation` and `cutArrivals` throw for one.
- `intake/review`: judges the reason of a release and of a retirement by `frontMatterCarries` of `kernel/grammar` too, and answers `words_malformed`: the record keeps such a reason in the document, and `moveDocument` throws for one that can't be kept there.
- `app/plane`: `startCapture` with `CaptureStart`, after `startCapturedFiles` and `startAttestations`, its record hold bound with `INFORMATION`; `captureHold` to gathering, review and withholding alone; `CAPTURE_READINGS` with the export; `captureRebuild` after `capturedFilesRebuild` and before those of gathering and review; `registerPaidReader` with the reader of `intake/sources`; `waitingFiles` to `intake/sources` alone. One and the same reader of `intake/file-safety` goes to `registerFileUse` and the record's `registerUseReader`.
- `edge/words`: nobody meets `follows_filing_registered`, `paid_reader_registered` or `registration_refused`. `retirement_cited`, `restriction_cited`, `public_not_limited` and the record's other refusals of a limiting reach members by the acts of `intake/review` and `intake/withholding` alone, and are worded there.

## Owed by this package

- `intake/capture`, `setDocumentEdge`: with `w4-capture-family`, once `main` is merged in, for it needs `withdrawEdges` of `kernel/record`, which this branch doesn't have. Until then it throws where the system is to withdraw a link from a page that the call doesn't see, so `fitLinks` of `intake/review` can't keep its promise, and the document can't be limited (`72kdx3`, `gse9ge`): a fault, which nothing merges with. `setDocumentEdge` is of one document, and `withdrawEdges` takes the edges of a kind that lead to a document out of every bundle. *Recommended:* an item of this contract of its own, which takes the hold, the transaction, the context, the kind and the document led to, calls `withdrawEdges` with the operation that writes edges here, and answers nothing; `fitLinks` calls it before the document is limited or retired, and writes again the links that may stand. `setDocumentEdge` stays as it is, for a page that the call sees.
- `intake/capture`, the table `note` (a stranger's words): it stays `never` until `qs50tj6m6` is answered, by which such words travel in a complete copy or don't.

## Must act

- `intake/capture` limitDocuments -> none: it takes more than it did, and only `intake/withholding` uses it, which lands with it.
- `intake/capture` PaidReader -> none: its comment now says what `null` does for an arrival that a purge took, which the code did already; `paidReader` of `intake/sources` answers as before.
- `intake/capture` * -> none: the other items are as they were, now bound to their code.
