# `kernel/provenance`: section U6 of BELOW.md

A receipt now states how its fetch was made, or where received material came from.

## What was done

1. **On whose behalf, and what directed it.** `Fetch.onBehalfOf` (a member, or `null`) and `Fetch.directedBy` (a request, sweep, follow or run by id, or none). Every item answering a receipt (`recordReceipt`, `receiptsOf`, `receiptsAt`, `awaitingDetermination`) shows the act only if its reader answers `true`; otherwise `{ directed: "standing_intent" }`, without id or kind. `registerActReader(provenance, kind, reader)` is the slot, one reader for each kind. While it is empty the act is withheld from every caller, the one who wrote it included.
2. **The address actually fetched.** `Fetch.retrievedFrom`, beside the locator. `receiptsAt` still reads by the document's address.
3. **Where received material came from.** `Receipt.source`: `StatedGiver` for an upload, `UnnamedSender` with the knock's receipt for the doorbell. The hop's `who` is the giver or the knock's receipt; before, it was the capturing member. The member's own handle as giver is refused with `capturer_as_source`.
4. **Signed in as.** `Fetch.signedInAs`: `member`, `team` or `null`. Only the declared facts are copied into the row, and an address carrying a user name or password is refused.

A file cut from a container keeps its container's `fetch` and `source`. The `receipts` table gains `fetch` and `source` (JSON) in its first step; there is no migration, as nothing is installed.

## Tests

70 cases in workerd, all passing: 58 before, none dropped, 12 added (10 in the new `fetches.cases.ts`, 2 in `receipts.cases.ts`). The upload and knock case was rewritten, since it asserted the member as the hop's `who`. The old code has no counterpart for these facts, so nothing was ported. The seven dependents were type-checked, not tested.

## Contract changes

| Item | Change |
|---|---|
| `FetchedDirect`, `FetchedViaArchive`, `ImportedEdition` | `fetch: Fetch`, required |
| `Received` | now `Uploaded` or `PulledKnock`, each with `source`, required |
| `Receipt` | `fetch: FetchSeen \| null`, `source: ReceivedSource \| null` |
| `recordReceipt` | new code `capturer_as_source`; `observation_malformed` covers more |
| New | `registerActReader`, `ActReader`, `ActReaderRegistered`, `Fetch`, `FetchSeen`, `DirectingAct` and its kinds, `DirectedByNone`, `UnderStandingIntent`, `SignedInAs*`, `StatedGiver`, `UnnamedSender`, `ReceivedSource`, `CapturerAsSource` |

Users: `substrate/norms` calls `receiptsOf` and reads none of the changed fields. The test helpers of `norms`, `policies`, `standards` and `law` call `recordReceipt`; one `fetch` was added to each `test/workers/support.ts` so they type-check. `analysis`, `judgments` and `obligations` only start provenance in tests. No other contract uses a changed item.

Notices taken: none were open.

## Decisions (technical), each with its tradeoff

1. **The new facts are required, not optional.** A capturing component cannot leave one out unnoticed; four test helpers had to change.
2. **Grouped in one `fetch`, `null` when nothing was fetched**, rather than four loose fields as the survey wrote them. No receipt can state half a fetch; readers go one level deeper.
3. **A reader for each kind, not the record's sight.** Runs and requests may not be bundles, and their owners know who sees them. The composition root has four slots to fill.
4. **The kind is withheld with the id.** "A run" alone would say that a project looked. The member stays shown, as the section says.
5. **A fetch with no member and no act is refused** (`rrsk3k`), as is one signed in as a member it does not name. An act with no member is accepted, for the watch of a held policy (`7fvqxm`).
6. **Binding and authority follow the address fetched.** A hop is bound only if that address is HTTPS, archives included (they were always bound before). Bytes from a host other than the document's leave the authority undetermined and name that host. A redirect to a sibling host therefore raises a task.
7. **Hop locators stay the document's address** (`kky4fa`). A reader of hops alone does not see the replay address; it is on the receipt.
8. **An unnamed sender's hop names the knock's receipt id**, since every hop names who (`b89akp`) and packages hold no words.
9. **The giver is compared with the caller's handle only.** A member stating their own full name is not caught: provenance holds no names.

## What other packages must do

