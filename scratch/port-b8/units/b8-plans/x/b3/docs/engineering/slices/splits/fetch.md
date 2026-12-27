# Splitting `intake/fetch`

> **Four pieces, not three:** `intake/addresses`, pure, stands beneath `fetch`, which passes its 20 items on for good, so no user changes. The contracts are in [`contracts/`](contracts/). Where the drawing below gives three pieces and their sizes, the contracts hold.

> **Mended on reading all the drawings together, 24 December 2026.** `ArchiveSaveChoice` stays in `intake/fetch`, as the drawing itself preferred, which spares two users. In `intake/capture`'s split, `capture` and `withholding` use `attestations`, `gathering` uses `member-sign-ins`. Its new promises, counted again at the usual length, bring `intake/fetch` to about 93 KB.

**In short.** Yes, into four, the drawing's three and `intake/addresses`. Drawn from the newer version on `origin/claude/p10-capture` (129 KB). `intake/fetch` keeps every request to an outside host: about 89 KB. `intake/member-sign-ins`, above it, keeps members' own sign-ins at a source and copies from their own browser: about 27 KB. `intake/attestations`, above both, keeps timestamps, archive saves and the team's signature: about 31 KB.

**Worst cost.** A signed-in fetch is judged and made below, with a sign-in kept above. So `fetch` asks by a slot: may this member use this place, open it, it was used, it asks again. Until the slot is filled nothing is fetched signed in, which is the safe side.

**One cut is not enough.** Timestamps and archive saves were thought to be the clean one, and are; but they leave about 106 KB. **26 of 126 files change an import**, 12 of them `intake/capture`'s. `intake/fetch` stays at about 89, so it needs two checkers.

## The pieces

| Piece | Holds | Contract, KB: assigned + head and new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `intake/fetch` | each host's pace; whose browser presents what; visits of a page; attempts and reachability; the archives' index; services | 80.1 + 8.7 = **89** | 218 | one slot |
| `intake/member-sign-ins` | the browser kept for a member, places remembered, openings, what is to be forgotten; which document came through which place; hand-overs from a member's own browser | 18.8 + 7.7 = **27** | 58 | `fetch` |
| `intake/attestations` | what is owed, asked and held over a capture; the team's receipts and keys; the setting for archive saves | 24.2 + 6.8 = **31** | 84 | both |

All live in the corpus.

**A smaller number?** The two upper ones could be one package of about 52 KB. They meet only where a document that came signed in is expunged. One package fewer, and one that holds two unrelated things: I prefer three, but either meets the limit.

## What crosses

**`fetch` to `member-sign-ins`:** 16 names (an address, a place, why an order is refused, the browser not answering). **To `attestations`:** 3. New promises, about 5 KB:
- **The slot `registerMemberPlaces`:** `placeFor`, `open`, `used`, `asksAgain`, for a member and a place. Its answers are in `OrderCode`'s own words, which stay in `fetch`.
- `askAttestor`: one request to a timestamp authority or an archive, at its pace, answering bytes. `TimestampAddress` says that only this package asks one, and that stays so.
- `keepIndexRows(tx, document, address)`, `forgetIndexRows(tx, document)`.

- booking a host's pace for the page a member signs in on, and noting how that host answered. Today the sign-in does both itself.

`member-sign-ins` promises `forgetPlacesOf(tx, document)`.

**No cycle:** `attestations` needs `member-sign-ins`, which needs `fetch`.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Recording what is owed as a capture's receipt is written | `capture`'s transaction, joined by `attestations`; it keeps the place through `member-sign-ins` and the index rows through `fetch`, in the same |
| Expunging a document (`forgetDocument`) | the same, the other way; three packages, one transaction |
| Cutting an address short (`cutAddress`) | attempts, visits and index rows are `fetch`'s; hand-overs and signed receipts are not. `capture` calls one door in `attestations`, which calls the two others in its transaction |
| A signed-in fetch | `fetch` alone; the place is opened and closed through the slot |
| A member who left | `member-sign-ins` alone, by its own consumer |
| Turning archive saves off: the setting, and saves still owed | `attestations` alone |

`armAttestations` arms what both upper packages' consumers want; it stays where it is, in `attestations`, for `capture`.

## Facts with one holder

**`fetch`:** whether an order may be made; a host's pace; whether an address is public or the team's own; how often it failed; what an archive says it held. **`member-sign-ins`:** where a member is signed in, and whether it still stands; which document came through it; whether a hand-over is open. **`attestations`:** what is held and owed over a capture, and whether it is co-attested; whether saves are on; what the team signed.

## Who uses it

