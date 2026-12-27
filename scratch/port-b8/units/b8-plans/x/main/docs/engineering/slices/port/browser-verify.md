# `fleet/browser`: blind verification

22 December 2026, commit c6d62af8. Paths are under `packages/fleet/browser/`. "Probed" means seen by running the package's own code: with the rig and a real Chromium 159, or a class alone with stand-ins. "By reading" means read in the code. The package's tests were not run. Biome is clean, and every citation carries its entry's present title.

## Defects

**V1** (defect). `container/page.mts:263-285; container/engine.mts:116-117, 194-208; container/held-back.mts:13, 30-39`

Three ways for a source to make the engine send a request that is never ruled on, and that says it is an automated reader. (1) An answer over HTTP/2 with early hints (status 103, `link: rel=preload`), which large hosts send as a matter of course: the engine fetches each named address by itself. (2) `navigator.credentials.get({ identity })`: the hold only stops `publicKey`. (3) `new PaymentRequest([{ supportedMethods: <address> }]).canMakePayment()`. All reach any host already admitted, since the forwarder lets a host through for the rest of the context's life.

- Evidence: Probed with the rig. The server got `GET /early.css` and `/early.js`, `GET /fedcm.json` and `HEAD /pay` with `user-agent: ... HeadlessChrome/159.0.0.0 ...` and none of the member's hints; none was in what `rule` was asked. In a signed-in place, document and rendered alike, the early-hint requests carried the site's session cookie beside `HeadlessChrome`, also where the oversight stops every part. The forwarder still keeps them off private addresses and hosts not admitted.
- Breaks: contract Oversight (`rule` is asked of every request before it leaves), Browser (nothing names an automated reader; requests carry `Presenting`); xy09dq, dn5xhj, m3nvka, 9xhdps. Also start the engine with an identification of its own that is not `HeadlessChrome`, so that whatever slips by does not say so.

**V2** (defect). `src/member.ts:377-433 (with 253-265, 515-524, 674-705)`

A sign-in being begun is not seen by what ends sign-ins. `beginSignIn` leaves the queue after it has the key, then waits for the count and the container (up to 30 seconds) before it writes that the sign-in stands. Signing out, forgetting the place or forgetting the member in that time ends nothing, and two begun at once in one place both stand.

- Evidence: Probed on `Member` with a container that takes 50 ms. `forgetMember` during `beginSignIn`: it answers, the sign-in is begun all the same, the container is up, and after `done` the storage holds the place's row and seal for a member who was destroyed. `close(null)` during it: the sign-in stands and its place is kept. Two at once in one place: both `ok`, two stand. By reading, the same gap is in `visit` between `#opened` and `#under.add` (309-324): a close there does not stop the visit.
- Breaks: contract `forgetMember` (all that is under way in it), `forgetPlace`, `close` (any sign-in under way), `beginSignIn` (one begun earlier in the same place ends); dmfxpy (all destroyed when the member leaves)

**V3** (defect). `src/member.ts:684-686, 391-395, 645-654`

A sign-in can be kept under a member's key that is no longer there. `#forget` deletes the member's key when no place and no standing sign-in is left, and does not see one being begun.

- Evidence: Probed: forget the only place while a sign-in in another is being begun, then finish that one. It answers `ok` and is remembered, but the key is gone: `open` with the right secret answers `secret-other`, for good. `changeSecret` then answers `ok`, because it looks for the key before it looks for places.
- Breaks: contract `SecretOther`, `changeSecret` (nothing remembered is lost); dmfxpy

**V4** (defect). `container/look.mts:28, 162-164, 226; container/sign-in.mts:168-169, 199, 286-292, 311`

Where a site asks for the name on one page and the password on the next, as most large sign-ins do, the saved name is lost. What is typed is read page by page, and a page with no password in it counts as nothing typed; the password's page then saves an empty name.

- Evidence: Probed with a two-step form. `remembered.saved` is true and the first page's name field says `saved: true`, but `fill-saved` leaves it empty (it would also clear a name already typed).
- Breaks: contract `fill-saved`, `SiteField.saved`, `done`; dmfxpy (a member may save the name and password, to be filled in)

**V5** (defect). `container/places.mts:220-237; container/visit.mts:359-364`

A place's context is never closed after a visit. Only a sign-in closes its own. The site's cookies stay open in the engine, with a listening forwarder, until the whole container ends, which is as long as the member goes on working.

- Evidence: Probed: after six visits in one place, one after another, six more forwarders were listening and none went away; four visits in no one's browser left at most one, briefly. `forgetPlace` tells the container nothing of it, so a forgotten place's cookies stay open there too. Each visit also adds a context to a machine of limited memory. The context may only be closed once the body has been read, since the place is left before the answer.
- Breaks: contract `forgetPlace` (destroys what is remembered at a place); dmfxpy (sealed between uses); CLAUDE.md, 'The container, while in use: one place open'

