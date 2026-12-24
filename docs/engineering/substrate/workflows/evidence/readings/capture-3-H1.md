# capture, reading 3, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/asking.ts:83 (address: read.value.raw), and the same in asking.ts:116, src/requests.ts:343 and 405; it fails at src/steps.ts:350 (landed -> must(done, "a fetched file"))
- Source: contract.ts captureAddress: "A refusal is given before anything is sent; whatever the source answered is recorded, and is no refusal"; CaptureStopped; canon vpss8v (capture is unconditional), cx8aw6, 19f91f (an expected refusal is a code, never an exception)

SERIOUS. An address that is accepted, asked and answered with 200 is never filed where provenance will not take its spelling. The op then throws, and the member is told in the end that the team's copy stopped.

Cause: `addressOf` judges by fetch's `readPublicAddress`, which accepts an address with a line break at its end, or one that holds a login inside it (`https://records.example.gov/go?u=https://user:pw@other.example.org/x`, `...?from=ssh://git@github.com/x`). The request keeps the address raw, and `observationOf` (steps.ts:265, 271) gives that raw text to `recordReceipt`. Provenance refuses it as `observation_malformed`: a control character, or a login within the address. `landed` treats that as a defect and throws. The upload route checks both cases beforehand (uploads.ts:88-90, trim, \p{Cc}, holdsLogin), and `recordUncaptured` trims. The address routes do neither.

Shown by my probe in workerd (scratchpad check-H1/r3, p.cases.ts and q.cases.ts):
- `captureAddress("https://records.example.gov/minutes/12.txt\n")` was asked, answered 200, and threw `capture: a fetched file was refused (observation_malformed)`.
- The alarm's consumer then threw on the next firings, and the request ended `refused` with `why: capture_stopped`.
- The nested https login gave the same result, and the nested ssh login threw the same error.
- `askForCapture` with the line break made the consumer throw at five firings in a row, and the request still read `waiting`.
- A redirect to such an address is filed, so only the asked address is affected.

By the lines, `requestCapture` and `captureUnder` keep the address raw in the same way. A pasted address with a line break at its end is an ordinary input.

The like, by the lines and not probed: `fileOnItsOwn` gives a part's address to provenance unchecked (src/parts.ts:106-124), and a refusal throws at parts.ts:192.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/uploads.ts:95-96 (arrivalOf, own_browser); it fails at src/uploads.ts:352 -> src/taken.ts:76
- Source: contract.ts ArrivalMalformed, beginUpload (what is stated is judged as the upload begins) and finishUpload (its listed refusals); canon qpt20g, 19f91f

SERIOUS. A file fetched in the member's own browser from an address that holds a login within it can be uploaded whole and never filed.

`arrivalOf` checks an `own_browser` arrival for its `copy` alone. The address of the hand-over (`handed.address`) is never held to what the `given` route is held to (`holdsLogin`, uploads.ts:89). `beginUpload` therefore accepts it and spends the ticket, and all the parts are taken. `finishUpload` then throws, because provenance answers `observation_malformed` and `answered` takes that for a defect.

Shown by my probe in workerd (check-H1/r3/workers/q.cases.ts, case `own`), with address `https://records.example.gov/go?u=https://user:pw@h.org/x`:
- The ticket was given, `beginUpload` and `putUploadPart` were accepted.
- `finishUpload` threw `capture: a file that was judged was refused (observation_malformed)`, and threw the same when called again.
- The upload stays in `openUploads`, and by uploads.ts:419-433 it is dropped after seven days with its bytes. The ticket is spent and the member was told no reason.

`beginUpload` lists the refusal `ArrivalMalformed`, which should have come before anything was sent.

## H1-3

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/contract.ts:264-269; /home/user/wt/p10-capture/packages/intake/capture/src/tables.ts:729 (UNWANTED) and 773 (COPY_REFUSED)
- Source: contract.ts CAPTURE_PACKAGE; canon j69h1r (an export carries every declared table by its export class, naming what travels without rows)

`CAPTURE_PACKAGE` lists what is never exported: purposes, suggestions, requests, and what this copy alone needs to know of its files. It then promises "Every other table is exported, or is stated as derived". Two tables outside that list are declared `never` and are not derived.
- `unwanted`: which members want no suggestions (`wantSuggestions`).
- `copy_refused`: why a member's last redacted copy was refused.

In a team's copy put back, a member's choice to have no suggestions is therefore gone, while the contract says such a table travels. Either the contract must name them or the class is wrong. `unwanted` is the one with an effect.

## H1-4

- Marked serious by the checker: no (severity given: standard)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/received.ts:100 and 129
- Source: canon 19f91f (packages return codes; words are bound only at the edge), group emxdxn

`AT_THE_DOORBELL = "handed in at the team's doorbell"` is an English sentence written by the package into the receipt of every pulled file, as its `in_hand` custody. Custody is where a member's own words stand (`InHandLocator`), and provenance's hops carry it to readers. It is bound to no code, so the edge cannot word or translate it, and a reader cannot tell it from what a member stated. The locator needs some text there, so the mend may belong to `kernel/provenance`, whose doorbell route could do without a custody note.
