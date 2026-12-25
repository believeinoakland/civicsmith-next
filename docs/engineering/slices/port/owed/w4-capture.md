# w4-capture: `intake/capture`, written from its contract

Written whole on `claude/w4-capture`, by three writers one after another. No item of the contract has changed; bound, it is 88,268 bytes.

## Met

- `intake/capture`, readings and rebuild: `CAPTURE_READINGS` and `captureRebuild`, by which every document is due anew once a copy is put back.
- `kernel/provenance`, `cutReceiptAddress`: "A file whose container is gone is given itself." Each arrival of a file cut from an archive keeps by which arrival, and at which address, that archive came, so `cutArrivals` gives such a file's receipt too.

## Owed by others

- `kernel/provenance`: an item that judges an `Observation` without recording it. `recordReceipt` judges it only once a document is written, and capture must refuse before it writes. Until there is one, `judgeObserved` of `intake/capture` holds to the rules that `ObservationMalformed` states, so they stand in two places.
- `intake/captured-files`: the comments on `whyOutOfUse` and `registerFileUse` say that the reader is asked only of a page's part or a waiting copy, and that the record says it of a document's own capture. `useJudged` of `intake/capture` asks it of that capture too, having no call by which to ask the record, and is answered rightly; the comments should allow it. The composition root gives both the same reader (`useReader` of `intake/file-safety`).
- `edge/words`: the ops `weigh_document` and `observations_of` are now this package's. An observation's `route` is `publisher`, `other_route`, `drive` or `archive` for what was fetched, and otherwise as `kernel/provenance` names it (`upload`, `doorbell`, `own_browser`, `in_person`, `unpacked`, `with_page`, `redacted`, `imported`, `register_part`; `direct` is never told where the fetch was observed).
- `edge/words`: the codes of capture's check on a document's bundle, `capture_missing` ("A released document must hold its captured file.") and `capture_other` ("The file this document holds isn't the one that was captured."). A member meets neither unless something is broken.
- `intake/gathering`: calls `judgeFiling` in the transaction in which it calls `fileUnchanged`, which refuses only `document_unknown` and throws where the filing itself wouldn't be taken, as where the member has left meanwhile.
- `kernel/record`: a way for the owner of a document to withdraw one of its edges that the call can't see. A page limited to one project may link to an open document (`linkFrontier` of `intake/review`). Whoever limits that document to another project doesn't see the page, and the record writes no bundle that its call doesn't see. So `setDocumentEdge` throws there, and `fitLinks` can't do what it promises: withdraw the link, so that it keeps nobody from limiting. *Recommended:* an item that withdraws, as a mechanical operation, the edges of one kind that lead to a document, whoever sees the bundles that hold them, and that answers nothing of them. Until then `fitLinks` must pass over a page that the call doesn't see: the record then refuses the limiting with `restriction_cited`, which names nothing the member may not see.
- `intake/capture`, `limitDocuments`: it takes "open documents that the caller holds", and the record's judge lets nobody else limit one. `limitToProjects` of `intake/withholding` limits an open redacted copy with its original "whoever made the copy". The two part where the copy was opened while another member held the original, who has handed it on since. *Recommended:* the comment on `limitDocuments` adds "or redacted copies made from these, whoever holds them", and the code judges that by the copy's arrivals. Until then such a copy given to it throws.
- `intake/review`: judges the reason of a release and of a retirement by `frontMatterCarries` of `kernel/grammar` too, and answers `words_malformed`: the record keeps such a reason in the document, and `moveDocument` throws for one that can't be kept there.
- `app/plane`: `startCapture` with `CaptureStart`, after `startCapturedFiles` and `startAttestations`, its record hold bound with `INFORMATION`; `captureHold` to gathering, review and withholding alone; `CAPTURE_READINGS` with the export; `captureRebuild` after `capturedFilesRebuild` and before those of gathering and review; `registerPaidReader` with the reader of `intake/sources`; `waitingFiles` to `intake/sources` alone. One and the same reader of `intake/file-safety` goes to `registerFileUse` and the record's `registerUseReader`.
- `edge/words`: nobody meets `follows_filing_registered`, `paid_reader_registered` or `registration_refused`. `retirement_cited`, `restriction_cited`, `public_not_limited` and the record's other refusals of a limiting reach members by the acts of `intake/review` and `intake/withholding` alone, and are worded there.

## Must act

- `intake/capture` * -> none: the items are as they were, now bound to their code.
