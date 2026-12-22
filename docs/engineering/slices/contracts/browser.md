# Contract of `fleet/browser`

Written 22 December 2026 (harvest map §6 items 287, 289, 290, 332, 337, 341). Contract only, type-checked; no test run and nothing deployed. Cloudflare's pages were read that day.

**In short.** Three jobs, all in containers in the team's own account: send a plain request (`send`); open an address in a browser (`visit`); let a member sign in to a source on the source's own page and remember them there (`beginSignIn`, `joinSignIn`). The main program rules on every request before it leaves. Only this program opens a sign-in, one place at a time, for an act of the member's that carries their secret. Revised the same day from the blind verification (`browser-verify.md`; the report's "Fixes").

`fleet/provider-programs` (on `claude/s-provider-programs`) and `fleet/keyholder` were read on their branches. How the first seals, and why this differs, is under question 2.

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
9. The words of a site's sign-in page are given as text beside its picture, with what it says is wrong with a field, so a member who can't see the picture can sign in (`n7xh77`). A puzzle a site gives only as a picture has no other form here, and its sound version is not passed on; that member is left with another way the site offers, or their own browser.
10. No member, administrators included, is told that another has a sign-in (limit 10 of `fetch.md`, settled by item 315).

### Decided by the session, with the tradeoff
11. **A remembered browser presents as the browser the member last signed in there with,** on whatever device they use today. If they signed in at a site on their laptop, a capture from their phone goes out as the laptop. It follows that browser to newer versions. It changes to the phone when they next sign in there from the phone. *Why it holds with `m3nvka`:* the identification was read from that member's own browser, in their own session, and is never written by us. *Against:* the record's "presented" is true of a browser they used earlier, not the one in their hand.
12. **A member whose browser isn't built on our engine** (Safari, Firefox) presents as what it is, and the engine's own hints are left out. What else tells one engine from another is neither hidden nor made up. *Against:* a site that looks closely can see a mismatch and refuse; then they are offered their own browser. The other way, three engines in the image, would triple what has to be kept up to date and still not match a member's version.
13. **A site is opened only for an act:** the member's own (a capture, a retry), or a direction to the assistant still being carried out. Each opening is for one site and ends with the act, or after 15 minutes. Loading Civicsmith, or leaving it open, opens nothing. When the assistant needs a signed-in site, the member's open page answers for it; with no page open the job pauses there and says so. *Against:* a long job pauses if they close Civicsmith. It is what makes "never unattended" true of the machine and not only of the rules.
14. **A forgotten Civicsmith password loses every remembered site.** A password changed while the old one is known loses nothing. After a reset link or a recovery code, the member signs in again at each site, and saved passwords are gone. A page that no longer holds the member's secret (a new tab, a phone that dropped the page) asks for the Civicsmith password before it uses a remembered site. *Against:* that cost, in return for sign-ins that nobody can open while the member is away.
15. **Each site is kept apart, with whatever it signs its visitors in through.** Someone who uses one Google account for two sites signs in to Google twice. *Against:* that second sign-in; in return, forgetting a site leaves nothing behind.
16. **When a document captured signed in is expunged, that member's sign-in at that site goes too.** A site may keep the page's words in what it stores in a browser, and nobody else can open it to look. *Against:* one more sign-in.
17. **Passkeys and security keys don't work here.** They answer only on the member's own device. The member looks for another way on the site's page, else uses their own browser, whose copy has the lower grade (`w3w457`).
18. **Limits:** a sign-in has 20 minutes, and waits 5 for a page that went away (to approve in another app, say) to come back; ten members' browsers and ten other pages at once, three pages for each member; past those, a time to come back is given. The day's 20 minutes of rendering for the whole team go. *Against:* the cost of time awake is open-ended; see Costs.
19. **If the browser is down, nothing is fetched,** plain requests included. *Against:* a fetch sent from the main program would work and tell the source which team is asking (item 287).

