# Contract of `fleet/browser`

Written 22 December 2026 (harvest map §6 items 287, 289, 290, 332, 337, 341). Contract only, type-checked; no test run and nothing deployed. Cloudflare's pages were read that day.

**In short.** Three jobs, all in containers in the team's own account: send a plain request (`send`); open an address in a browser (`visit`); let a member sign in to a source on the source's own page and remember them there (`beginSignIn`, `joinSignIn`). The main program rules on every request before it leaves. Only this program opens a sign-in, and only with a secret the member holds.

`fleet/provider-programs` has no contract or code on any branch that could be read, so its way of sealing is taken from its canon entry (`3z91de`). `fleet/keyholder` was read on its branch.

## What a member would meet

### Settled, with the source
1. A source is signed in to on its own page, in a browser of the team's; what it then serves is Civicsmith's own capture, with the grade of any other fetch (`bm1s5j`, item 337).
2. The site meets the same browser returning, and the member signs in again only when it asks (`dmfxpy`, item 341).
3. Before anything is first kept, the member is told two things: Civicsmith wrote this program, and whoever controls the team's hosting account could replace it (`dmfxpy`). Untold, the sign-in is refused.
4. Each member signs in to an account of the team's for themselves (item 341 (a)). The one team login that every contributor could use, in `intake/fetch` today, ends.
5. Signing in is always the member's own act. The assistant can use a sign-in at their direction and never make one (`129dhy`, item 315).
6. A saved name and password are filled in when the site asks again; the member presses (`dmfxpy`: "to be filled in then").
7. A site can be forgotten at any time, and everything is destroyed when the member leaves (`dmfxpy`). A member who returns starts afresh.
8. An address whose name leads to a private network is refused (`f79d4s`: public hosts only). Today fetch judges the name alone.
9. No member, administrators included, is told that another has a sign-in (limit 10 of `fetch.md`, settled by item 315).

### Decided by the session, with the tradeoff
10. **A remembered browser presents as the browser the member last signed in there with,** on whatever device they use today. If they signed in at a site on their laptop, a capture from their phone goes out as the laptop. It follows that browser to newer versions. It changes to the phone when they next sign in there from the phone. *Why it holds with `m3nvka`:* the identification was read from that member's own browser, in their own session, and is never written by us. *Against:* the record's "presented" is true of a browser they used earlier, not the one in their hand.
11. **A member whose browser isn't built on our engine** (Safari, Firefox) presents as what it is, and the engine's own hints are left out. What else tells one engine from another is neither hidden nor made up. *Against:* a site that looks closely can see a mismatch and refuse; then they are offered their own browser. The other way, three engines in the image, would triple what has to be kept up to date and still not match a member's version.
12. **The assistant stops at signed-in sites within 15 minutes of the member closing Civicsmith,** though their session is still live. *Against:* a long job pauses if they walk away with the page closed. It is what makes "never unattended" true of the machine and not only of the rules.
13. **A forgotten Civicsmith password loses every remembered site.** A password changed while the old one is known loses nothing. After a reset link or a recovery code, the member signs in again at each site, and saved passwords are gone. *Against:* that cost, in return for sign-ins that nobody can open while the member is away.
14. **Each site is kept apart, with whatever it signs its visitors in through.** Someone who uses one Google account for two sites signs in to Google twice. *Against:* that second sign-in; in return, forgetting a site leaves nothing behind.
15. **When a document captured signed in is expunged, that member's sign-in at that site goes too.** A site may keep the page's words in what it stores in a browser, and nobody else can open it to look. *Against:* one more sign-in.
16. **Passkeys and security keys don't work here.** They answer only on the member's own device. The member looks for another way on the site's page, else uses their own browser, whose copy has the lower grade (`w3w457`).
17. **Limits:** a sign-in has 20 minutes; ten members' browsers and ten other pages at once, three pages for each member; past those, a time to come back is given. The day's 20 minutes of rendering for the whole team go. *Against:* the cost of time awake is open-ended; see Costs.
18. **If the browser is down, nothing is fetched,** plain requests included. *Against:* a fetch sent from the main program would work and tell the source which team is asking (item 287).

