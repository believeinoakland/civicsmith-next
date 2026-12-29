# Blind check of the contract of `intake/fetch`

22 December 2026, on commit `f497e5f`, against the canon, the contracts it depends on, `RULES.md` and the task. The package has no `src/` and no tests, so nothing was run but small probes (URL parsing, the timestamp addresses, citation titles). All citation titles match the canon, `biome check` and the test project's type check pass, and no old id, `TODO` or foreign SQL was found.

`defect`: breaks a source or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards.

## V1 (defect)

**Where:** `packages/intake/fetch/contract.ts:40-67, 145-150, 1078-1095, 1131, 1157`

No timestamp can ever be requested. The only way out is `Network`, whose request takes a `PublicAddress`, which is https alone. Every address in `found/signatures`' `TSA_ENDPOINTS` is http (`http://timestamp.digicert.com`, `http://timestamp.sectigo.com`, `http://rfc3161.ai.moda`; probed: none is https). `readPublicAddress` refuses each `address_not_https`, 'never changed into one that is'. The notes do not list it among what other packages must change. Either `found/signatures` offers https authorities, or the contract states a narrow exception, with a ruling against `f79d4s`.

**Breaks:** f79d4s; 2vvmf0; the contract's own promise ('a timestamp always')

## V2 (defect)

**Where:** `packages/intake/fetch/contract.ts:253-266, 606-613`

A signed-in fetch may be made under a request whose member is not the caller. The order only asks for 'a member's own call, under no act or a request', and presents as 'the member it is for' (the mandate's member). If A, signed in, retries B's request with A's login, the bytes are fetched with B's kept browser identification and A's account, `made.onBehalfOf` is B, and `recordReceipt` then refuses them `observation_malformed`: a fetch signed in must be the own call of the member it was made for. The order must be refused before anything is sent when the caller is not the mandate's member, or the fetch must be made as the caller's. What an unsigned fetch in A's session under B's request presents as is not stated either.

**Breaks:** kernel/provenance `Fetch` and `ObservationMalformed`; drdgpk; dn5xhj

## V3 (defect)

**Where:** `packages/intake/fetch/contract.ts:279-282, 240-246`

`browser_unread` promises that the member's 'next act in Civicsmith mends it'. It does not: the identification is kept only by fetch's own ops and fetches and by packages that call `keepBrowser` where standing intent is created or taken over. A vote, a citation or a sign-in mends nothing, so scheduled fetches stay refused. The notes (limit 6) would tell Bob the same untrue thing.

**Breaks:** The contract's own `keepBrowser`; m3nvka

## V4 (defect)

**Where:** `packages/intake/fetch/contract.ts:242 (with 371, 899-904)`

`keepBrowser` says fetch keeps the browser 'itself at each of its own ops'. Two of them, `hostPaces` and `sourceLogins`, are declared `look`, which kernel/ops defines as 'The op only reads; it changes nothing'. The promise makes a look write a member's row.

**Breaks:** kernel/ops `LookNature`

## V5 (defect)

**Where:** `packages/intake/fetch/contract.ts:1051-1054, 1062-1076, 1142`

A file cut from a captured archive cannot carry its container's co-attestation. `coAttested` takes both a timestamp and an archive's copy of this capture; the cut file has no address to save, so it reads `false` while its container is co-attested, and the container's attempts sit apart in `carried` with no verdict. `NoArchiveSave` has no value for an unpacked capture (nor for one made in person), so nothing says why no save is asked, and `not_archivable` does not name it. Whether each cut file is owed a timestamp of its own is unsaid ('a timestamp always' would ask one for every file of a large ZIP).

