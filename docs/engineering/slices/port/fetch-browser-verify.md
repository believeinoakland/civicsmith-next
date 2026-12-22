# `intake/fetch` over the team's own browser: blind verification

22 December 2026, branch `claude/s-fetch-browser` at `b94983ae`. Judged against the canon entries the package implements and cites, `contract.ts`, the contracts of `fleet/browser` and its other dependencies, `browser.md`, `unnamed-source-time.md`, `intake-next.md` and the four standards groups. No code was changed and the package's tests were not run. "Probed" means a case of mine, run in workerd over the package's own test support; "read" means by reading alone.

**In short.** No path was found by which a request to an outside party leaves by the main program's own network, no signed-in fetch without its member's act, and no day-end timestamp that tells the hour. There are six defects, eight gaps and two points of standard; five of the defects are where `http` was let in and one place still assumed `https`.

## Defects

**V1. An `http` address of an archived copy is taken for a publisher's own page.** `src/memento.ts:58` (`COPY`), used by `copyAt` in `src/fetching.ts` `ownRoute`.
*Wrong:* `readPublicAddress` now takes `http`, but `copyAt` knows only `https://web.archive.org/...`. The copy is asked for as the archive shows it, with what it adds, and answered `route: "publisher"`. Its capture would be graded as a direct one, with the archive as the publisher.
*Evidence, probed:* `https://web.archive.org/web/20200101000000/http://x.example.gov/a` answers `through.route` `archive`, from the `id_` address. The same address in `http` answers `{ route: "publisher" }` from `.../20200101000000/http://...`.
*Breaks:* `hq1y65`, `yy9vs7`; `FromArchive`'s "An address that is itself an archived copy's is answered so too".

**V2. A site that offers only `http` can never be fetched where its pace is slow, and is asked over `https` for ever.** `src/exchange.ts:193-215` (`askOffered`), with `src/pace.ts` `admit`.
*Wrong:* the attempt over `https` books an admission, and the one over `http` then needs another. Where that gap is over 8 seconds the fetch answers `host_held`. Nothing is kept of what was learned, so the next try spends its admission on `https` again.
*Evidence, probed:* at 4 requests a minute, ten fetches an hour apart all answered `host_held`, `allowance_spent`, with ten requests over `https` and none over `http`. At 7 a minute, with gaps from the upper part of the range, eight documents each retried 40 times at the very instant given: 320 requests, none served. At 4 or fewer it is certain for every draw of the gap (15 s x 0.6 = 9 s). At the default of 12 it was not met.
*Breaks:* `f79d4s` ("Where a site offers only http, the system fetches it so"); `q547cn`, since the time given to come back at is not true.

**V3. A page reached from an `http`-only address that leads to `https` can't be rendered.** `src/render.ts:142-143`.
*Wrong:* whether to render over `https` is judged from where the page was served, and then applied to the address the order names. That host offers no `https`, so the render fails.
*Evidence, probed:* `http://old.example.gov/a` (no `https`) redirects to `https://new.example.gov/a`. `fetchAddress` serves it. `renderPage` on its visit asks `https://old.example.gov/a` and answers `source_failed`, `unreachable`. This is the ordinary shape of an old address of a site that moved.
*Breaks:* `f79d4s`, `rfv6pz`; `renderPage`'s promise to show "a page already served".

**V4. A page rendered wholly over `https` is said to have come unprotected, from an address that was never asked.** `src/render.ts:193`, `:198` and `:211-213`.
*Wrong:* where an `https` page redirects to `http`, the overseer rewrites that request to `https`. `servedFrom`, `unprotected` and `made.retrievedFrom` are then read from the address before it was rewritten. A redirect's `from` is read the same way.
*Evidence, probed:* the page redirects to `http://new.example.gov/a`, and `https://new.example.gov/a` answers. `fetchAddress`: `unprotected` false, served from `https`. `renderPage`: `unprotected` true, `servedFrom` and `made.retrievedFrom` `http://new.example.gov/a`. Every address asked was `https`.
*Breaks:* `f79d4s` (the capture says what the connection was, and is graded by it); `Rendered.unprotected` ("whether any of it came over an unprotected connection"); the receipt would name an address nothing was fetched from.

