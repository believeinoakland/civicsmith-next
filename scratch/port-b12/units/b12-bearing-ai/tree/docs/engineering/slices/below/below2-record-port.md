# Wave 2, `kernel/record` and what rests on it

Branch `claude/below2-record`. All five changes are made, contract first. **`ci` will fail in two cases of `substrate/norms` until that package takes its part (below).**

## What was done
1. **Cascades in other scopes (D B1).** Every cascade set off in a team-wide scope is kept in that scope's feed, in the same commit, whether or not it flagged anything. `cascadesSetOff(hold, ctx, scope, after, limit)` reads it; `replayCascade(hold, tx, ctx, cascade)` flags what rests on the source where the hold is. The replay is an addition to B1: `cascade` refuses a source that is not held where the hold is, so a deleted document, or any corpus document through a project's hold, could not be set off again. Time's `cascadesAfter` and its table are gone.
2. **Newer documents.** `registerNewerDocumentsReader`, one reader, for `intake/capture`. `readPassage` names the newest later document of the address that the call may see. A later version of the same bundle is no longer an answer.
3. **`changesForProjection` is gone.** The projector alone reads a feed whole.
4. **Files.** `substrate/contracts` registers what its files name. `readFile` refuses an undeclared type's files to every hold, its owner's included. `readOwnFile` gives a declared type's owner the whole text.
5. **Expunging (A K7).** `expungeHistory` in the record, `expungeDocument` in provenance. `intake/capture` calls `deleteBundle`, `expungeHistory` and `expungeDocument` in one transaction, then removes the bytes both answer.

## Tests, as the runner counts them (each cases file as one); all pass
| Package | Before | Now | Added |
|---|---:|---:|---|
| record | 149 | 166 | 14 cases: `newer` 3, `cascades` 5, `expunge` 5, `files` 1 |
| provenance | 84 | 88 | 3 cases: `expunge` |
| contracts | 54 | 57 | 2 cases: `files` |
| time | 104 | 104 | none; the feed's assertions read the record's feed |

None dropped. Nine record cases changed what they assert, because the promise changed: a newer capture was a later version (two in `held`, three in `use`, three in `capture`, whose assertions on it went), and an owner read an undeclared file (one in `files`). Assertions on `changesForProjection` read the projector or `changesAfter`; two in `projector`, which only repeated the projector's, went. Old tests ported: none. The old code never expunged history (R29) and had no replay across scopes; its expunging of rows is `kernel/store`'s, already ported. The whole tree type-checks; dependents' tests were not run.

## Contract changes and their users
| Item | Change | Used by |
|---|---|---|
| `PassageRead.newer`, `readPassage`'s refusal | now `{ document, version, holds }`; `historyRead` beside it | norms (code); analysis reads `holds` only |
| `readFile` | `files_undeclared` for the owner too | contracts, ties (code) |
| `bundleHistory` | gains `expunged` | none |
| `changesForProjection`, `FeedPosition` | removed; described anew | none |
| `cascade`, `Cascaded`, `RetirementCited`, `CaptureMoved` | comments only | time; tests |
| `cascadesAfter`, `CascadeSet`, `CascadeFeedPosition` (time) | removed | none |
| New in record | `registerNewerDocumentsReader`, `readOwnFile`, `expungeHistory`, `cascadesSetOff`, `replayCascade`, their types and codes | contracts uses `readOwnFile` |
| New in provenance | `expungeDocument`, its types and codes | none yet |

## Notices taken
`nkpyxcmk5` (`0vn2hx`): change 2. `n9g9yfarh` (`vkf4bz`): read, nothing in the record depends on it. `nbfjjeeb7` (`tm1shf`): citations retitled, "revision" described. `nsvp4xbs3` (`readFile`): change 4. `nmxgr64bm` (`yv57c1`): cited nowhere in time; nothing to change.

## What other packages must do
- **`substrate/norms`:** `test/workers/reads.cases.ts`, both cases on a newer capture: `recapture` makes a new document and the set-up registers a newer documents' reader. `contract.ts`, `PassageStanding`: a newer capture is a later document of the address, not a later revision; and `null` should be told apart from "none is newer" with `historyRead` (`pr6j14`). The code compiles as it is.
- **`intake/capture`:** fill the reader. Never revise a document with other captured bytes: nothing would then tell a passage cited from the version before.
- **`slice/projects`, `slice/inquiry`, `slice/action`, `slice/publication`:** read each team-wide scope's feed from the scheduler and replay into their own scope.
- **`slice/network`, `slice/operations`:** surveyed on `changesForProjection`; they read `changesAfter` in the scheduler's call, whose sight is every project.
- **The op that expunges:** ask first whether a litigation hold covers the document (`5qbxm3`). Neither the store nor these items ask, and no item answers it outside a purge. `kernel/store` should offer the hold check's answer.

