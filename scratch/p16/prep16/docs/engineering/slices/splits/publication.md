# `slice/publication` split (126.3 KB, branch `claude/p11-docket`)

> **The contracts are in [`contracts/`](contracts/)**, and they hold where this drawing says otherwise: `public-docket` is 87 KB (90 bound to its code) and `publication` 82 (85), so each takes two checkers. `CaptureReader` and `anyFindingWithheld` stand in `public-docket`, whose facts they are; `publication` passes nothing on; which deletions wait is `publication`'s own, told by the slot. The users are brought into step by one chain of three jobs for this family, `analysis` and `sources` together, since six of the nine worlds stand in all three lists ([`ORDER.md`](ORDER.md), wave 5); the first is done: see [`w5-starts.md`](../port/owed/w5-starts.md). A second landing follows the code: see [`w5-publication-contracts.md`](../port/owed/w5-publication-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** `slice/public-docket` counted again: the slot is about eight answers and what is offered to `publication` about seven, some 13 KB with their usual length and not 6.5. That gives about **72 KB**, still under 75. It is cut from 401's code after `intake/capture`, and before the docket's pieces, not after them (`ORDER.md`): they then meet the new names once.
>
> **401's commit 4a843341 goes to `main` ahead of the split** (item 533; under way on 24 December, no pull request yet): `EntryCapture` gains `sealed` and `copy`, with the new `EntryCopy` and `CapturedAsSent`. This drawing was measured on a branch that has them, so its items and sizes stand: all three are in `public-docket`. On `main` the contract is 113.8 KB, and about 115.8 with that commit; the rest of the 126.3 is 401's.

**In short**
- Yes, into two: about 76 and 65 KB. It is the hardest cut of the four.
- `slice/publication` keeps the published editions, their files and every read of them. `slice/public-docket` takes the docket's entries and all that an entry does: withdraw, order, end an order, delete.
- The two ask each other today. The docket goes below, since every read of an edition asks what withholds it. It asks upward by one slot.
- **Cost for users:** 9 packages change an import, in 42 files; `slice/docket-signing` most.
- **Worst cost:** what a court order reaches is found by one function that reads editions and entries together. That becomes a question and an answer between two packages, inside one commit. A mistake there shows what a court has ordered withheld.

## The pieces

| Piece | What it holds | Assigned + head, binding, new = KB | Source KB, about | Needs |
|---|---|---|---|---|
| `slice/public-docket` | Each entry and its text; the format of an entry; the stamps an entry puts; what each order withholds and when that ended; which documents an order names; what was unlawful to hold and what was let in again | 50.6 + 14.2 = **65** | 90 | one slot, filled by the other |
| `slice/publication` | Each edition, its signatures and findings; the case file and its archives; every published file; links; what each edition names and rests on; the destruction of what was deleted; the feed of what moved | 68.9 + 7.2 = **76** | 215 | `public-docket`: 26 types, and the promises below |

"Assigned" is measured, the present binding of `publication` with it. Heads are worked out from the names used. New: 10.9 KB in `public-docket` and 0.3 in `publication`, guesses. The first is the largest guess in these four drawings.

## What crosses

**Down.** `publication` takes the refusals both share (`SignatureRefused`, `KeyNotAccepted`, `SignerNotOwner`, `TeamDiffers`, `MaterialUnderOrder`, `MaterialUnlawful`, `WordsUnderOrder`, `FileBeingDestroyed`, `FileNotCarried`, `RefusalDetail`), the references (`EditionRef`, `EntryRef`, `OrderRef`), `EditionStanding`, `Withholding`, `ClearedEntry` and the like. New promises of `public-docket` (3.4 KB): how an edition stands and what is withheld of it; the order over some files or words; which entry carries a file, and its text; which deletions still wait to be carried out; the keys that signed entries.

**Up, by the one slot** (3.5 KB), filled by `publication` at startup:
1. of a case: its project, its newest edition, when each was published, what an edition says changed;
2. what some parts of an order reach in the editions: fields, files, words, documents;
3. which documents an edition or a file states, a deleted edition's too; whether an edition has a file;
4. whether the store holds a file, and whether it is being destroyed;
5. in the entry's own commit: write the moves, and forget a deleted edition's words.

**Names that stay.** `publication` goes on naming `EditionRef`, `EntryRef`, `OrderRef`, `EditionUnknown`, `CaseUnknown`, `EditionDeleted`, `PublishedPosition` and `PublishedPage`, as it does `OrderRef` today, which is `slice/case-document`'s. So nine of its 19 users notice nothing in their code, and `inquiry`, `case-drafts` and `network` next to nothing.

## Acts that touch both pieces, and how each stays one act

Both live in the published scope, so one transaction can hold both, handed on through the contract. Nothing in either commit waits, as today.

