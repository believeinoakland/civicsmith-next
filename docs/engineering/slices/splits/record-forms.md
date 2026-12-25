# How `kernel/record` is split a second time

*Paper only, 25 December 2026, under rulings 528 and 529. The first cut, which took out `kernel/record-declared` and `kernel/passages`, is in [`record.md`](record.md) and stands on `main`. Measured from `contract.ts` on `main` (96,463 bytes, bound to its code). The whole contract was read, and which source file reads which table. Both contracts below were put together by script from today's text and measured. No second reader has read this drawing. Bob is to see it before anything is built from it.*

**In short**
- **Two packages:** `kernel/record` **65 KB** (every act and every read, all 14 tables) and, beneath it, `kernel/record-forms` **36 KB** (what each act is asked and answers, and the codes it refuses with).
- **Nobody who uses the record changes a line.** The record passes the forms on, as it does with `kernel/record-declared`. No code moves, no table, and nothing a member sees.
- **Why now:** the mend of the reasons that nothing can cut (`n0bhe129h`), written out to be measured, adds 3,560 bytes. With what pull request 688 adds, that makes 100,036 undivided. After the cut it makes 68 and 36.5.
- **Worst cost:** the source stays whole (262 KB, and 342 KB of tests), and an act whose form changes is changed in two contracts.
- **One job,** with a blind reader. No wave waits for it.

## The pieces

| Piece | What it holds | Items of today | Assigned | Head, imports, binding, what is passed on | **Bound** | With the mend | Source |
|---|---|---|---|---|---|---|---|
| `kernel/record-forms` | 76 types: the form of a write, a change of state, a deletion, an expunging, an annotation, a restriction, a release and a cascade; what each answers; what a read, a projector and the audit give; the codes. No function, no table, no handle on the store | 76 | 33.6 | 2.1 | **36** (35,715) | 36.5 | none |
| `kernel/record` | The 44 functions and values: the kernel and the holds, the one write path and its checks, state, deletion, expunging, annotations, cutting and withdrawing edges, restriction and release, the cascade, the feeds, every read, the projector and the audit | 44 | 54.7 | 10.5 | **65** (65,140) | 68 | 262 KB, as today |

KB are thousands of bytes. There are no new promises. `kernel/record` falls under 75, so one checker reads it instead of two, and it has 22 KB to the 90 at which it would be cut again.

**The line is clean by its rule:** every type of the record's own goes down, every function and value stays. So nobody has to judge where a new item goes. A form says what an act is called and what is in it; whether the act may be done is judged above, and there alone.

## Which cut disturbs fewest

| Cut | `kernel/record` then, and with the mend | Who changes | Verdict |
|---|---|---|---|
| None | 96.5; over 100 | nobody | The mend can't be added |
| **All forms, to a package of their own** | **65; 68** | **nobody; the lists in the tests of `edge/words`** | **Drawn here** |
| Half the forms (reads, writes, state), to `kernel/record-declared` | 82; 85 | the same | One package fewer. But `kernel/record-declared` goes from 64 to 79 and needs two checkers, and each has little room left |
| All forms, to `kernel/record-declared` | 65; 68 | the same | That package then stands at 97 |
| The projector and the audit, above | about 92 (estimated) | `slice/find`, `slice/network`, `app/plane`, and the tests of `kernel/provenance`, `slice/import` and `slice/inquiry` | 7.6 KB leave, and some four readers of whole tables must be offered in their place. It gains little, and opens a way round every sight |
| An act above the record (annotations, restriction, cascade, expunging) | | | Refused in [`record.md`](record.md), "Why the writing can't be cut", and that still holds: each writes the bundle's rows, its history and its feed in one commit |
| The tables beneath, and the acts divided over them | not measured | nobody, if a front passes all on | The only cut that would divide the source. The writer of the rows would be given once, at startup, as the reader of versions is. Four or five jobs through the riskiest code there is; nothing asks for it today |

## What crosses, and who holds each fact

| From, to | Names |
|---|---|
| `kernel/record-declared`, to the forms | 15 types: `CascadeEvent`, `Change`, `Edge`, `EdgeKind`, `Finding`, `HeldFile`, `LargeFile`, `MechanicalOperation`, `RecordHold`, `ReleaseEntry`, `RestrictionEntry`, `StateName`, `UsesUnreadable`, `VersionKey`, `Writer` |
| the forms, to `kernel/record` | all 76, each passed on by name |
| upward | none. Comments of the forms name functions of the record, and the head says so once |

One direction: `kernel/record-declared`, then `kernel/record-forms`, then `kernel/record`. Nothing else takes from the forms directly, so no circle can come of it.

