# From the description of pull request 400: what was found in the held code of capture. For a checker alone, after its own findings.

## How it was checked

It was read whole four times by checkers who wrote none of it: three times in two halves, the last time in three parts. **Every reading found serious faults:**

- **First reading:** nine findings, five serious (three in the first half, two in the second).
- **Second reading:** eight findings, four serious (one in the first half, three in the second).
- **Third reading:** eleven findings, five serious (two in the first half, three in the second).
- **Then each fact got one holder** (74267070, item 501), listed in the package's `CLAUDE.md`. Seven answers that differed were mended with it.
- **Fourth reading, after that:** 14 findings, seven serious.
  - *First part, five:* a capture ended while the browser was away (H1-1); an over-large file told by a smaller stated size (H1-2); a look at an archive's own address read `first` every time (H1-3); a refused login took a run's waiting public request (H1-4); calls cut off with whole ones between them were counted together (H1-5).
  - *Second part, one:* the part of a limited document was held by whoever brought it in, who could then open it (H2-1).
  - *Third part, one:* a cut didn't reach the request of the member's own run (H3-1).

All 14 are settled in fa534bf8. Thirteen are fixed; H1-6 is fixed as far as this package can, and the rest is on the page of what is owed. None was rejected.

**Then one fault more, found by reading as the package's division was designed,** and two of its kind found by looking for its like (654c0709). Each was shown by a test that failed on the code as it stood:

- The calls that read one long body (12 at most) weren't counted anew when another body began, so a capture that was coming well could rest or end as `source_failed`. They now go back wherever a body begins, whichever act let the one before go: the file changed at its source, another member took the request over, or a login was refused.
- The browser's stops at a step went on adding up after that step had succeeded, so a page fetched again for whoever took the request over could be told `browser_stopped` after one stop. `BrowserStopped` promises three stops, one each time. The same line mends it for rendering, which has no test of its own.
- The failures of a page that is asked for again for its parts alone added up across its successes, so parts were given up early.

The other counts were read and go back as they should: calls cut off, visits over, tries at one part, digests and links, folders, files put together, archives and steps put off.

**Then the cause was rebuilt** (e8d49f3e, item 517): counts and ends of a request were kept in many places, and are now lines of one table. A test walks every line from every place it names. The rebuild mended what the code did otherwise, among it:

- a purge of a page's document left what the page had loaded, for good;
- one part that ended each call cost a page all its other parts;
- a login refused before anybody was asked still moved a run's day on and took a member's item away;
- a request asked signed in, taken over while a call was at it, went on publicly;
- signed-in calls that were cut off never came to three.

**A checker who hadn't written it then read that rebuild and found five faults, all real** (V1 to V5), mended in 08ea67b9. The four new cases fail on the code before and pass now; V5 is driven by the walk:

- V1: a captured request whose document was expunged could still be told by an earlier refusal.
- V2: a signed-in call whose asker came back before its claim ended wasn't counted as cut off.
- V3: a part taken from a rendering or an earlier copy wasn't counted as it was begun, so one that ended each call cost the page the others.
- V4: of two calls at one part, the later could write over what the first had settled.
- V5: settling a part put back the counts of one request alone, not of every request of the page.

**A check of 08ea67b9 then found three faults of one cause:** the plan of a page's parts was shared by all its requests, while what was counted of a part was kept on each request, and two calls could take up one part. That cause was rebuilt (8095a8d6) as the table of a part's life, which a test walks. Two known faults were mended with it: the attempts that left no look, and the arrivals that `arrivalsOf` left out.

**A fresh checker read 8095a8d6 and found six faults** (V1 to V6), mended in 1dc6ba97:

