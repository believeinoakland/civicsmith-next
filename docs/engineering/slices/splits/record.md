# How `kernel/record` is split

> **Mended on reading all the drawings together, 24 December 2026.** Passing on is done today already, by `slice/registers`. Beside the 14, 17 more packages name an item of `kernel/passages` in their tests and move an import there. The moved import takes 53 bytes in each user's contract: `substrate/norms` and `substrate/organisations` stand at the limit (see the README).
> **Its contract came to 96,463 bytes again, 25 December 2026.** What becomes of it next is in [`record-forms.md`](record-forms.md).


> **Brought into line with the contracts on paper, 24 December 2026** ([`contracts/`](contracts/)). The 25 refusal words of a write, and `onProject`, went down to `kernel/record-declared`, since the record passed 90 KB with them. The sizes are now those written, with the binding in brackets.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (149,643 bytes), item by item, by script. The whole contract was read, and the source where a cut would pass.*

**In short**
- Yes, it can be cut: `kernel/record-declared` **62 KB** (64), `kernel/record` **86 KB** (89), `kernel/passages` **18 KB** (19). The record can't be cut *through its writing*: any cut that puts an act above the record breaks "one write path" (why, below). These cuts pass around it.
- **It stays large.** What writes or reads the record's own tables is about 76 KB of today's contract, its refusal words left out. So `kernel/record` is under 100 KB, and **can't be brought under 75**: it needs two checkers, and has room for about 1 KB more before 90, 11 before 100.
- Its tables don't move. Nothing members see changes.
- **Cost to its users:** 48 packages use it. For the first cut none need change; for the second, 13 and `app/plane` move an import. Worst cost: a new right to read a version's text, given once, to one package.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, imports, what is passed on | New promises | **Written** (with the binding) | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `kernel/record-declared` | What packages have told the record at startup: their bundle types and states, kinds of edge and of row, checks, mechanical operations, judges, and the readers it asks (team, projects, use, focus, what a file names). The words both sides share, and those a write is refused with. No table | 52.5 | 1.7 | 8.2 | **62** (64) | 45 KB | nothing |
| `kernel/record` | All 14 tables. Every write, its checks and its commit; state, deletion, expunging, annotations, restriction and release, the cascade, the feed; every read of a bundle; the projector and the audit | 75.6 | 5.0 | 4.4 | **86** (89) | 200 KB | `kernel/record-declared` |
| `kernel/passages` | Whether a passage is held, seen, citable, and what newer document holds it; the two readers that answer it; what rests on documents about to be limited. No table | 16.9 | 1.2 | none | **18** (19) | 25 KB | both |

KB are thousands of bytes, counted; the words changed in items of today make up the rest. Source is judged by file, roughly.

## Why the writing can't be cut

- **One commit.** A revision, a change of state, a deletion or a substantive answer writes the bundle, its history, its feed row, the cascade and the flags together. `promote` itself flags, when it retires a bundle, citers the caller may not see.
- **To put an act above, the record would have to offer "write a feed row", "set a flag" or "keep a version" without its checks.** Any package could then call it. That is a second write path (`ppw3we`), and a guarantee resting on callers behaving (`vvzh0h`).
- **The opposite, a slot by which the record calls the cascade above in mid-commit,** makes its own guarantee depend on a package that may not be there.
- **The tables can't be shared out.** The record is "the one package that lives in more than one scope" (`s12nnt`), and a table is written by its owner alone (`mmkrhr`). Restrictions are read inside every read's own statement.
- So annotations (5 KB), the cascade (12), restriction and release (6) and expunging (5) stay, though each looks like a topic of its own.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| declared, to record | 57 named; all 136 passed on | opening the declarations, and closing them once the record serves; giving a hold; a place in the record kernel for what a package above is given at startup; answering what is declared: a type at a stamp, an edge kind, a row kind's owner, the checks that apply, a judge, a reader |
| declared, to passages | 7: `HeldFile`, `LargeFile`, `PassageRef`, `RecordHold`, `RecordKernel`, `UsesUnreadable`, `VersionKey` | the same place; the registered kinds of row |
| record, to passages | none today | one reader of a version's files and texts under the call's sight, with whether it is in use; and what cites given documents, scope by scope. Both applied inside the record |
| upward | none | no slot is needed |

