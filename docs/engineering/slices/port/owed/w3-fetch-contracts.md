# w3-fetch-contracts: the contracts on paper of the pieces of `intake/fetch`

The papers are in [`../../splits/contracts/`](../../splits/contracts/), made from the contract on `claude/p10-capture`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `intake-addresses.ts` | 9,839 | 10,106 |
| `intake-fetch.ts` | 81,511 | 83,681 |
| `intake-member-sign-ins.ts` | 26,294 | 27,829 |
| `intake-attestations.ts` | 31,078 | 32,474 |

**Four pieces, and not the drawing's three.** With all it was asked to promise, `intake/fetch` measured 91,137, over the 90,000 past which a contract is cut again. So what a public address is, and the words for what a source answered, 20 items, went down into `intake/addresses`, pure and beneath it. The drawing had put such a cut aside because it touches nearly every user; `intake/fetch` passes the 20 on for good, so it touches none. `intake/fetch` still needs two checkers. What stands under "Met" holds on `main` once the piece's code has landed.

## Met

On paper, for the units that move the code to make true:

- `intake/fetch`: "`Mandate.covers` is told whether a page is to be read or captured": `FetchPurpose`, by `Order.purpose`.
- `intake/fetch`: "A mandate that refuses an address may say why": `Mandate.whyNot`, whose reasons (`NotCoveredWhy`) are of `OrderCode`. It is asked in the run's own call alone, so that no team-wide state ever says that a confidential document holds an address.
- `intake/fetch`: "An op that answers the attestations of a capture, tried and late": `captureAttestations` of `intake/attestations`.
- `intake/fetch`: "An op that answers the name of a member's own browser": `ownBrowserName` of `intake/member-sign-ins`.
- `intake/fetch`, from `w2-authority-contracts.md`: `forgetMemberSignIns` opens a transaction of its own and arms the alarm. The old form is dropped: outside `intake/fetch`'s own tests nobody calls it.
- `intake/fetch`, from `registers-build.md`, A1: the comment on `Attempt` says that no expunging of another package's reaches an address asked, and that `cutFetchedAddress` takes it from everyone. No other way is offered: the canon asks for one only of a paid or account-gated result (`pv4be6`), and an attempt names no member, project or act.
- `slice/assistant`, C4 of `assistant-build.md`: the comment on `Mandate` says that a run covers what a redirect leads to while it is open, unless only a confidential document shows it.

## Owed by others

- `intake/capture`, in its new contract (wave 4): its start takes `attesting: Attesting` and `signIns: MemberSignIns` beside `fetching`. By `attesting`: `oweAttestations`, `armAttestations`, `attestationsOf`, `forgetDocument`, `cutAddress`. By `signIns`: `keepDocumentPlace`, `takeHandOver`. `cutAddress` is taken from `intake/attestations`: `intake/fetch`'s is a part of it by another name, `cutFetchedAddress`, which capture never calls. `oweAttestations` goes on keeping the place an arrival states; capture calls `keepDocumentPlace` for any other alone. Today's code on `main` needs the same three changes with the pieces, if they land before capture is written anew.
- `slice/docket`: `attesting` in its start in place of `fetching`, which it uses for `attestationsOf` alone. Its drawing divides it: the piece that reads a document's attestations takes the handle.
- `slice/network`: `attesting` in `NetworkStart` in place of `fetching`, by which it calls `timestampMade` and nothing else.
- `slice/assistant`: `runMandate` answers `covers` by the purpose, so an address its member alone wrote is covered to read and not to capture; covers a redirect's as C4 says; and may answer `whyNot`. `readWebPage` states `purpose: "read"`. Its codes `address_undirected`, `address_in_confidence` and `varied_spent` are the same words as `NotCoveredWhy`'s. Its comments that name `openSourceSignIn` of `intake/fetch` name `intake/member-sign-ins`.
- `app/plane`, with the pieces: `startFetch`, then `startMemberSignIns` (`contribute`, `activeMember`, `lastDepartureReader` of `kernel/members`, the browser), then `startAttestations` (`provenance`, `activeMember`, `signingKey`, both handles), then capture. `startFetch` loses `scheduler`, `provenance` and `signingKey`. `MEMBER_SIGN_INS_PACKAGE`, `ATTESTATIONS_PACKAGE` and `ATTESTATIONS_READINGS` join its lists. `registerDepartureWatcher` is given `forgetMemberSignIns`. The door takes `signIns` for `joinSourceSignIn`. `registerMemberPlaces` is filled by `startMemberSignIns`, never by the root.
- `kernel/members`: `intake/member-sign-ins` needs its `lastDepartureReader`, so its code lands first.
- `edge/words`: the acts `own_browser_name` and `capture_attestations`; the codes of `NotCoveredWhy`; `member_places_registered`; and each code of the two upper packages under its own package.
- `ui/intake`: takes its browser's name from `ownBrowserName`, which makes signing in from Add possible.
- `ui/document`: shows `captureAttestations`, the late ones said to be late (`a91wgz`).