- V1: the wrong attempt could be told of where a request ended while a later call was at it. New case.
- V2: an opening that ended while it was used was not counted as an attempt. The walk drives it for `captureAddress`; the routes of a run and of a retry were checked by reading alone.
- V3: the browser's stops at a part went on adding up after the browser had carried that part. New case.
- V4: a call kept its claim of a part while it asked for the page itself. The walk now checks that it doesn't.
- V5: a part begun three times was told as not held though a rendering had loaded it. An older case now expects it held.
- V6: a limited document that gave way to a redacted copy the team held openly wasn't among `arrivalsUntold`. New case.

**Then the docket's unit needed one thing more** (#407, "Left open"): once a redacted archive was expunged, nothing told that a file cut from it was the team's own copy, so the original's arrival could be named for a response. 4b616e29 adds `Arrived.fromCopy` for it.

**The check that followed 4b616e29 found three faults, all real** (V1 to V3), mended in 2a7520a2. Two are serious, V1 and V2; that count is this session's own reading, as the account handed on doesn't grade them:

- V1, serious: a call that a host or the browser held back before it asked the source could take the place, in the log of looks, of an earlier attempt that may have asked, unless that one had ended as the source's failure. Now it never does, however the earlier one ended. A call that took up the rest of a body, or rendered a page, and was then cut off left the older attempt as the one told of; that is mended too. One step more in an existing case; the walk holds the two lines to the table.
- V2, serious: a file didn't tell that a limited archive had also brought an archive it was cut from. `arrivalsUntold` of the file names it now, at any depth, and after that archive is expunged. Steps added to the existing case, before and after both archives go.
- V3, a comment: `ARRIVAL_ID` said that what was cut from the team's copy was sent by nobody, also where somebody had sent that same copy.

**Then a932b740** built the published places, and `attemptToTell`, which tells two attempts that were hidden: one that may have asked where the call that ends the request was held back, and that of a member who left, once another takes the request over.

**The check that followed found five faults, all real** (V1 to V5), mended in 7f076d69. Four are serious, V1 to V4, since the log of looks, which the whole team reads, then said something false. That count is this session's own reading, as the account handed on doesn't grade them. One new case shows V1 to V4:

- V1, serious: opening a page's visit anew counted as asking the source, so the log could tell of that in place of the attempt that did ask.
- V2, serious: a call that the source's own answer led to a held host was told as one that asked nobody.
- V3, serious: how an ending attempt came out could be told as of an earlier call's serving: "nothing there" at a time when the file was served.
- V4, serious: a third call that was cut off was told as of when somebody noticed it, and in the name of whoever did.
- V5, a promise of the contract: it said that a published place never tells which file it was. A docket entry carries one copy, so naming the entry names the file. The number stays, since the copy is what an owner may delete (`mtb4xp`); the contract now says so.

**Then the cause of those faults was rebuilt** (76cab190). Capture had worked out from refusal codes, hosts and routes whether the source had been asked. Now `intake/fetch` says it with each answer, and capture's own reckoning is gone.

**A fresh checker read 76cab190 and found three faults, all real** (V1 to V3), mended in 41f0ba54. Two are serious, V1 and V3, since the log of looks then told something false or left an attempt out. That count is this session's own reading, as the account handed on doesn't grade them. One new case covers V1 and V3:

- V1, serious: a call that was cut off or threw while it only went on with an archive's copy was taken as one that may have asked the source, and replaced the attempt that had. With the mend disabled, the case fails. The route by a throw has no test of its own.
- V2: of a visit that no answer came to in time, `intake/fetch` said `yes`, though the browser doesn't say that the host was reached. It says `perhaps` now. Capture takes the two alike. One assertion more in an existing case.
- V3, serious: a signed-in fetch whose opening ended before its source was asked, but after an archive was, was refused as if nobody had been asked, and left no look. The request now stays as `needs_login`, and its attempt is told.

**Nobody but its writer has read 41f0ba54**, which mends these three. Whoever reads it later looks hardest at:

- the mark that `take` sets (`leavesSourceAlone`), with `heard` and `threw`, and `move` in `life.ts` (`heldBack`, `fetchedBy`, `ownEnd`, `hides`, and the reset by `unheld`). No test covers a third call that dies at an archive's copy, nor the reset after `visit_unknown`;
- `ended_in_use`, which fits any refusal of a login in a call that may have asked, not only `opening_over`.