- **Composition root:** register a reader for each of the four kinds, from the packages that keep requests, sweeps, follows and runs.
- **`intake/capture`, `intake/fetch`:** fill `Fetch`; take any token out of `retrievedFrom` (a signed export link's query cannot be recognized here). State a giver only as the record may show them, and never a contact detail. The knock's receipt id given must not be a secret.
- **`kernel/store` export classes (U2.2):** the `receipts` table holds the directing act's id unwithheld, so its raw rows must not be exported to those who may not see the act. Recommend administrators only, or an export through `receiptsOf`.
- **`slice/publication`:** a hop's `who` for received material is now the giver as stated. Decide there whether a source's name is covered before a case is published.

## Questions

None open. The one asked here (whose act a fetch is with no active member behind it) is answered by `zk9t2b` and `7fvqxm` as edited on 22 December (harvest map §6 item 310): every fetch presents as a member.

## Fixes

After the blind verification (`below-provenance-verify.md`). All 14 findings were checked against the canon and the code: 14 fixed, one with a part of its reasoning rejected (V7 b). Where this section differs from those above (decisions 5 and 9, the `null` in `onBehalfOf`), it stands.

| Finding | Result | Why |
|---|---|---|
| V1 | fixed | `onBehalfOf` lost its `null`, and a fetch naming no member is refused (`zk9t2b`, `7fvqxm`). The case that asserted the `null` now asserts the refusal. |
| V2 | fixed | A reader that throws withholds its act only; the receipt is recorded and the page read. |
| V3 | fixed | The assistant's class is refused every receipt (`assistant_capture`; `9hp1m2`), so no receipt names a run's credential. |
| V4 | fixed | A fetch signed in is refused unless it is the calling member's own, and always for a sweep or a follow (`drdgpk`). |
| V5 | fixed | Logins are found with or without scheme and slashes, inside another address, and escaped up to four times over; servers, archives and origins are checked too; a control character is refused. |
| V6 | fixed | A backslash ends the host, as in an address parser. |
| V7 | fixed | (a) A knock's receipt is compared too. (c) A leading at sign is set aside. (b) The case is real, the remedy is not: a call's context has no `actsFor`. V3 refuses the assistant's class outright. |
| V8 | fixed | A file homed where callers who may not see its container could see it is refused (`container_restricted`). The contract states what opening the file's document later opens. |
| V9 | fixed | A fetch with no act is only the calling member's own; a package's name, or a caller's of another class than the interface's, is no member. |
| V10 | fixed | `ChainIntegrity` gained `signedInAs`. |
| V11 | fixed | A case with a shown and a withheld sweep on one page, asserting the ids the reader is asked about. |
| V12 | fixed | Cases for a replay over plain HTTP, the archive's address fetched, the imported edition's `fetch`, and both `null` in person. |
| V13 | fixed | `Hop` says what `who` names for each route. |
| V14 | fixed | The three comments rewrapped. |

**Contract changes.** `Fetch.onBehalfOf: Actor` (was `Actor | null`); `ChainIntegrity.signedInAs`, new; `recordReceipt` refuses also with `assistant_capture` (`AssistantCapture`) and `container_restricted` (`ContainerRestricted`), and `observation_malformed` covers more; comments on `Hop`, `Unpacked`, `Receipt`, `registerActReader`. No other package's contract uses a changed item: `substrate/norms` names only the `Provenance` handle. The four substrate test helpers that call `recordReceipt` already record a member's own fetch.

**An assertion reversed.** A replay address holding `https://ann@...` in its path was asserted as accepted. It carries a user name to every reader, so it is now refused, and other addresses with an at sign after the host are asserted as kept.

**Limits left.** An inner address with a login but no scheme (`/web/ann:pw@host`), or with a bare `&` in its password, is not recognized: the capturing component takes logins out, and this check only backs it. Provenance has no list of members, so a made-up handle passes with an act. If the writer may not see every project the file's document is limited to, those it cannot see are not compared with the container's.

**What other packages must do, added.**

- `intake/capture`: perform what a run asked for in the scheduler's call, naming the run or request as the act; home a file cut from a limited container at a document limited to the same projects or fewer; record a member's fetch made there and then in that member's own call, and a queued one under its request's id; and, before a file is opened to the team, say that its container's giver and custody notes open with it.
- `slice/operations`: give every watch and sweep's fetch the member it presents as, and pause it when that member leaves.

**Tests.** 78 cases, all passing: 70 before, 8 added net (the case on a fetch with no member became two).