| Fact | Holder |
|---|---|
| whether a bundle is held, seen, in use, live, cited, restricted, deleted or purged; whether an act may be done | `kernel/record`, as today |
| what an act's request and answer hold, and what each code means | `kernel/record-forms` |
| what packages declare, and the codes `promote` alone refuses a write with | `kernel/record-declared`, as today |

**No act touches two pieces,** since the forms do nothing. Some comments that go down say how the record behaves, above all those of `Creation` (who sees a restricted bundle) and `RetirementCited`. They stay said once, where they are said today. Whoever changes such a behaviour changes that comment in the same pull request, and the head of `kernel/record` says so.

## What is still asked of the record, and its room

| Asked | Where it goes | Bytes |
|---|---|---|
| `n0bhe129h`: a member's reasons that the record itself keeps (of a move, a limit, an opening, a deletion; with the note of a re-evaluation, an annotation's text and its answer), cut as `cutEdgeNotes` cuts. `n8texng9k`, named in `fc-edge-notes.md` (in git), is the same need noted earlier; only the first is among the open notices | an item beside `cutEdgeNotes`, in `kernel/record`; what it is asked, and how the history tells of it, in the forms | 2.8 and 0.8, as written out |
| `n07n6945f` and `n41zqmz2g` | pull request 688, open: two comments and some code, no new item | 13 |
| waves 7 to 14, and the six packages | nothing: no contract on paper in [`contracts/`](contracts/) takes an item that the record doesn't have, and the pages in `port/owed/` ask for none | 0 |
| [`OWED.md`](../port/OWED.md): `documentOutside` for many documents at once | `kernel/passages`, with one item here, if anybody meets it as slow | about 0.9 |

The words of that item are a measure and no contract. Two things for whoever writes it: `ddrzt8` says that an annotation is never edited, so the canon must allow the cut before annotations are in it; and it is built only if Bob's answer to `q4qrhvshn` leaves something to cut. **It leaves nothing** (`q7mcpz6dz`, which took its place; item 769 (e)): a reason that begins with a web address is refused, as now.

## What users must do

**Nothing.** 53 packages and tools name an item of the record's own, tests counted, and 27 of them a form. Each goes on taking it from `@civicsmith/kernel-record`; no dependency is added.

- **The page of the pull request says so,** in one line under "Must act": `kernel/record` `*` -> none: every item is as it was, 76 of them passed on from `kernel/record-forms`. Without that line the merge would raise a notice for each user of each item moved.
- **`edge/words`** alone changes, and only two lists of its tests, by which each type with a code has words or a reason for having none: the record's 46 types there move to a heading of the new package. No word changes.
- **`kernel/record`'s own code** changes nothing: it takes its types from its own contract, which passes them on.
- **The canon:** one new entry in `hx5g53` for the package, and the sentence in `3va2xz` that names what is passed on.
- **The bill:** a changed file in `kernel/record` makes `ci` run the tests of everything above it once. That is the same for a change of one line, so the cut is best landed where that run is paid for already.

## When it is built

One job: the two contracts, the package's frame, the lists of `edge/words`. A blind reader then checks that every item stands in one contract word for word. It is moved, not written, and there is no code to follow it.

- **After pull request 688,** which changes `cutEdgeNotes`.
- **Best in one pull request with the mend of `n0bhe129h`,** if Bob wants those reasons cut: `ci` then runs once for both. The packages that call the new item (`intake/capture`, `intake/review`, `intake/withholding`, `slice/registers`) follow in their own job.
- **If they are not to be cut,** beside `six-pieces-2-owed`, which also waits for 688 and changes `kernel/authority` and `kernel/credentials`, beneath much the same packages.
- **It holds nothing up:** no wave needs it, and no branch now being written changes these contracts. Until it is done, nothing is added to `kernel/record` but what 688 brings.
- **Where it would be cut again:** `kernel/record` at 90, by the last row of the comparison, the tables beneath; the forms at 90, between what changes the record and what reads it. Both are far off.
- *Tests worth writing first:* none. The compiler tells a form that is missing, and the tests of the acts stand unchanged.

*For Bob:* he has agreed (`qdpvwq3f9`, item 770 (a)). The mend of `n0bhe129h` falls away, so the cut goes by itself. The canon has the new package as `2aj85f`. No member sees a difference.

## The full assignment

Every one of the 120 exported items of the record's own, by the section it stands in today, each in exactly one piece (by script). The 136 it passes on from `kernel/record-declared` stay passed on. Bytes.

