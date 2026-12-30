fc-edge-notes: `cutEdgeNotes` in kernel/record. Built and committed on claude/fc-edge-notes; not pushed, no pull request.

DONE
- New item `cutEdgeNotes(hold, tx, ctx, { kind, bundle, shorter, hold })` -> `true`, beside `withdrawEdges` (src/cut.ts). It cuts the note on every edge of that kind from the bundle or to it: severed ones, earlier versions, kept branches, bundles deleted since, and bundles the caller doesn't see.
- Each version so cut is expunged (confidential, in the caller's name) and appended again under its own key. All columns are kept but `files`, where the document has its new digest and size. The store takes this without a change, as intake/review does. The longer text goes once no version of the bundle holds it, and the live bundle's edges are written again.
- Refusals: bundle_unknown, type_not_owned, expunging_unauthored, editions_stand (always in the published scope), hold_in_place, hold_unknown. The hold is judged before any edge is looked for. CITES, an unregistered kind, an answer asked of one bundle, and a note that isn't shorter or that front matter can't carry all throw.
- Other reads:
  - `versionRows` now orders by `seq`, since a version cut is a row added later.
  - `bundleHistory` has a new list `cut` (`VersionCut`: version, by, at); `expunged` holds removals only.
  - `expungeHistory` of "every" names versions once cut one by one, so that the last tombstone naming a version is its removal.
  - No row is added to the feed. A projector gets the tombstone and reads the version again.
  - Read through and left as they are: readVersion, projectedVersion, the audit, the rebuild, deleteBundle, replayCascade.
- Tests: test/workers/cut.cases.ts, two cases. `pnpm check packages/kernel/record` passed whole. After it only one doc comment in contract.ts was reflowed, so the tests weren't run on the final bytes; `ci` will. Biome passes on the final state, and the users of the record named by `canon uses` type-check, with intake/capture and slice/find.

CONTRACT (96,186 bytes, was 92,094)
- New: `cutEdgeNotes`, `EdgeNotesCut`, `VersionCut`.
- `bundleHistory`: one field more, `cut`. Eleven packages use the item; none reads `expunged` in its code on main, so none must act.
- `RowsExpunged`: comment only, that a version named may still be held. slice/find reads again what a tombstone names; slice/network passes over tombstones.
- Must act: intake/capture and intake/review. `canon merged --dry-run` raises exactly those two notices.

NOTICES
- `n41zqmz2g`: met in its kernel/record part; stays open for claude/fc-match-reasons.
- `canon notices --below kernel/record` names it, and `n2jkf3f68` on kernel/record-declared, which this unit doesn't change. Both stand in the way of the merge by that command; whoever lands this has to settle what that means.
- `nptfga6r6` (substrate/obligations) is not touched here.

TECHNICAL DECISIONS
- The hold's answer must be the one asked of the whole store, since bundles not named are reached. Tradeoff: any hold in the team stops a cut. `cutPaidAddress` already asks it so.
- Earlier versions have no index of edges, so the documents of all versions in the scope are searched in SQL for the bundle's id. Tradeoff: the cost grows with the whole history of the scope; not measured. An index would be a new table with a migration.
- After a version cut, an edge with a note that a member's write carried on counts as the member's in `withdrawEdges`: the member may have shortened it to just what the cut makes, and nothing tells any more. So a machine's edge WITH a note, in such a bundle, is no longer withdrawn; one without a note is, as before (tested). This is the one place where "who made it" may read otherwise than before; the contract says so.
- The note is replaced in the document's text in place and checked by reading it back, so a replayed creation keeps its other bytes. Only where the shorter note needs another spelling is the front matter written anew.
- A bundle deleted since can be named too, as in `expungeHistory`; `withdrawEdges` takes live ones only.
- No check of the gate runs on a version cut.

THE LIKE (f), nothing built; on the unit's page
Neither `cutArrivals` nor `cutReviewed` reaches any of the record's other words: the reasons of a state change, a limit, an opening and a deletion, a re-evaluation's note, an annotation's text and its answer. No item of kernel/record cuts them. Raised as the flaw `n8texng9k` on kernel/record (`changeState`); it has no job yet, and it too now shows in `notices --below kernel/record`.

QUESTIONS FOR BOB: none.

LAST LINES
- The contract is past 95,000 bytes (96,186), under 100,000.
- Built on origin/main at 077c8c0be; main has moved since (658, 659). No unmerged branch was merged in; claude/w4-capture-family was only read.
- The page: /home/user/fc-edge-notes/docs/engineering/slices/port/owed/fc-edge-notes.md