## Decisions (technical), each with its tradeoff
1. **The feed and a replay are only for a call that sees every project.** A narrower call would pass over a hidden source and leave its dependents unflagged. *Cost:* no member's call can catch up a scope.
2. **A replay is checked against the feed and done once for each bundle,** re-evaluated since or not. *Cost:* two indexed reads for each dependent.
3. **A bundle created after the cascade is not flagged by its replay,** as the cascade itself would not. *Cost:* one drafted on the old fact and written in the moment between is missed.
4. **Every retirement is in the feed,** as `source_status`. Before, a citation in a project was neither refused nor flagged. *Cost:* projects are flagged by retirements that refused nobody.
5. **A purge of the source leaves its cascades,** which hold an id, a cause and an instant. *Cost:* the id stays until the whole store is purged.
6. **A project's cascades are in no feed,** since nothing outside a project may cite into it.
7. **`newer` stays one value or `null`, with `historyRead` beside it,** rather than a union, so norms compiles. *Cost:* a reader can overlook the flag.
8. **`readOwnFile` rather than copying contracts' records into its tables,** which would give each two sources. *Cost:* an owner can answer its text as it is; the contract forbids it.
9. **A live bundle's history is not expunged whole.** Its deletion comes first, whose cascade flags what rests on it (`tnxf4b`), as expunging has no cause of its own yet (`aef3q8`). The deletion's entry and its reason stay, so a member must not repeat the content there.
10. **A tombstone for one version names its texts by digest,** the table's key. *Cost:* a very short text could be guessed from it. Expunging every version names the bundle alone.
11. **Receipts are numbered by a counter no purge clears.** The last number was given again after a purge, so a reader of raised authorities missed one.

## Questions (technical; recommendations followed meanwhile)
- `aef3q8`: should an expunging be a cause of its own? Recommend not yet: the deletion before it flags the same dependents.
- `78jct7`: should the record refuse a revision that gives the captured original other bytes? Recommend yes, once `intake/capture` is built and shows no need of it.
- `sgc6q5`: `readContract` answers `amendedBy` to a call that may not see that document (it did before). Recommend a "withheld" value, in a change of its own to `substrate/contracts`.

## Fixes
After the blind verification (`below2-record-verify.md`). Nine findings, none rejected; V5 and V7 each leave a part to `kernel/store`. The four packages' tests pass: record 169, provenance 90, contracts 57, time 104. The dependents of contracts and provenance type-check. Where this section and the text above differ, this section holds.

| Finding | Outcome | Why |
|---|---|---|
| V1 | fixed | `"every"` is refused only when neither a version nor an annotation is left. New case in `expunge`. |
| V2 | fixed | `seenBy` also asks the record's history, which keeps a release after the deletion and the expunging. Every provenance read of a deleted document gains by it. New case in `expunge`. |
| V3 | fixed | A replay reads the document of the version live when the cascade was set off, and flags only what cited the source then. New case in `cascades`. |
| V4 | fixed | `readContract` and `contractsOfKind` answer `"withheld"` for an amending document out of sight, as a period bound already did. Asserted in `files`. |
| V5 | fixed in the contracts | Both items cite `5qbxm3` and say what a hold does to each ground, and that the caller refuses or records. Recording it on the tombstone needs `kernel/store`. |
| V6 | fixed | `DocumentExpunged.cutFrom` names the documents cut from it, at any depth, whose receipts still state its hops and giver. New case in `expunge`. |
| V7 | fixed in part | The scope's tombstones are read only for a bundle that a version is gone from. The parts lists are read through once, whatever number of digests. Neither was measured. |
| V8 | fixed | New case in `cascades`: a retirement replayed to a project's citer. |
| V9 | fixed | Those comments, and the others this branch left past 120 columns in the four packages, are wrapped again. |

### Contract changes
| Item | Change | Reason | Contracts that use it |
|---|---|---|---|
| `TermsVersion.amendedBy` (contracts) | may be `"withheld"` (`AmendmentWithheld`) | V4 | none; obligations' tests pass the argument of `holdTerms`, unchanged |
| `DocumentExpunged` (provenance) | gains `cutFrom` | V6 | none |
| `VersionUnknown`, `replayCascade`, `expungeHistory`, `expungeDocument` | comments only | V1, V3, V5 | none |

### Decisions (technical), each with its tradeoff
1. **A bundle whose version of that instant was expunged is flagged by the replay,** since nothing shows what it cited. *Cost:* it may be flagged for nothing.
2. **`cutFrom` leaves out a file the caller may not see, and says nothing of it** (`jppjc8`). *Cost:* a giver's name may stay in a receipt the caller is not told of; the contract says that an empty list means only that the caller sees none.
3. **An amendment out of sight is said to be withheld, not absent,** since `null` would call the version the first text. *Cost:* the reader learns that a document it may not see amended the contract.
4. **Finding the files cut from a document reads every receipt once.** *Cost:* an expunging grows with the receipts held; it is a rare act.

### What `kernel/store` must change
- `expunge` and `Tombstone`: a place for the litigation hold an expunging proceeded under (`5qbxm3`), which `expungeHistory` and `expungeDocument` then take and pass on.
- `tombstones`: a read by table and key, so that the history of a bundle with an expunged version does not read the whole scope's.