| User | Then |
|---|---|
| `intake/capture` | 50 names from `fetch`, 6 from `attestations`, 11 from `member-sign-ins` (8 files, 4 tests) |
| `slice/following`, `slice/operations` | nothing: `ArchiveSaveChoice` stays in `fetch` |
| `slice/docket`, `slice/network` | attestations (1 file; 2 files and 2 tests) |
| `tool/browser-capture`, `ui/entry` | a member's own browser, from `member-sign-ins` (2 files; 1) |
| `ui/intake` | sign-ins, and whether saves are on |
| `intake/sources` | one test |
| `slice/import`, `registers`, `public-read`, `assistant`, `web-search`, `case-preparation`, `intake/file-safety`, `acquisition`, and ten packages by their tests alone | `fetch`, unchanged |
| `app/plane`, `edge/words` | all three |

`ArchiveSaveChoice` stays in `fetch`, so `following` and `operations` do not change at all. It is one type of 0.4 KB.

## Which cut disturbs fewest

Attestations: 6 packages beside the root and the words. Members' sign-ins: 5. Both leave the 20-odd packages that only fetch as they are. Addresses come out from underneath, and `fetch` passes them on, so none of those is touched. The pace stays in `fetch`.

## Order, and what is not known

**Order:** `addresses`, then `attestations`, `member-sign-ins`, `fetch`, since `fetch` can't lose an item before the piece above holds it.

**Not known**
- `fetch` at 89 has 11 KB of room. If it fills, the next to go is a page's parts and its rendering (9.4 KB); they use the inside of a fetch heavily, so new promises would eat much of it.
- Whether the slot can answer in the same instant wherever `judgeOrder` is called inside a transaction. The rows can; opening a place already waits.
- `signingKey` moves from `fetch`'s start to `attestations`'.
- Two canon entries to add, and the keys divided.

**For Bob:** nothing.

## Full assignment

Bytes, comments and citations included. Checked by script: 204 items, none missing, none doubled. With the present head and headings (5810 bytes) they add up to the file, 128976 bytes.

**What is added to each piece, KB (estimates):**

- `fetch`: opening words 0.9, imports 2.2, slot: members' places 2.4, asking a timestamp authority or an archive 1.5, an archive's rows kept for a document 0.8, a host's pace, booked for a sign-in's page 0.6, cutting an address, its own part 0.3
- `member-sign-ins`: opening words 0.9, imports 1.9, binding 4.0, forgetting the places of a document 0.6, cutting an address in its hand-overs 0.3
- `attestations`: opening words 0.9, imports 1.5, binding 4.0, cutting an address in its receipts 0.4

### `intake/fetch`: 138 items, 80475 bytes assigned, about 89 KB in all

