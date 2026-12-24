# `intake/interpretation`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 67 items of `intake/acquisition`, and that package's handle as `Interpreting`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/acquisition.md`.

## Keys this package implements

The canon has no entry for this package yet. Until it has, these are the keys of `intake/acquisition` that cover the items; then `canon package-keys packages/intake/interpretation` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:ptkff5 — `intake/acquisition`: parsing what a captured document contains
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
// canon:dwprqp — Change between captures
// canon:m1s26h — Content types and readings
// canon:npj4vz — Recognizers and registries
// canon:1q6wfe — That not all content is interpreted is stated in the intake contract as a choice, not an optimization
```
<!-- /canon:keys -->

## The contract

**Binding:** `ViewReader` (types). **The choice: what is always read, and what only when asked:** `WHAT_IS_READ`. **Where a document's text stands:** `kindsTold`. **What a document says:** `contentOf`, `contentRead`, `documentsNaming`. **Interpreting a part:** `PART_ASK_ID`, `interpretedParts`, `openPart`, `interpretPart`, `interpretCited`, `registerPurposeWords`, `proposedParts`, `cellsIn`. **Readings a machine proposes, and readings members state:** `READING_WORK`, `askForReading`, `NAMES_MAX`, `TABLE_CELLS_MAX`, `CLEANED_MAX`, `PARTS_MAX`, `proposeReading`, `openReadingProposals`, `acceptReading`, `declineReading`, `stateReading`, `withdrawStated`, `statedReadings`. **Two captures of one address:** `compareCaptures`.

Two rules a change must keep, while it is a name:

1. An item is changed in `intake/acquisition`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start, and `canon package-keys --check` that the entry is still to come.

The text, its units and its passages are taken from `intake/text`, with the types both use, such as `TextWaiting`, `NoText` and `PlaceRefused`; the work of reading, and an engine's calibration, stay in `intake/acquisition`.

## Dependencies

`intake/acquisition`, for every item. No third-party dependency.
