# w4-gathering: `intake/gathering` written anew from its contract

Written in four parts on `claude/w4-gathering`. Parts 1 to 3 are written: the start, the tables of every part, the slot after a filing, uploads, what other packages bring; archives; and capturing an address, with the requests.

## Owed by others

- `app/plane`: `startGathering` after `startCapture`, before anything is filed, with `items` bound by `GATHERING_ITEMS`, `largeArchives`, `fileHold` and `captureHold`.
- `edge/words`: the codes and acts of uploads are as they were. `deferred`, of a part of a page (`PartNotHeld`), is now met wherever nobody asks for the part, as of a page somebody uploaded: "Not asked for: nobody's request brings it in." `registration_refused` and the codes of a start are met by no member.

- `app/plane`: `largeArchives` is `null` where the installation has no archive worker, and else `{ worker, keyOf }`, `keyOf` being `fileKey` of `kernel/store` over the captured files.
- `edge/words`: no code of an archive is new.
- `app/plane`: once `startGathering` has answered, `registerNamedRequests` with the readers of `slice/operations`, and `registerRunReader` with that of the package that runs the assistant. This package registers itself with fetch, provenance and the log of looks for the kind `request`, and nobody else does.
- `edge/words`: codes a member can newly meet, with a proposed sentence. `capture_stopped`: "Civicsmith stopped each time it worked on this. That says nothing about the site." `browser_stopped`: "Civicsmith's browser stopped each time it opened this. That says nothing about the site." `format_not_taken`: "The file there isn't of a kind this asks for." In the log of looks, as a condition: those three, `capture_unfinished` ("The request ended before the site had answered.") and the reasons of `NotCapturedReason`; a detail with the code `capture`, whose values are `reason`, `status` and `unprotected`; and the bounds `over_limit_…`.
- `edge/words`: nobody meets `named_requests_registered`, `run_reader_registered`, or a refusal of a run's (`run_missing`) but through the assistant.

## For the canon

- `intake/gathering` `ArchiveWaits`, `EntryState` (`k2b07q`, `p5p0rd`): no code says that the team's own copy was cut off each time at an archive, or at one file of it. The archive then reads `not_opened` or `needs_memory`, and the file `waiting`; it is tried again after a day, then two, and so on, and nothing is said of the source. Recommended: `stopped_here` as a fifth `ArchiveWaits.why`, for both. Technical.

- `intake/gathering` `NotCaptured` (`sm9h8n`): a page built in the browser that sent only a shell and asks for a password is refused with `login`; the same comment says that such a page is captured when its own address, `target`, is named. For a sign-in page that is itself a shell both can't hold, and nothing in what comes tells the two apart. It is refused. Recommended: say so in the comment. Technical.
- `intake/gathering` `CaptureUnfinished`: the comment says that no act answers it, but `captureAddress` has to answer something where its own request was withdrawn, or forgotten with its act, in another call meanwhile. It answers `not_captured` with this code. Recommended: say so in the comment. Technical.
- `intake/gathering` `registerNamedRequests` (`rsmtt6`): whether an own request covers an address that a redirect of its own address leads to isn't said, and `Mandate` of `intake/fetch` says that a request judges one as any other. It covers it, or whatever waited its turn would be refused where the member's own call follows. Recommended: say so in the comment. Technical.

## Must act

- `intake/gathering` * -> none: no item's signature or promise has changed.