### What the member must do themselves
Type the name, password and code; approve on their phone; solve a puzzle; paste a link the site mailed them (opened in their own mail it would sign in the wrong browser). The page is drawn as real fields, for a phone's keyboard and a screen reader, beside its picture. Civicsmith answers nothing for them.

A site may mail them about "a new sign-in" from a data center, and may ask again when the container wakes elsewhere. The words on the screen should say so.

### Truly Bob's
None now. One would be his only if the live request below goes badly: if Cloudflare names the team to sites that Cloudflare itself serves, may Civicsmith still capture from them?

**`qjbbebhsb`** (our own browser tool) is untouched. The contract neither needs the tool nor rules it out. It leaves the tool less to do: sites with a sign-in form no longer need the member's own browser. What remains is passkey-only sites and those that refuse a data center's address.

## For the discussion session: what comes near a ruling

- **Item 341 (a), "one remembered browser for each member"** is now one for each member, divided by site and account (14). It is a session's decision, not Bob's words.
- **Item 315 ("while that member's session is live")** is narrowed by the 15 minutes (12).
- **`m3nvka`** should say that a remembered browser keeps the identification it signed in with (10). The canon has both rules and no word on how they meet.
- **`e5y0g4`, "reached only through the main program's binding"** is kept here: a member's page connects through the main program, sealed end to end. The keyholder has a public address of its own instead.
- **Limit 9 of `fetch.md`** is overturned by item 337, and limits 11, 13 and 16 change with this contract.

## How the four questions were settled

**1. The member's own identification.** Points 10 and 11. `laterVersion` compares two identifications with their numbers set aside and names no browser, so nothing here has to be kept up as browsers change. The three low-detail hints a Chromium-based browser sends are passed on as the member's own browser sent them; without them its identification would stand alone, which no such browser does. `kernel/ops` does not read them yet.

**2. Sealing with the member's own secret.** What is remembered is sealed under a random key for that member; that key is sealed under one made from the program's sealing key and the member's secret together.

- *The secret* is made in the member's browser from their Civicsmith password, so it is the same on every device. The main program passes it on in the member's own call and never keeps it.
- *Does it hold "never unattended" by construction?* For what is kept, yes: with the member away, the storage and the sealing key together open nothing. Four limits, plainly:
  - An opening lasts up to 15 minutes. It is in two halves, one with the caller and one here; the program's half is destroyed when it ends.
  - It rests on the main program not keeping the secret. A changed main program could.
  - A weak Civicsmith password could be guessed by someone who holds both the storage and the sealing key. The derivation must be a slow one.
  - A destroyed place stays, still sealed, in the platform's recovery copies for 30 days ([storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)).
- *What is lost when it changes:* nothing by `changeSecret`, which seals one key again; everything where the old password is unknown. If the second step of a password change is cut off, `secret-other` lets the member give the earlier password once and mend it.
- *Destroying never needs the secret,* or a member who left could not be cleared.

**3. Pace, redirects and private addresses.** `rule` is asked of each request before it leaves, as `renderPage` does today over its connection to the hosted browser, so the pace, the cool-offs, the team's own hosts and what an act covers stay in one place. `send` follows no redirect, so there each is ruled on by the main program as now. *Tradeoff:* one round trip for each request, against a second copy of the policy inside the container. The private-address check can only be the container's, since only it sees what a name resolves to: it judges each address and connects to the very one it judged. The page's traffic must go through a small forwarder inside the container, with peer calls and QUIC off, so that nothing goes round it.

