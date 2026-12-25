# w4-capture: `intake/capture`, written from its contract

Being written in three parts on `claude/w4-capture`. Two are in: the start, filing, the grade and the tables of every part; and what is said of a document, with the arrivals, the feeds and the two ops. No item of the contract has changed.

## Owed by others

- `kernel/provenance`: an item that judges an `Observation` without recording it. `recordReceipt` judges it only once a document is written, and capture must refuse before it writes. Until there is one, `judgeObserved` of `intake/capture` holds to the rules that `ObservationMalformed` states, so they stand in two places.
- `intake/captured-files`: the comments on `whyOutOfUse` and `registerFileUse` say that the reader is asked only of a page's part or a waiting copy, and that the record says it of a document's own capture. `useJudged` of `intake/capture` asks it of that capture too, having no call by which to ask the record, and is answered rightly; the comments should allow it. The composition root gives both the same reader (`useReader` of `intake/file-safety`).
- `edge/words`: the ops `weigh_document` and `observations_of` are now this package's. An observation's `route` is `publisher`, `other_route`, `drive` or `archive` for what was fetched, and otherwise as `kernel/provenance` names it (`upload`, `doorbell`, `own_browser`, `in_person`, `unpacked`, `with_page`, `redacted`, `imported`, `register_part`; `direct` is never told where the fetch was observed).
- `edge/words`: the codes of capture's check on a document's bundle, `capture_missing` ("A released document must hold its captured file.") and `capture_other` ("The file this document holds isn't the one that was captured."). A member meets neither unless something is broken.
- `intake/gathering`: calls `judgeFiling` in the transaction in which it calls `fileUnchanged`, which refuses only `document_unknown` and throws where the filing itself wouldn't be taken, as where the member has left meanwhile.

## Must act

- `intake/capture` * -> none: the items are as they were, now bound to their code.
