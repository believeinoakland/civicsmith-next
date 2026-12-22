# `intake/fetch` goes over to the team's own browser

22 December 2026, branch `claude/s-fetch-browser`, from `main` at pull request 218. Items 337, 341, 343, 345, 348. Nothing was deployed and no real source was asked.

**Done.** The 16 points of `browser.md`; `http` where a site offers nothing better; the day-end timestamp; what `intake-next.md` §3 asks of fetch; the 26 open notices. `kernel/ops` reads the three hints and `found/html-capture` tells whether a page asks for a password.

`intake/capture` follows it on this branch ("The landing", below).

## Tests
- **Now 203 pass in fetch,** 76 in `kernel/ops`, 100 in `html-capture`. Every new refusal code has a case, and the changed tables one from their earlier shape.
- **Dropped:** 12 of the 23 cases of `render` and all 3 of `held-back`: how the engine is driven, the day's allowance, places at once. `fleet/browser` tests the engine. **Rewritten:** the 18 of `logins`, now 23 in `sign-ins`. **Added:** 18 more, and one in each of the other two packages: `http`, private names, the browser down or full, hints, the day's end, a member who is away.
- The browser is a stand-in of its contract (`test/workers/browser.ts`). Fetch and the real container have never met.

## Contract changes
Users by contract: `intake/capture`, `intake/file-safety` (`ActiveMemberReader` alone), `slice/network`, `slice/public-read`, `slice/following`, `slice/registers`, `slice/operations`, `slice/import`, `slice/docket`.

| Item | Change | Users to tell |
|---|---|---|
| `FetchStart` | `browser: Browser`; `network` becomes `ownNetwork`, for the team's own hosts; `secrets` goes | composition root |
| `SOURCE_LOGIN`, `supplySourceLogin`, `LoginGiven`, `SourceLoginId`, `LoginMalformed`, `LoginsUnready`, `LoginUnreadable` | go | capture |
| `SignIn`, `Mandate.directsLogin` | a `SourcePlace`, opened by the member's secret or by the run's opening | capture; whoever keeps runs |
| `browserOwner`, `beginSourceSignIn`, `joinSourceSignIn`, `openSourceSignIn`, `closeSourceSignIn`, `forgetSavedPassword`, `mendSourceSignIns`, `giveUpTeamAccount`, `forgetMemberSignIns` | new | the door, `slice/assistant`, `kernel/authority`'s caller |
| `sourceLogins`, `withdrawSourceLogin`, `LoginKind`, `SourceLogin` | places of the caller's alone | the screens |
| `OrderCode`, `FetchRefusal` | gain `not_remembered`, `secret_other`, `opening_over`, `browser_down`, `browser_full`, `private_address`, `sign_in_asked`; lose `requests_spent` | capture, operations, import |
| `renderPage`, `Rendered`, `RenderLoad` | lose `render_unavailable`, `render_waits`; gain `asksPassword`, `unprotected`, `addressSha256` | capture |
| `Observed.unprotected`; `redirect_refused.target` may be `null` | new | capture |
| `PublicAddress`, `readPublicAddress`, `fenceOf` | take `http`; `address_not_https` now means neither scheme, or `http` signed in or to a service | capture, following, registers, operations, import |
| `oweAttestations` | takes `ArrivalStated`: given by a person, and the place | capture |
| `Asked` `day_end`; `TimestampHeld.arrival`; `owed` `day_end_timestamp`; `oweDayEndTimestamp` | new | capture, `case-preparation` |
| `FetchBounds.archive` (as on `s-capture2`), `fallbackFigures`; `Attempt.reason` | new | operations, following |
| `callService` | gains the browser's refusals, `private_address`, `address_not_https` | public-read (own services meet none), `ai-accounts` later |
| `kernel/ops` `CallContext.browserHints`, `BrowserHint`, `DoorRequest.browserHints`; `html-capture` `asksPassword` | new | composition root; capture |

## What `intake/capture` must change
Done, all nine, as "The landing" says.