**V6** (defect). `container/page.mts:508-516, 634-638, 328-339; src/asked.ts:71, 85; container/visit.mts:203-217, 270-272`

Some parts are never answered, or are told as the container's failure. The part is known by comparing the engine's address with the caller's text letter by letter; with no match no request ever leaves, so no time is counted and the wait has no end.

- Evidence: Probed. `.../i.svg#icon` (how a page names an icon in a sheet), `https://A.records.test/i.svg` and `data:text/plain,hi` were all still waiting after 9 seconds with `answerWithinMs: 3000`, each holding one of the ten pages; the last should be `not-https`. A part whose address is its own page's (a page that fetches itself) answers `browser-stopped` after 5 seconds.
- Breaks: contract `Visit` (`part`: anything the page loads), `NoAnswer`, `NotHttps`, `browser-stopped` (the container stopped)

**V7** (defect). `container/engine.mts:183-189; container/sign-in.mts:75-83`

A link that opens a new window by `target=_blank` leads nowhere in a sign-in. Such a page has no opener, so the engine's code takes it for one of its own making and leaves it waiting for ever; the member sees nothing happen.

- Evidence: Probed: pressing `<a target=_blank href=...>` asks nothing and shows nothing in 5 seconds; with `rel=opener` the same link works, as does `window.open`, the only case tested. By reading, in a visit such a page is never closed, though it sends nothing.
- Breaks: contract `SignInShown` and `press`; bm1s5j

**V8** (defect). `container/page.mts:478-482; container/sign-in.mts:108`

The program answers the site's questions for the member, always 'no'. For the question asked before leaving a page, 'no' means stay, so a member who has typed on such a page can't go on; and what is shown is an alert with no words.

