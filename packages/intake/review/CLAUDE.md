# `intake/review`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 77 items of `intake/capture`, and that package's handle as `Reviewing`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/capture.md`.

## Keys this package implements

The canon has no entry for this package yet. Until it has, these are the keys of `intake/capture` that cover the items; then `canon package-keys packages/intake/review` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:w2v7z3 — `intake/capture`: the evidentiary transfer of a document into the store
// canon:xaq6ek — A captured page: its links and its display
// canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
// canon:sh2gpe — Re-capture and duplicates
// canon:f40kxj — Regions and digests
// canon:d5mrpb — Release, set-aside and redaction
```
<!-- /canon:keys -->

## The contract

**Binding:** `SystemOfAddress`, `KnownSystem` (types). **What the record holds of a document:** `heldDocument`, `heldDocuments`, `stillWaiting`, `repeatsOf`, `heldAt`, `newerDocuments`. **A page's parts, and the page as it looked:** `companionOf`. **Comparing two copies:** `digestsOf`. **The links a page carries:** `linksOf`, `linkVerdicts`, `classifyLink`, `registerWatchedReader`, `linkFrontier`, `adjacentFrontier`. **Captures still held:** `heldCaptures`, `setAsideDocuments`, `restoreDocuments`, `asideActsOf`, `registerContested`. **Releasing a document:** `reviewForRelease`, `releaseDocuments`, `retireDocument`. **A held capture that may bear on a question:** `suggestHeldCapture`, `heldSuggestions`, `answerSuggestion`, `wantSuggestions`, `suggestionsAnswered`. **What a member says of a document:** `declareOrigin`, `originReader`, `corroborateCopy`, `corroborationOf`, `addCaptureAccount`, `captureAccounts`.

Two rules a change must keep, while it is a name:

1. An item is changed in `intake/capture`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start, and `canon package-keys --check` that the entry is still to come.

What a document is, its files, its arrivals and its grade is taken from `intake/capture`, with the types both use, such as `DocumentUnknown`, `GradeNote` and `ContentHash`.

## Dependencies

`intake/capture`, for every item. No third-party dependency.