Three things to hold to:
1. **The record's handle on the store never goes into `kernel/record-declared`.** A hold is made there from a name, a scope and types; `bindRecordPackage` stays in the record and keeps the handle it was given in the record's own place (`RecordPlace`) in the record kernel. A place is reached only by the package that made it, so neither a hold nor `kernel/record-declared`'s contract is a way to the tables; and nothing is kept at module level (`kr2j97`).
2. **What is declared is answered to the record kernel, not to a hold.** Only the composition root and the record have that. One thing is answered to a hold: which kinds of row are registered (`rowKinds`), without their owners and resolvers, for `kernel/passages` alone; its `standsOutside` has only a hold.
3. **The new reader of texts is given once,** as a projector is, and refused to a second. A reader anyone could open would go around `file_withheld`.

## Acts that touch two pieces

None writes in two: only `kernel/record` writes. Registering writes in no table. `restrictBundles` and `restingOutside` share one reading of who cites a document; it stays in the record and is offered upward. `createRecord` stays in the record and opens the declarations itself, so the root still calls one thing.

## Facts with one holder

| Fact | Holder |
|---|---|
| what a type's states and headings are; which kinds of edge, row, check and operation exist; which reader or judge is registered | declared |
| what a bundle holds, its versions, state, flags, annotations, restriction; who cites it; what changed | record |
| may this call see this id (`heldAndVisible`), and is it in use | record (the use reader is asked at each use) |
| can this passage be cited; is a newer document held | passages |
| how a thing stands with those outside the projects named | passages |

## Who uses it, and what each cut costs

| Cut | Who moves | How |
|---|---|---|
| `kernel/record-declared`, below | nobody | `kernel/record` passes its items on in its own contract, one line each (2.6 KB). Only `edge/words` divides its codes, by package |
| `kernel/passages`, above | `intake/review` and `intake/withholding` (of `intake/capture`); `substrate/` analysis, contracts, money, norms, obligations, organisations, ties, time; `slice/` bias, content, publication, registers; and `app/plane` | an import moves and a dependency is added. The record can't pass these on: it would be a cycle |

`slice/registers` passes four types on in this way today (`UseLimit`, `InterestNotRead`, `InterestTurn`, `InterestTurns`), and `kernel/dimension` binds some of `kernel/grammar`'s again as its own. The canon's tools read such lines already.

**The cut that disturbs fewest** is the first alone, with the declarations and types of passages put below too: two pieces of 61 and **97 KB**, and nobody moves. I don't advise stopping there: at 97 the next ruling takes the record over the line again.

## Order, and what isn't known

1. `kernel/record-declared`, with the record passing it on. Alone it leaves the record at about 105 KB, so the second follows at once.
2. `kernel/passages`, then its 14 users.

*Canon to reword:* `3va2xz` (the seam by which slices give checks is then the package below), and an entry each for the two new packages. The names are proposals.
*Not known:* whether 200 KB of source, with `write.ts` alone at 55 KB, is mended by one job without compaction. If it isn't, no cut of the contract helps; the job has to be narrower. The refusal words of `promote` (6 KB, words only) have gone down already.
*For Bob:* nothing.

## The full assignment

Every one of the 270 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `kernel/record-declared` | `kernel/record` | `kernel/passages` |
|---|---|---|---|---|
| the record kernel and a package's hold | 9,490 | 2,108 | 7,382 |  |
| the producing team | 1,023 | 1,023 |  |  |
| the projects | 2,646 | 2,646 |  |  |
| use | 2,487 | 2,487 |  |  |
| passages | 11,966 | 438 |  | 11,528 |
| bundle types and their state machines | 3,632 | 3,632 |  |  |
| edges | 2,709 | 2,407 | 302 |  |
| facts held as rows | 2,465 | 2,465 |  |  |
| what a bundle holds, and the views read from it | 18,533 | 7,649 | 10,884 |  |
| focus | 3,822 | 2,724 | 1,098 |  |
| the gate: checks and their registration | 5,530 | 5,530 |  |  |
| the one write path | 22,229 | 8,686 | 13,543 |  |
| state | 4,453 |  | 4,453 |  |
| gated deletion | 2,660 |  | 2,660 |  |
| expunging a bundle's history | 4,904 |  | 4,904 |  |
| annotations | 4,918 |  | 4,918 |  |
| restricting what is held | 4,812 | 1,451 | 3,361 |  |
| what is kept beside the record, and rests on what is to be restricted | 5,386 |  |  | 5,386 |
| releasing a restriction | 3,581 | 1,621 | 1,960 |  |
| the cascade | 12,383 | 2,171 | 10,212 |  |
| the change feed | 4,925 | 2,479 | 2,446 |  |
| the projector | 7,150 | 1,714 | 5,436 |  |
| the audit | 3,249 | 1,250 | 1,999 |  |
| **all** | 144,953 | 52,481 | 75,558 | 16,914 |

