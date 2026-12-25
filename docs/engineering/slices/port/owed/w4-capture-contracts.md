# w4-capture-contracts: the contracts on paper of the pieces of `intake/capture`

The papers are in [`../../splits/contracts/`](../../splits/contracts/), made by script from the contract on `claude/p10-capture` with what `main` has changed since that branch left it. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `intake-captured-files.ts` | 23,594 | 24,977 | one |
| `intake-capture.ts` | 86,124 | 89,735 | two |
| `intake-gathering.ts` | 76,205 | 79,000 | two |
| `intake-review.ts` | 60,287 | 63,095 | one |
| `intake-withholding.ts` | 57,815 | 59,790 | one |

**Five pieces, and not the drawing's four.** With all it must promise, `intake/capture` measured 102,445 (its items alone 60,229), over the 90,000 past which a contract is cut again. So the bytes of what is captured went down into `intake/captured-files`, beneath it: keeping a file whole or in parts, its kind and limit, the one index of who names a file, reading back, clearing, and the raw bytes. It is where `ORDER.md` said to cut next. The line is clean: that package knows a document by its id and nothing else. `intake/capture` passes on its types and `CAPTURE_LIMITS` for good and answers `filesArrived` itself, so one user takes a new handle for it, `intake/file-safety`, which changes its start in this wave anyway. `intake/capture` is close to the limit: whatever is added to it later is measured first.

Of the 293 items of the source each stands in exactly one paper, 225 word for word but for the name of the handle. Six are divided (`CAPTURE_PACKAGE`, `CAPTURE_READINGS`, `captureRebuild`, `CaptureStart`, `startCapture`, `CAPTURE_ITEMS`; the last is `GATHERING_ITEMS` and `WITHHOLDING_ITEMS` now). `BrowserStopped` and `CaptureStopped` stand in `intake/capture`, since `PartNotHeld` names them, and `intake/gathering` passes them on. What else changed is listed under "Owes".

What stands under "Met" holds on `main` once the piece's code has landed.

## Met

- `intake/capture`: "`captureUnder` says by which route a document came" (row 30, `njh20b4hs`): `served` of `Captured` and `AlreadyHeld` (`CopyServed`: the route, the address that served it, whether a redirect led there, and when the source served it or the archive took it); and for an order that ends later `confirmed`, `served` and `refusal` in `requestsEnded` of `intake/gathering`.
- `intake/capture`: "List the files of an archive for no caller": `filesInArchive` of `intake/gathering`.
- `intake/capture`, `slice/content`: "When a document was read again, and when it went out of use": the second, by `outOfUseSince`. When it was read again is the reader's to say.
- `intake/capture`: "Who captured a document, and what was done to its standing since": the op `documentStanding` of `intake/review`, for up to 200 documents in one call, so Find's rows need no call each.
- `intake/capture`: "An op that answers the origins declared of a document": `originsDeclared` of `intake/review`.
- `intake/capture`, "Keep an expunging `terminal`": `expungeDocument` says terminal, never undone; `openToTeam` and `approveRedaction` say reasoned.
- `intake/gathering`, `intake/withholding`: the seven items the new names leave out are in.
- `intake/capture`, flaw `nee07ts06` (row 28): beside `CaptureStopped`, a part of a page says it too (`PartNotHeld`), `NotCaptured` says for which codes nothing is told of the source, the request's states count our own stops apart, and the item to a member has its own code, `stopped_here`.
- `intake/capture`, flaw `n9n5sk9q0` (row 29): `digestsOf` answers `nothing_captured`, and now `companionOf` and `linksOf` of `intake/review` do too.
- `slice/following`, `following-build.md`: `forgetRequestsUnder` of `intake/gathering`. It reaches every request the act's orders made. It doesn't reach the documents, others' requests, the log of looks or the attempts of `intake/fetch` (item 554 (f)). `requestsEnded` gives an order whose act is gone once, as `refused`, and one that was forgotten never.
- `slice/registers`, `registers-build.md` T4 and V18: the source already hands the forgetter the hold's answer whole; `giveWayToCopy` now says so. A member's own redacted copy of a document since expunged is found by `madeFrom` of `intake/capture`, new.
- `slice/assistant`, `assistant-build.md` C1, and `slice/understanding`: `registerDocumentForgetter` says that a package of another scope registers none and goes by `documentsGone`.
- `intake/capture`, requirement notices `c3bj1m` and `8fe7av`: `VerdictBasis` says both; the comment on `WatchedReader` holds as it is. `j69h1r` with item 556: each package's declaration says what never leaves in either kind of copy, what goes to administrators only, and whose words a reduced copy leaves behind. The notices are closed by the pull requests that bring the code.

