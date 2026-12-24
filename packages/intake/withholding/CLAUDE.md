# `intake/withholding`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 54 items of `intake/capture`, and that package's handle as `WithholdingActs`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/capture.md`.

## Keys this package implements

The canon has no entry for this package yet. Until it has, these are the keys of `intake/capture` that cover the items; then `canon package-keys packages/intake/withholding` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:w2v7z3 — `intake/capture`: the evidentiary transfer of a document into the store
// canon:d5mrpb — Release, set-aside and redaction
```
<!-- /canon:keys -->

## The contract

**Binding:** `KnownDemand` (types). **Material another package brings:** `giveWayToCopy`. **What was limited to named projects:** `limitedDocuments`, `openToTeam`, `handOver`, `heldInConfidence`, `whoMayOpen`, `limitToProjects`, `registerRestingReader`. **Redaction:** `flagForRedaction`, `redactionsOf`, `passOverCandidates`, `redactDocument`, `approveRedaction`. **Expunging:** `expungeDocument`, `expungedUnderHold`, `documentsGone`, `registerDocumentForgetter`. **For the packages above:** `cutPaidAddress`. **What members are told:** `CAPTURE_ITEMS`.

Two rules a change must keep, while it is a name:

1. An item is changed in `intake/capture`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start, and `canon package-keys --check` that the entry is still to come.

What a document is, who holds it (`holdersOf`) and why something may be removed (`RemovalClass`) is taken from `intake/capture`, with the types both use.

## Dependencies

`intake/capture`, for every item. No third-party dependency.
