# `intake/sources`: the port

22 December 2026, branch `claude/s-sources`, with `main` merged in (pull request 224). Every item of the contract is bound. Not run: any other package's tests. For the coordinator: the contract changes below, and a fault found in `intake/capture`.

## What was done

| File (`src/`) | Holds |
|---|---|
| `view.ts` | The one place that says what a call sees of items, sources and entries, and what stands whoever looks |
| `arriving.ts`, `bounds.ts`, `secret.ts`, `words.ts` | A knock and other kinds' items; the published bounds; a secret's digest and pseudonym |
| `inbox.ts` | The list, pulling, discarding, returning, filing for another package, the gatekeeper |
| `history.ts`, `disclose.ts`, `evidence.ts`, `consent.ts` | Entries, what stands, the ladder, readings and their log, consents |
| `origin.ts`, `givers.ts`, `attribution.ts`, `telling.ts` | Who gave each arrival; what may be told of them; what follows a change |
| `paid.ts`, `removing.ts`, `notices.ts`, `consumers.ts` | Paid marks; expunging; what members are told; the three consumers |

23 tables, none exported, none cleared by a purge.

## Tests
The old modules hold 158 tests (`doorbell` 98, `sources` 47, the control plane's `doorbell` 13), triaged by title; I read the old code and few tests whole, so the split is an estimate.
- **Kept, by behaviour (about 60):** the bounds, over two stretches and in a race; receipts; the secret; turned-away totals; pulling, discarding, sorting, paging; the hold on clearing; disclosures, readers and their log; the ladder; hostile claims; consent by secret with one answer to every failure; paid marks.
- **Dropped (about 100):** refusal numbers and served sentences, declared-field checks, migrations, the inline store, listeners, reads at a stated instant, the country tally, knock text types (capture's now).
- **Now in the suite: 97.** 93 in workerd: `door` 16, `inbox` 15, `history` 16, `consent` 10, `told` 13, `removing` 17, `refusals` 6; and 4 in Node. They run over the real capture, fetch, record, provenance and scheduler. The owner of another kind of item is a stand-in.

## Contract changes
No package's code uses any of them. Contracts that import this one: `slice/case-drafts`, `slice/docket`, `slice/inquiry`.

| Item | Change | Reason | Users to tell |
|---|---|---|---|
| `receiveItem` | takes `counted: Counted \| null` last | an owner names what an item is counted by, so a flood on one link or case closes no other (asked by `case-drafts.md`, `docket.md`) | case-drafts (`READING_BOUNDS`), docket |
| `boundOfKind`, `Counted` | new | an owner tells a sender the bound in effect (`docket.md`) | docket (`docketDoor`), case-drafts |
| `fileItem`, `ItemFiled`, `FileItemCode`, `PullStated` | new | the file of another kind's item becomes a document, once (`docket.md`) | docket (`fileToDocket`) |
| `expungeItem`, `expungeDetail`; `SourcesStart.demandKnown` | refuse `demand_kind_unlisted` | `9vk4q9`; owed in `BELOW.md` | the root, the edge |
| `SourcesStart.owners` | new | `SOURCES_ITEMS` addresses a project's owners, as capture's does | the root |
| `startSources` | its refusal's detail is `packageCode`, not `code` | a detail named `code` overwrites the refusal's own | the root |
| Words of `EntryUnknown`, `NotGiven`, `markPaidResult` | a replaced entry is still read and expunged; an item filed by `fileItem` has a giver; an address cited here is cut too | the text refused more than it meant; `pv4be6` | none |

## Notices taken
`n1wgxk7kc` (`72kdx3`), `nzqsayywj` (`trshaz`), `ny1epaqdg` (`m7q03v`): nothing to change; sight follows the record's own. `nnbxwh26j` (`pv4be6`): evidence, a public citation or a reason that is the marked address and nothing more is cut with it. `n3t17c3ff` (`tk2hrm`): a document's sources and receipts are given in an order that doesn't say which came first.

## Decisions, with tradeoffs
1. **A pseudonym is five plain words** (40 bits of the digest). *Cost:* a list of 256 words that can never change.
2. **All files are dropped by the consumer,** never in the call; each is named here first. *Cost:* bytes stay until its next run.
3. **After a hold stops the clearing it is tried again hourly.** *Cost:* up to an hour's delay once it is released.
4. **An item whose document was expunged is emptied by plain deletion,** a team-wide hold or not: the document's own act asked the hold and left the tombstones. *Cost:* the item's row alone says it.
5. **Only a change of rung flags findings,** or a giver stated or replaced who is known. *Cost:* a second name at the same rung flags nothing.
6. **What was made from a document is read from capture's feed of files,** and only once something is to be told. *Cost:* the first telling in an old copy reads the whole feed, in batches.
7. **Of a document made from one that is gone,** the givers known here are kept, and with none it is `undetermined`. *Cost:* a file cut from a public archive since expunged is treated as withheld.
8. **A link once expunged is seen by its recorder and readers alone,** since whether others may see the other source can't be told.
9. **A hostile claim that two sources are one person doesn't make them one** in `sameGiver`. *Cost:* the finding's judge isn't warned of it.
10. **A knock refused because the files can't be reached isn't counted as turned away,** as before. *Cost:* an outage shows nowhere in the totals.
11. **An answer whose arguments can't be read is counted and refused as any other not recognized.**

## Found elsewhere
- **`intake/capture`, a fault:** a purge clears `waiting_file` (its table states no `purge`), and with it the bytes, while the inbox is exempt. A knock not yet pulled then shows a file that can't be pulled (`file_not_waiting`). It should be exempt. Read in the code, not run.
- **`intake/capture`:** a feed of second sightings (asked in `intake-next.md`, 9): since added, see "Fixes".
- **The composition root:** the knockers' key as a binding; counts `bound_reached_*` at the door as `rate`; `sourceReader`, `waitingFile`, `forgetWaiting`.
- **The edge:** words for the codes; that a mark cuts the address in a member's evidence too.
- **Limits a member would newly meet:** an item filed for the docket can't be discarded before its filing is done.

## Questions
None. `qbvmsv`, `m99y27` and `eamk94` are provisional and followed as the contract states.

## Fixes
22 December 2026, from `sources-verify.md`. All twelve were checked in the code and are real; none is rejected.

| Finding | | Why |
|---|---|---|
| V1 | fixed | `barred` is told whether it is a consent or a withdrawal; one taken back is barred neither by a replacement nor by an unconfirmed claim |
| V2 | fixed | an item keeps its arrival's place among the document's (`item.arrival`), and is tied by it, not by the instant and the member |
| V3 | fixed | `sources-tell` reads a new feed of capture's, `factsChanged`, and tells of each document that came again, unless every arrival of it came from no person, where nothing can have changed |
| V4 | fixed | the same feed adds what a document that came again was made from, so its new origin's source reaches it and what cites it |
| V5 | fixed | a consent or a withdrawal keeps its source |
| V6 | fixed | a document is a public place only where no arrival of it was a person's or may have been, asked as it is cited and again each time it is shown; a change of that is told of what the source gave |
| V7 | fixed | the reason of an expunging is cut too, and every reason is matched as the rest is, by JavaScript's `trim` |
| V8 | fixed | `receiveItem` arms before it answers that the files can't be reached |
| V9 | fixed | what remains has one item, telling of the first removal on the gravest ground the reader may be told of; a graver one later raises it anew |
| V10 | fixed | an entry confirms a claim only of its own kind, an attribute's kind being what it is of; a mistake confirms nothing |
| V11 | fixed | length is counted after normalizing, without the spaces around the secret and characters that show nothing |
| V12 | fixed | the five notices are taken with this change; each entry was read as it stands now |

**Contract changes.**

| Item | Change | Reason | Contracts that use it |
|---|---|---|---|
| `intake/capture` `factsChanged` | new | V3, V4: no feed said that a document came again | none |
| `DisclosureMalformed`, `EvidenceMissing`, `Shown`, `SecretWeak`, `SOURCES_ITEMS` | words | V10, V6, V6, V11, V9: the case was not named | none |
| `attributionsChanged` | words | what another arrival changes is said at the consumer's next run, so `attributionOf` is asked again before a case is signed or published | none (the publishing package, once it has code) |

**To merge with `claude/s-capture2`.** That branch, not merged yet, brings `factsChanged` under the same name and shape, telling of more changes, from a table of its own. The one here is the smallest that serves, so that neither branch waits for the other. Whichever comes second keeps `s-capture2`'s contract item and code (`src/held.ts`), drops the one in `src/feed.ts`, and keeps the case in `uploads.cases.ts`, which holds for both. Capture's own open notices are that branch's, and were left.

**Decisions, with tradeoffs.**
12. **A document anyone gives after it was cited as public is a public place no more,** though it may not have been the source. *Cost:* a name shown for that alone is withheld until who gave it is stated as no one, or an address is cited instead.
13. **A second removal on the same ground raises nothing new.** *Cost:* one resolved is not raised again by it.
14. **A confirmation that says another value than the claim is taken,** since refusing it would tell a member who is no reader what the claim holds. *Cost:* only the kind is held to the source's consent.

**Tests.** Eight cases new and three extended here; one new in capture (`uploads`).

**Found beside them, not done.** Limiting a document afterward (`72kdx3`, `s-capture2`) and opening one change who may see what an entry was learned from, and so whether a detail already public may be shown (`attributionOf`); `attributionsChanged` doesn't say so. The record's feed reports both; sources should follow it once `s-capture2` has merged.

## The landing

22 December 2026. `main` at pull requests 231 (`s-capture2`) and 232 is merged in. The tree type-checks (90 of 90) and Biome is clean. Only the tests of `intake/sources` (113) and `intake/capture` (172) were run, since both sides changed what they rest on; `ci` runs the rest.

**Done here, in `intake/capture`:**
- **`factsChanged` is `s-capture2`'s alone.** It now also tells of a document limited to projects or opened to the team, since the record's feed is read only within a call, and a consumer must know that it has work before it has one. No reader of it exists yet but this package; `slice/find` will hear of such a change from both feeds.
- **`waiting_file` is exempt from purge,** as the inbox is: the fault under "Found elsewhere" is fixed, and `history.cases.ts` pulls a knock a day after a purge of the whole store.

**Done here, in `intake/sources`:** the point under "Found beside them, not done". `sources-tell` tells of all that a source gave when a document that a public detail of theirs was learned from is limited or opened. One case is new.

**Notices.** The five of finding V12 were closed already. `n3fw4qhy1` (`72kdx3`, the one sentence said where a limit is refused) asks nothing here: `intake/capture` says it.

**Left open:** what "Found elsewhere" asks of the composition root and the edge, which have no code yet; and the contracts to be told, `slice/case-drafts` and `slice/docket`, whose code will use `receiveItem`'s `counted`, `boundOfKind` and `fileItem`.

## Technical questions decided

Text for a harvest map §6 item: **What the code of sources and the inbox decided** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/port/sources-port.md`).

- (a) *A pseudonym is five plain words,* 40 bits of the secret's digest. *Tradeoff:* a list of 256 words that can never change.
- (b) *Files are dropped by the consumer, never in the call,* each named first. *Tradeoff:* the bytes stay until its next run.
- (c) *Clearing that a litigation hold stopped is tried again hourly.* *Tradeoff:* up to an hour's delay once it is released.
- (d) *An item whose document was expunged is emptied without asking the hold again:* the document's own act asked it and left the tombstones. *Tradeoff:* the item's row alone says it.
- (e) *Only a change in how far a source is known, or a known giver stated or replaced, flags the findings on their material* (`vgf406`). *Tradeoff:* a second name at the same step flags nothing.
- (f) *A document made from one that is gone keeps the givers known here, and with none is `undetermined`.* *Tradeoff:* a file cut from a public archive since expunged is treated as withheld.
- (g) *A link between two sources, once expunged, is seen by its recorder and readers alone.* *Tradeoff:* others who could see it no longer do.
- (h) *A hostile claim that two sources are one person doesn't make them one* when independence is judged (`54kb1a`). *Tradeoff:* whoever judges the finding isn't warned of it.
- (i) *A knock refused because the files can't be reached isn't counted as turned away.* *Tradeoff:* an outage shows nowhere in the totals.
- (j) *A document any person gave is no public place for a detail,* though the record fetched it too, whichever came first (`yt47r5`). *Tradeoff:* a name shown for that alone is withheld until who gave it is stated as no one, or an address is cited.
- (k) *A second removal on the same ground raises nothing new.* *Tradeoff:* a To-do already resolved is not raised again by it.
- (l) *A confirmation that says another value than the hostile claim is taken,* since refusing it would tell a member who is no reader what the claim holds. *Tradeoff:* only the kind of detail is held to the source's consent.
- (m) *An owner of another kind of item says what a flood of it is counted by,* so that one case or link flooded closes no other. *Tradeoff:* each owner must choose it.
- (n) *Capture's feed of changed documents tells of limiting and opening too,* beside the record's own. *Tradeoff:* a package that reads both hears of it twice.
- (o) *What waits in the inbox outlives a purge, its files too.* This extends `xvmk0h`, which names a source's records and not the files waiting in the inbox. *Tradeoff:* a purge of the whole store leaves those bytes until they are pulled, discarded or expunged.