**V5. An `http` address that is cut back stays as it was, with what the member searched for.** `src/cut.ts:27-31`.
*Wrong:* `from` is the address's own key, and each text kept is compared in its `https` form, so an `http` address never matches itself. Only the row of `REACH` goes. Where the address cut is `https` and `http` was kept, that row stays instead.
*Evidence, probed:* `http://paid.example.com/s?q=jane+doe` fetched, begun in the member's own browser, then cut to `.../s`. The hand-over, the visit and the attempt still hold `q=jane+doe`.
*Breaks:* `pv4be6`; `cutAddress` ("drops the longer from everything held here").

**V6. The consumer can destroy a sign-in made after the one it was told to forget.** `src/sign-ins.ts:409-413`, `src/places.ts:197` (`forgetNow`).
*Wrong:* a run reads up to ten rows and works through them, each call waiting for the browser (up to 30 seconds to start). A row is not read again before it is acted on. `beginSignIn` may meanwhile have done that very forgetting and dropped the row, and the member signed in anew.
*Evidence, probed:* two places owed; while the first is being destroyed the member signs in again at the second. After the run nothing is remembered there, and `sourceLogins` is empty.
*Breaks:* `dmfxpy` ("The member signs in again only when the site asks"); `c4p7nt`.

## Gaps

**V7. The browser stopping while a body is read is counted as the source failing.** `src/fetching.ts:300-303` (`BODY_ENDS`), `src/exchange.ts:412`, `:272-274`.
*Wrong:* a container that dies after the answer began errors the body. That is recorded as `failed`, `unreachable`, adds to the run of failures and so brings the archive fallback nearer; before the first byte it is answered `source_failed`. Likewise a request of the browser's not ruled on in time, or whose ruling threw, is told as the source's `no_answer`. `fleet/browser`'s contract gives no way to tell a stopped container from a source that broke off, so the mending begins there.
*Evidence, read:* `PlainAnswer.body` "ends in an error"; `client.ts` `bodyOf` gives one error for both.
*Breaks:* `9vj5qy`, `fyjjkw`, `g578c6`; `BrowserDown` ("a fact about the team's copy and never about the source").

**V8. A site that drops connections to its `https` port may never be asked over `http`.** `src/exchange.ts:211`.
*Wrong:* only `unreachable` counts as offering none. The container tries each address of a name for 5 seconds (`fleet/browser/container/reach.mts`, `CONNECT_MS`), so a name with two addresses, or a caller with under 5 seconds left (`intake/capture` gives as few as 3), ends as `no-answer`, though no connection was made. The contract's own words are "no connection could be made". A test (`fetching.cases.ts:436-446`) holds the code to the other reading.
*Evidence, probed* for fetch: `https` answers `no_answer`, and `http` is never asked. *Read* for the container.
*Breaks:* `f79d4s`. `fleet/browser` could say that no connection was made; or fetch could give the first attempt a time that outlasts the connecting.

**V9. A rendered page that came over `http` loads every part it names in `http` so, its other hosts' `https` never tried.** `src/overseer.ts` (`#secured`), `src/render.ts:153`.
*Wrong:* `fetchPart` asks the same part over `https` first. The render doesn't, and `renderPage`'s doc comment doesn't say so. The page's moves to another host go the same way.
*Evidence:* the package's own case (`render.cases.ts:195-198`) asserts it.
*Breaks:* `f79d4s` ("over https wherever the site offers it"). If it is meant, the contract must say it.

**V10. The archive's index is asked twice for one address, once for each scheme.** `src/archive.ts:61` (`rowKey`).
*Wrong:* the question sent leaves the scheme out, and the record is kept with it in. Rows read for one are not found for the other, nor copied to a document held under the other.
*Evidence, probed:* `archiveRows` for `https://x.example.gov/a` and then `http://x.example.gov/a` at the same instant sent the identical request twice.
*Breaks:* `d06ah1`.