| Act | How it stays one |
|---|---|
| `appendDocketEntry` | `public-docket` opens, judges again, writes the entry, stamps and holds; by the slot, `publication` writes the moves and forgets a deleted edition's words, in the same commit |
| A court order | the same; it asks what it reaches in the editions, adds the entries that state the same words or documents, and keeps the whole list itself |
| `publishEdition` | `publication` opens and writes alone; it asks `public-docket`, in the commit, whether an order or a deletion stands against it |
| `carryFile` and its like, for an entry | `publication` alone: it is the one holder of the published files, and asks which file the entry carries |
| `readyEntry` | `public-docket`, which asks by the slot whether the file is held, and asks the key itself |
| Destroying what was deleted | `publication` alone, after the commit; it asks which deletions wait |
| `letInAgain` | `public-docket` alone |

## Facts with one holder

- `public-docket`: which entry is the last; whether an edition is withdrawn or deleted, and by which entry; which order stands, over what; which documents an order names; which file was unlawful to hold.
- `publication`: whether an edition is published; what it says; which files are held, where each stands, and whether one is being destroyed; what moved, and in which order.
- What an edition may show is still judged in one place, `publication`, which asks what is withheld. `readPublishedFile` stays the one way bytes leave.

## Who uses it, and which piece each will use

By script, over the imports on `claude/p11-docket-signing` (19 packages, 64 files of source, 25 of tests; 30 and 12 change):

| User | Source files that change | From `public-docket` |
|---|---|---|
| `slice/docket-signing` | 11 of 15 | placing: 33 names |
| `slice/docket` | 5 of 5 | the entry's forms, `docketOf`, `orderOver`, `unlawfulOver` |
| `slice/public-read` | 5 of 11 | reading the docket, stamps, the entry's format |
| `slice/import` | 5 of 8 | reading another team's entries |
| `slice/inquiry` | 1 of 5 | `Withholding` |
| `slice/case-signing` | its contract | 4 refusals |
| `edge/words` | its file of codes becomes two | |
| `slice/case-drafts`, `slice/network` | none; one test file each | |

Unchanged: `action`, `case-preparation`, `contradiction`, `determinations`, `filings`, `projects`, `restore`, `steps`, `understanding`. `app/plane` starts both and exports both.

**Cuts looked at**

| Cut | Sizes | Verdict |
|---|---|---|
| The docket below, by one slot (this one) | 76 / 65 | chosen |
| Only the format of an entry apart, pure | about 105 / 24 | disturbs least, but doesn't come under 100 |
| The docket above, writing its stamps down | about 94 / 46 | no slot, but `publication` stays near 100 and has to know what an order is |
| Files and case files apart | about 116 / 18 | what may be served is judged by the orders, so little can go |

## Order of building

The pieces of `slice/case-document` (or the package as it is); then `public-docket` with its slot; then `publication`. Neither is of use without the other, so both land before any user moves. The docket's two packages are written anew after it, against the new names (item 530). The drawing in `docket.md` leaves one fact to be moved here at this split, which entry ended a grant of standing: it goes to `public-docket`, with a read for it (`grantEnded` then goes).

## What is not known

- **Whether the slot is as small as drawn.** The order's reach (`orders.ts`, 24 KB) and the judging of an entry (`judge.ts`, 27 KB) read both sides row by row. I read the beginning of the first, and the judging and placing of an entry whole. Before this is built, the slot should be written out in full, on paper: if it passes about 14 KB, `public-docket` passes 75.
- **Tables that move** (entries, stamps, holds, ends, reach, unlawful, let in): free while no copy of Civicsmith holds real data; after that the rows must be handed over, and they are the ones nothing may ever change. I didn't look for whether any does.
- One text may be both an entry's and a published file's by digest; each piece keeps its own texts.

## Questions for Bob

None. What members and the public see stays the same.

---

# Every item, by piece

By script from the contract: 165 items, 165 assigned, none missing, none twice. Bytes count an item with its comments and canon lines. The head of today's contract (6,803 bytes) and its section headings (0) are written anew for each piece.

## `slice/public-docket`: 70 items

| Part | Bytes |
|---|---|
| assigned (measured) | 50,550 |
| opening words (guess) | 2,000 |
| imported types, headings, bound implementations (worked out) | 1,337 |
| new: its own binding: declaration, readings, handle, start (guess) | 4,000 |
| new: the one slot, filled by `slice/publication` (guess) | 3,500 |
| new: answers for `slice/publication`: how an edition stands, what is withheld, which entry carries a file, which copies are to go (guess) | 3,000 |
| new: reading a position that came from outside (guess) | 400 |
| **total** | **64,787** |