1. `SignIn` in `captureAddress`, `requestCapture`, `retryCaptureRequest` and `declare.ts`' parser: `{ place: { site, whose }, secret, chargeShown }` from outside, and an opening from the assistant's run. The secret goes in no row, queue or log. `needs_login` also covers `opening_over`, `not_remembered`, `secret_other` and `sign_in_asked`.
2. `NotCapturedReason`: `RenderUnavailable` out; `BrowserDown`, `BrowserFull`, `PrivateAddress` in. A request that met the first two waits (`browser_full.until`; for `browser_down` a while) and is no `brought_nothing` and no failed look.
3. `requests_spent` (`advance.ts` 432, 789, 867; `parts.ts` 237, 251), `render_waits` and `render_unavailable` (422, 434) are gone. An invocation at its limit now meets `browser_down`, `unreachable`.
4. A page that asks for a password where a document was asked is what the source refused with, reason `login`: `asksPassword` of `html-capture` on a served page, `Rendered.asksPassword` on a rendered one. A site with a sign-in box on every page has one too, so ask it of a page with no document of its own, or one a redirect led to.
5. `oweAttestations` (`filing.ts` 188, 228): `givenByPerson` for `given` and `pulled`, a second sighting and a redacted copy of such a document; `place` as the order named it, for the document and its parts. A direct or page arrival signed in with no place throws.
6. `forgetDocument` as now, then `armAttestations` after the commit.
7. `GradeNote.unprotected`: from `Observed.unprotected` or `Rendered.unprotected`, kept with the arrival, letter C at best. Not from the receipt's address: a redirect over `http` may end at `https`.
8. `GradeNote.owed` follows fetch's (`grade.ts` 113). A rendered load signed in is matched by `addressSha256`, else kept without its query. The render's 20 minutes leave its words. `redirect_refused.target` may be `null`.
9. `uploads.ts` 150 turns `http` into `https` before reading an address; that is no longer needed. Bytes fetched signed in stay as served, under `signedInAs`.

## Notices taken (26)
Changed for: `nfrbqhkbp`, `nym855b2s`, `n8xypqchc`, `npm7ygm81`, `ncz3h0yqw`, `ng5hqyzx7`, `n3mhe2vph`, `ngv9rvcqf` (a context of a member who is away could direct a fetch; now refused). Read, nothing to change: `n9rb31b1v`, `nbxrz83gr`, `nfz6j9667`, `n12kq8eeq`, `n8ezx7nnf`, `nea0j87nm`, `ng3jz6dza`, `njmbbr9zc`, `nsqr0jcqp`, `ntg30erdy`, `nv41sr7bw`, `nzsqnkma4`, `neh9s4aga`, `nengwrsaw`, `nzcaywypk`, `n8f2gwrbf`, `nh77xt2zf`, `n2794b3jj` (`address_cut` does it). On the two others, nothing to change: `ng3n7g7xz`, `npnr8vm88`.