**V11. A later try over an arrival no person gave can lose what it was for.** `src/attest.ts:569` with `owe` and `arrivalOf`.
*Wrong:* after the last try failed, a `retryAttestations` that finds every service held owes the timestamp again as `asked: "later"`. When the consumer brings it, `arrivalOf` reads that word and records `arrival: null`, as if a member had asked for no arrival. A retry not held records `not_given`.
*Evidence, probed:* three failed runs, then a retry with the browser down: the row stands `owed` with `asked` `later`, where it was `at_capture`.
*Breaks:* `ArrivalStamped` ("A later try keeps what it was owed for"); `intake-next.md` §3.

**V12. The act is asked of a signed-in redirect's address without its query, and nothing says so.** `src/overseer.ts` (`#astrayAt`), from what `Leaving` gives.
*Wrong:* a source that sends its visitor away and back to the very address asked (`/doc?id=5` to `/hop` to `/doc?id=5`) is refused where the act names whole addresses.
*Evidence, probed:* under a request that covers both addresses exactly: `redirect_refused`, `address_not_covered`, target `/doc`. `intake/capture`'s requests today cover every redirect, so only another reader meets it.
*Breaks:* `Mandate.covers` and `fetchAddress` ("asked ... of each address its redirects lead to"). Fetch can let a document back to the address asked for, and the contract should say what `covers` is given.

**V13. An op refused because the browser is full does not say until when, nor what is wrong with one that is down.** `src/sign-ins.ts:78` (`coded`).
*Wrong:* `beginSourceSignIn`, `sourceLogins`, `forgetSavedPassword` and `mendSourceSignIns` answer the code alone. `BrowserFull`'s comment says that `until` tells when to ask again, and `BrowserFault` tells a copy with no browser from one that may be back in a moment.
*Evidence, read;* the ops' declared types carry no detail either.
*Breaks:* `BrowserFull` and `BrowserFault` as their comments state them.

**V14. Refusals the contract lists that no case shows.** `test/workers/sign-ins.cases.ts`.
`openSourceSignIn`: `login_absent` (the team's place, the member no longer contributing) and `browser_full`. `sourceLogins`, `forgetSavedPassword`, `mendSourceSignIns`: `browser_full`. `joinSourceSignIn`: that `ended` never rejects when what follows the sign-in fails. None of V1 to V6 has a case; each needs one with its mending.
*Breaks:* `2nzkzj`, `gjgwft`.

## Standards

**V15. The stand-in of the browser leaves out promises that fetch rests on.** `test/workers/browser.ts:149-190`.
A sign-in begun again in the same place doesn't end the earlier one; `forgetPlace` and `forgetMember` don't end what is under way there (the contract answers `opening-over`; the stand-in `not-remembered`), nor their tickets. So no case shows what fetch does of a sign-in replaced or forgotten while its page is joined.
*Breaks:* `gjgwft`.

**V16. Two things of one package have one name.** `src/sign-ins.ts:88` exports a type `SignInAsked`, what is asked to begin a sign-in, while the contract's `SignInAsked` is the refusal `sign_in_asked`. A reader of either takes one for the other.
*Breaks:* `253mer`'s aim only loosely; a matter of clear code, for the fixer to judge.

## Looked for and not found
- **By the main program's own network:** `askOwn` is reached only by a service declared `own` whose host is the team's at that moment. Every other request goes by `browser.send` or `browser.visit`, retries, the archive's gate, timestamps and redirects among them. A browser down or full sends nothing another way.
- **Signed in with no act:** the scheduler, a sweep, something followed, another member's request, a member away and a run not directed are all refused before anything opens. `signedInAs` follows the session that was used, and other routes tried after it are marked public.
- **Second timestamp:** due at 03:00 UTC after the day of the arrival, a kind of its own, claimed while it is asked, never made by a retry or a member's own asking, and ordered by digest among those due alike.
- **Stopped half way:** what is to be destroyed is written before the browser is asked, and asked for until confirmed.
- **Private addresses** are the browser's to judge, for each connection; the team's own hosts are judged on every path.
- **Workers safety, logs, old ids, `TODO`s, foreign SQL:** nothing. Every citation's title is the canon's, for the entries this package cites in its contract and `src/`.
- **Notices:** all 26 open on the package are named in the builder's report.