**Breaks:** 5amcbs ('carries the archive's grade and co-attestation unchanged'); jnt858

## V6 (defect)

**Where:** `packages/intake/fetch/contract.ts:447-459, 544`

`body_too_large` carries neither the size nor the limit, as a refusal or from `Body.next`, though its citation is the rule that a file is refused 'with its size and the limit'. The source's stated size is known when the fetch is refused before a body is served, and then no `Observed` reaches the caller to read it from.

**Breaks:** rvqh7x

## V7 (defect)

**Where:** `packages/intake/fetch/contract.ts:732-738`

`renderPage` lets the page navigate out of the act's scope. Each request is held only until its address is 'known to be public and none of the team's own'; the mandate is never asked of a navigation, and `servedFrom` is 'the address it ended at'. A listing page of a sweep that moves by script or meta refresh to another site is followed and answered as the page. Subresources may ride the page's admission, but a main-frame navigation is a redirect and needs `address_not_covered`.

**Breaks:** vvbs2x; dmsfv8; rsmtt6

## V8 (defect)

**Where:** `packages/intake/fetch/contract.ts:616-619`

The act is 'not asked of ... an archive's copy, nor of where those redirect'. An archive replays an old redirect to its copy of another address, so under a sweep an in-scope address can bring back a copy of an out-of-scope one. Drive's own hops are the package's making; an archived original address is not. The act should be asked of the original address of the copy finally served.

**Breaks:** vvbs2x ('no sweep fetch reaches an address outside its scope')

## V9 (defect)

**Where:** `packages/intake/fetch/contract.ts:995-998, 1040-1047, 1078-1083`

A hold by the team's own pace is recorded as the service's failure. `not_reached` means 'held by the team's own pace, or did not answer', in one code, and three such askings leave the attestation 'as failed'. A cooling archive host can thus end a capture's archive save for good without the service having been asked once. The hold needs its own code and must not spend a retry.

**Breaks:** 9vj5qy; fyjjkw; tk9pk1

## V10 (defect)

**Where:** `packages/intake/fetch/contract.ts:672-685`

`fetchPart` fetches any address its caller composes. `FetchStep` is a plain, unbranded object of html-capture, `Visit` is a plain value, and the mandate is not said to be asked, so `{url: <any public address>, ...}` under any page's order is fetched, and recorded as made under that act. The promise 'the step found/html-capture planned from the page's own markup' is one nothing checks, and no code refuses another. Nor has the refusal type a code for a step whose address is not https or not public (`AddressCode` appears only inside `redirect_refused`), though the item cites `f79d4s`. The step could be taken from a `CapturePlan`, or the residual trust stated.

**Breaks:** rsmtt6 ('No caller ever directs a fetch by a parameter'); f5meeh; rrsk3k

## V11 (defect)

**Where:** `packages/intake/fetch/contract.ts:74-77, 145-150`

The rule for a public address leaves two holes. (a) A trailing dot survives: `https://team.example.org./` keeps the host `team.example.org.` (probed with URL), which is the same host but does not equal the team's own host by name, nor the host's pace row, nor a login's host. `https://a.localhost./` likewise is no `.localhost` name by text. The contract says only that the host is lower-cased and 'the rest is as given'. (b) Names reserved for private networks pass: `metadata.google.internal`, `printer.home.arpa`, `nas.lan` have two labels and are not on the list (`localhost`, `.local`, `.localhost`).

**Breaks:** f79d4s; fta7mj; the contract's `OwnHost` promise

## V12 (defect)

**Where:** `packages/intake/fetch/CLAUDE.md:26`

'Hosts' paces and attempts are for administrators only' in an export. An attempt carries the address and the instant asked, which the contract itself says 'is itself something the evidence does not tell'. An administrator sees only a hidden project's existence, name and owners, so an export would tell one of every address a hidden project looked at and did not capture. Attempts should never leave.

**Breaks:** nvzqqy; 2x4bv8

## V13 (gap)

**Where:** `packages/intake/fetch/contract.ts:805-839`

`archiveRows` tells a member that someone looked before. It takes any order, a member's own named address included, answers earlier readings from the record and dates each (`read`, 'as first read here'). A `read` older than the caller's own call says a teammate, perhaps in a hidden project, asked about that address. `reachabilityOf` guards exactly this fact; this item says nothing of it, and choice 3 of the notes names another case as 'the one inference left'. State who may be shown `read`, or list the inference.

**Breaks:** 2x4bv8; contracts/RULES.md rule 5

## V14 (gap)

**Where:** `packages/intake/fetch/contract.ts:757-803`

The feed of attempts misses what monitoring needs. It records only 'one asking of a publisher', with no route, so a document served by another route or an archive never appears, though that counts as a re-fetch for monitoring; the entry is neither cited nor put off in the notes. `movedTo` is set only where a redirect 'was followed', so an out-of-scope target, which is to be recorded, is lost here. And no outcome is stated for `redirect_refused`, `drive_shell`, `body_too_large` or `requests_spent`, so whether each counts toward the fallback is open.

**Breaks:** 0904w6; vvbs2x; g578c6

## V15 (gap)

**Where:** `packages/intake/fetch/contract.ts:755-778, 621`

Whether a signed-in fetch counts in `reachabilityOf` is not stated. As written, one member's success with a login ends the run of failures, so the archive fallback stops for everyone without one, and `lastServed` tells others that the address was read by someone who could sign in. A refused login would count as the publisher failing.

**Breaks:** g578c6; 2x4bv8; drdgpk

## V16 (gap)

**Where:** `packages/intake/fetch/contract.ts:498-514, 672-675`

A page served by an archive has no way to its own parts. `fetchPart` tries 'no archive or other route', so the parts of an archived page are asked of the publisher that failed, and where it does answer, today's stylesheet or picture stands beside a page of years ago. No item offers a part as the archive held it, and the notes do not list it.

**Breaks:** rfv6pz; kkz2bh; hq1y65

## V17 (gap)

**Where:** `packages/intake/fetch/contract.ts:552-553, 576`

`takesLogin` is 'whether the refusal states a sign-in that a login held here can answer'. Read as written, `true` says that a login is held, which may be another member's; `sign_in` ('or use one held') has the same reading. It must speak of the kind of sign-in only, or of logins the caller may use.

**Breaks:** drdgpk; the promise at 895-897 that no one is told another member has a login

## V18 (gap)

**Where:** `packages/intake/fetch/contract.ts:79-90, 334-350, 1201-1218`

The ceiling on appetites cannot be kept as stated. `appetite_malformed` refuses over 60 'for a host documents are fetched from', which no one knows when `declareService` or `stateAppetite` is called: a service declared at 1,000 a minute on a host that later serves a document gives that document's fetches the same allowance, there being one per host. And the team's own setting (`appetitePerMinute`) has no ceiling: only a non-positive figure is ignored.

**Breaks:** padczr; fta7mj

## V19 (gap)

**Where:** `packages/intake/fetch/contract.ts:1120-1129`

`retryAttestations` has no fence on who calls. It takes any context that may see the receipt, the assistant's and the scheduler's included, and may ask a public archive to save the address, which publishes the team's interest and cannot be taken back. Nothing says that the act must tell the member so, or that any class is refused; `requestArchiveSave` does the same thing for a member's session only.

**Breaks:** n22xc8; 9hp1m2; a91wgz

## V20 (gap)

**Where:** `packages/intake/fetch/contract.ts:1051-1054, 1062-1076, 1142`

Attestations are kept by digest, but one capture may arrive several times by different routes. `noArchiveSave` is one value, and `not_archivable` refuses one that 'was received, was fetched signed in, or came from an archive', so it is undecided what holds when the same bytes were first uploaded and then fetched from the publisher, or declined once and asked the next time. State the rule (such as: any receipt that allows a save allows it).

**Breaks:** 2vvmf0; kernel/provenance `receiptsOf` (every arrival)

## V21 (gap)

**Where:** `packages/intake/fetch/contract.ts:191-204, 223-238, 1078-1083`

The pause has two unstated edges. The consumer's archive saves are requests in the scheduler's call that make a third party fetch the address; the gate is said to be asked 'at every fetch', and nothing says whether they stop. And `finishes` lets each package that keeps acts exempt its own from the administrators' pause; the notes mention it only in passing, not as a choice the canon does not state.

**Breaks:** 4ser98; v5vcb4

## V22 (gap)

**Where:** `packages/intake/fetch/contract.ts:134-141, 1078-1095`

The consumer's order beyond its batch is not stated, though `CLAUDE.md` claims the group that sets it: work is ordered by what it serves, and work that has waited longer than its own cadence goes first. Also, 'no wake while nothing is owed' beside 'a receipt waits for a signing key' leaves a past wake standing for as long as no key is set, and the scheduler holds such a consumer.

**Breaks:** pnt2q9; n8zqgv; hbms06; gcrkad

## V23 (gap)

**Where:** `packages/intake/fetch/contract.ts:1056-1075, 1174-1182`

What the team's signed receipt states is never said. The canon fixes it (that on this date it fetched these bytes from this address and they hashed to this value); the contract promises only 'the team's signed receipts', and refuses 'the receipt's own kind' without naming that kind. An outside checker or `slice/export` cannot know the form of the text, nor how `signStatement` lays out kind and digest.

**Breaks:** 9s2frx; n6erg1 (documented plain JSON); xh1y8s

## V24 (gap)

**Where:** `packages/intake/fetch/contract.ts:1201-1245`

`declareService` with `callService` is a way around `fetchAddress`. Any package may declare any public host at any time, from run-time data, and send any address, header (a composed `user-agent` among them) or body to it, with no act, member or pause asked. Only prose says that documents go elsewhere. Limit declaring to startup, and refuse headers that identify a browser as `login_malformed` does.

**Breaks:** rsmtt6; f5meeh; dn5xhj

## V25 (gap)

**Where:** `docs/engineering/slices/contracts/fetch.md:81`

The web archive file format is put off without a question. The notes say that no package owns the writer or the reader and leave it there. `n6erg1` (settled, in a group this package implements) and `6d4f1e` call for it, and the rules for contracts say that what cannot be placed is put as a question for Bob with its cost.

**Breaks:** contracts/RULES.md rule 1; n6erg1; 6d4f1e

## V26 (gap)

**Where:** `docs/engineering/slices/contracts/fetch.md:5-42 (contract.ts:253-266, 843-875)`

Limits a member would meet are missing from the list: the assistant can never make a signed-in fetch, not even at the member's direction in their session (`129dhy` and `q9qeww` allow that use); a login serves one exact host, so one for `example.gov` is refused at `www.example.gov`; nothing is fetched at all while the team's own hosts cannot be read. Also unsaid: a team login may carry a charge, while `x05tda`, which the contract cites, says a paid legal source is read with the member's 'own credential'; later rulings allow the team's account, so the conflict should be raised.

**Breaks:** contracts/RULES.md rule 4; 129dhy; q9qeww; x05tda

## V27 (gap)

**Where:** `packages/intake/fetch/contract.ts:1157-1167`

`timestampMade` asks for a timestamp over bytes no receipt shows, and cites `yx50q3`, which says a timestamp is requested 'only over bytes the system's own receipt shows it took in'. `t3ek38` needs it for the weekly seal, so the two entries conflict; the notes neither say so nor ask for `yx50q3` to be reworded.

**Breaks:** yx50q3; t3ek38

## V28 (gap)

**Where:** `packages/intake/fetch/contract.ts:558-561, 783-794, 425-429`

`Observed` promises that no address in it carries a login, and strips cookies. The target of a refused redirect and `Attempt.movedTo` have no such promise, yet a target is refused precisely when it carries a name and password (`address_not_public`), and a signed-in fetch is often redirected to an address holding a session key. Attempts are kept and read by other packages.

**Breaks:** drdgpk; kernel/provenance `Fetch` ('takes any out of the address it gives')

## V29 (gap)

**Where:** `packages/intake/fetch/contract.ts:240-246`

`keepBrowser` writes, takes no transaction and answers nothing, yet other packages are told to call it within the act that creates standing intent. The store throws when a second transaction is opened while one is open on the same object. Say that it is not called inside a transaction, as `kernel/credentials` does for each of its writers, or let it join one.

**Breaks:** kernel/store `transaction`; fxd85v

## V30 (gap)

**Where:** `packages/intake/fetch/contract.ts:352-365, 377-387`

An appetite the operator sets has no name of its own: `AppetiteSource` has only the founder's, a part's, the team's and the default, so members are told the founder set it. The notes (question 4) say it is recorded as the operator's.

**Breaks:** tw15x6

## V31 (standard)

**Where:** `packages/intake/fetch/contract.ts:425-429, 609-612, 1078-1083`

Three doc comments were edited and not wrapped again: line 1081 runs to 162 characters, and lines 426 and 1080-1082 break mid-clause. The formatter does not touch comments, so it passes.

**Breaks:** vg78jc
