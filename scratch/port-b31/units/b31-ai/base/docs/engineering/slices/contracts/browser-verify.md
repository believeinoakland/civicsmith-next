# Verification of the contract of `fleet/browser`

22 December 2026, commit `b216e496`, read blind against the canon, `intake/fetch`, the four standards groups and Cloudflare's pages. There is no implementation, so no test exists to judge and none was run; one probe was written, for `laterVersion`. The package was not type-checked again.

7 defects, 8 gaps, 2 departures from the standards.

## V1 (defect)

**Where:** `packages/fleet/browser/contract.ts:141-151, 168-170, 450, 546-549 (Leaving, Oversight.rule, open-link, joinSignIn)`

The main program is shown sign-in keys while the member signs in. `rule` is asked of every request, and an address loses its query only where a signed-in document is led on by a redirect or by itself. Given whole are: the link a site mailed the member (`open-link`, which is `asked`, and is by itself enough to sign in); a part's address, such as a silent sign-in frame whose redirect carries `code=` in its query; and any key held in the path, since only the query is withheld. The text also does not say whether a sign-in in progress counts as `a signed-in document`.

**Evidence:** Read against lines 477-478 ('no password, code, key or picture is in the open there') and 497-498. A mailed link commonly holds its one-time key in the path or query, and it reaches `rule` before the container opens it.

**Breaks:** dmfxpy (never opened by the main program); the contract's own promises at 477-478 and 497-498

## V2 (defect)

**Where:** `packages/fleet/browser/contract.ts:299-303, 521-529; docs/engineering/slices/contracts/browser.md:106 (item 5), 56-62`

The opening is renewed by a timer, not by an act. The notes have the interface call `openSourceSignIns` as it loads and every ten minutes. A Civicsmith tab left open keeps every remembered sign-in of that member open all night with nobody there, and opens them all on every page load though the member asked nothing of any source. So 'never unattended by construction' (notes 26, 58) does not hold, and the contract's 'only a call that carries the member's secret' does not require an act. An opening should follow a member's act (or a direction to the assistant still in progress), and preferably name the place it is for.

**Evidence:** 15-minute opening, 10-minute timer: it never lapses while the tab is open. An `Opening` covers all places of the member; a visit names any of them.

