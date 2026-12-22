# `intake/fetch` goes over to the team's own browser

22 December 2026, branch `claude/s-fetch-browser`, from `main` at pull request 218. Items 337, 341, 343, 345, 348. Nothing was deployed and no real source was asked.

**Done.** The 16 points of `browser.md`; `http` where a site offers nothing better; the day-end timestamp; what `intake-next.md` §3 asks of fetch; the 26 open notices. `kernel/ops` reads the three hints and `found/html-capture` tells whether a page asks for a password.

**`intake/capture` doesn't compile against this** (13 places in its code, others in its tests), so `ci` fails until it follows. No error is in another package, but the 15 that import capture fail with it. Merge the two together. A trial merge with `claude/s-capture2` conflicts in one place, `fetching.ts` at the archive fallback: take this branch's side, which holds the same change.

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
1. **An `https` address is never asked over `http`;** only one given or led to as `http` is. *Cost:* a member who types `https` for an `http`-only site is refused.
2. **"Offers no `https`" is no connection, a bad certificate, or a redirect back to `http`.** A slow answer is not. *Cost:* one failed request each time, and a site that silently drops the port at several addresses may read as slow.
3. **An `http` redirect on the way makes the copy unprotected,** though the last page came over `https`. *Cost:* a lower grade for some sound copies.
4. **A page that came over `https` never takes a part over `http`.** *Cost:* a missing picture.
5. **Each call signed in opens its place and closes it once the body is read.** *Cost:* two more calls for each part, against an opening kept in storage.
6. **An opening is tied to its run, member and place,** by its digest. *Cost:* one more table.
7. **`openSourceSignIn` is a function for the package that keeps runs,** not an op, so no opening reaches a page. *Cost:* that package has an op of its own to write.
8. **A member who left is found at the consumer's next wake,** unless `forgetMemberSignIns` is called. *Cost:* one who comes back before then keeps their browser. *Recommend:* whoever deactivates calls it.
9. **An archive's 403 or 503 for a part is not heard as its own refusal;** 429 is. *Cost:* the browser tells only the status.
10. **A browser that is down is asked again in 5 minutes, or 6 hours where that lasts.**
11. **Earlier logins are dropped by the migration.** Their sealed secrets would stay in `kernel/credentials`; no copy is installed.
12. **Each member states a source's charge for themselves,** the team's account included. *Cost:* one may not know what another stated.

## Questions, all technical; the recommendation is followed
- `dmsfv8` still says "https only" of a request's and a sweep's addresses, against `f79d4s`. *Recommend:* by recency, "public hosts only, an address in either scheme naming both".
- `browser.md` point 7 lets `takesLogin` be true of a page that asks for a password, but fetch never reads a body. *Recommend:* as built, capture tells it.