| Section of today | Bytes | `kernel/record-forms` | `kernel/record` |
|---|---|---|---|
| the record kernel and a package's hold | 7,787 |  | 7,787 |
| edges | 301 | 301 |  |
| what a bundle holds, and the views read from it | 12,227 | 3,223 | 9,004 |
| focus | 1,097 |  | 1,097 |
| the one write path | 13,527 | 8,945 | 4,582 |
| state | 4,429 | 3,225 | 1,204 |
| gated deletion | 3,105 | 1,245 | 1,860 |
| expunging a bundle's history | 5,094 | 2,871 | 2,223 |
| annotations | 4,883 | 2,423 | 2,460 |
| withdrawing edges a machine made | 2,446 | 269 | 2,177 |
| cutting the notes of edges | 3,529 | 398 | 3,131 |
| restricting what is held | 3,318 | 1,979 | 1,339 |
| releasing a restriction | 1,918 | 907 | 1,011 |
| the cascade | 10,199 | 2,657 | 7,542 |
| the change feed | 2,443 |  | 2,443 |
| the projector | 5,615 | 2,708 | 2,907 |
| the audit | 1,998 | 543 | 1,455 |
| what `kernel/passages` asks of the record | 4,369 | 1,901 | 2,468 |
| **all** | 88,285 | 33,595 | 54,690 |

### `kernel/record-forms`

- *edges:* `DerivedEdge`
- *what a bundle holds, and the views read from it:* `BundleUnknown`, `FileUnknown`, `FileLarge`, `FileWithheld`, `FilesUndeclared`, `VersionCut`, `HeldBundle`, `HeldRow`, `IdUnknown`
- *the one write path:* `GivenFile`, `Creation`, `Replaying`, `Revising`, `Accreting`, `Migrating`, `Promotion`, `Promoted`, `DisjointDivergence`, `OverlappingDivergence`, `Divergence`, `Diverged`
- *state:* `StateChange`, `TransitionIllegal`, `TransitionUnauthored`, `ReasonMissing`, `RetirementCited`, `BaseStale`
- *gated deletion:* `Deletion`, `DeletionEntry`, `Deleted`
- *expunging a bundle's history:* `EveryVersion`, `HistoryExpunging`, `HistoryExpunged`, `ExpungingUnauthored`, `VersionUnknown`, `VersionLive`, `EditionsStand`
- *annotations:* `PendingAnnotation`, `AddressedAnnotation`, `AnnotationState`, `AnnotationResponse`, `Annotation`, `AnnotationEmpty`, `AnnotationHeld`, `AnnotationUnknown`, `AnnotationAddressed`, `ResponseMissing`
- *withdrawing edges a machine made:* `EdgesWithdrawn`
- *cutting the notes of edges:* `EdgeNotesCut`
- *restricting what is held:* `Restricting`, `RestrictionHeld`, `RestrictionNotAllowed`, `RestrictionCited`, `Restricted`
- *releasing a restriction:* `Release`, `ReleaseUnrestricted`, `ReleaseNotOwner`, `Released`
- *the cascade:* `ReevaluationFlag`, `Cascaded`, `CascadePosition`, `CascadeSetOff`, `CascadesUnsighted`, `CascadeUnknown`, `NotFlagged`
- *the projector:* `ProjectorPosition`, `BundleChanged`, `BundlePurged`, `RowsExpunged`, `Projected`, `VersionView`
- *the audit:* `AuditFinding`
- *what `kernel/passages` asks of the record:* `VersionRead`, `VersionReader`, `VersionReaderTaken`

### `kernel/record`

- *the record kernel and a package's hold:* `createRecord`, `RECORD_PACKAGE`, `RECORD_READINGS`, `recordRebuild`, `bindRecordPackage`
- *what a bundle holds, and the views read from it:* `readBundle`, `readFile`, `readOwnFile`, `bundleHistory`, `dependentsOf`, `heldAndVisible`, `purgedBundle`, `wholeRestriction`
- *focus:* `focusOf`
- *the one write path:* `INLINE_MAX`, `promote`, `judge`, `classifyDivergence`
- *state:* `changeState`
- *gated deletion:* `deleteBundle`
- *expunging a bundle's history:* `expungeHistory`
- *annotations:* `annotate`, `addressAnnotation`, `annotationsOf`
- *withdrawing edges a machine made:* `withdrawEdges`
- *cutting the notes of edges:* `cutEdgeNotes`
- *restricting what is held:* `restrictBundles`
- *releasing a restriction:* `releaseRestriction`
- *the cascade:* `cascade`, `cascadesSetOff`, `replayCascade`, `recordReevaluation`, `agedFlags`, `flagOn`
- *the change feed:* `changesAfter`, `positionShown`, `positionRead`
- *the projector:* `projectedChanges`, `projectedBundle`, `projectedVersion`
- *the audit:* `auditPage`
- *what `kernel/passages` asks of the record:* `openVersionReader`, `seenOutside`, `citedOutside`
