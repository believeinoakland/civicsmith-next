# w4-gathering: `intake/gathering` written anew from its contract

Written whole on `claude/w4-gathering`, by four writers one after another. Several comments of the contract have changed since, and one type, `ArchiveWaits`, has one code more (below).

## Met

- `intake/gathering`, readings and rebuild: `GATHERING_READINGS` and `gatheringRebuild`, by which each page's plan is made again once a copy is put back.

## Owed by others

- `app/plane`: `startGathering` after `startCapture`, before anything is filed, with `items` bound by `GATHERING_ITEMS`, `largeArchives`, `fileHold` and `captureHold`.
- `edge/words`: the codes and acts of uploads are as they were. `deferred`, of a part of a page (`PartNotHeld`), is now met wherever nobody asks for the part, as of a page somebody uploaded: "Not asked for: nobody's request brings it in." `registration_refused` and the codes of a start are met by no member.

- `app/plane`: `GATHERING_READINGS` with the export; `gatheringRebuild` after `captureRebuild`; `GATHERING_ITEMS` for the kinds that `CAPTURE_ITEMS` gave, their catalog ids `gathering-1` and `gathering-2`.
- `app/plane`: `largeArchives` is `null` where the installation has no archive worker, and else `{ worker, keyOf }`, `keyOf` being `fileKey` of `kernel/store` over the captured files.
- `edge/words`: of an archive's codes one is new, `stopped_here` (below).
- `app/plane`: once `startGathering` has answered, `registerNamedRequests` with the readers of `slice/operations`, and `registerRunReader` with that of the package that runs the assistant. This package registers itself with fetch, provenance and the log of looks for the kind `request`, and nobody else does.
- `edge/words`: codes a member can newly meet, with a proposed sentence. `capture_stopped`: "Civicsmith stopped each time it worked on this. That says nothing about the site." `browser_stopped`: "Civicsmith's browser stopped each time it opened this. That says nothing about the site." `format_not_taken`: "The file there isn't of a kind this asks for." In the log of looks, as a condition: those three, `capture_unfinished` ("The request ended before the site had answered."), which `captureAddress` answers too where the member withdrew the request meanwhile, and the reasons of `NotCapturedReason`; a detail with the code `capture`, whose values are `reason`, `status` and `unprotected`; and the bounds `over_limit_…`.
- `edge/words`: the ops `parts_of` and `file_on_its_own`. A part's `why`: `address_cut_back` ("Its address was cut back, so it can't be asked for."), `browser_stopped` and `capture_stopped`, as above, and `page_unreadable` of a page.
- `edge/words`: `capture_ended` says one code more, `stopped_here`: "Civicsmith stopped each time it worked on this. That says nothing about the site." Its values: `address`; beside `captured` and `already_held` also `letter` and `gap`; beside `not_whole`, which is said in the detail alone, `address` and `count`. `capture_request_paused`: `address` and `member`.
- `edge/words`: nobody meets `named_requests_registered`, `run_reader_registered`, or a refusal of a run's (`run_missing`) but through the assistant.
- `edge/words`: `stopped_here` as why an archive waits (`ArchiveWaits.why`): "Civicsmith stopped each time it worked on this archive, or can't reach its bytes now. It tries again by itself." It says nothing of the archive.
- `edge/words`: the sentence for `brought_nothing` names nobody whose doing it was, since a limit of size or what Civicsmith may fetch is told so too: "Nothing was captured from {address}." The request says why (`CaptureRequest.refusal`).

## For the canon

- `intake/fetch` `RenderLoad` and `Mandate`: a flaw notice stands on each (`nbcbp264x`, `n72edy8ab`), and pull request 608 mends both. Until it is in, a part that the browser loaded for an archive's page, made a document, states the page's own instant as the archive's. Once it is: `RenderLoad.archivedAt` is kept with each load and `shownAs` of `src/attempt.ts` gives it on in place of the page's, and the page's own is taken from `Rendered.archivedAt`, with a case.
- `kernel/provenance` `ServedWithPage` (`n64q7711z`): it can't say that an archive served a part at an instant that isn't known, which pull request 608 tells of most loads (`null`). `intake/gathering` needs that before it can state such a part truly. Technical.
- `intake/capture` `judgeFiling`: it takes an address that the receipt then refuses, so `fileDocument` throws ("an arrival had no receipt (observation_malformed)"), after the file was fetched. Seen with `https://city.example.org/share?u=https%3A%2F%2Fother.example.org%3Fof%3Dhttps%3A%2F%2Fa.example.org%26via%3D%40city`, before this package refused such an address itself, as `kernel/provenance` does. Nothing here meets it now. Recommended: `judgeFiling` judges an address as the receipt will. Technical.
- `intake/capture` `askedUnchanged`: an archive's own address, named by a member, is always asked for whole, since its copy is filed at the address it is of. It could be asked conditionally if this item said by whose answer it gives the validators. It costs a second fetch of a copy that is held, and no promise fails. Technical.

## The contract, changed after the first check

- `CaptureUnfinished`: a call that is still at a request answers it once another call ended that request (withdrawn, or forgotten with its act). The comment said that no act answers it, but `CaptureOutcome` has no other word for it.
- `RequestState`: the ways that were missing. `waiting` to `captured` or `needs_login` where the document is in already; `paused` to `refused` where an act is over and brought nothing in; and to `captured` from each open state once nothing of the page is to come, or its document is removed or its address cut back. And our own stops count in a row, as `CaptureStopped` of `intake/capture` has it. `expired`: a run's file that came whole is filed first, by the call at it as the day ends or by a turn it has by then, and else runs out with its day.
- `ArchiveWaits`: `stopped_here`, one code more. An archive at which our own calls were cut off, or whose bytes can't be reached, was told for days as one whose turn hasn't come, and one whose last file is passed over as waiting for nothing (`k2b07q`: the member is told that it waits and why).
- `registerNamedRequests`: an own request covers wherever a redirect of its address leads.
- `FileStated`: a file with no bytes may be brought (`63h1kb`: a file within its kind's limit is never refused for its size). `beginUpload` takes 0, no part is put, and `finishUpload` files it.
- `admitImported`, `admitRegisterPart`: a name or a media type that can't be held is left out, where it was refused as an observation that can't have happened.
- `NotCaptured`: `tried` lists the routes that brought nothing usable, so none that served what came, beside `format_not_taken`, `application_shell` of a page that shows no more, or a stop of our own at the file: `Tried` of `intake/fetch` has no outcome for such a route.
- `CaptureEndedCode`: `brought_nothing` also for a limit of size and for what may not be fetched; an archive refused whole counts one beside `not_whole`.
- `GATHERING_ITEMS`: an item names its document, which a screen opens by `heldDocument` of `intake/review`; this package can't name the op of one above it.

## Must act

- `intake/gathering` `ArchiveWaits` -> `edge/words`: the sentence for `stopped_here` of an archive, as above. `ui/intake`, which shows why an archive waits: type-checked for the new code once it uses these four packages, which on this branch it doesn't yet.
- `intake/gathering` `CaptureEndedCode` -> `edge/words`: the sentence for `brought_nothing`, as above.
- `intake/gathering` `FileStated` -> `ui/intake`: a file with no bytes isn't held back, and is finished with no part put.
- `intake/gathering` `CaptureUnfinished`, `NotCaptured`, `RequestState`, `registerNamedRequests`, `admitImported`, `admitRegisterPart`, `GATHERING_ITEMS` -> none: only the comments say more; `edge/words` gives `capture_unfinished` its sentence as listed above, now for `NotCaptured.why` too.