**Breaks:** dmfxpy ('sealed between uses, opened only ... for that member's own act', 'never used unattended'); bm1s5j; 129dhy

## V3 (defect)

**Where:** `packages/fleet/browser/contract.ts:340-341, 359-360, 364, 471-479, 544-557`

A sign-in cannot survive a dropped connection, though the contract says it can. `SignInEnd.left` allows a connection to be lost for up to a minute, but a ticket joins one page once, a second join is refused as `ticket-over`, and `signInView` takes one socket with no way to take another. The commonest second factor, leaving the page on a phone to approve in another app or read a code, may close the socket, and the sign-in is then lost.

**Evidence:** No item of the contract lets a page come back: `joinSignIn` needs an unused ticket and `beginSignIn` in the same place ends the earlier one (536-537).

**Breaks:** The contract's own promise at 364; bm1s5j (whatever way the source asks for the sign-in); the task's 'a second factor'

## V4 (defect)

**Where:** `packages/fleet/browser/contract.ts:544-549, 611-612, 618-621`

The main program cannot keep `oversight` alive for a whole sign-in in the way stated. 'The caller has its runtime wait for it' is `waitUntil`: 30 seconds after the response in a Worker, and at most 15 minutes in a Durable Object. A sign-in may last 20 minutes. Once the caller is gone nothing is ruled on, so every request of the page is stopped after 5 seconds (`rulingMs`), and `ended` never settles, so the main program does not learn that a sign-in was kept.

**Evidence:** Cloudflare, workers/runtime-apis/context ('up to 30 seconds after the response is sent'); durable-objects/api/state and concepts/durable-object-lifecycle ('up to 15 minutes, whichever comes first'). Read 22 December 2026. The notes' table of limits has neither. The contract should say what holds the call open, bring `signInMs` within it, or let oversight be joined again.

**Breaks:** kr2j97 (no lost promises); the contract's own promise that `ended` settles

## V5 (defect)

**Where:** `packages/fleet/browser/contract.ts:169-170, 608-609, 619-620; docs/engineering/slices/contracts/browser.md:114 (item 11)`

The pace of a signed-in fetch's redirects is lost or stops the fetch. `intake/fetch` books an admission for each redirect hop of a document fetch and waits its gap, up to 8 seconds. Here a ruling not given within 5 seconds stops the request, so a hop whose gap is 5 to 8 seconds is stopped though it was admitted. The notes avoid that by making `rule` of `ledTo`, `covers` and `cooling` alone, which drops the admission: signed-in redirects are then not paced at all.

**Evidence:** packages/intake/fetch/src/exchange.ts:55, 176-185 (each hop through `ask` and `admit`); src/pace.ts:35 (`WAIT_MOST = 8000`), 168-177. At the default 12 a minute the gap between requests averages about 5 seconds.

**Breaks:** 9xhdps; y0zxhv; the task ('how the pace ... of intake/fetch hold inside the container')

## V6 (defect)

**Where:** `packages/fleet/browser/contract.ts:60-64, 319-321`

`laterVersion`, as worded, does not follow Safari to most of its updates. A version that gains or loses a part (26.0 to 26.0.1, 26.0.1 to 26.1; iPhone 18_6_2 to 18_7) differs once its numbers are set aside, so it is 'another browser' and the place goes on presenting a version the member no longer has until they sign in again. The opposite error exists too: two different phones of one maker (Pixel 8, Pixel 9) are alike but for a number and are taken for one browser at a later version.

**Evidence:** Probe /tmp/claude-0/s/640740216903/scratchpad/browser/later.mjs, the rule written exactly as the comment states it: mac 26.0 -> 26.0.1 false; mac 26.0.1 -> 26.1 false; iOS 18_5 -> 18_6_2 false; iOS 18_6_2 -> 18_7 false; Pixel 8 -> Pixel 9 true. A run of numbers joined by dots or underscores must count as one.

**Breaks:** m3nvka; the contract's own promise at 320 ('it follows that browser to a later version')

## V7 (defect)

**Where:** `packages/fleet/browser/contract.ts:497-498, 157-165, 240-248, 252-265`

A promise no implementation can keep: 'Nothing answered holds any part of a sign-in ... or anything one could be worked out from.' A signed-in visit answers the source's own bytes: the page as rendered, and each load with its whole address and bytes. Signed-in pages carry form tokens and session ids in their markup, and their data calls answer access tokens or are made to signed addresses. The contract withholds a query from the document's address and gives the same query in `Load.address` and in the page. These are then stored as captures. The promise should be limited to what the browser itself says, and a signed-in visit's loads should be held to the same rule as its document, with a stated warning for `intake/capture`.

**Evidence:** `Load.address` and `bytes` have no exception for a place; `Observed` (227-229) has one.

**Breaks:** dmfxpy (never shown back); the contract's own promise

## V8 (gap)

**Where:** `packages/fleet/browser/contract.ts:474-479; docs/engineering/slices/contracts/browser.md:48; browser-port.md:26`

'The main program passes on what it cannot read' is true only of a main program that does not try. The page and the container agree a key over the main program's own relay, and nothing lets either side know who answered it: no key of the container's is known to the page beforehand, and `signInView` takes and answers nothing to compare. A changed main program can agree one key with each side and read every password, code and picture. It also serves the page itself. The notes list four limits of the sealing and not this one, and call the connection 'sealed end to end'.

**Evidence:** `signInView` takes a socket alone. The notes state the like limit only for the member's secret (60).

**Breaks:** dmfxpy; the contract's own promise at 476-477

## V9 (gap)

**Where:** `packages/fleet/browser/contract.ts:289-297; docs/engineering/slices/contracts/browser.md:57-61, 134`

The member's secret has no owner and no stated derivation. It must be the same on every device and in every release of the interface, yet nothing says how it is made (no function, salt or cost, and no word that it must differ from what `kernel/credentials` keeps of the password). A change in how it is made answers `secret-other` for every member, whose earlier secret nobody can then make. The notes also miss that the main program receives the password itself at every sign-in and every confirmed act, so it can make the secret, not only see it pass; and that a member already signed in whose page no longer holds the secret must give the password again.

**Evidence:** packages/kernel/credentials/contract.ts:273-277 (a session is issued for `handle` and `password`), 298-299. The notes say `kernel/credentials` has 'nothing new to keep' (134) and name nobody to make the secret.

**Breaks:** dmfxpy; the task ('what is lost when that secret changes')

## V10 (gap)

**Where:** `packages/fleet/browser/contract.ts:519-529, 299-301, 564-571`

`open` and `changeSecret` do not say what they answer in ordinary cases. For a member with nothing remembered, neither has a code. When `open` is given `renews`, it is not said whether the opening given goes on or is replaced; the assistant's run holds its own copy (notes, 'What other packages must offer'), so if it is replaced the run stops within 15 minutes with the member present. Nor is it said what a `renews` that has ended, or is another member's, answers: `opening-over` is not among `open`'s codes.

**Evidence:** The answer types at 526-528 and 570: `secret-other` and `Unanswered` alone.

**Breaks:** xh1y8s (each item says what it takes and returns); 19f91f

## V11 (gap)

**Where:** `packages/fleet/browser/contract.ts:193-214, 343-355`

`Visit.address`, `Visit.page` and `SignInBegin.page` do not say that they are https, nor what an http address answers. `PlainRequest` says it (118-120). The container holds only private addresses back, so whether a browser, a member's signed-in one included, goes to http rests on `rule` alone, and is unstated. It is also not said that an address written as a number is judged as a name is.

**Evidence:** `PrivateAddress` (104-108) speaks of 'the host's name' only.

**Breaks:** f79d4s

## V12 (gap)

**Where:** `packages/fleet/browser/contract.ts:380-393, 407-417`

A member who cannot see the picture cannot sign in reliably. The view gives the fields and a JPEG. Everything else the site says ('wrong password', 'we sent a code to ...', which account to choose, a heading) is only in the picture. The page's words are not given, nor any error of a field. The contract says the fields are for a screen reader, and neither it nor the notes state this limit.

**Evidence:** `SiteField` has a label, choices and two flags; `shows: page` has an address, fields and a picture.

**Breaks:** n7xh77 (every member screen meets WCAG 2.2 AA: text alternatives, errors identified in text), cited nowhere

## V13 (gap)

**Where:** `packages/fleet/browser/contract.ts:624-646`

`invocationLogs: false` does not cover the containers. A container's own output is collected under a separate observability setting, on by inheritance when the Worker's is on, and kept seven days. A browser engine writes page addresses and pages' console text there. The configuration names nothing that turns it off, and the notes do not mention it.

**Evidence:** Cloudflare, containers/faq, 'How do Container logs work?'.

**Breaks:** p762cz; the package's own rule in CLAUDE.md (codes, counts and times only)

## V14 (gap)

**Where:** `docs/engineering/slices/contracts/browser.md:81`

A platform fact is wrong for the current way of running containers. Regions can be fixed only under the `default` scheduling policy, which is deprecated. The `durable_object` policy takes a jurisdiction alone, set on the namespace. So a remembered browser is not kept 'roughly in one place' unless the design relies on the deprecated policy, which the notes do not say. The advice that a site may ask again when the container wakes elsewhere then matters more.

**Evidence:** Cloudflare, containers/concepts/placement ('does not support application-level regional constraints'); containers/configuration/scheduling-policy ('Default scheduling is deprecated'). Both read 22 December 2026.

**Breaks:** The task ('Check Cloudflare's current documentation on containers for each limit relied on')

## V15 (gap)

**Where:** `docs/engineering/slices/contracts/browser.md:7; docs/engineering/slices/contracts/browser-port.md:13`

The comparison with `fleet/provider-programs` is out of date and matters. Its contract is on `origin/claude/s-provider-programs`, committed 18:16 UTC on 22 December, 18 minutes before this one. It seals under a random `holder` made by that worker for each sign-in and kept by the main program in `kernel/credentials`, not under a secret made from the member's password. So the two do not share one secret, as the port report asks, and the task's premise, a key made with the member's own secret as that package does, is not how it was built. The difference should be stated and settled for both.

**Evidence:** `git show origin/claude/s-provider-programs:packages/fleet/provider-programs/contract.ts`, `Holder`. I cannot tell when the branch was pushed, only when it was committed.

**Breaks:** 3z91de; the task (question 2)

## V16 (standard)

**Where:** `packages/fleet/browser/contract.ts:463-479`

`signInView` must make a key, and is given no randomness; it takes the socket alone. The implementation would have to reach for the platform's own.

**Evidence:** `FetchStart.randomness` in packages/intake/fetch/contract.ts is how merged packages take it.

**Breaks:** kr2j97 (clock and randomness passed in)

## V17 (standard)

**Where:** `packages/fleet/browser/contract.ts:21, 40, 271, 296, 322, 356, 478, 585 (dmfxpy); 503, 635 (xy09dq)`

Two entries that `CLAUDE.md` already cites for the whole package are cited again on ten declarations. Merged `fleet/file-scanner` repeats one of its own too (`yb6yrq`, twice), so this may be accepted practice; the rule as written says otherwise.

**Evidence:** Counted by script. Every citation's title matches the canon's.

**Breaks:** s6cae3

## Checked, with nothing found

- Members' sign-ins are kept apart by a machine each and a compartment for each place; destroying needs no secret; the 30-day recovery copies are stated.
- A name that resolves twice: each connection goes to the address judged. Plain requests follow no redirect, so each is the caller's to admit.
- The other facts relied on in the notes' table that I checked hold: `CF-Worker`, direct egress, ephemeral disk, sizes, no fixed longest run, TCP to Cloudflare's addresses. The cost figures work out.
- The notes state what only a live request can show and what the design falls back to. They leave `qjbbebhsb` as it is.
- No old id, `TODO`, foreign SQL or lifted comment was brought in.