## Owes

- `intake/addresses`: a new package, made by the unit that moves its code: `kernel/grammar` and `kernel/provenance` (`AddressVaried`) beneath it, and `intake/fetch` alone above it, since every user goes on taking the 20 items from there. It can't stand in `found/`, since `addressVaried` answers a type of `kernel/provenance`. It declares nothing to the store and nobody starts it, so no start and no test's world changes for it. `app/plane` must know it as a package with items of its own and nothing to start; look at how its tests tell the two apart.
- `intake/addresses`, whoever moves its code: its source is `readPublicAddress` with the reserved names of `address.ts`, `readDriveAddress` of `drive.ts`, `series.ts` whole, and what they use of `platform.ts`. What needs the team's own hosts stays in fetch (`fenceOf`, `heldOwn`), and so do `servesDrive` and the helpers over an address already read. `servesDrive` may ask `readDriveAddress` whether a host is Drive's own, so that the list of those hosts is kept once, but must go on refusing one that begins with `www.`, which `readDriveAddress` takes: an act isn't asked of what `servesDrive` lets through; `hostName` goes on resting on `readPublicAddress`. Its plain tests of addresses go with it.
- `intake/fetch`, `intake/member-sign-ins`, `intake/attestations`: the order. `intake/addresses` first, since it stands beneath and fetch passes its items on from then. For the others, fetch can't lose an item before the piece above holds it, so they land from the top: `attestations` first, taking its items, code and tables out of fetch, with fetch's promises that it needs (`askAttestor`, `keepIndexRows`, `forgetIndexRows`, `namesAddress`, `cutFetchedAddress`) and with `forgetPlacesOf`, `cutHandOvers` and `armMemberSignIns` passed on from fetch by `member-sign-ins` as its other items are today; then `member-sign-ins`, with the slot, `loginDirected` and `signInOversight`; then what is left of fetch, with 400's change (`SourceAsked`) and that of `kernel/provenance` (row 32 of `faults-now.md`). `main` is whole after each.
- `intake/fetch`, whoever moves its code: `judge` refuses `login_absent` itself, before it asks `placeFor`, which now also answers `login_other_host`; the order of the refusals stays today's. `placeFor` and `standsFor` are today's `placeFor` with `goesTo`, and `standsFor`: each reads rows with the store's own handle and awaits nothing, as `judge` does today inside capture's transaction, so the slot answers in the same instant. `open` is `opened`. A `Session` keeps `whose` from the order. The drawing's `used` and `asksAgain` are left out: the browser keeps both itself, and nothing in fetch tells anybody of them.
- `intake/fetch`, whoever moves its code: `signInOversight` is that of `sign-ins.ts`. `askAttestor` is `send` of `asking.ts` with the headers, the waits (15 and 90 seconds), the bound of 1 MiB and `copyNamed`; what a browser lost while a token was read counts as `held`, as today. `namesAddress` is `names` of `cut.ts`. `loginDirected` answers a reader that throws as `act_not_in_force` or `login_not_directed`.
- `intake/member-sign-ins`, whoever moves its code: its source is `places.ts` but the judging of a team's account, `sign-ins.ts`, `hand-over.ts`, `keepPlace` and `keepDocumentPlace` of `attest.ts`, and the part on `HAND_OVER` of `cut.ts`. Tables: `OWNER`, `LOGIN`, `SIGN_IN`, `OPENING`, `FORGETTING`, `HELD_PLACE`, `HAND_OVER`. A host is judged by `readPublicAddress` and then `fenceOf`, which refuses as `own_host`; `hostName`, `isUnprotected` and the browser's refusals as codes (`outlet.ts`) are plumbing and are written in both.
- `intake/member-sign-ins`: `openSourceSignIn` asks `loginDirected` first, and keeps today's order of refusals: `act_not_in_force` and `fetch_not_callers` at once, then the place, then the charge, and `login_not_directed` last.
- `intake/member-sign-ins`: every read of `OWNER` takes a browser drawn before `lastDeparture` as none, `placeFor` too; the act that then draws another owes the old one its destruction. `ownBrowserName` is authored and no look, since it draws a name the first time.
- `intake/attestations`, whoever moves its code: its source is `attest.ts`, `asking.ts` but its sending, `saving.ts`, `signing.ts`, and of `cut.ts` the parts on `ATTESTATION` and `TEAM_RECEIPT`. Tables: `SAVING`, `WANTED`, `UNSAVED`, `ATTESTATION`, `TEAM_RECEIPT`, `TEAM_KEY`. `LAST_NUMBER` is one in fetch, for attempts, and one here. `arm` arms its own package's consumers alone, so `armAttestations` arms here and calls `armMemberSignIns`, and answers the earlier.
- `intake/attestations`: `cutAddress` calls `cutFetchedAddress` and `cutHandOvers`, `forgetDocument` calls `forgetIndexRows` and `forgetPlacesOf`, each with the caller's own transaction. Each of the three that cut does nothing where the two addresses are one but for the scheme, as today.
- `intake/attestations`: an op of its own and one of `intake/member-sign-ins` that is authored calls `keepBrowser`, as `keepBrowser`'s comment promises.
- `intake/capture`, `intake/acquisition`, `intake/file-safety`, `intake/sources`, and `slice/case-drafts`, `content`, `contradiction`, `docket`, `find`, `following`, `import`, `inquiry`, `operations`, `registers`, `restore`, `standing`, `steps`, with `tools/world`: their tests' worlds start fetch and capture by hand, so each drops `scheduler`, `provenance` and `signingKey` from `startFetch` and starts both new pieces before capture. `tools/world` gets a starter for each. `slice/network`'s world gives an empty `attesting` in place of `fetching`. The tests of `intake/sources` and `intake/capture` that begin a hand-over or withdraw a sign-in need `member-sign-ins` provided on the same ops.

## For the canon

- `1hxbsq`: "a source's login, and the timestamps and archive saves that let others verify a capture" goes, and from its title "and the attestation of what came back", as the last piece lands.
- A new package entry in `ywmjnp`, beside `1hxbsq`. Title: "`intake/addresses`: what a public address is, and the words for what a source answered". Body: "What may be fetched, judged by an address' text alone; what an address on Google Drive is; whether one address was made from another by a date or a short number; and the words in which an answer of a source is told. It asks no one and keeps nothing. `intake/fetch` passes on every item." Why: "Together with `intake/fetch` it passes the size that a contract is held to." It keeps `anp16k` alone. The fold proposed for wave 3 (`splits/wave3-canon.md`, not on `main` yet) doesn't have it, and contradicts nothing here.
- `ybn987`: `intake/addresses` joins the packages named on the capture side, in the same fold that adds `intake/member-sign-ins` and `intake/attestations`.
- `41cj6g`, `g5ypmw`: each one's last sentence, on passing items on until the split, goes as its code lands, and the entries the three implement are then divided among them.

## Must act

- `intake/fetch` * -> none: no contract of a package has changed; the papers are documents.
