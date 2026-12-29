# `intake/fetch`: blind verification

22 December 2026, of commit d5de24b. The code was read against its contract, the items of its dependencies' contracts that it uses most (credentials, scheduler, store, provenance, signatures, html-capture), the canon entries cited and the four standards groups. The package's own tests were not run. The builder's report was not read. Probes ran in workerd over the package's own test support; V2 and V3 were probed on Chrome 159 with the commands `render.ts` sends. Where a point rests on reading alone, it says so.

## V1 (defect)

**Where:** `packages/intake/fetch/src/pace.ts:165-175`; `packages/intake/fetch/src/exchange.ts:59-65`

A request admitted with a gap goes out during a cool-off that began while it waited. `admit` books, sleeps up to 8 s and never looks at the host's hold again before `ask` sends. Probe: two fetches of one host at once; the first is answered 429 with `retry-after: 3600`, and the second is still sent 3.8 s later and served, while `askHost` says the host is held for an hour. With a burst of three, two more requests can go to a host that has just refused. No test has a refusal arrive while another request waits.

**Breaks:** canon 9y77tq, h5w9ba, q547cn; contract `CoolingOff` ("left alone until the instant given")

## V2 (defect)

**Where:** `packages/intake/fetch/src/render.ts:240-248, 501-513`

A page under render reaches addresses no one judged. Only requests the Fetch domain pauses, and ws/wss, are held; WebRTC is neither. Probe with this package's guard commands on Chrome 159: `new RTCPeerConnection({iceServers:[{urls:'stun:127.0.0.1:8124'}]})` in the page sent 4 UDP packets to 127.0.0.1, and nothing was paused. So a page's code can send to a private or own host. The test browser models no such channel.

**Breaks:** canon f79d4s; contract `renderPage` ("Every request the page makes is held until its address is known to be public and none of the team's own, and is blocked otherwise")

## V3 (defect)

**Where:** `packages/intake/fetch/src/render.ts:243, 501-513`

For a member whose browser presents no identification, a render presents the engine's own. `setUserAgentOverride` with an empty text sets no override, and leaving the header out of `continueRequest` makes the browser put its own back. Probe on Chrome 159 with the same commands: the server received `user-agent: ... HeadlessChrome/159.0.0.0`, and the page's code read the same with its brands. No render test has a null identification; the test browser takes the missing header at its word.

**Breaks:** canon dn5xhj, m3nvka; contract `renderPage` ("presents the member's identification in place of its own, and none of its engine's other hints")

## V4 (defect)

**Where:** `packages/intake/fetch/src/asking.ts:143-150`

An archive save is recorded as held when the archive named a copy of something else. The address in `Location`/`Content-Location` is taken without looking at which address or instant it is of. Probe: `/save/` answered 302 to `https://web.archive.org/web/20010101000000/https://other.example.com/`; the capture then had `archive_save` held with that copy, nothing owed, and `coAttested: true`. An old copy of the right address passes in the same way (by reading). `copyAt` and `keyOf` already read what is needed. Untested.

**Breaks:** canon yevgcz, 2vvmf0, jnt858; contract `ArchiveCopyHeld` ("A copy a public archive made of the capture's address")

## V5 (defect)

**Where:** `packages/intake/fetch/src/exchange.ts:45, 71`; `packages/intake/fetch/src/render.ts:453-456`

Any host escapes the cool-off by sending a `memento-datetime` header, whatever its value. `replayed` treats the answer as a 200 without asking whether the host is the archive. Probe: records.example.gov answering 429 with `retry-after: 3600` and `memento-datetime: x` is refused with `until: null`, no wait is offered, and `askHost` admits the next request after 4.3 s; by the same line the run of refusals is reset. The render has the same test. Only the archive's own replay is tested.

**Breaks:** canon gmxz18, 9y77tq; contract `CoolingOff`

## V6 (defect)

**Where:** `packages/intake/fetch/src/cut.ts:21-41`

`cutAddress` leaves the longer address in the rows of an archive's folder index, and later answers them. Rows read for a folder are kept under the key `<folder>*` with the longer address in `original`; the cut deletes only rows whose key is the address' own. Probe: after `archiveFolder` listed `.../results?name=jane+doe` and that address was cut, the row was still in `index_row`, and `archiveFolder` told it to another member. The test's archive index is empty, so it does not see this.

**Breaks:** canon pv4be6; contract `cutAddress` ("drops the longer from everything held here")

## V7 (defect)

**Where:** `packages/intake/fetch/src/cut.ts:27, 35, 37-39`

`cutAddress` matches visits, hand-overs, where attempts led, archive copies and team receipts by the exact text, though attempts, reach and index rows are matched by normalized key. Probe: a page fetched as `r?name=jane&b=1` and cut as `r?b=1&name=jane` (one key) keeps its visit row with the search in it, for up to thirty days. A copy or receipt that spells the address another way stays too (by reading). Untested.