- Evidence: Probed: on a page with a `beforeunload` question, after filling a field, pressing a link that works without it asks nothing and stays, and `says` begins with an alert whose text is empty. By reading, a `confirm()` in a sign-in is likewise answered 'no' before the member sees it. Answer a `beforeunload` with 'yes'; give the member a `confirm`.
- Breaks: contract `SignInAct` (the program answers no question of a site's); 129dhy; n7xh77

**V9** (defect). `container/sign-in.mts:375-377, 157, 198`

A page that hangs takes the member's way out with it. Every act waits for the one before, and `leave` and `done` stand in the same queue behind commands the engine cannot carry out, each with its own time to run out.

- Evidence: Probed: a button whose code loops for ever is pressed, then `leave` is sent. No end is shown within 40 seconds (a normal page: about 10 ms).
- Breaks: contract `SignInAct` `leave`, `SignInEnd` `left`

**V10** (defect). `src/asked.ts:32-37; src/member.ts:203-206`

A site with a port, or one that is an address of the newer kind, is taken though it can't be used. The check compares `host`, which has the port in it, and `remembered` takes the name apart at its colons.

- Evidence: Probed: `a.test:8443` and `[2606:4700:4700::1111]` are both accepted. `remembered` then answers `a.test` and `[2606`, so the member can't open or forget what is listed. By reading, a box or a key at a site with a port is never answered, since hosts are compared without it (container/visit.mts:251, container/page.mts:693).
- Breaks: contract `SiteName` (no port), `remembered`, `forgetPlace`

**V11** (defect). `src/member.ts:436-460, 463-490, 398-404`

If the storage fails once while a sign-in is kept, that sign-in is never ended. The loop that reads its line is started and let go of: a failure in it is an unhandled rejection, and neither the end nor the giving back of its page happens.

- Evidence: Probed: `put` throws once in `#keepSealed`. An unhandled rejection follows, the page is shown no end, one of the three pages stays taken, and the sign-in still stands; the container is then never at rest, since a page counts as open. By reading, `beginSignIn` also keeps its page where `awake`, `line` or `put` throws. The same loose starts: 451, 489, 602 and `passing` in src/pool.ts:32.
- Breaks: kr2j97 (every promise awaited or handed to `waitUntil`); contract `SignInEnd`, `pagesEach`

**V12** (defect). `src/machine.ts:39-44, 97-99; src/pool.ts:86-89; src/member.ts:758-761`

A request that comes as an idle container is being ended is refused. `up` finds it running, waits until it is gone and answers no, where it should then start another. By reading, in a member's object the alarm also clears the time of use and the count of the visit that has just come.

- Evidence: Probed on `Pool` and `Machine` with a platform that takes 300 ms to end: the request is answered `browser-not-started`.
- Breaks: contract `Unanswered` (a container asleep is no refusal: the call wakes it and waits); 56px7a

**V13** (defect). `container/page.mts:667, 677-679; container/sign-in.mts:203`

After the member's first act, every move of the page is told as the member's. `byMember` is never taken back.

- Evidence: Probed: a page reached by a link moves itself by a timer 1.5 seconds later, with no act of the member's; `rule` is told `by: member`, not `by: page`.
- Breaks: contract `Leaving.by`

## Gaps

**V14** (gap). `container/send.mts:97-103; container/main.mts:14-15; container/serve.mts:58-59`

An answer with no body that names a packing (304 or 204 with `content-encoding: gzip`, which some servers send to the very requests that ask what has changed) makes an error nobody listens to. In the image that ends the program, and with it the other 31 requests.

- Evidence: Probed on `sendPlain`: with one turn of the timer before the body is let go of, `uncaughtException` `Z_BUF_ERROR`. Through `serve` it did not happen in 150 tries, 30 at a time, because the body is destroyed just in time; nothing guarantees that. Do not unpack where there is no body. Also probed: a 200 with `gzip` and an empty body ends in an error, as if it had broken off.
- Breaks: contract `PlainAnswer.body`, `browser-stopped`

**V15** (gap). `container/page.mts:588-632`

The question a browser asks a host before a request of another origin's (`OPTIONS`) goes out untold. It leaves only after its request was let go, to the same host, and presents the member's browser.

- Evidence: Probed: a page's `PUT` to another host sent `OPTIONS /api`; `rule` was asked once. With the answer refused, the only request the host saw is one nobody ruled on by that name.
- Breaks: contract Oversight (every request); 9xhdps. Say it in the contract, or hold it.

**V16** (gap). `container/visit.mts:125-146, 302-321`

By reading, not shown by a run: bytes of loads still being read when `BODIES_MS` is over are handed over later, after the visit's answer. Their `part` frames would then be read as pieces of the document, or their `load` as a broken answer (`browser-stopped`). `#pump` should hand over nothing once `finish` is done.

- Evidence: `finish` waits for `#reading` only until `end`, then for what was in `#handing` at that time; `#read(...).then` calls `#hand` with no look at whether it is over. `src/client.ts:267-273` takes every `part` after the answer as the document's.
- Breaks: contract `Visit.take` (none after the visit is answered), `RenderedPage.document`

**V17** (gap). `contract.ts:281-287`

The contract says that `document` is `null` where the source refused. It is also `null` where the source gave a file with status 200, and nothing in the answer tells the caller which.

- Evidence: `container/visit.mts:301` (`!page.shown`); the package's own test expects it (`test/visit.test.ts:528`).
- Breaks: xh1y8s (each item's promise is in its doc comment)

**V18** (gap). `test/visit.test.ts:464; test/sign-in.test.ts:300, 407, 537, 664, 694, 825; test/send.test.ts:84`

Promises tested weakly or not at all. The test of what a page could send unheld runs over HTTP/1.1 alone, so it can't meet early hints. The popup's test uses `window.open` alone; the saved password's, a form with both fields; the parts', plain addresses. Forgetting, signing out and a second sign-in are tried only once the first stands. Nothing tests a visit that sets more than `placeBytes` (what was kept before should stand), `origins: null`, an engine that does not start (`browser-not-started` from the container), a request during an idle container's end, or that a visit's context is gone after it.

- Evidence: Read against the contract and the cases under `test/`; V1 to V13 each passed the package's tests.
- Breaks: 2nzkzj, gjgwft

## Standards

**V19** (standard). `container/send.mts:50; container/page.mts:92, 101, 616; container/overseer.mts:88-94; container/places.mts:37, 176; container/sign-in.mts:373; container/visit.mts:58, 129`

The container's program reads the clock and draws randomness directly, not through what it is given, so its times (`rulingMs`, `restMs`, `answerWithinMs`) can only be tested by waiting for them.

- Evidence: `new Date()`, `performance.now()`, `setTimeout` and `randomBytes` in place. `src/` takes all of them in, as it should.
- Breaks: kr2j97

**V20** (standard). packages/fleet/browser/CLAUDE.md, 'The only ways out' and 'Where a sign-in is'

Two statements are not so. 'Each request is held twice ... which stops what no page is named as asking': V1's requests pass both. 'The container, while in use: one place open, in memory': every place visited since the container started stays open (V5). Put them right with the code.

- Evidence: V1 and V5.
- Breaks: s6cae3; pg6v0z (CLAUDE.md is what a builder relies on)

## Seen and found right

By probe: a frame made and used at once has no peer calls, sockets or service workers; a beacon as a page closes is not sent; a download by a link is ruled on; a worker presents the member's browser and its hints. By reading: every address a name gives is judged and the judged one is dialed; a seal is bound to its place and its number; an opening's halves are apart and one member's is refused at another's object; a key leaves a request that is led to another host; nothing is logged.

A page's code that asks for `fullVersionList` reads Chromium 159 beside the brands of the member's browser (probed in a worker). The contract says that what else tells one engine from another is not hidden, so it is not counted.

## Not proved

The image, Cloudflare's part and any real site. V2, V3, V10, V11 and V12 were probed with a stand-in container; V14 was not reached through `serve`; V16 was only read.