### `kernel/record-declared`

- *the record kernel and a package's hold:* `RecordKernel`, `RecordHold`, `RecordPackageBound`, `TypeTaken`, `TypeDuplicated`, `KindNotDeclared`, `onProject`
- *the producing team (whole):* `TeamReader`, `TeamReaderRegistered`, `registerTeamReader`
- *the projects (whole):* `ProjectReader`, `ProjectReaderRegistered`, `registerProjectReader`, `EveryProjectReader`, `registerEveryProjectReader`
- *use (whole):* `UseReleased`, `UseHeld`, `UseReader`, `UseReaderRegistered`, `UsesUnreadable`, `registerUseReader`
- *passages:* `PassageRef`
- *bundle types and their state machines (whole):* `StateName`, `Transition`, `StateMachine`, `TypeSchema`, `BundleType`, `StateMalformed`, `StateUnlisted`, `SchemasOutOfOrder`, `declareBundleType`
- *edges:* `EdgeKind`, `CITES`, `EdgeStatus`, `Edge`, `EdgeKindMalformed`, `EdgeKindTaken`, `registerEdgeKind`
- *facts held as rows (whole):* `RowResolver`, `RowKindTaken`, `registerRowKind`
- *what a bundle holds, and the views read from it:* `VersionKey`, `InlineFile`, `LargeFile`, `HeldFile`, `BundleView`, `FileReference`, `FileAsked`, `FileReferencesReader`, `FileReferencesRegistered`, `registerFileReferences`, `Revision`, `StateEntry`, `ReleaseEntry`, `RestrictionEntry`, `Branch`, `ExpungedEntry`
- *focus:* `FocusUnknown`, `FocusUnregistered`, `FocusReader`, `FocusReaderRegistered`, `FocusMisplaced`, `registerFocusReader`
- *the gate: checks and their registration (whole):* `Invariant`, `CheckId`, `FindingCode`, `ErrorSeverity`, `WarningSeverity`, `Finding`, `CheckSubject`, `CheckReader`, `EveryStamp`, `CheckSpec`, `CheckMalformed`, `CheckTaken`, `ScopesEmpty`, `registerCheck`
- *the one write path:* `AuthoredWriter`, `MechanicalWriter`, `Writer`, `FieldName`, `MechanicalOperation`, `OperationMalformed`, `OperationTaken`, `declareMechanicalOperation`, `TypeNotOwned`; and the words a write is refused with: `DocumentMissing`, `DocumentUnreadable`, `DigestMismatch`, `PathMalformed`, `FileOversize`, `BranchUnknown`, `BaseUnknown`, `CaptureUnknown`, `CaptureMoved`, `NotAccretive`, `FieldsUndeclared`, `StampChanged`, `CreationNotLowest`, `CorrectionUnauthored`, `IdUnallocated`, `IdHeld`, `TeamUnreadable`, `TeamUnstated`, `RestrictionMisplaced`, `RestrictionMalformed`, `RestrictionUnseen`, `RestrictionNotProject`, `ProjectsUnreadable`, `ReplayUnsighted`, `ChecksFailed`
- *restricting what is held:* `RestrictionJudge`, `RestrictionJudgeRegistered`, `RestrictionJudgeMisplaced`, `registerRestrictionJudge`
- *releasing a restriction:* `ReleaseJudge`, `ReleaseJudgeRegistered`, `ReleaseJudgeMisplaced`, `registerReleaseJudge`
- *the cascade:* `GatedDeletion`, `SourceStatus`, `UpstreamRetraction`, `SubstantiveAnnotation`, `DateMoved`, `ParticipantCorrected`, `CascadeEvent`
- *the change feed:* `FeedPosition`, `ChangeKind`, `Change`
- *the projector:* `Projector`, `ProjectorTaken`, `openProjector`, `ProjectorPlace`
- *the audit:* `BytesProbe`, `AuditCheckSpec`, `registerAuditCheck`
- *New promises:* a place in the record kernel for what a package is given at startup (`RecordPlace`, `recordPlace`, `startingAt`, `keepAt`, `keptAt`); `openDeclarations`, `declarePackage`; what a hold and a projector declare (`HoldDeclared`, `holdDeclared`, `projectorScopes`); `rowKinds`; what is declared, for the record to ask (`DeclaredType`, `DeclaredCheck`, `Declared`, `declaredIn`). None is passed on
- *Written:* **62,177**, and 64,090 with the binding

