# capture, reading 4, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/steps.ts:239-245 (visitAgain), with src/refusals.ts:113-133 and src/settle.ts:73
- Source: contract.ts PageAs ('while no browser is free the capture waits'); NotCaptured ('A browser of the team's that is down or full is no answer of the source's, and the capture waits for it, unless it stops at this very work each time'); CaptureRequest ('asked again within the hour ... neither counts as a failure'); canon 9vj5qy, v4374t

SERIOUS. A capture that waits for the team's browser is ended or filed otherwise after about an hour, though the browser never tried the page. A visit lasts ten minutes. Each time the alarm returns after `browser_down` or `browser_full`, renderPage answers `visit_over`, visitAgain opens the visit anew and counts `tries.visit`, and that count is never put back when the attempt ends in a wait for the browser. Once it reaches MOST (3), visitAgain answers `unrendered(job, came, {})`. A shell is then refused `application_shell` with `reason: null`, and its look is recorded indeterminate. An `as_seen` page that is no shell is filed as it was served, with `rendered: null`. Probe (check-H1/one.cases.ts case A; check-H1/two.cases.ts case A): with visits answering `browser-unreachable`, after 30 minutes the shell's request is `waiting`/`browser_down` with tries {visit:3}. After 1 hour it is `refused application_shell`, and the as_seen page's is `captured`. With `browser-full` and an `until` 11 minutes on, the outcome after 1 hour is the same. So a one-hour outage loses the capture for good and tells the member that the page is only a shell. The count should hold only for a visit that is over as soon as it is opened.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/come.ts:208-209 and 267-275, src/steps.ts:101-105
- Source: canon rvqh7x ('refused ... with its size and the limit'), s3h044 ('a file over the limit never reads as within it'); contract.ts NotCaptured.statedBytes, OverLimit

SERIOUS. A file refused as over its kind's limit is told with the size the source stated even where the bytes that came were more than that. A source that sends its answer compressed states the compressed length, so the size told reads as within the limit. readInto refuses on `Math.max(came, statedBytes)` but tells `facts.observed.statedBytes`; judge refuses on `kept.bytes` but tells `statedBytes ?? kept.bytes`. Probe (check-H1/three.cases.ts): a text/csv body of about 61 MB served with content-encoding gzip and content-length 4000000 answers `over_limit_sheet`, statedBytes 4000000, limitBytes 52428800. The member and the request are told that a 4 MB file is over a 50 MB limit. Fetch's own `body_too_large` gives `null` for a stated size that the body went past; capture's two places do not.

## H1-3

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/outcomes.ts:100-110 (heldThere), used by src/steps.ts:361 and 384 (fileCame), with src/steps.ts:267-272 (observationOf)
- Source: slice/looks LookChange ('first: seen for the first time'); contract.ts captureAddress ('A look is recorded in the same commit'); canon jv4qyf ('"nothing changed" is stored as evidence')

SERIOUS. The look at an address that is itself a web archive's copy is recorded as `first` every time, though the team holds the document and has looked there before. Such an arrival is kept at the address the copy is of (`asksArchive ? through.original : row.address`), while heldThere asks what is held by the request's own address, the archive's. So `before.latest` is always null, and `change` is always `first`, never `unchanged` or `changed`. Probe (check-H1/one.cases.ts case C): one web.archive.org address captured three times an hour apart answers captured, already_held, already_held with the same document, and the log holds three looks of that subject, each `change: 'first'`. By the same null `before`, a later failure there is recorded at level `internet` as though nothing were held. The log of looks is evidence, and here it states something false.

## H1-4

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/requests.ts requestCaptureRun (the `before !== null` update and the final `if (refused) return refuse(over)`), and retryRun likewise; src/refusals.ts:52-55
- Source: contract.ts requestCapture ('The system then captures it in a call of its own'; 'A request the run made of the address goes on so'), retryCaptureRequest; canon 5h729s, rf0e22

SERIOUS. A signed-in requestCapture that is refused destroys the run's pending public capture of the same address. Before the login is tried, the existing public request is rewritten to `needs_login` with ANEW. Where fetch then refuses the login itself (`not_remembered`, `opening_over`, `secret_other`: nobody was asked), the op answers the refusal, but the row stays `needs_login`. Nothing puts back the public turn it was waiting for, and a public requestCapture of the address only answers that stuck request. Probe (check-H1/two.cases.ts case D): asked publicly gives `waiting`; signed in gives `{ok:false, not_remembered}`; the request is then `needs_login`; asked publicly again it is still `needs_login`, though the source would now answer; two days on it is `expired`, never having been captured. By the same lines, a member's `refused` request retried with a login that is refused loses why the source refused it, and can no longer be retried without a login (`request_standing`).

## H1-5

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/refusals.ts:70, 132, 142 and src/come.ts:243, against src/settle.ts:73 (RELEASED) and rest()
- Source: contract.ts CaptureStopped ('stopped, or failed, each time it worked at this, three times in a row'); settle.ts's own words on RELEASED; canon 9vj5qy

SERIOUS, though it needs three cut-off calls. A request is given up as `capture_stopped` for calls that were cut off with whole calls between them. rest() releases the claim with `died: 0`, but every caller that counts something else passes `to: { tries: tried(row, ...) }`, built from the row as it stood with its `died` count, and that overrides the reset. So deaths add up across calls that ran to their end. Probe (check-H1/two.cases.ts case B): after one cut-off call and a whole call that ended (browser stopped), tries are {died:1, failed:1, stopped_fetch:1}. After another cut-off and a whole call that ended (source failed), they are {died:2, failed:2}. After a third cut-off, the request is `refused capture_stopped`, though the source would have answered then. The member is told that the copy stopped at it three times in a row, which is false, and the address is asked no more.

## H1-6

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/grade.ts asksSave (`if (choice !== "ask") return false`), used by src/come.ts askAddress and src/filing.ts file
- Source: canon 2vvmf0 ('The co-archive follows the team's setting ...; the capturing member may choose either way for one capture'); contract.ts captureAddress

Where the capture leaves the archive save to the team's setting and that is on, an address already held with no save held or owed is still asked conditionally, so no co-archive is ever requested. Probe (check-H1/two.cases.ts case E): Ann captures with `declined` and owes [timestamp]. Bo then captures the address with `team_setting`; the source answers 304, and he is told already_held/said_unchanged with [timestamp] owed. A new address captured by Bo in the same way owes [timestamp, archive_save]. A member's `declined` for one capture so holds for every later capture under the team's setting while the source is unchanged. The contract's words ('where the act asks an archive for a save') can be read as meaning `ask` alone, so either the code or the contract's sentence needs settling against the canon.