## Owed by others

**The order, for the coordinator.** Today each new handle is `Capturing` by another name. When the code lands they part, and whoever asks a piece with another's handle no longer compiles. So the handles must be taken before the family lands, not after it, as wave 3 did it: first `intake/gathering`, `review` and `withholding` get their own start and handle on `main`, while they still pass their items on; then each user takes the handles, and each test's world starts the pieces through one starter in `tools/world`. The landing then changes the pieces, `app/plane` and `tools/world` alone. `intake/captured-files` can land before the four, by itself: nobody but them uses it.

- The plan of the splits: `splits/ORDER.md`: "In short", one piece more (71) and one job more; `captured-files` beside `docket-inbox` and `addresses` as the ones more. Wave 4: **W** `captured-files`, `capture`, `gathering`, `review`, `withholding`, its jobs 3 + 9 + 5, and "users of capture 2" begin before the family lands. Step 4: `captured-files` lands first, then the four together. "The likeliest to be compacted": `capture` loses about 44 KB of source and its row says 86 of contract; for `gathering` the next cut stays the archives. "Canon entries": `captured-files` has none yet.
- The plan of the splits: `splits/README.md`, the row of `capture`: `captured-files` 25, `capture` 90, `gathering` 79, `review` 63, `withholding` 60.
- The plan of the splits: `splits/capture.md`, a line at its head: "Five pieces, not four: `intake/captured-files` stands beneath `capture`, which passes on its types and `CAPTURE_LIMITS` for good. `intake/review` takes attestations too. The contracts are in `contracts/`." It replaces "`capture` keeps one index", "put, read and read back files", and the start of its order of building.
- `app/plane`: starts, after `startAttestations`: `startCapturedFiles` (store, captured files, scheduler, clock), `startCapture`, `startGathering`, `startReview`, `startWithholding`. `captureHold` goes to the last three and to no other; the handle of the files to those, to capture and to `intake/file-safety`. It adds five declarations, five readings and the rebuilds of captured-files, capture, gathering and review, in that order; binds `GATHERING_ITEMS` and `WITHHOLDING_ITEMS` for `CAPTURE_ITEMS`; and gives `rawFiles` with the files' handle. `forgetters` and `resting` go to `startWithholding`. The archive worker (from 400) goes to `startGathering`.
- `app/plane`, the slots: `registerFileUse` (captured-files), `registerPaidReader` (capture), `registerNamedRequests`, `registerRunReader` (gathering), `registerContested`, `registerWatchedReader` (review), `registerRestingReader`, `registerDocumentForgetter`, `registerPublishedReader` (withholding). What follows a filing and what wakes each piece fill themselves as they start.
- `intake/file-safety`: `keeping: FileKeeping` for `registerFileUse`; `withholding: WithholdingActs` for `whoMayOpen` and `registerDocumentForgetter`; `gathering: Gathering` for `archiveEntries`; `capturing` stays for `arrivalsOf`, `gradeOf`, `useJudged`, `filesArrived`.
- `intake/sources`: `withholding` for `cutPaidAddress`, `documentsGone`, `expungeDocument`; `gathering` for `admitPulled`; `reviewing: Reviewing` for `heldDocument`; `capturing` stays. Its test's `CaptureStart` changes.
- `intake/acquisition`: `reviewing` for `heldDocuments`; `withholding` for `registerDocumentForgetter`; `capturing` stays.
- `slice/operations`: `gathering` for `captureUnder`, `registerNamedRequests`, `requestsEnded`, `requestsUnder`; `reviewing` for `heldDocuments`, `stillWaiting`; `withholding` for `registerDocumentForgetter`; `capturing` stays. From 400: `capture_stopped` counts as a stop of our own. By `served` it tells that a source went back to an earlier text, which mends row 30 there.
- `slice/following`: `gathering` for `captureAddress`, `captureUnder`, `requestsEnded`, `requestsUnder`; `reviewing` for `heldDocuments`, `newerDocuments`; `withholding` for `registerDocumentForgetter`; `capturing` stays. From 400: `capture_stopped` as in `slice/operations`.
- `slice/restore`: its tests name five readings and four rebuilds, and `companionOf` and `linksOf` take `Reviewing`.
- `slice/registers`: `gathering` for `admitRegisterPart`, `captureAddress`; `reviewing` for `heldDocuments`; `withholding` for `giveWayToCopy`, `registerDocumentForgetter`; `capturing` stays.
- `slice/content`: `gathering` for `archiveEntries`; `reviewing` for `heldDocuments`, `newerDocuments`; `withholding` for `registerDocumentForgetter`; `capturing` stays. An archive nobody asked about is read by `filesInArchive`.
- `slice/docket`: `reviewing` for `heldDocuments`, `newerDocuments`; `withholding` for `documentsGone`, `expungeDocument`; `capturing` stays.
- `slice/find`: `reviewing` for `heldDocuments`, `newerDocuments`; `withholding` for `registerDocumentForgetter`; `capturing` stays. `DocumentFacts` no longer has `setAside`.
- `slice/import`: `gathering` for `admitImported`; `reviewing` for `heldDocuments`; `withholding` for `documentsGone`; `capturing` stays.
- `slice/inquiry`: `reviewing` for `asideActsOf`, `newerDocuments`; `capturing` stays. When a leg came to stand so: `outOfUseSince`.
- `slice/contradiction`: `reviewing` for `heldDocument`; `withholding` for `documentsGone`; `capturing` goes.
- `slice/case-drafts`: `withholding` for `documentsGone` in place of `capturing`. `slice/standing`: `withholding` for `registerDocumentForgetter` in place of it. `slice/steps`: `reviewing` for `heldAt` in place of it. `tools/template`: `withholding` for `documentsGone`.
- `slice/assistant`: its comment on `requestsEnded` names `intake/gathering`.
- The tests' worlds that start capture themselves: `intake/acquisition`, `intake/file-safety`, `intake/sources`, and `slice/case-drafts`, `content`, `contradiction`, `docket`, `find`, `following`, `import`, `inquiry`, `operations`, `registers`, `restore`, `standing`, `steps`, with `tools/world`. Each must now start captured-files, capture, gathering, review and withholding; `slice/restore` alone needs no withholding. No test can do without gathering: until it fills the slot after a filing, every filing throws. `file-safety`, `restore` and `registers` have a few cases more from 400.
- `edge/words`: the acts `documentStanding` and `originsDeclared`; the code `stopped_here`; `capture_stopped` and `browser_stopped` of a part; `follows_filing_registered`, `files_unstartable`; `nothing_captured` beside `companionOf` and `linksOf`; and each code under the package that now has it. From 400: words for its new codes, and three refusals worded anew.
- `dist/bundler`: names the archive worker, from 400.
- `ui/document`, `ui/find`: show `documentStanding`; `ui/document` lists `originsDeclared`.
- `slice/publication` (wave 5): offers the `PublishedReader`, from its `placesCarrying`, without the editions that only name a fingerprint and what was deleted; the root registers it. The branch's comment named `slice/docket-signing`, but which files are published, and where each stands, is `slice/publication`'s by `splits/publication.md`.
- `slice/content`, `intake/text`: when a document was read again, for `slice/inquiry`.
- `kernel/store`, `slice/export`: a way to say of a column that a reduced copy leaves its words behind where they may name somebody (item 556 (f)): the words of a signed account (`intake/review`) and a stranger's note (`intake/capture`).
- `intake/inbox` (wave 5): takes the waiting files in place of `intake/sources`; the comments on `waitingFiles` and `WaitingFiles` then name it.