**4. Asleep, dead, full.** Asleep is never told as a failure: the call wakes the container and waits, up to 30 seconds. `browser-not-started` and `browser-full` say that no source was asked; `browser-stopped` that one may have been. None is a source's failure (`9vj5qy`), so none counts towards the archive fallback. If a member's container dies, what the site set since the last sealing is lost, and at worst the site asks again.

## Cloudflare's limits this relies on

| Fact | Page |
|---|---|
| Every `fetch()` from a Worker carries `CF-Worker`, naming the zone that owns it | [headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/#cf-worker) |
| The hosted browser signs its requests, and the headers can't be removed | [automatic headers](https://developers.cloudflare.com/browser-run/reference/automatic-request-headers/) |
| With `enableInternet: true` and no intercept matching, a container's request goes straight to the internet. An intercept hands it to a Worker, whose `fetch()` would add `CF-Worker` again; so none is used | [outbound traffic](https://developers.cloudflare.com/containers/configuration/outbound-traffic/) |
| All disk is ephemeral; a sleeping container starts from its image. So sign-ins are kept sealed in the Durable Object's storage, never on the container's disk or in a snapshot, which would hold them open | [lifecycle](https://developers.cloudflare.com/containers/concepts/architecture/) |
| A cold start is often 1 to 3 seconds, more for a large image | same |
| No fixed longest run; a host restart can stop a container at any time, with no promise of how long one lasts. No swap memory | [FAQ](https://developers.cloudflare.com/containers/faq/) |
| `standard-1`: half a CPU, 4 GiB of memory, 8 GB of disk; `basic`: a quarter, 1 GiB, 4 GB. An image may be as large as the disk | [limits](https://developers.cloudflare.com/containers/platform/limits/) |
| The regions a container may start in can be fixed, which keeps a remembered browser roughly in one place | [placement](https://developers.cloudflare.com/containers/concepts/placement/) |
| A Worker's raw TCP connections can't reach Cloudflare's own addresses | [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) |

**Costs** ([pricing](https://developers.cloudflare.com/containers/platform/pricing/)). A `standard-1` awake for an hour costs about 4 cents, and about 7 with its half CPU at full use. The plan includes 25 GiB-hours of memory a month, about six such hours, shared with the file scanner and the other containers. A `basic` outlet kept awake all month by a steady sweep would cost about $7 with little CPU use. `hgsrwd` asks for a cap on how many run at once, which is here, and a monthly figure, which is `slice/operations`' to show.

## What only a real request can show

No page of Cloudflare's names a header added to a container's direct request. That is silence, not a promise. By reasoning: over `https` the container holds the connection's key itself, so nothing on the way can add to it. The doubt is a site that Cloudflare serves: there Cloudflare's own edge opens the request and could mark it as coming from this account.

Before this is relied on, from a deployed container, send one request to each of two addresses that answer with the headers they received: one on a host outside Cloudflare, one on a Cloudflare zone of another account. For each, note:

1. Every header received, and whether any names the team, its account or a container.
2. In the container, whose certificate was presented: it must be the site's own.
3. The network address it came from, and whether it changes from one start to the next.
4. Whether sites that use bot protection admit it, plain and in the browser, and whether a remembered sign-in survives a container starting elsewhere.

**If a header is added.** The contract does not change; how `send` and `visit` leave does. For a site not on Cloudflare: a raw TCP connection from the Durable Object, with TLS ended in the container, which adds no header. For a site on Cloudflare that way is blocked, and nothing within the team's account is left. It would then be refused with the next steps (an archive's copy, the member's own browser), until Bob decides.

## `intake/fetch`: what must change

Contract:
1. `FetchStart.browser: unknown` becomes `browser: Browser`, from this package. `network` goes: every request to an outside party leaves by `send`, web archives, timestamp authorities (the one `http`) and services declared `outside` among them. Services declared `own` keep a Worker's network, as a new `ownNetwork`.
2. `IncomingAnswer`, `Unanswered` and `OutgoingRequest` map onto `PlainAnswer`, `Unanswered` and `PlainRequest`. The body becomes a stream read as `AsyncIterable`.
3. New refusals. `source_failed`'s reasons stay a source's. `BrowserDown` = `browser_down` for `browser-absent`, `-unreachable`, `-not-started`, `-stopped`, `not-installed`, `answer-unreadable` and `request-unknown`; `browser_full` with `until`. `redirect_refused.why` and `OrderCode`'s neighbours gain `private_address`. `sign_in_asked`, `opening_over` and `secret_other` for signed-in fetches. `render_unavailable` becomes `browser_down`; `render_waits` becomes `browser_full`. `AttemptOutcome` counts a browser down or full as `held`, never as `failed`.
4. `SignIn` becomes `{ place: { site, whose }, opening, chargeShown }`. `SourceLoginId` in it, in `Mandate.directsLogin` and in `needs_login` becomes the place.
5. `SOURCE_LOGIN`, `supplySourceLogin`, `LoginGiven`, `LoginMalformed`, `LoginsUnready` and `LoginUnreadable` go: the main program opens no login. In their place: `beginSourceSignIn` (site, whose, page or key, window, notices told, charge, the member's secret), a session's op; `joinSourceSignIn`, for the door that takes the page's connection, which checks that the session is the beginner's; `openSourceSignIns` (the secret), called by the interface as it loads and every ten minutes; `forgetSavedPassword`; `mendSourceSignIns` (the earlier secret and the present one).
6. `sourceLogins` answers the caller's own places from `remembered`, with the charge kept in fetch's table, and none of anyone else's. `withdrawSourceLogin` forgets the caller's own place. A new `giveUpTeamAccount(site)`, for any contributor (limit 11), forgets it in every member's browser.
7. `LoginKind`'s comment, "A sign-in that is a form on a page is neither", goes, and with it limit 9. `takesLogin` is true of any 401 and of a page that asks for a password (`asksPassword`). `sign_in` comes before `own_browser` for every refusal that asks for a login (`sm9h8n`).
8. `renderPage` keeps its arguments; its refusals change as in 3. A page signed in is one visit in its place; `Rendered` gains `asksPassword`.
9. `login_other_host` goes for a sign-in on a page, since the site's own cookies say where they are sent; it stays for a box or a key.
10. `forgetDocument` also forgets the place a document was captured through. `forgetMemberSignIns(member)` for a member who leaves. Both write what is owed in the caller's transaction, and fetch's consumer does it and tries again until it is confirmed.

Code:
11. `exchange.ts` `ask` calls `browser.send`. `reach` keeps its loop for plain fetches; a signed-in one is a `visit`, with `rule` made of `ledTo`, `covers` and `cooling`, and `answered` calling `heard`.
12. `render.ts` keeps `takePlace`'s callers' order of checks, `#part`, `#fromArchive`, `#move`, `nothingIn` and `servedFrom`, as `rule` and what follows it. The rest (`Page`'s talk with the engine, `HandingOver`, `rest`) moves into this package's image; `browser-session.ts` and `held-back.ts` go with it, and the day's allowance and table `RENDERING` go.
13. `logins.ts` loses its sealing and `Presented`. Table `LOGIN` keeps site, member, whose, charge and dates; a new table holds each member's random `OwnerName`, never exported. The change ships its migration (`h6t7f0`).
14. `browsers.ts` keeps the hints beside the identification.
15. `visits.ts` `fetchPart`: a part of a signed-in page is a `visit` of `part`; any other is a `send`.
16. Tests: `test/workers/internet.ts` stands behind `send`; `test/workers/browser.ts` answers this contract instead of the engine's protocol; `render.cases.ts` splits, its engine cases coming here.

Its users: `intake/capture`, `intake/file-safety` (`ActiveMemberReader` alone), `slice/network` (`AttestFailure`, `HostHeld`) and `slice/public-read` (`Fetching`) by contract; only capture is touched. On branches: `slice/following` and `slice/operations`, if they show fetch's refusals.

## `intake/capture`: what must change with it (now on `claude/s-capture`)

1. `captureAddress`, `requestCapture` and `retryCaptureRequest` take the new `SignIn`. `needs_login` keeps its name; it now also covers an opening that ended and a site that asks again. A capture still waits for the call, and goes on by itself only with what asks nothing of the source.
2. `NotCapturedReason` swaps `RenderUnavailable` for the browser being down or full, and gains `private_address`. A request that met either waits and is tried again; it is not `brought_nothing`, and no look is recorded as the source failing.
3. A page that asks for a password where a document was asked is not filed as the document. It is what the source refused with, reason `login`, whether served or rendered. Capture sees it in a served page through `found/html-capture`, or renders it.
4. The render's 20 minutes a day go from its words and its waiting.
5. The receipt is unchanged: `signedInAs` from the place's `whose`.
6. Expunging calls `forgetDocument` as now, in its own transaction.
7. `OverLimit` is unchanged; a body that passes `mostBytes` on the way still ends the read.

Nothing in it need wait: everything above goes through fetch's contract, so capture can be finished on today's and changed with fetch.

## What other packages must offer

- **`kernel/ops`**: `BrowserIdentification` beside three hints, read by the door as the identification is.
- **`kernel/credentials`**: nothing new to keep. The interface needs to know that a password was set anew, to say what was lost; `changePassword` already has both passwords in the member's browser.
- **`kernel/authority`**: a deactivation that fetch's consumer can see to destroy a browser. `activeMember` answers it at the next run.
- **`found/html-capture`** or `intake/fetch`: whether a served page has a password field.
- **`slice/assistant`**: carries the opening in the run's working memory alone, never in its log, and asks the member when it ends.
- **The door**: passes a page's connection to `joinSourceSignIn`, and `Response` back unchanged.
- **`slice/operations`**: the containers' monthly figure (`hgsrwd`).
- **The installer**: the image, one more secret, `Containers: Edit` on its token as for the file scanner.

## Choices of structure, with tradeoffs

1. **Three kinds of container from one image**: outlets with no browser, pages in no one's browser, and one for each member. *Against:* a member's first visit always wakes one; for that, no two members' sign-ins share a machine.
2. **The main program never drives the browser.** Handing it the engine's own protocol would be the smallest change to `renderPage`, and would let it read every cookie. *Against:* the page's logic moves here.
3. **A signed-in document is fetched by the browser itself**, not by a plain request with its cookies, so that the site sees one browser throughout. *Against:* a large file passes through the browser.
4. **`signInView` is part of the contract**, so that the sealed messages are known to one package. The screens draw what it shows.
5. **Opening and signing in are apart.** An opening can't begin a sign-in, which takes the secret, so the assistant can't.
6. **Whether a password is asked for is read from fields, never from words** (`sm9h8n`'s neighbor rule in fetch). *Against:* a page that asks for a name first shows no password field, and reads as a page.
7. **Saved names and passwords go only into the host they were saved on.** *Against:* a site that moves its sign-in page asks for them again; for that, a look-alike page gets nothing.
8. **`kernel/grammar` is not used**: this is a foundation, and that is a tier above.

## For the implementation

- Chromium with its profile in memory; the forwarder of question 3 as its only way out; WebAuthn removed from pages, so that sites offer another way; caches, history and downloads never sealed.
- Seal a place when its last page closes, when the platform signals a stop, and at each minute of a sign-in.
- Old edge cases worth keeping are all in `render.ts` and `held-back.ts`: speculation rules, sockets, shared workers, dialogs, redirects by header lists. There was no signed-in browser in the old code, and its hosted browser is replaced.
- Tests: the Worker in workerd with a stand-in container; the image's program in Node against a local site with a form, a code, a box and a name that leads to a private address. The live request above is a deployment's, not a test's.