**What stays unknown.** No whole reading of this package was ever clean, so it very probably still has serious faults that nobody has found, and nothing tells how many. Every check of the mends so far has found faults too, the last one included, and most of the last three checks' were in which attempt the log is told of. So the last mends, which nobody has checked, may well hold one more. Of a plain request that `fleet/browser` answers with `not-installed` or `answer-unreadable`, nobody can say whether anything was sent; `intake/fetch` says `perhaps`. For a call that is cut off, fetch gives no word at all, and capture goes by what was left to do.

`pnpm check packages/intake/capture` passed on fa534bf8, on 654c0709, on e8d49f3e (before a reformat of its `CLAUDE.md` alone), on 08ea67b9 (before one comment was wrapped anew), on 1dc6ba97 (before two comments were), on 2a7520a2 and on 7f076d69. `pnpm check packages/intake/fetch packages/intake/capture` passed on 41f0ba54. At 76cab190 `edge/words` passed, and `slice/import`, `slice/registers`, `slice/following`, `slice/operations`, `intake/sources`, `intake/acquisition`, `app/plane` and `ui/entry` type-checked; 41f0ba54 changes only comments in the contracts, so they weren't run again. In `ci` every package's checks passed for 08ea67b9, 1dc6ba97 and 2a7520a2; for 7f076d69 one share failed, since `edge/words` lists why nobody meets each code and lacked `PublishedReaderRegistered`, which a932b740 adds. e708ca58 lists it, and `pnpm check packages/edge/words` passes; its other three shares passed. No finished run of `ci` covers 76cab190 or 41f0ba54 yet: see the checks below. The users of what a932b740 adds are left to `ci`; 7f076d69 changes no exported type. The eight packages that use `Arrived` or `arrivalsOf` were type-checked with 4b616e29, and 2a7520a2 changes no exported type; their tests are left to `ci`. `slice/operations`, `slice/following` and `edge/words`, which 8095a8d6 changed, were type-checked by its builder, and their tests are left to `ci`. `digestsOf`'s type changed, so its two outside callers, `intake/file-safety` and `slice/restore`, were type-checked without an error. `main` has been merged in since; it brought documents alone. The other packages that use capture were checked by `ci` alone.

Some mends have no test of their own: that an opening of a visit refused because nobody was asked is no attempt (the other half of V1); that `gone_published` comes back in a copy put back, which rests on its export class as `still_held` does; that bytes cleared between being kept and written count as a failure of the store; that a page which names itself as a part keeps its row; that `slice/operations` and `slice/following` take `capture_stopped` as a stop of our own; H2-3, a comment alone; that a kept note or a timestamp's verdict tells an assistant nothing of a stamp over a document it may not see (D4); from the third reading, that who wants no suggestions is now exported (H1-3), and that a review with a held timestamp reads the same function as H2-1.

Existing assertions that changed because the behaviour did:

- a request given up after three dead calls expects `capture_stopped`, where it expected `source_failed`;
- receipts of one instant read 0, 1, 2, 3;
- a page given up after three tries says `page_unreadable`;
- a login no longer displaces a signed-in call that is still at work, and a second call at one part yields;
- a request that was tried and then cut, and a run's that expired, leave a look;
- in provenance's `made.cases`, two arrivals at one instant have instants of their own. The refusal where two fit is still tested, on a row written by hand.

Tests that went with the table, since they held the code to what it no longer does: the stops at a page "with no success between them", the first half of "a long body begun anew", and the parts "calls cut off with one between" and "cut off as it asked signed in".

**Not tested:** the branches in `come.ts`, `steps.ts` and `gather.ts` that ask whether a call, visit or part is the last, which the walk doesn't prove; the archive worker's image on Cloudflare (a stand-in alone); a file store down midway; a run that dies while cutting; TAR in bzip2, XZ or Zstandard, and 7z; verdicts by timestamp; a rebuild over a new copy by this package's own suite.

