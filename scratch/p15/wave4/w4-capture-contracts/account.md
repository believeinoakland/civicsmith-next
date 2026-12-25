# w4-capture-contracts: account

Done and committed on claude/w4-capture-contracts, not pushed: /home/user/w4-capture-contracts/docs/engineering/slices/splits/contracts/intake-{captured-files,capture,gathering,review,withholding}.ts and .../port/owed/w4-capture-contracts.md. Paper alone; nothing under packages/. No package to check or test.

Scripts (scratch folder): build.mjs (makes the papers from source.ts, checks that each of the 293 items stands once, unchanged but where listed; changes.json has the list with reasons), p-files/p-capture/p-rest.mjs (the new words), tc.mjs (type-check with the wave 3 papers in place: the five papers have no error; intake-member-sign-ins.ts alone names Request and Response, which only the runtime's types give).

**Sizes, formatted / bound:** captured-files 23,594 / 24,977; capture 86,124 / 89,735; gathering 76,205 / 79,000; review 60,287 / 63,095; withholding 57,815 / 59,790. The items alone, before (c): 60,229, 55,967, 45,346, 49,424. Two checkers for capture and gathering.

**Five papers, not four.** capture measured 102,445 with its new promises, so the files were cut out beneath it (intake/captured-files), where ORDER.md says to start. Tradeoff: one package, start and canon entry more; `filesArrived` stays in capture over `filesTaken` below, so its promise stands twice, and in return four users keep their handle. capture is 265 bytes under 90,000 as bound: measure before adding anything. Gathering's archives could be cut too, at the cost of five users' imports; not done.

**Changed items, users and reasons:** all in changes.json; the ones with users: `Captured`, `AlreadyHeld` (+`served`; intake/sources, ui/intake), `requestsEnded` (+`confirmed`, `served`, `refusal`; slice/operations, slice/following), `DocumentFacts` (-`setAside`; slice/find), `HeldDocument.redacted` (typed by `CopySaid`, same shape), `companionOf`, `linksOf` (+`nothing_captured`; tests of file-safety and restore, ui/document through ops), `PartNotHeld` and `CaptureEndedCode` (+our own stops; edge/words), `archiveEntries` (same shape, named). `CAPTURE_ITEMS`, `CAPTURE_PACKAGE`, `CAPTURE_READINGS`, `captureRebuild`, `CaptureStart`, `startCapture` divided (app/plane, 16 tests' worlds, tools/world).

**New between pieces:** captured-files: `keptFiles`, `nameFile`, `letFilesGo`, `whyOutOfUse`, `namingOf`, `waitsOutside`, `filesTaken`. capture: `CaptureHold` for the three siblings; `readyFile`, `waitingReady`, `judgeFiling`, `fileDocument`, `registerFollowsFiling` (contract first: what each refuses and what a throw undoes is in `fileDocument` and `FollowsFiling`), `fileUnchanged`, `fileCitation`, the reads, and the acts that move, limit, open, pass, cut and forget. gathering: `wholenessOf`, `pageParts`, `filesInArchive`, `uploadReady`, `spendUpload`, `forgetRequestsUnder`, `forgetGathered`, `cutGathered`. review: `documentStanding`, `originsDeclared`, `fitLinks`, `forgetReviewed`, `cutReviewed`.

**Technical decisions, with tradeoffs**
- The slot after a filing has two halves, one that reads before the transaction and one inside it, and can't refuse. What waits in the inbox is pulled without a reading, so a pulled page counts one part to come until the next run.
- Only capture writes documents to the record (a package writes its own types only), so review and withholding ask it for each state, edge and limit. More promises, one writer.
- review takes `attesting` too, against the drawing: `reviewForRelease` and a verdict by a timestamp need the attestations. `owners` of the old start goes to nobody, since no promise needs it.
- The order within one act (expunge, cut, limit, open) is in the page, "Owes". What is kept beside a removal is cleared within a day of the last holder's going, by a consumer of withholding, and reads as gone at once.
- An expunged document's requests keep the address and name no document, as the log of looks does (item 558 (c)).
- A file never named is cleared a day after it was last kept: no claim is needed between keeping and filing.
- The reader of what is published is offered by slice/publication, not slice/docket-signing (splits/publication.md).

**For the coordinator, before the family lands:** the new handles are one type today, so 15 packages, app/plane and the tests' worlds must take the handles and starts before the landing, as in wave 3, or main breaks. ORDER.md has these two jobs after it. The words for ORDER.md, README.md and capture.md are in the page.

**Notices read, none closed (their code comes with the pieces):** nee07ts06, n9n5sk9q0, njh20b4hs (mended in the words); nsrappgfp, n37hemscx, n881bme8q; nqars87gr, n5vv9hhyn, nv2rxb2e6; nd8btyb3h, n0p1h86ra, nvqsn9tdr; n5bngaqsy, neq1dy5wh, nz76n9gkq.

**Not taken in,** as told: a timestamp over the sealed fingerprint at the capture; fetching a reused part again before signing.

**For writers and checkers:** which start takes which field, each piece's dependencies, consumers, item kinds and slots, and which worlds start which pieces: the page, "Owes" and "Owed by others". Every world but slice/restore's starts all five; that one needs no withholding.

**Questions for Bob:** none. What members newly see (who captured, vouched for and retired a document; `stopped_here`) is what OWED.md, a91wgz and 9vj5qy ask for.

**A slip of mine:** I stopped a runaway script of mine with `pkill -f "python3 -"`, which matches any `python3 -` on this machine, so another worker's could have been stopped with it at that moment. If one lost a script around then, that is why.