### What the member must do themselves
Type the name, password and code; approve on their phone; solve a puzzle; paste a link the site mailed them (opened in their own mail it would sign in the wrong browser). The page is drawn as real fields, for a phone's keyboard and a screen reader, beside its picture. Civicsmith answers nothing for them.

A site may mail them about "a new sign-in" from a data center, and may ask again when the container wakes elsewhere. The words on the screen should say so.

### Truly Bob's
None now. One would be his only if the live request below goes badly: if Cloudflare names the team to sites that Cloudflare itself serves, may Civicsmith still capture from them?

**`qjbbebhsb`** (our own browser tool) is untouched. The contract neither needs the tool nor rules it out. It leaves the tool less to do: sites with a sign-in form no longer need the member's own browser. What remains is passkey-only sites and those that refuse a data center's address.

## For the discussion session: what comes near a ruling

- **Item 341 (a), "one remembered browser for each member"** is now one for each member, divided by site and account (15). It is a session's decision, not Bob's words.
- **Item 315 ("while that member's session is live")** is narrowed: one site, one act or direction, 15 minutes at most (13).
- **`m3nvka`** should say that a remembered browser keeps the identification it signed in with (11). The canon has both rules and no word on how they meet.
- **`e5y0g4`, "reached only through the main program's binding"** is kept here: a member's page connects through the main program, sealed against its logs and record but not against a main program changed to read it (question 2). The keyholder has a public address of its own instead.
- **Limit 9 of `fetch.md`** is overturned by item 337, and limits 11, 13 and 16 change with this contract.

## How the four questions were settled

**1. The member's own identification.** Points 11 and 12. `laterVersion` compares two identifications with their versions set aside, a version being the number after a `/` or numbers joined by dots or underscores, and names no browser, so nothing here has to be kept up as browsers change. *Tradeoff:* a system version written as a bare number (Firefox on Android) reads as another browser when it rises, so that place keeps the earlier one until the next sign-in; the other way, a second phone of the same make would be taken for the first. The three low-detail hints a Chromium-based browser sends are passed on as the member's own browser sent them; without them its identification would stand alone, which no such browser does. `kernel/ops` does not read them yet.

**2. Sealing with the member's own secret.** What is remembered is sealed under a random key for that member; that key is sealed under one made from the program's sealing key and the member's secret together.

- *The secret* is made in the member's browser from their Civicsmith password by this package's `memberSecret`, so it is the same on every device and in every release. PBKDF2, SHA-256, 600,000 rounds, under a salt no other use of the password has; `kernel/credentials` keeps 100,000 rounds under a random salt, so what it keeps does not give this. A new way of making it loses nothing: the earlier ways stay listed, and the page mends with `changeSecret`. *Tradeoff:* PBKDF2 resists guessing less than newer derivations, but every browser has it, with nothing to load.
- *Does it hold "never unattended" by construction?* For what is kept, yes: with the member away, the storage and the sealing key together open nothing. Its limits, plainly:
  - An opening lasts up to 15 minutes, for one site. It is in two halves, one with the caller and one here; the program's half is destroyed when it ends. That an act stands behind it is the main program's and the interface's to keep: this program sees a secret, not a hand.
  - It rests on the main program being what Civicsmith wrote. It is given the password itself at each Civicsmith sign-in and each act that asks for it, so a changed one could make the secret, not only see it pass.
  - The sign-in page's connection is sealed between page and container, but the main program serves that page and carries the agreeing of the key. A changed one could stand between them and read what is typed and shown. Nothing in the page could prove otherwise, since the page comes from the same program. The member is told the root of all three: whoever controls the hosting account could replace the program.
  - A weak Civicsmith password could be guessed by someone who holds both the storage and the sealing key.
  - A destroyed place stays, still sealed, in the platform's recovery copies for 30 days ([storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)).