- **naming an edition** (7 of 9, 2,075): `EditionRef`, `EditionUnknown`, `CaseUnknown`, `PublishedPosition`, `EditionDeleted`, `PositionUnknown`, `PublishedPage`
- **signatures** (whole, 2,201): `SignatureRefused`, `SignatureWhy`, `KeyNotAccepted`, `SignerNotOwner`, `TeamDiffers`, `Delivered`
- **an edition, cleared** (5 of 15, 2,360): `MaterialUnderOrder`, `MaterialUnlawful`, `WordsUnderOrder`, `FileBeingDestroyed`, `RefusalDetail`
- **ready to commit** (3 of 5, 1,035): `FileNotCarried`, `ReadyEntry`, `readyEntry`
- **the docket's entries** (whole, 21,695): `DocketFormat`, `DOCKET_FORMAT`, `DOCKET_ENTRY_MAX`, `EntryFrom`, `EntryCopy`, `EntryCapture`, `CapturedAsSent`, `EntryDay`, `OrderedPart`, `OrderEffect`, `CourtOrder`, `DeletionGround`, `EntryBody`, `DocketEntry`, `writeDocketEntry`, `EntryMalformed`, `readDocketEntry`, `nextDocketEntry`
- **placing an entry in public** (whole, 13,084): `SignedEntry`, `VerifiedEntry`, `verifyDocketEntry`, `EntryStale`, `EntryMisdated`, `QuoteDiffers`, `AlreadyDeleted`, `AlreadyWithdrawn`, `EntryUnknown`, `EntryFinal`, `OrderUnmatched`, `CauseUnknown`, `EntryRefusal`, `ClearedEntry`, `EntryFacts`, `clearEntry`, `OtherForm`, `EntryForeseen`, `foreseeEntry`, `appendDocketEntry`, `letInAgain`
- **what a court order withholds** (7 of 9, 5,624): `OrderRef`, `EntryRef`, `orderOver`, `unlawfulOver`, `Withholding`, `Stamp`, `EditionStanding`
- **reading the docket** (whole, 2,476): `PublishedEntry`, `docketEntryAt`, `docketOf`

## `slice/publication`: 95 items

| Part | Bytes |
|---|---|
| assigned (measured) | 68,942 |
| opening words (guess) | 3,000 |
| imported types, headings, bound implementations (worked out) | 3,881 |
| new: filling the slot (guess) | 300 |
| **total** | **76,123** |

- **starting** (whole, 6,522): `CASE_KIND`, `PUBLICATION_PACKAGE`, `PUBLICATION_READINGS`, `DisplayNameReader`, `PublicationStart`, `Publication`, `publicationRebuild`, `RegistrationRefused`, `startPublication`
- **naming an edition** (2 of 9, 1,269): `PublishedList`, `readPosition`
- **before a case is prepared** (whole, 3,601): `drawCaseId`, `NextEdition`, `nextEdition`, `findingEdition`
- **an edition, verified** (whole, 4,755): `SignedEdition`, `VerifiedEdition`, `FindingUnsigned`, `EvidenceUnsigned`, `CaseChecksFailed`, `verifyEdition`
- **an edition, cleared** (10 of 15, 3,919): `SignedAct`, `EditionHeld`, `EditionStale`, `CaseNotDrawn`, `CaseOtherProject`, `FindingEditionDiffers`, `SigningMisdated`, `EditionRefusal`, `ClearedEdition`, `clearEdition`
- **the files that cross** (whole, 6,558): `OwedFile`, `filesOwed`, `FileNotNamed`, `carryFile`, `beginCarrying`, `carryPart`, `finishCarrying`, `abandonCarrying`, `CarriedDropped`, `dropCarried`
- **ready to commit** (2 of 5, 1,363): `ReadyEdition`, `readyEdition`
- **publishing** (whole, 3,273): `PublishedReceipt`, `publishEdition`, `armCaseFiles`
- **a reference that becomes a link** (whole, 4,110): `LinkAs`, `PublishedLink`, `WithheldLink`, `LinkToDeleted`, `FindingUnknown`, `LinkUnstated`, `LinkUnpublished`, `linkPublished`
- **what a court order withholds** (2 of 9, 1,373): `Stands`, `whereStands`
- **reading an edition** (whole, 9,231): `ShownDocument`, `PublishedEdition`, `publishedEdition`, `PartSignature`, `signaturesOf`, `signingKeys`, `editionAsSigned`, `PublishedCase`, `publishedCases`, `editionsOf`, `hasPublished`, `isPublished`
- **findings** (whole, 3,934): `FindingPublished`, `findingAt`, `editionsOfFinding`, `anyFindingWithheld`
- **what the published record rests on** (whole, 4,316): `Naming`, `editionsNaming`, `CaptureReader`, `casesResting`, `RestingDocument`, `restingDocuments`
- **files, by digest** (whole, 7,427): `FileUnknown`, `FileWithheld`, `FileDeleted`, `FileLost`, `FilePlace`, `placesCarrying`, `destroyedAt`, `whereIs`, `publishedFileSize`, `readPublishedFile`
- **the case file** (whole, 3,063): `CASE_PART_BYTES`, `CaseArchives`, `CaseFile`, `caseFileOf`
- **what moved** (whole, 4,228): `Move`, `movesAfter`, `publishedRemovedUnderHold`

