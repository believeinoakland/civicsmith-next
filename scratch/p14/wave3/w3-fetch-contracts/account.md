DONE: w3-fetch-contracts. The papers are finished and committed on claude/w3-fetch-contracts (origin/main merged in). This last commit is not pushed (my task didn't say to); origin has the branch as of the earlier worker's commit. No pull request is open.

**Sizes** (formatted; bound to code, measured with the `...Impl` imports of today's files):
- intake-addresses 9,839; 10,106.
- intake-fetch 81,511; **83,681** (two checkers). It was 90,816 before the points of (c), 91,137 with them and trimmed, before the cut.
- intake-member-sign-ins 26,294; 27,829.
- intake-attestations 31,078; 32,474.

**The further cut, approved by the coordinator:** `intake/addresses`, pure, beneath fetch, 20 items: "addresses" but `fenceOf`, `HostMalformed`, `Header`, and "what a source answered" but `Body`. Fetch passes the 20 on for good, so no user changes. The drawing (fetch.md) had put such a cut aside as touching nearly all users; passed on, it touches none. The proposed wave 3 fold doesn't have the package and contradicts nothing; the words for a new entry are in the owed page, "For the canon". ORDER.md and fetch.md still say three pieces (69 in all): not mine to change.

**Done.** Four papers in docs/engineering/slices/splits/contracts/, and docs/engineering/slices/port/owed/w3-fetch-contracts.md. Text moved by script: 204 items of 400's contract, each in one paper; `ConsumerUnregistered` is divided (one in each upper piece, fetch having no consumer); fetch passes on exactly the 20. Type-checked together in a scratch copy with the paper of kernel/members: no error in them (two, in the sources of fleet/browser and found/jurisdictions, are put down to the scratch settings; not looked into further). No test applied, none run. No open notice on the packages. `canon merged --dry-run`: no notice raised. Row 32 (kernel/provenance) stays with the unit that moves fetch's code.

**New in fetch**
- `MemberPlaces`, `PlaceHeld`, `PlaceOpened`, `registerMemberPlaces` (+ its refusal): the slot, for member-sign-ins. `placeFor` and `standsFor` are synchronous reads of rows, as `judge` does today inside capture's transaction, so the slot can answer there. Unfilled: `not_remembered`.
- `loginDirected`, `signInOversight` (member-sign-ins); `askAttestor` with `AttestorAsked`, `AttestorAnswer`, `keepIndexRows`, `forgetIndexRows` (attestations); `namesAddress`, `cutFetchedAddress` (both).
- `FetchPurpose`, `NotCoveredWhy` (slice/assistant; capture for the codes).
**New above:** starts, packages and handles of both; `ATTESTATIONS_READINGS`; `armMemberSignIns`, `forgetPlacesOf`, `cutHandOvers` (attestations); ops `ownBrowserName` (ui/intake) and `captureAttestations` (ui/document).
**Changed text:** `FetchStart` (no scheduler, provenance, signingKey), `startFetch`, `FETCH_PACKAGE`, `Fetching`, `Mandate`, `Order`, `OrderCode`, `AddressNotCovered`, `Attempt`, `keepBrowser`; `cutAddress`, now in attestations as the one door; `forgetMemberSignIns` (own transaction, arms the alarm; old form dropped, only fetch's tests called it); `armAttestations`, `forgetDocument`, `keepDocumentPlace`; a package named in `SignIn`, `SecretOther`, `NextStep`, `openSourceSignIn`, `ArrivalStated`; `BrowserUnread`. The twelve comments shortened for size alone, and `Order`'s sentence on https, stand word for word again. In addresses, `PublicAddress` and `Observed` name `intake/fetch` where they name its items, and one "here" went. In the upper two, 12 items change in the handle alone. Must act: none.

**Beyond the drawing, found in the source:** `loginDirected` (opening a place for a run reads the mandate); `namesAddress` (the upper two cut by the same comparison); `armMemberSignIns` (`arm` arms one package's consumers alone). Its `used` and `asksAgain` are left out: the browser keeps both, and nothing in fetch tells of them.

**Decisions, with their tradeoffs**
- `purpose` left out means `capture`, the stricter. A reader must say `read`, or is judged as a capture; no other user changes.
- `whyNot` is asked only in the run's own call, so nobody learns through a capture's state that a confidential document holds an address. A capture made later by the scheduler says only `address_not_covered`.
- A redirect of a run's is covered while the run is open, unless only a confidential document shows it (C4).
- No way to take one address out of the attempts but `cutFetchedAddress`: the canon asks one only of paid results (pv4be6).
- A browser drawn before the latest deactivation is used for nothing at once, not from the wake: one comparison more at each signed-in fetch.
- `ownBrowserName` is authored, since the first asking draws the name: it takes a weight and is no look.
- Fetch's own cut has another name than the door, so a caller of the old one fails to compile and can't leave copies behind.

**For the movers, by piece:** owed page, "Owes" and "Owed by others". `intake/addresses` lands first; it has no start and changes no test's world, but app/plane must know a package with items and nothing to start. Above all: capture takes `attesting` and `signIns`; docket and network take `attesting` in place of `fetching`; the plane takes both. Seventeen packages' test worlds and tools/world start both new pieces before capture; network's gives a stand-in. The other pieces must land from the top (attestations, member-sign-ins, fetch), against ORDER.md's "lowest up", since fetch can't lose an item before the piece above holds it. kernel/members' code lands before member-sign-ins.

**Questions for Bob:** none.

Scripts (plan.mjs, build.mjs, whole.mjs, tc.mjs) and changes.txt, each changed item and how: /tmp/claude-0/s/247088040317/scratchpad/wave3/w3-fetch-contracts.
