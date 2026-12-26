# Splitting `slice/import`

> **`import-keeping` has landed (811), with its contract; what is still to come of the others is in [`contracts/`](contracts/)** (605), and they hold where this drawing says otherwise. The edition as it is held is a fourth piece beneath, `slice/import-keeping`, since `slice/import` came to 109 KB: what this page gives to `slice/import` of files, keeping, checking, keys and moves is there, and `slice/import` keeps acceptances, flags, the history, the feeds, and the reads that show them: see [`w9-import-contracts.md`](../port/owed/w9-import-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** The slot of `import-lens` is filled by `slice/project-stances`, not by `slice/projects`. `import` reads editions from `slice/publication`, and `import-arrivals` entries from `slice/public-docket`.

**In short.** Yes, into three. It was judged to have no seam because the edition held touches every section. That is so, but nearly everything touches it in one direction. `slice/import` keeps the edition, its check, its acceptances and flags: about 80 KB. `slice/import-arrivals`, above it, does all that asks a publisher or takes files, and the docket: about 48 KB. `slice/import-lens`, also above, sets a case under this team's lens: about 26 KB. Today 127 KB.

**Worst cost.** Bringing a case in ends with one write in `slice/import` that takes the edition and names its files. The files are put in the store before that, by the upper package, through six or so new promises of the lower one.

**Its users hardly feel it:** 4 files change an import. `slice/import` stays at about 80, so its workflow still needs two checkers.

## The pieces

| Piece | Holds | Contract, KB: assigned + head and new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/import` | each case and edition, its files, its check, findings and gaps; the publisher's moves and keys; acceptances, flags, history; documents filed with capture | 66.2 + 14.3 = **80** | 265 | two small slots |
| `slice/import-arrivals` | cases being brought in, files being sent; watches of a docket, its entries, its readings; every item members are told | 37.1 + 10.9 = **48** | 163 | `import` |
| `slice/import-lens` | statements applied, reruns, findings paired with own questions | 16.7 + 9.4 = **26** | 49 | `import`; the slot that `slice/project-stances` will fill |

All three live in the meaning scope, so one transaction can span them. The source shows the seam already: `keeping.ts` has one `keepEdition` that takes a whole edition as a value, and `docket.ts` hands `moves.ts` what an entry does. `weighing.ts` and `rerunning.ts` only read the edition.

**Is a smaller number possible?** Two, by putting the lens into the arrivals (about 66 KB). They share no fact, so I would not. Leaving either of them inside `slice/import` gives about 98 KB (the lens left in) or 111 (the arrivals left in). The first is under the limit with no room for a change.

## What crosses

**`import` to `arrivals`:** 16 names (refusals, ids, pages, how a key stands). New promises, about 6 KB:
- `keepEdition(tx, …)` and `addToEdition(tx, …)`: refuse, or keep the whole in one write.
- putting, reading and letting go a file of a case under its digest, with a mark that keeps it until an edition names it. One file store, one holder.
- `keepKeys`, `keepSaid`, `keyStands(case, key)`: how a key stands is worked out below, for entries and moves alike.
- `recordMove(tx, …)`, `forgetMove(tx, …)`: what the publisher did, whether an entry or a newer signed text showed it.
- `checkAnew(tx, …)`, and how a check came out, from which a bringing says it is done.

**`import` to `lens`:** 14 names, no new promise but the document and the check it already answers.

**Slots declared in `import`:** what else is written on this edition (filled by the lens); is this case watched (filled by the arrivals, for the lists' `watched`).

**No cycle.** Both upper packages need `import`; neither needs the other. An item can only offer an act its package can name, so the item on an acceptance, which offers `importFromAddress`, moves up with the rest, and reads what stands raised from below.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Keeping an edition whose files have come | the arrivals' transaction: `keepEdition` below, and the bringing's own row beside it |
| Reading a docket: entries, and the moves drawn from them | the arrivals' transaction; the moves, the feed and the cascade through `recordMove` |
| A check ends, and its bringing is done | one write, below. The bringing reads the outcome; it keeps no copy |
| Expunging an edition | `import`'s transaction; the slot removes applied statements' words in it. What is being brought in is untouched |
| Expunging a docket's entry | the arrivals' own act; it calls `forgetMove` in its transaction |
| New keys read, by which old entries stand otherwise | worked out as they are read, not written on each entry as today |

`expungeImported` takes six kinds of place today. Four stay; a docket's entry and an applied statement become each package's own act. So the holds read three feeds in place of one. Members see the same.

## Facts with one holder

**`import`:** which editions are held and where one goes (`BringInto`); a file's bytes; whose the edition is shown to be; how a key stands; what the publisher did; what a finding lacks; whether an acceptance is in force; who sees a flag. **`arrivals`:** how far a bringing in is; what a docket was read to say; who watches. **`lens`:** what a side applied; what is paired.

## Who uses it

| User | Then |
|---|---|
| `slice/case-preparation`, `slice/determinations`, `slice/filings`, `slice/understanding` | `import`, unchanged |
| `slice/project-stances` | `ProjectsReader`, `registerProjects` from `import-lens`: `importReader`, which answers them, stands there in `projects.md` |
| `slice/inquiry`, `intake/capture` (given readers at the root) | `import`, unchanged |
| `app/plane` | three packages started, two slots filled |
| `edge/words` | 13 names in 1 file; its generated code list becomes three |
| screens | none is built on it yet |

10 files use the package; 4 change.

## Which cut disturbs fewest

Taking out the lens: 2 files outside the root and the words. Taking out the arrivals: none. Taking out acceptances and flags was looked at and left: every list of findings shows them, `EditionSeen` is made of them, and a later check suspends an acceptance in its own commit.

## Order, and what is not known

**Order:** `import` first, then the other two in any order.

**Not known**
- Whether the store lets a table's rows move from one package to another on a team's copy that has rows. If a team's copy already has rows, a migration is needed; I did not look whether one does.
- Whether a file store may be used by an upper package only through the lower one without slowing a large archive. The bytes pass through one more call and are not copied.
- The canon has one entry (`vesff0`); two would be added and its keys divided.

**For Bob:** nothing.

## Full assignment

Bytes, comments and citations included. Checked by script: 190 items, none missing, none doubled. With the present head and headings (6870 bytes) they add up to the file, 126831 bytes.

**What is added to each piece, KB (estimates):**

- `import`: opening words 1.1, imports 3.0, keeping an edition and adding files to it 1.6, files put, read back and let go 1.8, keys and what the page said, kept; how a key stands 1.4, a move recorded, and its words forgotten 1.2, checking anew, and how a check came out 0.8, a line of history for another package 0.4, what stands raised, for the item 0.6, slot: what else is written on an edition 0.7, slot: is it watched 0.5, its own two consumers 1.2
- `import-arrivals`: opening words 1.0, imports 2.3, binding 4.9, expunging a docket entry, and its feed for the holds 2.2, handing a check on 0.5
- `import-lens`: opening words 1.0, imports 1.6, binding 4.9, expunging an applied statement's reason, and its feed 1.9

### `slice/import`: 103 items, 66170 bytes assigned, about 80 KB in all

- binding (6232): `IMPORT_PACKAGE` 832, `IMPORT_READINGS` 274, `IMPORT_ID` 606, `ImportId` 65, `IMPORTED_EDITION_ID` 726, `ImportedEditionId` 77, `Importing` 144, `ImportStart` 1532, `RegistrationRefused` 166, `startImport` 1810
- shared by the ops (5822): `ImportUnknown` 83, `EditionNotHeld` 185, `EditionExpunged` 287, `EditionRefused` 134, `ImportedFindingUnknown` 165, `NotYetChecked` 280, `EditionMoved` 457, `TextMalformed` 130, `WordsExpunged` 292, `Words` 116, `PositionMalformed` 101, `IMPORT_PAGE_MAX` 328, `ImportPage` 204, `IMPORT_LIMITS` 1166, `ImportedRef` 241, `ImportedAsked` 136, `ImportedFindingId` 445, `FindingAsked` 147, `ImportedFindingRef` 423, `EditionSeen` 502
- bringing a case in (688): `NotAPublicPage` 116, `NotPublishedThere` 121, `WithheldThere` 220, `FileOverLimit` 231
- what is held (22531): `PublisherSays` 836, `KeysUncompared` 256, `AddressOfTheCase` 297, `SignatureNotHeld` 210, `PublisherShown` 828, `FindingMark` 338, `MarkCounts` 286, `PublisherStanding` 1541, `EditionListed` 1052, `EditionGone` 273, `ImportedCase` 1215, `importedCases` 445, `importedCase` 188, `importedEditions` 472, `NotCome` 737, `CheckList` 185, `CheckItem` 381, `EditionShown` 1973, `importedEdition` 412, `importedCheck` 508, `Caveat` 1340, `PartLacking` 455, `GapKey` 316, `Gap` 407, `ImportedFinding` 1835, `importedFindings` 476, `importedGaps` 606, `ImportedCalculation` 537, `importedCalculations` 462, `ImportedMaterial` 1087, `importedMaterials` 880, `FiledAlready` 111, `fileMaterials` 757, `TextLost` 130, `importedDocument` 699
- accepting (9170): `AcceptanceId` 142, `GapStated` 345, `Acceptance` 2435, `DidNotRecreate` 260, `GapsUnstated` 313, `OnlyBeneath` 339, `NothingAccepted` 204, `LeftOut` 234, `AcceptanceGiven` 696, `acceptImported` 1935, `NotAccepted` 125, `withdrawAcceptance` 1105, `NothingRaised` 139, `keepAcceptance` 898
- flagging an issue (4815): `FlagId` 69, `Flag` 1450, `flagImported` 871, `FlagNotOpen` 97, `clearFlag` 489, `ImportAct` 1189, `importHistory` 650
- watching the publisher's docket (3441): `EntryKey` 1004, `PublisherMove` 2437
- removing what may not be held (5508): `ExpungedPlace` 1813, `NothingThere` 224, `expungeImported` 2299, `ImportFeedPosition` 142, `importsExpungedUnderHold` 1030
- for the packages below and above (7963): `acceptedFindings` 971, `AcceptedWorkFacts` 2235, `acceptedWork` 828, `ImportChange` 1486, `importChangesAfter` 1936, `importsResting` 507

### `slice/import-arrivals`: 55 items, 37096 bytes assigned, about 48 KB in all

- binding (3914): `BRINGING_ID` 261, `BringingId` 65, `DOCKET_WATCH_ID` 275, `DocketWatchId` 70, `ImportConsumer` 3243
- bringing a case in (17016): `BringInto` 1148, `BringingFor` 683, `FilesOverLimit` 170, `BringingFailure` 3458, `BringingWaits` 668, `FileGiven` 257, `Bringing` 1815, `BringingUnknown` 84, `BringingStanding` 135, `NoCaseThere` 130, `importFromAddress` 2279, `openBringing` 1007, `addFile` 617, `PieceMalformed` 106, `putPiece` 510, `FilesIncomplete` 78, `finishFiles` 530, `DocumentNotWanted` 346, `completeWith` 909, `bringings` 366, `takeUpBringing` 551, `stopBringing` 335, `checkAgain` 834
- watching the publisher's docket (9243): `EntryFault` 1073, `EntrySeen` 1554, `DocketUnread` 789, `DocketRead` 742, `DocketWatch` 1364, `PublisherUnknown` 143, `watchDocket` 1252, `NotWatching` 128, `stopWatching` 519, `readDocketNow` 686, `docketWatch` 261, `docketSeen` 732
- for the packages below and above (737): `importsStandingBehind` 456, `armImports` 281
- what members are told (6186): `BringingEndedCode` 636, `BringingPausedCode` 157, `DocketEntryCode` 397, `AcceptanceRaisedCode` 613, `WatchPausedCode` 157, `DocketUnreadCode` 516, `BRINGING_ENDED` 255, `BRINGING_PAUSED` 499, `DOCKET_ENTRY` 599, `ACCEPTANCE_RAISED` 1123, `DOCKET_WATCH_PAUSED` 352, `DOCKET_UNREAD` 564, `IMPORT_ITEMS` 318

### `slice/import-lens`: 32 items, 16695 bytes assigned, about 26 KB in all

- binding (845): `RERUN_ID` 286, `RerunId` 57, `SubjectNamer` 502
- against this team's own bar, and under another lens (6880): `Under` 477, `OwnBar` 324, `ApplicationId` 98, `AppliedHere` 898, `Weighed` 1561, `OwnLensUnreadable` 203, `weighImported` 1052, `StatementNotHeld` 157, `LegNotThere` 79, `applyOwnStatement` 1271, `ApplicationUnknown` 238, `takeOffStatement` 522
- redoing the work under one's own lens (7124): `Rerun` 477, `RerunDeclared` 110, `RerunUnknown` 204, `RerunEnded` 69, `startRerun` 818, `endRerun` 314, `QuestionNotDrawn` 134, `pairFinding` 872, `LensesCompared` 611, `Paired` 1191, `RerunFinding` 605, `readRerun` 1132, `reruns` 587
- the slot a higher package fills (1846): `OwnReading` 536, `ProjectsReader` 801, `ProjectsRegistered` 95, `registerProjects` 414