### `kernel/record`

- *the record kernel and a package's hold:* `createRecord`, `RECORD_PACKAGE`, `RECORD_READINGS`, `recordRebuild`, `bindRecordPackage`
- *edges:* `DerivedEdge`
- *what a bundle holds, and the views read from it:* `BundleUnknown`, `FileUnknown`, `FileLarge`, `readBundle`, `FileWithheld`, `FilesUndeclared`, `readFile`, `readOwnFile`, `bundleHistory`, `dependentsOf`, `HeldBundle`, `HeldRow`, `IdUnknown`, `heldAndVisible`, `purgedBundle`, `wholeRestriction`
- *focus:* `focusOf`
- *the one write path:* `GivenFile`, `Creation`, `Replaying`, `Revising`, `Accreting`, `Migrating`, `Promotion`, `Promoted`, `DisjointDivergence`, `OverlappingDivergence`, `Divergence`, `Diverged`, `INLINE_MAX`, `promote`, `judge`, `classifyDivergence`
- *state (whole):* `StateChange`, `TransitionIllegal`, `TransitionUnauthored`, `ReasonMissing`, `RetirementCited`, `BaseStale`, `changeState`
- *gated deletion (whole):* `Deletion`, `DeletionEntry`, `Deleted`, `deleteBundle`
- *expunging a bundle's history (whole):* `EveryVersion`, `HistoryExpunging`, `HistoryExpunged`, `ExpungingUnauthored`, `VersionUnknown`, `VersionLive`, `EditionsStand`, `expungeHistory`
- *annotations (whole):* `PendingAnnotation`, `AddressedAnnotation`, `AnnotationState`, `AnnotationResponse`, `Annotation`, `AnnotationEmpty`, `AnnotationHeld`, `annotate`, `AnnotationUnknown`, `AnnotationAddressed`, `ResponseMissing`, `addressAnnotation`, `annotationsOf`
- *restricting what is held:* `Restricting`, `RestrictionHeld`, `RestrictionNotAllowed`, `RestrictionCited`, `Restricted`, `restrictBundles`
- *releasing a restriction:* `Release`, `ReleaseUnrestricted`, `ReleaseNotOwner`, `Released`, `releaseRestriction`
- *the cascade:* `ReevaluationFlag`, `Cascaded`, `cascade`, `CascadePosition`, `CascadeSetOff`, `CascadesUnsighted`, `cascadesSetOff`, `CascadeUnknown`, `replayCascade`, `NotFlagged`, `recordReevaluation`, `agedFlags`, `flagOn`
- *the change feed:* `changesAfter`, `positionShown`, `positionRead`
- *the projector:* `ProjectorPosition`, `BundleChanged`, `BundlePurged`, `RowsExpunged`, `Projected`, `projectedChanges`, `projectedBundle`, `VersionView`, `projectedVersion`
- *the audit:* `AuditFinding`, `auditPage`
- *New promises:* one reader of a version's files and texts, given once, to `kernel/passages` alone (`VersionRead`, `VersionReader`, `VersionReaderTaken`, `openVersionReader`); who sees and who cites from outside a restriction (`seenOutside`, `citedOutside`)
- *Written:* **86,078**, and 88,864 with the binding

### `kernel/passages`

- *passages:* `DocumentVersion`, `NotCitableYet`, `ObservationWithdrawn`, `NotCitable`, `PassageReader`, `PassageReaderRegistered`, `registerPassageReader`, `NewerDocumentsReader`, `NewerDocumentsReaderRegistered`, `registerNewerDocumentsReader`, `NewerDocument`, `PassageRead`, `PassageUnknown`, `PassagesUnreadable`, `DocumentNotInUse`, `readPassage`
- *what is kept beside the record, and rests on what is to be restricted (whole):* `LimitAsked`, `RestingReader`, `StandsOutside`, `documentOutside`, `OutsideReader`, `standsOutside`, `outsideTogether`, `KeptOnDocuments`, `restingOutside`
- *New promises:* none; it isn't started
- *Written:* **18,435**, and 18,963 with the binding