- *`fleet/provider-programs` differs, and should.* It seals under a random `holder` made for each sign-in, which the main program keeps in `kernel/credentials`. So the main program can use a provider's program with the member away, which the canon allows once the member switches it on (`jhjpfs`), and a forgotten password loses nothing. A source's sign-in may never be used so (`dmfxpy`), and under a kept `holder` only a rule would stop it. The two share no secret and neither changes. *Tradeoff:* two ways of sealing to keep, against either breaking `jhjpfs` or weakening `dmfxpy`. `3z91de`'s "the member's own secret" fits the `holder` only loosely; that wording is that package's to settle.
- *What is lost when it changes:* nothing by `changeSecret`, which seals one key again; everything where the old password is unknown. If the second step of a password change is cut off, `secret-other` lets the member give the earlier password once and mend it.
- *What the main program sees while a member signs in* is each request's origin, no more: a mailed link, a silent sign-in frame and a redirect all may hold a key. In a later visit it sees the path of a document it is led to, since the record must say where the document came from; a site that puts a key in a path shows it there.
- *What a source serves* to a signed-in visit is given as served. It may hold a form's token or a session's id; no reader could find them all, and changing the bytes would end their being the source's.
- *Destroying never needs the secret,* or a member who left could not be cleared.

**3. Pace, redirects and private addresses.** `rule` is asked of each request before it leaves, as `renderPage` does today over its connection to the hosted browser, so the pace, the cool-offs, the team's own hosts and what an act covers stay in one place. A ruling may take 12 seconds, more than the 8 fetch waits for a host's gap, so a redirect waits its admission inside its ruling. `send` follows no redirect, so there each is ruled on by the main program as now. *Tradeoff:* one round trip for each request, against a second copy of the policy inside the container. The private-address check can only be the container's, since only it sees what a name resolves to: it judges each address and connects to the very one it judged. The page's traffic must go through a small forwarder inside the container, with peer calls and QUIC off, so that nothing goes round it.