## Left open

On the pages of what is owed (`p10-capture.md`, `p12-asked.md`):

- `fleet/browser` doesn't say whether anything was sent where it answers `not-installed` or `answer-unreadable`, nor outright that `open` asks no site.
- `intake/fetch`'s feed of attempts (`attemptsAfter`) says `held` also of a browser that stopped at its work, and of a redirect that led to a held host, though the source may have been asked by then. No user was found to read `held` as not asked.
- Until `slice/docket-signing` registers its reader, no removal names a published place.
- A file expunged from the inbox that never became a document is in no feed here, so the owners of a published case with the same bytes aren't told by it. Whether `intake/sources` tells them another way wasn't looked up.
- A list by the archive worker can't be stopped and has no stated length.
- `partsProbe` calls a worker without its store or container healthy.
- While the team's files are away, a page's parts are tried every ten minutes without an end. The source is asked nothing meanwhile.
- A loaded stylesheet that is settled as its page's last request ends, or after three calls ended at it, isn't read for what it names.
- After a signed-in call is cut off, its member waits up to 20 minutes before a login goes on.
- An archive that ends `stuck` lists waiting files without a reason.
- In a team's copy put back, the same bytes brought again with the same statement get one receipt too many.
- Captures ask an archive by the team's setting, which capture can't read in the alarm's call: a page last captured while it was off gets no save where nothing changed (`intake/fetch`).
- `kernel/provenance`'s receipt of a redacted copy keeps a removal's reason that a cut takes elsewhere.
- A sweep's or followed item's request with nothing in keeps an address that was cut.
- A paused request nobody takes over still counts as bringing in parts, as the contract has it.
- No link is given a verdict by a web archive's copy (`c3bj1m`), since nothing keeps which copy an archive held at an instant.
- A purge, not an expunging, of an archive that lies in another one can leave `fromCopy` out of date, and loses what `arrivalsUntold` told of its files by that archive. No package makes one outside its tests.
- Of an expunged archive that `arrivalsUntold` names, nothing says whether it was the team's redacted copy.

Not on the page:

- The times that the source failed, or that the team's files were away, still add up until the document is in, also with successes between them, as the contract has it.
- A throw in `requestCapture` or `retryCaptureRequest` arms no alarm; the scheduler's watch or the next act finds the work.
- A public call that died, and was then taken over by a login refused before anybody was asked, goes uncounted.
- The file name and media type given with a second bringing of the same bytes are kept nowhere; no contract item promises them.
- A copy put back doesn't know which files of an archive were removed as confidential, by the contract's own rule.
- No act takes a match back, so a posted copy that a paper was matched with can't be retired while the match stands.

**For Bob:** `q9hz3kaad`, on how near the page's date a web archive's copy must be. Decided meanwhile under item 494: the same day, UTC. Nothing is built on it. No new question is raised. The merge waits for `q5btd6cta` and `q483tkv5a`.

**Notices in the way of the merge** (24 December 2026, asked again after `main` was merged in at d312a7e7; none is open on `intake/fetch` or `intake/capture`), both on `slice/docket` and both from the docket's division (item 497). This branch changes two things in that package: one line of its test setup, and its generated key list, which no longer matched the canon since the division and stopped `ci` at its first step. The code that keeps `kmjrr7` stays there until 410:

- `nexw7b107` (`4wkpe7`): pull request 407 takes it.
- `nqvx91jp9` (`kmjrr7`): pull request 410 takes it.

`claude/p11-arrivals` (#406) rests on this branch, and #407 and #410 on that. #406 and #407 hold it up to 7f076d69 and have to take in 76cab190 and 41f0ba54; #410 has to take in a932b740 and 7f076d69 as well.

https://claude.ai/code/session_018BhcefMbM8dpT36RhPBNiB

---
_Generated by [Claude Code](https://claude.ai/code)_