## Decisions, with tradeoffs
1. **An `https` address is never asked over `http`;** only one given or led to as `http` is. *Cost:* a member who types `https` for an `http`-only site is refused. **Corrected:** this goes against item 348 (b); such a site is asked over `http`, whatever was typed. See (a) at the end.
2. **"Offers no `https`" is no connection, a bad certificate, or a redirect back to `http`.** A slow answer is not. *Cost:* one failed request each time, and a site that silently drops the port at several addresses may read as slow.
3. **An `http` redirect on the way makes the copy unprotected,** though the last page came over `https`. *Cost:* a lower grade for some sound copies.
4. **A page that came over `https` never takes a part over `http`.** *Cost:* a missing picture.
5. **Each call signed in opens its place and closes it once the body is read.** *Cost:* two more calls for each part, against an opening kept in storage.
6. **An opening is tied to its run, member and place,** by its digest. *Cost:* one more table.
7. **`openSourceSignIn` is a function for the package that keeps runs,** not an op, so no opening reaches a page. *Cost:* that package has an op of its own to write.
8. **A member who left is found at the consumer's next wake,** unless `forgetMemberSignIns` is called. *Cost:* one who comes back before then keeps their browser. *Recommend:* whoever deactivates calls it.
9. **An archive's 403 or 503 for a part is not heard as its own refusal;** 429 is. *Cost:* the browser tells only the status.
10. **A browser that is down is asked again in 5 minutes, or in an hour** where somebody must set it up first or it stopped again at the same work. (Corrected: this said 6 hours; the code, `browserAgain` in `intake/capture`'s `src/state.ts`, says an hour.)
11. **Earlier logins are dropped by the migration.** Their sealed secrets would stay in `kernel/credentials`; no copy is installed.
12. **Each member states a source's charge for themselves,** the team's account included. *Cost:* one may not know what another stated.

## Questions, all technical; the recommendation is followed
- `dmsfv8` still says "https only" of a request's and a sweep's addresses, against `f79d4s`. *Recommend:* by recency, "public hosts only, an address in either scheme naming both".
- `browser.md` point 7 lets `takesLogin` be true of a page that asks for a password, but fetch never reads a body. *Recommend:* as built, capture tells it.

## Fixes
22 December 2026, on the blind verification (`fetch-browser-verify.md`). 15 fixed, 1 rejected. 216 tests pass in fetch and 109 in `fleet/browser`; each fix has a case that would have caught it.

- **V1 fixed.** An archived copy's own address is known in either scheme, and asked for over `https`.
- **V2 fixed.** `https` and then `http` are one fetch on one admission, also where the site leads its `https` address back; so a slow pace no longer holds the second for ever.
- **V3 fixed.** The visit keeps which hosts were found to offer no `https` (one new column, with its migration), and the render asks those over `http` and no other.
- **V4 fixed.** What a rendered page says of where it came from is read from the address asked, not the one before it was put over `https`.
- **V5 fixed.** An address is cut back in whichever scheme it was kept, the row of how reachable it is included.
- **V6 fixed.** What is to be destroyed is read again just before it is, and what was owed anew meanwhile stays owed.
- **V7 fixed, beginning in `fleet/browser`.** The error a body ends in now says whether the source broke off or the browser stopped. Fetch records the second as `held`, answers `browser_down`, and starts no fallback for it; an index or a timestamp lost so is no failure either. A request not ruled on in time is `browser_down`, `stopped`, and no more the source's `no_answer`.
- **V8 fixed, in `fleet/browser`.** A plain request that made no connection in the time allowed is `unreachable`, so `http` is asked. `no-answer` now means that the host was connected to, and the case at `fetching.cases.ts` stands. This replaces the cost named in decision 2.
- **V9 fixed.** On a page that came over `http`, each other host is asked once whether it offers `https` before its first part or move. *Cost:* one more request for each such host. The case that held the render to `http` here now holds it to `https`, as `f79d4s` says.
- **V10 fixed.** An address' index rows are kept under one form for both schemes.
- **V11 fixed.** A timestamp left after its last try and owed again keeps the arrival it was for.
- **V12 fixed, in `fleet/browser`.** Its contract already says that the address the main program gave is told whole; the container now does so when a redirect leads back to it. `Mandate.covers` says what it is given.
- **V13 rejected.** `kernel/ops` passes on only a refusal's code, its items and why they are refused: "Whatever else a handler's refusal carries goes no further". Fetch cannot tell more from an op, and `BrowserRefusal` now says so. See the question below.
- **V14 fixed.** The refusals named have their cases, and `ended` never rejecting has one.
- **V15 fixed.** The stand-in ends what the contract ends: a sign-in another replaces, and openings and sign-ins at a place forgotten. A case shows both while a page is joined.
- **V16 fixed.** The internal type is `SignInToBegin`.

**Contract changes**

| Item | Change | Why | Contracts that use it |
|---|---|---|---|
| `Body.next` | may refuse `browser_down`, with its fault | V7 | none by name in a contract; `intake/capture` and `slice/public-read` read bodies in their code |
| `Mandate`, `BrowserFault`, `BrowserRefusal`, `fetchAddress`, `renderPage` | comments alone | V12, V7, V13, V2, V9 | `slice/import` alone (`FetchRefusal`) |
| `fleet/browser`: `BodyEnd`; `PlainAnswer`, `Fetched` | new; a body's error carries it as its `cause` | V7 | `intake/fetch` |
| `fleet/browser`: `Unreachable`, `NoAnswer` | comments: no connection in time is the first | V8 | `intake/fetch` |

`slice/public-read` typechecks. `intake/capture` has the errors it had before and no new one.

**For `intake/capture`, beside the nine points above:** it reads any refusal of `Body.next` but `body_too_large` as the source breaking off (`advance.ts` 267, `parts.ts` 323). `browser_down` there must wait and be asked again, and count as no failure.

**Seen on the way, not changed:** a body of no stated size that passes its bound in a visit is ended by the container as broken off, so signed in it reads as `body_interrupted` and not `body_too_large`.

**Question.** Should `kernel/ops` let a refusal carry when to ask again and what is wrong with the browser? *Recommend:* yes, as two optional fields of a refusal's detail, in a change of its own, since every package has that contract. Until then a member whose sign-in is refused is told only that the browser is full or down.

## The landing
22 December 2026, with `main` at pull request 236. The one conflict (`fetching.ts`, the archive fallback) took this branch's side. `intake/capture` had to follow for anything above it to compile, so its nine points and the one under "Fixes" are done here; `intake/sources` changed in its tests' setup alone. The tests of fetch (216), sources and capture pass, and 9 capture cases are new (`connections.cases.ts`); capture's own copy of the runtime's old browser gave way to fetch's stand-in.

**Contract changes of `intake/capture`**

| Item | Change |
|---|---|
| `captureAddress`, `retryCaptureRequest` | `signIn` is `MemberSignIn`: the place, the secret, the charge shown |
| `requestCapture` | `signIn` is `RunSignIn`: the place and the opening made for the run |
| `GradeNote` | `owed` gains `day_end_timestamp`; `unprotected` is new, and such a copy is C |
| `CaptureRequest`, `GoingOn` | `browser` is new: `browser_down` or `browser_full`, where it waits for that |
| `NotCaptured` | `why` and `reason` gain `private_address`; `reason` loses `render_unavailable`; `target` may be `null` where the browser did not say |

**Left for others**
- Whoever keeps the assistant's runs (`slice/assistant`) puts the opening into `request_capture`'s arguments itself. The model names the place; what the shape says of the opening is "unchanged".
- `slice/operations`, `slice/following`: a request that waits for the browser records no look. A sweep's screen reads why from `CaptureRequest.browser`.
- `kernel/ops` letting a refusal carry when to ask again (the question under "Fixes"): a change of its own.
- `dmsfv8` still says "https only", against `f79d4s`: to be folded as recommended above.
- `fleet/browser`: a signed-in body over its bound reads as broken off ("Seen on the way", above).
- Open notices of `intake/capture` that this did not meet: `nb5abmewa`, `n5ndkr1cg`, `nbf4gs1x5`, `ncw04agy2`, `netf56ty0`, `n2bsyxe0g`, `n6bceydwf`, `naamt1d8e`, `nqd8e3ae0`, `nw3emg05r`, `nz804h01d`, `n9166e0p6`. Four came to fetch since, and ask nothing of it: `n37zx3whf`, `ny0y3s61z`, `nzmhpt65e`, `nqcfyb57q`.

Text for a harvest map §6 item: **What the code of fetch over the team's own browser decided** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/fetch-browser-port.md`).

- (a) *Where a site offers only `http`, an address is fetched over it however the member typed it,* marked as unprotected and graded no higher than C (item 348 (b), `f79d4s`). *Tradeoff:* someone on the way can force the weaker connection, which the capture then says. **Corrected on 22 December 2026:** as merged, one typed as `https` was refused, against Bob's ruling, which makes no exception for how it was typed. `claude/s-small-fixes` changes the code.
- (b) *A site offers no `https` where no connection is made in time, its certificate doesn't hold, or it leads back to `http`.* *Tradeoff:* one failed try each time.
- (c) *One `http` step on the way makes the whole copy unprotected, and its letter C.* *Tradeoff:* a lower letter for some sound copies; the same bytes fetched later over `https` earn B.
- (d) *A page that came over `https` takes no part over `http`.* *Tradeoff:* a missing picture.
- (e) *A signed-in call opens its place for each fetch and closes it once the body is read.* *Tradeoff:* two more calls for each part.
- (f) *An opening belongs to one run, member and place.* *Tradeoff:* one more table.
- (g) *A member who left loses their remembered sign-ins at the consumer's next wake,* or at once where whoever deactivates calls `forgetMemberSignIns`. *Tradeoff:* a short delay without that call.
- (h) *Each member states a source's charge for themselves.* *Tradeoff:* one may not know what another stated.
- (i) *A capture that finds the browser down waits,* 5 minutes, or an hour where somebody must set it up first or it stopped a second time at this very work, and says so. Since pull request 256 the third stop at the same work ends the asking; any other wait has no end. It is no failed look. *Tradeoff:* in a copy with no browser, requests wait until they are withdrawn.
- (j) *A page asking for a password is a refusal only where a redirect led to another page, or a page built in the browser came to it.* A change of scheme, of a leading "www", of a slash or an index page's name is no other page. *Tradeoff:* a real page that a redirect led to, with a sign-in box on it, is refused until its own address is named; and one that asks for the name first is captured.
- (k) *What was fetched unprotected is asked for whole each time,* never "only if changed", so that a site which gains `https` raises the letter. *Tradeoff:* more bytes from such sites.
- (l) *A redacted copy counts as given by a person where its original was, or the archive that was cut from,* and where that can no longer be told. *Tradeoff:* a second timestamp that may not be needed.
- (m) *The place a document was fetched signed in at is kept in a table that never leaves in an export.* *Tradeoff:* a copy made from an export can't forget it.