**A sign-in longer than one call.** The main program's storage object can be kept in memory for a promise for at most 15 minutes, and a plain Worker for 30 seconds after its answer. So a page's joining lasts at most 10 minutes; the page then joins again by itself, with a fresh ruling, and in the same way after a dropped connection. The joining is made in the storage object, never in a plain Worker. Between joinings the site's requests wait. *Tradeoff:* a site that gives up on a request sooner shows its own error; the other way, one lost connection would lose the sign-in.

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
| Which way containers are started: the `default` scheduling policy is deprecated, and `durable_object`, in beta, is what replaces it. The design takes `durable_object`; what a policy is can't be changed later. It has no `max_instances`, so `browserLimits` is this program's own count | [scheduling policy](https://developers.cloudflare.com/containers/configuration/scheduling-policy/) |
| Under `durable_object` no region can be fixed, only a jurisdiction, and a container's next start may be elsewhere. So a remembered browser is not kept in one place: a site may see it return from another address, and ask again | [placement](https://developers.cloudflare.com/containers/concepts/placement/) |
| A promise given to `waitUntil` keeps a storage object in memory for at most 15 minutes | [state](https://developers.cloudflare.com/durable-objects/api/state/#waituntil), [lifecycle](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/) |
| In a Worker, for at most 30 seconds after the response is sent | [context](https://developers.cloudflare.com/workers/runtime-apis/context/) |
| What a container writes out is kept seven days once observability is on for its Worker, unless the container's own entry sets it otherwise. The page shows how to set it, not `false` itself, so the first deployment checks that nothing is kept | [FAQ](https://developers.cloudflare.com/containers/faq/) |
| A Worker's raw TCP connections can't reach Cloudflare's own addresses | [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) |

**Costs** ([pricing](https://developers.cloudflare.com/containers/platform/pricing/)). A `standard-1` awake for an hour costs about 4 cents, and about 7 with its half CPU at full use. The plan includes 25 GiB-hours of memory a month, about six such hours, shared with the file scanner and the other containers. A `basic` outlet kept awake all month by a steady sweep would cost about $7 with little CPU use. `hgsrwd` asks for a cap on how many run at once, which is here, and a monthly figure, which is `slice/operations`' to show.

## What only a real request can show

No page of Cloudflare's names a header added to a container's direct request. That is silence, not a promise. By reasoning: over `https` the container holds the connection's key itself, so nothing on the way can add to it. The doubt is a site that Cloudflare serves: there Cloudflare's own edge opens the request and could mark it as coming from this account.

Before this is relied on, from a deployed container, send one request to each of two addresses that answer with the headers they received: one on a host outside Cloudflare, one on a Cloudflare zone of another account. For each, note:

1. Every header received, and whether any names the team, its account or a container.
2. In the container, whose certificate was presented: it must be the site's own.
3. The network address it came from, and whether it changes from one start to the next.
4. Whether sites that use bot protection admit it, plain and in the browser, and whether a remembered sign-in survives a container starting elsewhere.
5. That nothing a container wrote out is in the account's logs.

**If a header is added.** The contract does not change; how `send` and `visit` leave does. For a site not on Cloudflare: a raw TCP connection from the Durable Object, with TLS ended in the container, which adds no header. For a site on Cloudflare that way is blocked, and nothing within the team's account is left. It would then be refused with the next steps (an archive's copy, the member's own browser), until Bob decides.

## `intake/fetch`: what must change

Contract:
1. `FetchStart.browser: unknown` becomes `browser: Browser`, from this package. `network` goes: every request to an outside party leaves by `send`, web archives, timestamp authorities (the one `http`) and services declared `outside` among them. Services declared `own` keep a Worker's network, as a new `ownNetwork`.
2. `IncomingAnswer`, `Unanswered` and `OutgoingRequest` map onto `PlainAnswer`, `Unanswered` and `PlainRequest`. The body becomes a stream read as `AsyncIterable`.
3. New refusals. `source_failed`'s reasons stay a source's. `BrowserDown` = `browser_down` for `browser-absent`, `-unreachable`, `-not-started`, `-stopped`, `not-installed`, `answer-unreadable` and `request-unknown`; `browser_full` with `until`. `redirect_refused.why` and `OrderCode`'s neighbours gain `private_address`. `sign_in_asked`, `opening_over`, `not_remembered` and `secret_other` for signed-in fetches; `not-https` maps onto the address code fetch has. `render_unavailable` becomes `browser_down`; `render_waits` becomes `browser_full`. `AttemptOutcome` counts a browser down or full as `held`, never as `failed`.
4. `SignIn` becomes `{ place: { site, whose }, secret, chargeShown }` in a member's own call: fetch opens that place for the act and closes it when the act ends. For the assistant it carries the opening its run was given in place of the secret. `SourceLoginId` in it, in `Mandate.directsLogin` and in `needs_login` becomes the place.
5. `SOURCE_LOGIN`, `supplySourceLogin`, `LoginGiven`, `LoginMalformed`, `LoginsUnready` and `LoginUnreadable` go: the main program opens no login. In their place: `beginSourceSignIn` (site, whose, page or key, window, notices told, charge, the member's secret), a session's op; `joinSourceSignIn`, for the door that takes the page's connection, which checks that the session is the beginner's; `openSourceSignIn` (one place, the secret, and the direction it is for), which answers the assistant's run when it meets a signed-in site, from the member's open page and only while that direction is under way, and which nothing calls on a timer or as a page loads; `forgetSavedPassword`; `mendSourceSignIns` (the earlier secret and the present one). `joinSourceSignIn` is called again each time a page comes back, and gives `ended` to the storage object's `waitUntil`.
6. `sourceLogins` answers the caller's own places from `remembered`, with the charge kept in fetch's table, and none of anyone else's. `withdrawSourceLogin` forgets the caller's own place. A new `giveUpTeamAccount(site)`, for any contributor (limit 11), forgets it in every member's browser.
7. `LoginKind`'s comment, "A sign-in that is a form on a page is neither", goes, and with it limit 9. `takesLogin` is true of any 401 and of a page that asks for a password (`asksPassword`). `sign_in` comes before `own_browser` for every refusal that asks for a login (`sm9h8n`).
8. `renderPage` keeps its arguments; its refusals change as in 3. A page signed in is one visit in its place; `Rendered` gains `asksPassword`.
9. `login_other_host` goes for a sign-in on a page, since the site's own cookies say where they are sent; it stays for a box or a key.
10. `forgetDocument` also forgets the place a document was captured through. `forgetMemberSignIns(member)` for a member who leaves. Both write what is owed in the caller's transaction, and fetch's consumer does it and tries again until it is confirmed.

Code:
11. `exchange.ts` `ask` calls `browser.send`. `reach` keeps its loop for plain fetches; a signed-in one is a `visit`. Its `rule`: the address asked is let go on the admission already booked, or books it; each redirect of the document goes through `ledTo` and `covers`, then `admit`, which books an admission and waits its gap, up to 8 seconds, inside the ruling; a part goes through `heldOwn` and `cooling` alone, by its origin, on the page's admission. `answered` calls `heard`. In a sign-in the first page is admitted, and all else is ruled on as a part is.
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
8. A load of a page rendered signed in comes without its query. Capture matches it to an address in the page by the digest beside it, and records it without the query where the page holds no such address.
9. Bytes fetched signed in may hold a key of the session's. They are kept as served, under the mark they already carry (`signedInAs`), and are not to be shown outside the team unjudged.

Nothing in it need wait: everything above goes through fetch's contract, so capture can be finished on today's and changed with fetch.

## What other packages must offer

- **`kernel/ops`**: `BrowserIdentification` beside three hints, read by the door as the identification is.
- **`kernel/credentials`**: nothing new to keep. It hands the interface the password only as the member types it; the interface makes the secret by `memberSecret` at that moment and holds it in the page, never in what outlives the tab. The interface needs to know that a password was set anew, to say what was lost; `changePassword` already has both passwords in the member's browser.
- **`kernel/authority`**: a deactivation that fetch's consumer can see to destroy a browser. `activeMember` answers it at the next run.
- **`found/html-capture`** or `intake/fetch`: whether a served page has a password field.
- **`slice/assistant`**: asks the member's page for an opening when it meets a signed-in site, carries it in the run's working memory alone, never in its log, and asks again when it ends.
- **Publishing** (whichever package shows a document outside the team): treats one marked as fetched signed in as one that may hold a session's key.
- **The door**: passes a page's connection to `joinSourceSignIn`, in the storage object, and `Response` back unchanged; gives the page its member's `OwnerName`.
- **`slice/operations`**: the containers' monthly figure (`hgsrwd`).
- **The installer**: the image, observability off for each container class, one more secret, `Containers: Edit` on its token as for the file scanner.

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
- The image writes nothing out: its engine's output and pages' console text go nowhere.
- `laterVersion`'s cases: Safari 26.0 to 26.0.1 and 26.0.1 to 26.1; iPhone 18_5 to 18_6_2, 18_6_2 to 18_7 and 18_7 to 26_0: later. The same twice, a lower version, Pixel 8 and Pixel 9, a Mac and an iPhone: not.
- Seal a place when its last page closes, when the platform signals a stop, and at each minute of a sign-in.
- Old edge cases worth keeping are all in `render.ts` and `held-back.ts`: speculation rules, sockets, shared workers, dialogs, redirects by header lists. There was no signed-in browser in the old code, and its hosted browser is replaced.
- Tests: the Worker in workerd with a stand-in container; the image's program in Node against a local site with a form, a code, a box and a name that leads to a private address. The live request above is a deployment's, not a test's.
