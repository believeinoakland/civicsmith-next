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

1. `7fvqxm` with `dn5xhj` (**for Bob**, already raised as B1 in survey c): whose act is a fetch when no active member stands behind it? Recommendation: hold `null` honestly, as built, until he answers; if every fetch must name a member, `onBehalfOf` loses its `null`.
