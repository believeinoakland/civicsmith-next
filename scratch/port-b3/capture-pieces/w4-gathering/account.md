# w4-gathering, 4 of 4: `intake/gathering` is written whole from its contract

Branch `claude/w4-gathering`, pushed, with `origin/claude/w4-capture` merged up to b13a26658. Every item of `contract.ts` is bound and `src/later.ts` is gone. `pnpm check packages/intake/gathering` passes over the real packages beneath (its tests take 2 minutes), `biome check` is clean and the key list is what the canon says. No case is left unrun.

**Part 4.** `bringing.ts` brings in what is to come of a page: one call at a time by a claim, signed in in the member's or the run's own call, else by `capture-continue`. `reading.ts` reads pages filed unread, and every page of a copy put back once its document is in use. `parts.ts` has `partsOf`, `pageParts`, `wholenessOf` and `fileOnItsOwn`; `forgetting.ts` `forgetGathered` and `cutGathered`; `items.ts` `GATHERING_ITEMS` and its two producers; `readings.ts` the readings and the rebuild. The tables in the head of `state.ts` were changed first. Their walks: requests in `requests.cases.ts` and `parts.cases.ts`; pages in `brought.cases.ts`, `removed.cases.ts`; parts in `parts.cases.ts`; archives in `unpack.cases.ts`; uploads in `brought.cases.ts`. Not walked: a page's third reading cut off, a page `unreadable` that comes again, and a page's leave failing three times (`visit`); the tests' world can't cut a reading off.

**Contract changes: none.** Must act: nobody, for this package.

**Notices.** Read by writer 1 and asking nothing of the code but the last: n5vv9hhyn nbgj34bwg ndp984gtz ne1v1kaa0 nfzqbqfc9 nkjpk5yhj nnqqa1ak4 nqars87gr nv2rxb2e6 nv4gvbcw7 nw1s6k8he; `nee07ts06` (a stop of our own is told as one) is met. Still open on this package: n5vv9hhyn, nv2rxb2e6, nfzqbqfc9, and n262pyq6z, which came since (`ybn987` names the family's packages; nothing for the code). Close them with the pull request's number.

**Decisions of part 4, each with its tradeoff**
- The browser down, or our files out of reach: the page waits a quarter of an hour. A stop at one part is counted, and the page's other parts wait those times too, since the plan is asked in order.
- A part the source refuses or fails is not asked for again. A page asked for again only for a new leave is: an hour, then a day later. Its body is let go unread, so its source is asked once more for nothing kept.
- An earlier page's stylesheet, font or the like stands in only for the same host, never where signed in or from an archive, and only from a fetch and not from what a browser loaded: more is fetched, nothing false is held.
- Parts whose act stands no more, with no other request to bring them, are given up as `deferred`.
- The plan is written with each part settled: more writing, and nothing is asked twice after a cut-off.
- In a copy put back, parts that were to come are told as `deferred` and stay unsettled, so that a request that meets the page brings them in. The contract says that such a page "is asked for no more": read as, by itself.
- A request's row keeps the arrival it made, and that it was ever signed in, so that a cut reaches one retried unsigned.
- A part at an address that was cut back is found by a digest of that address, which states nothing.
- The page's detail item says `not_whole`; the summary keeps `captured`, with the letter.
- The kinds of item are `gathering-1` and `gathering-2`.

**Decisions of parts 1 to 3 that stand.** `found/recognisers` is a dependency and `fleet/browser` a devDependency. No archive save for what members bring. An archive is opened only once given as sound; one at which calls are cut off is taken up ever more seldom, never refused. A member's call takes up no file after 150 s, and waits 8 s for an answer to begin, 10 s for the file: a slower source is asked twice. A source that fails in a member's own call answers `going_on`, waiting an hour. Rendering goes on by itself but in a signed-in call. A file is taken up where it broke off only by a strong tag, in 8 MiB parts. `captureUnder` answers the request that stands already. `not_found` is an absence; a file too large or of a format not taken is present. A member who left is told of as paused at once, written at the next firing; its To-do stands from then.

**Gaps in the contract, on the unit's page, each with a recommendation (all technical, no question for Bob)**
- `GATHERING_ITEMS` promises the offer of `heldDocument`, which is `intake/review`'s, above this package. **That promise is not kept:** the item names the document, and offers `retryCaptureRequest` alone. Whoever lands the unit changes the comment, or gives this package the op at its start.
- `RequestState` has no way from `paused` to `captured`; the code goes there where nothing is left to come, or the To-do could never end.
- `RenderLoad` of `intake/fetch` doesn't say when an archive took what a page loaded: such a part made a document states the page's own instant, which may not be the part's.
- `ArchiveWaits` and `EntryState` lack `stopped_here`; a sign-in page that is itself a shell; `capture_unfinished` as an act's answer; that an own request covers what a redirect leads to; and names that capture won't take in `admitImported` and `admitRegisterPart`, told as `observation_malformed`.

**For the last unit** (`app/plane`, `edge/words`, `tools/world`): the page lists how it is started, the new codes with sentences, and the codes nobody meets.

**By accident.** Writer 3 opened a test file of `intake/fetch` and saw lines of `intake/member-sign-ins`; writer 4 saw a few lines of `found/html-capture`'s contract, `intake/capture`'s sources and the tests of `intake/file-safety` and `captured-files` in searches. Nothing of the old capture was opened.

**History.** Two commits of part 4 are named "wip" and lack the attribution lines: they were on the remote before they could be joined, and nothing was forced.