**Breaks:** canon pv4be6; contract `cutAddress`

## V8 (defect)

**Where:** `packages/intake/fetch/src/attest.ts:305-330, 383-396, 415-419, 549-554`

An asking in flight writes a forgotten document's attestations back. `keepAskings` inserts after the network wait without looking whether the document or its receipt is still there. Probe: `forgetDocument` ran while an authority was being asked; when it answered, `attestation` again held a row with the expunged capture's digest, its document id and the token, which nothing removes. `oweWhenPaced` can likewise write `wanted` back, though the consumer drops that later. Untested.

**Breaks:** canon 2tmbhk; contract `forgetDocument` ("removes everything held here of its captures")

## V9 (defect)

**Where:** `packages/intake/fetch/src/archive.ts:113-150`; `packages/intake/fetch/src/memento.ts:149-170`

An index answer cut at the limit is kept as the whole history when any of its rows is unreadable. `readIndex` leaves such rows out, and `readStretch` then compares the count left with the limit. Probe: 1,500 rows, one with an impossible instant; the archive gave its newest 1,000, `archiveRows` answered 999 with `whole: true` after one asking, and the 500 older rows are never asked for again because the stretch is recorded as read. The count must be that of the rows answered. Untested.

**Breaks:** contract `archiveRows` ("`whole` is false where an archive ... listed more than was read, so that a gap never reads as nothing held"); canon d06ah1

## V10 (defect)

**Where:** `packages/intake/fetch/src/archive.ts:229-239`

`archiveFolder` of a host's bare address answers nothing and says it is whole. `folderOf('https://records.example.gov')` adds no slash, so every row's remainder begins with one and `sibling` drops it. `readPublicAddress` gives such an address as written. Probe: `rows: [], whole: true` where the archive listed `/a`. Both spellings share one key, so the empty reading was then also answered for `https://records.example.gov/`, which alone answers the row. The index is also asked for the prefix `records.example.gov` without its slash. Untested.

**Breaks:** contract `archiveFolder`; canon 0jk819, d06ah1

## V11 (defect)

**Where:** `packages/intake/fetch/src/archive.ts:324-333, 354-355`

A copy is given another copy's digest. `newestCopy` passes the index row's digest and `fetchCopy` tells it as `claimedDigest` even when the archive redirected to a copy of another instant. Probe: the row of 1 March 2026 led to the copy of 1 January 2025, answered as `archivedAt: 2025-01-01` with the March digest. The archive never claimed that. Untested.

**Breaks:** canon wy1a64, hq1y65; contract `FromArchive` ("its digest as its own claim")

## V12 (defect)

**Where:** `packages/intake/fetch/src/render.ts:153-191, 612-622, 635, 675`

Loads are handed to the caller after `renderPage` has answered. On every refusal the reads and the hand-over chain under way are neither awaited nor stopped. Probe: a page moved itself to an own host; `renderPage` answered `redirect_refused` with one `take` still open, then finished it and called `take` for six more loads. In a Worker that work is lost or writes for a render already refused, and a fault in `take` is swallowed. Untested.

**Breaks:** canon kr2j97 (every promise is awaited or handed to `waitUntil`); contract `renderPage`

## V13 (defect)

**Where:** `packages/intake/fetch/src/fetching.ts:117`

Under an act, a Drive link may be led to any public host. The act is not asked of any redirect on the Drive route, though the contract leaves out only the archive's and Drive's own addresses. Probe: a sweep covering only the Drive link followed the export's 302 to `https://elsewhere.example.com/x` and served it as Drive's. Google's own serving hosts need to be named and all others asked of the act. The test covers only googleusercontent.com.

**Breaks:** canon vvbs2x, dmsfv8; contract `fetchAddress` (the act is asked of "each address its redirects lead to"; not "of the archive's or Drive's own addresses")

## V14 (defect)

**Where:** `packages/intake/fetch/src/exchange.ts:133-141, 156-159, 202`; `packages/intake/fetch/src/logins.ts:109-122`

A signed-in answer can hold parts of the login. `validators` and `mediaType` are read from the raw headers, past the filter that takes out a header repeating the login; and the account's name is not among the texts looked for. Probe with password `p4ss`: `validators.etag` was `"p4ss"`, `mediaType` `text/p4ss`, and the header `x-user: ann@example.org` was told. The login test repeats the login only in other headers.

**Breaks:** canon drdgpk; contract `Observed` (headers "but for any that ... repeats a login"), `fetchAddress` ("nothing answered holds any part of it")

## V15 (defect)

**Where:** `packages/intake/fetch/src/exchange.ts:172, 211-215`

