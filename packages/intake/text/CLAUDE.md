# `intake/text`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 70 items of `intake/acquisition`, and that package's handle as `TextKeeping`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/acquisition.md`.

## Keys this package implements

The canon has no entry for this package yet. Until it has, these are the keys of `intake/acquisition` that cover the items; then `canon package-keys packages/intake/text` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:ptkff5 — `intake/acquisition`: parsing what a captured document contains
// canon:0r6ytc — Indexed units
// canon:qer7m9 — Readings, and reading every document whole
// canon:pgnakq — The text chain
// canon:da01nk — What a reading records, and how it is persisted
```
<!-- /canon:keys -->

## The contract

**Binding:** `ACQUISITION_PAGE_MAX`. **Where a document's text stands:** `TextComplete`, `ReadingAsked`, `ReadingId`, `DocumentProfile`, `ChainShown`, `NoChain`, `ReadingHeld` (types). **What was not read:** `unreadOf`, `picturesOf`, `pictureTriesOf`, `pagesOf`, `readingsOf`. **Reading the text:** `ASSISTANT_READS`, `readText`, `unitsNamed`, `linesOf`. **What a document holds beside its text:** `besideText`. **Reading again:** `NoOcrWorker`, `PictureAbsent`, `PictureNotReadable`, `ReadingUnderWay` (types). **For what cites a document:** `citedFacts`, `passageText`, `passageParts`, `textReader`. **The slots that follow a reading:** `registerTextIndex`, `unitsHeld`, `registerRegisterFiles`, `registerReadingListener`, `readingsAfter`, `forgetText`, `captureAsked`.

Two rules a change must keep, while it is a name:

1. An item is changed in `intake/acquisition`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start, and `canon package-keys --check` that the entry is still to come.

How far a document's reading has got (`textOf`), reading again and how faithful an engine is stay in `intake/acquisition`; what a text means is taken from `intake/interpretation`.

## Dependencies

`intake/acquisition`, for every item. No third-party dependency.
