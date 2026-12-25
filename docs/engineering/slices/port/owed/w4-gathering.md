# w4-gathering: `intake/gathering` written anew from its contract

Written whole on `claude/w4-gathering`, by four writers one after another. Two comments of the contract have changed, and no signature.

## Met

- `intake/gathering`, readings and rebuild: `GATHERING_READINGS` and `gatheringRebuild`, by which each page's plan is made again once a copy is put back.

## Owed by others

- `app/plane`: `startGathering` after `startCapture`, before anything is filed, with `items` bound by `GATHERING_ITEMS`, `largeArchives`, `fileHold` and `captureHold`.
- `edge/words`: the codes and acts of uploads are as they were. `deferred`, of a part of a page (`PartNotHeld`), is now met wherever nobody asks for the part, as of a page somebody uploaded: "Not asked for: nobody's request brings it in." `registration_refused` and the codes of a start are met by no member.

- `app/plane`: `GATHERING_READINGS` with the export; `gatheringRebuild` after `captureRebuild`; `GATHERING_ITEMS` for the kinds that `CAPTURE_ITEMS` gave, their catalog ids `gathering-1` and `gathering-2`.
- `app/plane`: `largeArchives` is `null` where the installation has no archive worker, and else `{ worker, keyOf }`, `keyOf` being `fileKey` of `kernel/store` over the captured files.
- `edge/words`: no code of an archive is new.
- `app/plane`: once `startGathering` has answered, `registerNamedRequests` with the readers of `slice/operations`, and `registerRunReader` with that of the package that runs the assistant. This package registers itself with fetch, provenance and the log of looks for the kind `request`, and nobody else does.
- `edge/words`: codes a member can newly meet, with a proposed sentence. `capture_stopped`: "Civicsmith stopped each time it worked on this. That says nothing about the site." `browser_stopped`: "Civicsmith's browser stopped each time it opened this. That says nothing about the site." `format_not_taken`: "The file there isn't of a kind this asks for." In the log of looks, as a condition: those three, `capture_unfinished` ("The request ended before the site had answered."), which `captureAddress` answers too where the member withdrew the request meanwhile, and the reasons of `NotCapturedReason`; a detail with the code `capture`, whose values are `reason`, `status` and `unprotected`; and the bounds `over_limit_…`.
- `edge/words`: the ops `parts_of` and `file_on_its_own`. A part's `why`: `address_cut_back` ("Its address was cut back, so it can't be asked for."), `browser_stopped` and `capture_stopped`, as above, and `page_unreadable` of a page.
- `edge/words`: `capture_ended` says one code more, `stopped_here`: "Civicsmith stopped each time it worked on this. That says nothing about the site." Its values: `address`; beside `captured` and `already_held` also `letter` and `gap`; beside `not_whole`, which is said in the detail alone, `address` and `count`. `capture_request_paused`: `address` and `member`.
- `edge/words`: nobody meets `named_requests_registered`, `run_reader_registered`, or a refusal of a run's (`run_missing`) but through the assistant.

## For the canon

- `intake/gathering` `ArchiveWaits`, `EntryState` (`k2b07q`, `p5p0rd`): no code says that the team's own copy was cut off each time at an archive, or at one file of it. The archive then reads `not_opened` or `needs_memory`, and the file `waiting`; it is tried again after a day, then two, and so on, and nothing is said of the source. Recommended: `stopped_here` as a fifth `ArchiveWaits.why`, for both. Technical.

- `intake/gathering` `registerNamedRequests` (`rsmtt6`): whether an own request covers an address that a redirect of its own address leads to isn't said, and `Mandate` of `intake/fetch` says that a request judges one as any other. It covers it, or whatever waited its turn would be refused where the member's own call follows. Recommended: say so in the comment. Technical.
- `intake/gathering` `GATHERING_ITEMS` (`z23afj`): the comment says that an item offers `heldDocument` of `intake/review`. That package stands above this one, which can't name its op, so the item names the document as its subject and offers nothing beside it; `retryCaptureRequest` is offered where it fits. Recommended: the comment says that the item names the document, which a screen opens by `heldDocument`. Technical.
- `intake/gathering` `admitImported`, `admitRegisterPart`: no code says that the name given is one `intake/capture` won't take (`words_malformed`). It is told as `observation_malformed`. Recommended: say so in the comments. Technical.
- `intake/fetch` `RenderLoad`: of what a browser loaded for a page that an archive served, it doesn't say when the archive took each. Such a part, made a document, states the page's own instant as the archive's. Recommended: `archivedAt` beside `address`. Technical.
- `intake/capture` `judgeFiling`: it takes an address that the receipt then refuses, so `fileDocument` throws ("an arrival had no receipt (observation_malformed)"), after the file was fetched. Seen with `https://city.example.org/share?u=https%3A%2F%2Fother.example.org%3Fof%3Dhttps%3A%2F%2Fa.example.org%26via%3D%40city`, before this package refused such an address itself, as `kernel/provenance` does. Nothing here meets it now. Recommended: `judgeFiling` judges an address as the receipt will. Technical.

## The contract, changed after the first check

- `CaptureUnfinished`: a call that is still at a request answers it once another call ended that request (withdrawn, or forgotten with its act). The comment said that no act answers it, but `CaptureOutcome` has no other word for it.
- `RequestState`: the ways that were missing. `waiting` to `captured` or `needs_login` where the document is in already; `paused` to `refused` where an act is over and brought nothing in; and to `captured` from each open state once nothing of the page is to come, or its document is removed or its address cut back.

## Must act

- `intake/gathering` `CaptureUnfinished`, `RequestState` -> none: only the comments say more; `edge/words` gives `capture_unfinished` its sentence as listed above, now for `NotCaptured.why` too.