- what fetch is given (6101): `TimestampAddress` 733, `OutgoingRequest` 302, `Header` 122, `IncomingAnswer` 325, `Unanswered` 339, `Network` 645, `ActiveMemberReader` 405, `MemberContributesReader` 562, `OwnHostsReader` 401, `FetchSettings` 765, `FetchStart` 1502
- binding (3483): `FETCH_PACKAGE` 953, `FETCH_READINGS` 339, `Fetching` 144, `ConsumerUnregistered` 159, `startFetch` 1888
- addresses (4970): `PublicAddress` 1056, `AddressMalformed` 105, `AddressNotHttps` 372, `AddressNotPublic` 132, `PrivateAddress` 319, `AddressCode` 123, `readPublicAddress` 309, `fenceOf` 376, `DriveAddress` 781, `readDriveAddress` 422, `addressVaried` 975
- whose act a fetch is, and what directed it (13358): `Mandate` 3115, `MandateReader` 308, `MandateReaderRegistered` 129, `registerMandateReader` 553, `UnattendedGate` 328, `UnattendedGateRegistered` 107, `registerUnattendedGate` 539, `keepBrowser` 938, `SourcePlace` 437, `SignIn` 919, `Order` 932, `FetchNotCallers` 555, `ActNotInForce` 237, `AddressNotCovered` 308, `UnattendedPaused` 240, `MemberGone` 248, `BrowserUnread` 403, `OwnHost` 139, `LoginAbsent` 160, `LoginOtherHost` 308, `NotRemembered` 246, `SecretOther` 384, `OpeningOver` 259, `ChargeUnshown` 294, `LoginNotDirected` 355, `ChargeMembersAct` 415, `OrderCode` 502
- the team's browser not answering (1750): `BrowserDown` 560, `BrowserFull` 244, `BrowserFault` 613, `BrowserRefusal` 333
- the pace of a host (5401): `CoolingOff` 469, `AllowanceSpent` 157, `HostAnswer` 355, `askHost` 541, `APPETITE_MOST` 524, `AppetiteMalformed` 154, `stateAppetite` 712, `AppetiteSource` 373, `HostPace` 592, `hostPaces` 533, `NotTheFounder` 230, `setHostAppetite` 761
- what a source answered (5120): `SourceReason` 799, `FailureReason` 337, `Redirect` 192, `Observed` 1917, `Validators` 224, `BodyTooLarge` 333, `OverLimit` 405, `BodyInterrupted` 108, `Body` 805
- whether the source was asked (1600): `SourceAsked` 1319, `SaysAsked` 281
- a fetch (16678): `FromPublisher` 263, `FromOtherRoute` 324, `FromDrive` 572, `FromArchive` 924, `Through` 117, `Visit` 268, `Served` 630, `Unchanged` 219, `HostHeld` 351, `SourceRefused` 164, `SourceFailed` 102, `RedirectRefused` 637, `DriveNotADocument` 132, `DriveShell` 189, `RequestsSpent` 248, `SignInAsked` 342, `FetchRefusal` 1450, `Tried` 359, `NextStep` 1038, `Explained` 732, `FetchBounds` 1437, `fetchAddress` 4242, `judgeOrder` 997, `OtherRoutes` 418, `OtherRoutesRegistered` 108, `registerOtherRoutes` 415
- a page's parts (3849): `VisitOver` 218, `openVisit` 895, `NoPartLeft` 104, `PartServed` 281, `fetchPart` 2351
- a page as a visitor saw it (5495): `RenderLoad` 736, `RenderEnded` 401, `Rendered` 1466, `RenderEmpty` 134, `renderPage` 2758
- reachability (4951): `AttemptOutcome` 773, `Reachability` 711, `reachabilityOf` 866, `FallbackFigures` 419, `fallbackFigures` 322, `AttemptPosition` 135, `Attempt` 1231, `attemptsAfter` 494
- what web archives hold (3785): `ArchiveRow` 1183, `archiveRows` 1095, `archiveFolder` 825, `cutAddress` 682
- a member's own sign-ins (92): `HostMalformed` 92
- timestamps and archive saves (387): `ArchiveSaveChoice` 387
- requests in a service's own protocol (3455): `Service` 243, `declareService` 1171, `NotOwnHost` 113, `ServiceOtherHost` 103, `ServiceHeaderRefused` 246, `ServiceAnswer` 392, `callService` 1187

### `intake/member-sign-ins`: 30 items, 18834 bytes assigned, about 27 KB in all

- a member's own sign-ins (11100): `ChargeMalformed` 131, `NoticesUntold` 241, `LoginKind` 344, `SourceLogin` 681, `browserOwner` 601, `beginSourceSignIn` 1757, `SignInOver` 141, `joinSourceSignIn` 1277, `openSourceSignIn` 1410, `closeSourceSignIn` 565, `sourceLogins` 564, `SignInForgotten` 352, `withdrawSourceLogin` 448, `giveUpTeamAccount` 586, `forgetSavedPassword` 593, `mendSourceSignIns` 626, `forgetMemberSignIns` 783
- a fetch in a member's own browser (6723): `OwnBrowserCost` 744, `OWN_BROWSER_COSTS` 270, `HandOverTicket` 344, `CostsUnshown` 89, `OwnBrowserAddress` 457, `judgeOwnBrowserAddress` 611, `beginOwnBrowserFetch` 1445, `HandOverMeans` 340, `HandOver` 1224, `HandOverAbsent` 157, `takeHandOver` 1042
- timestamps and archive saves (1011): `SignedInThrough` 274, `keepDocumentPlace` 737

### `intake/attestations`: 36 items, 23857 bytes assigned, about 31 KB in all

- whether captures ask a public archive (1787): `ArchiveSaving` 428, `archiveSaving` 536, `setArchiveSaving` 823
- timestamps and archive saves (20378): `AttestFailure` 554, `Asked` 653, `ArrivalStamped` 381, `TimestampHeld` 875, `ArchiveCopyHeld` 410, `AttestationFailed` 403, `AttestationPaced` 636, `AttestationAttempt` 126, `NoArchiveSave` 1428, `TeamSignature` 780, `TeamReceipt` 435, `TeamStatement` 183, `Attestations` 2172, `ArrivalStated` 655, `oweAttestations` 3010, `oweDayEndTimestamp` 1045, `armAttestations` 571, `forgetDocument` 991, `attestationsOf` 525, `TokenUnknown` 85, `timestampToken` 638, `retryAttestations` 1115, `requestTimestamp` 611, `NotArchivable` 254, `requestArchiveSave` 767, `timestampMade` 1075
- the team's own signature (1692): `TEAM_NAMESPACE` 225, `StatementKind` 276, `StatementKindMalformed` 131, `parseStatementKind` 203, `SigningKeyMissing` 117, `signStatement` 364, `teamKeys` 376