## Owes

For whoever writes the code. Each piece is written from its paper alone.

- `intake/captured-files`: a new package, made by the unit that writes it: `found/formats`, `found/runtime-limits`, `kernel/grammar`, `ops`, `record` (types), `scheduler`, `store`. Consumers `capture-read-back`, `capture-clear`. No ops, no items. Tables: the files kept, the files begun with their parts, who names a file, the positions given. The rule that keeps a file from being cleared too soon: one never named is cleared a day after it was last kept, one whose last name was let go at the next run.
- `intake/capture`: depends on captured-files, `intake/attestations`, `intake/fetch` (types), `found/html-capture`, `found/redaction` (types), and `kernel/authority`, `dimension`, `grammar`, `ops`, `provenance`, `record`, `store`. Not on `intake/member-sign-ins`, `slice/looks` or `kernel/scheduler`. It alone writes documents to the record, since a package writes only its own types: hence `moveDocument`, `setDocumentEdge`, `limitDocuments`, `openDocuments`, `forgetCaptured`. Ops: `weighDocument`, `observationsOf`.
- `intake/capture`, by `attesting`: `oweAttestations` in `fileDocument`, `fileUnchanged`; `armAttestations` in `armCapture`; `attestationsOf` for the grade note and `askedUnchanged`. Never `cutFetchedAddress`, `keepIndexRows` or `keepDocumentPlace`.
- `intake/gathering`: depends on the two beneath it, `intake/fetch`, `intake/member-sign-ins`, `fleet/archive-worker`, `found/html-capture`, `formats`, `formats-container`, `runtime-limits`, `slice/looks`, and `kernel/authority`, `dimension`, `grammar`, `notice`, `ops`, `provenance`, `record`, `scheduler`, `store`. Consumers `capture-continue`, `capture-unpack`; items `GATHERING_ITEMS`. It records the looks, and answers fetch, provenance and the log for the kind `request`. By `signIns`: `takeHandOver` as an upload begins, and `keepDocumentPlace` only for a place that `oweAttestations` doesn't keep: a page's parts finished at another place, and what was cut from a page or an archive that came signed in.
- `intake/review`: depends on the three beneath it, `intake/fetch` (`archiveFolder`), `intake/attestations` (`attestationsOf`, for `reviewForRelease` and a verdict by a timestamp), `found/html-capture`, `recognisers`, `signatures`, `slice/looks`, and `kernel/authority`, `credentials` (`keyStanding`), `grammar`, `ops`, `provenance`, `record`, `scheduler`, `store`. Consumer `capture-derive`; no items. It registers the edge kind of `corroborateCopy` with its own hold and has capture write each edge.
- `intake/withholding`: depends on the four beneath it, `intake/attestations` (`forgetDocument`, `cutAddress`), `found/redaction`, `slice/looks` (`cutLookAddress`), and `kernel/authority`, `grammar`, `notice`, `ops`, `passages`, `provenance`, `record`, `scheduler`, `store`. Consumer `withholding-clear`; items `WITHHOLDING_ITEMS`.
- `intake/withholding`, the order in one expunging, inside `askHold`: `PublishedReader`, the forgetters, `forgetGathered`, `forgetReviewed`, `forgetDocument`, `forgetCaptured`, its own rows; after the commit `armCapture`. In one cut: `cutArrivals`, `cutGathered`, `cutReviewed`, and, unless `wholeElsewhere`, `cutAddress` and `cutLookAddress`. In one limiting: its own judgments, `fitLinks`, `limitDocuments`. In one opening: `openDocuments`, `fitLinks`.
- `CaptureStart`, field by field. `store`, `ops`, `clock`, `randomness`, `record`: each piece has its own (captured-files no ops, record or randomness). `files`: captured-files. `derived`, `linksTo`, `systemOf`, `systemKnown`: review. `scheduler`: all but capture. `items`: gathering, withholding. `provenance`: the four. `fetching`: gathering, review. `attesting`: capture, review, withholding. `signIns`: gathering. `looks`: gathering, review, withholding. `contribute`: the four. `activeMember`: capture, gathering, withholding. `joined`, `everyProject`: capture, withholding. `demandKnown`, `redactor`, `forgetters`, `resting`: withholding. `largeArchives`: gathering. `owners`: none, since no promise needs it: `HolderTold` names projects, and the record judges what is one. The five types that pointed upward stand with their fields: `LargeArchives` in gathering, `SystemOfAddress` and `KnownSystem` in review, `KnownDemand` and `Redactor` in withholding.
- One keeper for each fact, beside the drawing's: when a document went out of use, `intake/capture`; that something is due to be made of a document, `documentsDue` there; the arrivals at an address, `addressServings` there, by which review tells versions, repeats and a link's target; how whole a page is, `wholenessOf` of gathering.
- `intake/capture`, changed from the source beside what "Met" says: `DocumentFacts` without `setAside`; `Completeness` counts a page not yet read as one still to come, since a pull is one transaction in which nothing can be read; `CopySaid`, by which a redacted copy speaks for itself.
- `intake/withholding`, changed beside that: `limitToProjects` says that a captured page's link to a document keeps nobody from limiting it, since it is no citation (`gse9ge`); `fitLinks` withdraws the edge first.
- `intake/gathering`, `RequestState`: its comment is the one table of a request's states; one test walks it.
- `intake/gathering` takes two checkers by its size as bound. Its archives could go into a package of their own at the cost of five users' imports (`intake/file-safety`, `slice/content`, `slice/find`, `ui/intake`, `edge/words`) and no fact on both sides; it isn't done, since the paper is far under 90,000. Whether its source is too large for one job isn't known.

