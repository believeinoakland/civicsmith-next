# docket-signing, reading 1, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/still.ts:57 (with 73-78, 142; src/state.ts:75-82; src/tables.ts:127-132)
- Source: contract.ts DOCKET_SIGNING_ITEMS: "Each removal raises its own" and it leaves "by the general 'resolve', since the edition may rightly stay"; src/still.ts:58-59 "once for each removal, however often it is heard of"; src/tables.ts:125-126 (a copy put back reads every feed from its start); canon 3d7khy

In a team's copy put back, every removal the owners were already told of raises a second To-do, and one an owner had resolved comes back. `stillIn` recognises a removal by `removal = sha256(secret + document)`. The secret is kept in `KEPT`, whose export class is `never`, so a copy put back draws a new one. `STILL` is exported and keeps the old seals. The feed position is in `KEPT` too, so `docket-late` reads `documentsGone` from its start; capture answers removals on the three other grounds there as before. No old seal matches, so each edition or entry gets another `STILL` row with a new random id, and so another item key. Shown by a probe: one edition, its document expunged as unlawful, one `docket-5` item. After KEPT's rows were cleared, as they are absent from any copy, and the consumer ran, there were two items for the same removal and edition. The package's own test (deleting.cases.ts:317) resets only the feed's position and keeps the secret, so it doesn't meet this.

## H2-2

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/items.ts:352-356 (src/citations.ts:71, 113, 191-199)
- Source: contract.ts DOCKET_SIGNING_ITEMS: "No item of any kind names a project, a document or a filing that its reader may not see"; CLAUDE.md rule 10; kernel/notice `ItemsRead` ("an item is answered only where the caller may see everything it names")

The item about a cited passage always puts the cited document in `basis.rests`, also where the reader may not see it or it is no longer held. `citedIn` marks such a document `isLost`, and `standsIn` then answers `undetermined`, `not_held`. `citationsTold` yields the pair all the same and `items.ts` names `one.document`. The consumer, which wrote the pair, compares under its own call and not the owner's. Shown by a probe: owner bo is told of a pair, the cited document is then expunged as confidential, and bo's `docket-4` item still has `rests: [{kind: "document", id: <the expunged document>}, ...]` with `why: not_held`. By reading, the same path serves an owner of the case who can't see a cited document limited to another project while the newer copy is visible to them; I did not run that case.

## H2-3

- Marked serious by the checker: no (severity given: defect)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/citations.ts:314-337 (feeds at 238-256)
- Source: contract.ts DOCKET_SIGNING_ITEMS: "A Noticed item for each passage and newer copy that `citationsMoved` answers, to the owners, once"; canon 0tm14p (undetermined is notified as undetermined, never passed over in silence); kmjrr7

When a document that a published case cites is itself expunged from the record, its owners get no item, though `citationsMoved` answers the passage as undetermined. `docket-cited` hears only `filesArrived`, `factsChanged` and the published record's moves. `factsChanged` gives changes made "by no write to their bundle", and no removal is among these feeds; `documentsGone` is read by `docket-late` alone, for another purpose. Shown by a probe: cited page expunged with no newer copy, 9 days passed. `citationsMoved` answers `{newer: null, survives: {grade: undetermined, why: not_held}}`, and the owner has no `docket-4` item. An owner who doesn't open that list is never told.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/citations.ts:220-221, 284-309
- Source: contract.ts DOCKET_SIGNING_ITEMS (an item for each passage and newer copy that `citationsMoved` answers); canon 07z04q, 0tm14p

A passage that can't yet be compared, because the newer copy is held for its safety check, unread or being read, or the cited document is out of use, is kept from the owners for up to seven days after the newer copy came (`WAITED`), while `citationsMoved` already lists it as undetermined. Shown by a probe with a newer copy that file safety holds: `citationsMoved` answers `undetermined, there_held` from the first moment; the owners have no item on days 0, 1 and 4, and have one on day 7. The contract states no such wait, neither at the item, at `docket-cited` nor at `citationsMoved`, so a user of the contract is promised an item that isn't there. Either the item is raised at once and its grade worked out at each reading, as it already is, or the contract must state the wait.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p11-docket-signing/packages/slice/docket-signing/src/handle.ts:31-39, 80-82
- Source: contract.ts publishedLane: "each edition published of a case with a finding whose question ... and each entry on such a case's public docket ... a deleted edition its number and the days it was published and deleted"; canon xcmqr9

The published lane drops a whole case, with its editions' days, its deletions and every docket entry, once no edition shows its findings any more. What a case is about is read from `shownFacts` alone, which is `null` for an edition deleted or withheld whole. So a case whose only edition was deleted for cause, or withheld whole by an order, gives neither `edition_published`, `edition_deleted`, `entry_deletion` nor `entry_court_order`. The package's own test pins the deleted case (told.cases.ts, last assertion: `told()` is `[]`). The contract promises "a deleted edition its number and the days it was published and deleted", with no exception for a case that has no other edition. The published record can still tell: `editionsOfFinding` counts an edition "withdrawn, deleted, or withheld by an order", and `editionAsSigned` reads a withheld one. If the silence is meant, the contract must state it.