A redirect recorded before the login was first sent keeps its query. A page's part on another host that redirects to the login's host is signed in only at the second request, but the hop is written before it. Probe: `redirects[0].to` is `https://records.example.gov/a.css?session=KEY` with `made.signedInAs: 'member'`, while `servedFrom` is cut. The addresses should be shown once the chain has ended. Untested.

**Breaks:** canon drdgpk; contract `Observed` ("where the fetch was signed in, so is the query of every address a redirect led to")

## V16 (defect)

**Where:** `packages/intake/fetch/src/logins.ts:67-77`; `packages/intake/fetch/src/order.ts:113-131, 159-166`

`judgeOrder` of a signed-in order can throw inside a transaction, where its contract lets it be called. `loginOf` lists every login through `sealedSecrets`, which `kernel/credentials` says is not called inside a transaction, since it may destroy a deactivated member's secret there and then. Probe: bo had a login and was deactivated; the next `judgeOrder` of ann's own signed-in order inside a transaction threw "a transaction is already open on this storage object". Outside one it writes, though it promises to record nothing. The test in a transaction uses an order with no login.

**Breaks:** contract `judgeOrder` ("records nothing, so it may be called inside a transaction"); `kernel/credentials` contract `sealedSecrets` ("Not called inside a transaction")

## V17 (gap)

**Where:** `packages/intake/fetch/src/attest.ts:399-438, 452-476`

A member's own asking takes no claim, so it and the consumer can ask for the same thing at once. Probe: `requestArchiveSave` during the consumer's run sent two saves of one address to the public archive. `retryAttestations` and `requestTimestamp` have the same path (by reading). Only two runs of the consumer are tested.

**Breaks:** canon c4p7nt

## V18 (gap)

**Where:** `packages/intake/fetch/src/address.ts:38-55`

Dot segments are kept in an ordered address, so the act is asked of one address and another is fetched. Probe: under a sweep covering `https://records.example.gov/minutes/`, an order for `.../minutes/../private/x` is accepted and sent as written, and the platform's parser reads it as `/private/x`. Redirect targets are already resolved; ordered addresses are not. The comment at lines 38-39 ("what is judged is what is fetched") is not true of these. The contract's "the rest is as given" allows it, so the contract item needs deciding too.

**Breaks:** canon dmsfv8, f5meeh, vvbs2x

## V19 (gap)

**Where:** `packages/intake/fetch/src/archive.ts:341-357`; `packages/intake/fetch/src/memento.ts:114-131`

An address that ends in `*` is asked of the index as it stands, and the Wayback index reads a trailing `*` as a prefix (its documented behaviour, not asked live). No row of an address question is checked to be of that address. Probe with an index answering so: a member's `https://records.example.gov/x*` was served the copy of `/xylophone`, because with no act `mayBring` allows any original. `archiveRows` would list them as the address' own.

**Breaks:** contract `archiveRows` ("what the web archives say they held of the address"), `fetchAddress`

## V20 (gap)

**Where:** `packages/intake/fetch/src/visits.ts:115-119`; `packages/intake/fetch/src/address.ts:85-91`

The parts of an archived page whose original was `http` are never fetched. Its relative parts resolve to `http` addresses, which `fenceOf` does not pass, so the plan has none left. Probe: a 2005 copy of `http://records.example.gov/old` with one stylesheet gives `no_part_left`. `renderPage` does ask the archive for them (render.ts:535), so the two differ on the pages an archive is most needed for. Neither the refusal nor a test says so.

**Breaks:** contract `fetchPart` ("The parts of a page an archive served are asked of that archive alone, as it held them"); canon rfv6pz

## V21 (gap)

**Where:** `packages/intake/fetch/src/fetching.ts:126-130`; `packages/intake/fetch/src/attempts.ts:62-89`

Taking up a body that broke off after its last byte counts against the publisher. The source answers the range with 416, which is told as `source_refused`/`other` and recorded as a refusal. Probe: `failures: 1` and `firstFailure` set. Nothing refused the document, and such an answer brings the archive fallback nearer. Untested.

**Breaks:** canon g578c6, jdn93k; contract `Reachability`, `FetchBounds.from`

## What was looked at and stands

- Citation titles in the contract, `src/` and `test/` all match the canon. No old ids, `TODO`, process text, foreign SQL, `any`, direct clock or direct randomness was found in `src/`.
- Every refusal code the contract declares has at least one test naming it.
- A login is not used on another host, by the scheduler, or by a member it does not belong to, in any path read.
- Bookings are made in one synchronous step, so callers at once do not spend the same allowance; V1 is about what happens after a booking.

## Not checked

- `ssh-keygen` is not installed here, so no signature was checked with it; the tests check signatures only with `found/signatures`' own reader.
- Nothing was asked of the real web archive, Drive or a timestamp authority.