## For the canon

To be folded once this has merged and before a piece lands.

- A new package entry in `ywmjnp`. Title: "`intake/captured-files`: the bytes of what is captured". Body: "Each captured file under its digest, whole or as its parts come: what it is, its kind's limit, which document names it, and when it is cleared. It knows a document by its id alone. The bytes leave it for `intake/file-safety`, and for the packages that file, make and withhold documents, which keep the rule of a file's use." Why: "Together with `intake/capture` it passes the size that a contract is held to."
- `w2v7z3`, body: "A document as evidence: the one act by which a file becomes one, whichever route brought it; how, when and by whom each copy arrived; the capture's grade; its weighing, how its source stands, what it was captured for, whom it is limited to and who holds it. Capture is unconditional; what decides use is `intake/file-safety`."
- `39fkyd`: its last sentence goes; "The document and its arrivals are kept by `intake/capture`, and its files by `intake/captured-files`" replaces the one before it.
- `hcfqvy`: its last sentence goes, and "links and its folders; and what members do on reading it over: ... release it for use" gains "or retire it, and who did what to it".
- `h3rj9m`: its last sentence goes; "It also cuts back the address of a paid result." is added.
- `n86pp6`, last sentence: "Who may redact and the log are `intake/withholding`'s; the original is `intake/capture`'s."
- `ybn987`: `intake/captured-files` joins the packages named on the capture side.
- `ywmjnp`: its words hold.
- The 18 entries that the four implement alike, divided by which items cite an entry under each (`cf` for captured-files, `c`, `g`, `r`, `w`): `xaq6ek` c g r; `d9hd76` cf g r; `rrsk3k` g; `rzm1jd` c g w; `ybn987` all five; `sg21ja` c g r; `bva6ac` c g; `5gt6dr` cf c g; `08pw87` r; `sh2gpe` c r; `5mwm51` cf g r w; `f40kxj` r; `d5mrpb` c r w; `1a42tc` cf c; `qq843j` g; `nrp3hh` cf c g; `n1rbbn` r; `agzv4n` c g.

## Must act

- `intake/capture` * -> none: no contract of a package has changed; the papers are documents.
