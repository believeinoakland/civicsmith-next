# w4-capture: `intake/capture`, written from its contract

Being written in three parts on `claude/w4-capture`. The first is in: the start, filing, the grade, and the tables of every part. No item of the contract has changed.

## Owed by others

- `kernel/provenance`: an item that judges an `Observation` without recording it. `recordReceipt` judges it only once a document is written, and capture must refuse before it writes. Until there is one, `judgeObserved` of `intake/capture` holds to the rules that `ObservationMalformed` states, so they stand in two places.
- `edge/words`: the codes of capture's check on a document's bundle, `capture_missing` ("A released document must hold its captured file.") and `capture_other` ("The file this document holds isn't the one that was captured."). A member meets neither unless something is broken.
- `intake/gathering`: calls `judgeFiling` in the transaction in which it calls `fileUnchanged`, which refuses only `document_unknown` and throws where the filing itself wouldn't be taken, as where the member has left meanwhile.

## Must act

- `intake/capture` * -> none: the items are as they were, now bound to their code.
