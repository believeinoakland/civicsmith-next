# `intake/gathering`

The contract is `contract.ts`; it is this package's only export. For now it is a name alone: it passes on 67 items of `intake/capture`, and that package's handle as `Gathering`. It has no code, keeps nothing and starts nothing. Why the two are parted, and what each will hold, is in `docs/engineering/slices/splits/capture.md`.

## Keys this package implements

The canon has no entry for this package yet. Until it has, these are the keys of `intake/capture` that cover the items; then `canon package-keys packages/intake/gathering` writes the list, and nobody does by hand.

<!-- canon:keys -->
```
// canon:w2v7z3 — `intake/capture`: the evidentiary transfer of a document into the store
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:5gt6dr — Files inside a captured archive
// canon:5mwm51 — Recovery from interruption, and overlapping runs
// canon:nrp3hh — Uploads
```
<!-- /canon:keys -->

## The contract

**How a capture came out:** `GoingOn`, `NotCapturedReason`, `BrowserStopped`, `FormatNotTaken`, `NotCaptured`, `CaptureOutcome` (types). **Capturing an address:** `captureAddress`, `captureUnder`. **Requests to capture:** `CAPTURE_REQUEST_ID`, `askForCapture`, `requestCapture`, `captureRequests`, `retryCaptureRequest`, `withdrawCaptureRequest`, `takeOverCaptureRequest`, `registerNamedRequests`, `registerRunReader`, `requestsEnded`, `requestsUnder`, `requestsToPause`. **A file a member brings:** `UPLOAD_PART_BYTES`, `beginUpload`, `putUploadPart`, `finishUpload`, `openUploads`, `abandonUpload`, `recordUncaptured`. **Material another package brings:** `admitPulled`, `admitImported`, `admitRegisterPart`. **A page's parts, and the page as it looked:** `partsOf`, `fileOnItsOwn`. **An archive's files:** `archiveEntries`. **What members are told:** `CaptureEndedCode`, `RequestPausedCode` (types).

Two rules a change must keep, while it is a name:

1. An item is changed in `intake/capture`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start, and `canon package-keys --check` that the entry is still to come.

What a document is, its files, its arrivals and its grade is taken from `intake/capture`, with the types both use, such as `Captured`, `AlreadyHeld`, `Completeness` and `OverLimit`.

## Dependencies

`intake/capture`, for every item. No third-party dependency.
