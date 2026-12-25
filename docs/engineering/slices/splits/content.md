# `slice/content` split (113.3 KB, `main`)

> **The contracts are in [`contracts/`](contracts/)** (571). `slice/assistant` takes no handle; `renditions` asks content a third thing, whether an observation is still held; `PlaceFinding` changes, so `slice/inquiry` changes with it; and `slice/standing` lands with the family, since it forgets an expunged observation in content's transaction: see [`w7-content-contracts.md`](../port/owed/w7-content-contracts.md).

**In short**
- Yes, into two: about 80 and 43 KB.
- `slice/content` keeps every piece, how far it can be trusted, and members' own accounts. `slice/renditions` takes what is made from a document and is never evidence: a picture of a part, a translation, and the copies that travel in a published case.
- The package's own notes draw this line already: "A copy, a picture and a translation are derived: none is a capture, content or evidence."
- One way only, no new slot. No act writes in both pieces.
- **Cost:** small. 5 packages change an import, in 8 files.
- **Weak point:** `slice/content` stays 5 KB over the 75 KB line, so it still needs two checkers.

## The pieces

| Piece | What it holds | Assigned + head, binding, new = KB | Source KB, about | Needs |
|---|---|---|---|---|
| `slice/content` | Pieces and their kept words, typings, attestations, what went stale; observations; whether a passage survives; what a leg may earn; search | 72.2 + 7.6 = **80** | 190 | nothing of the other |
| `slice/renditions` | Marks on photos; the copies made and their files; what a covered copy covers; the secret that seals an original; which archives may travel; pictures and translations, which it makes and doesn't keep | 33.7 + 8.8 = **43** | 95 | `content`: the handle, 7 types, and what is below |

"Assigned" is measured, the present binding of `content` with it. Heads are worked out from the names used. New: 1.2 KB in `content`, 5.2 in `renditions`, both guesses.

## What crosses

`renditions` takes from `content`: `Contents`, `PieceAsked`, `ContentUnknown`, `ProjectNotJoined`, `PlaceMalformed`, `PlaceOutside`, `PlaceFinding`, `UseLimit`; and calls `contentNamed` (the words to translate) and `observationsNamed` (whether an account may be seen). `content` takes nothing.

New promises of `content` (1.2 KB):
1. where a place lies in a document, or why it is no place there, for `pictureOf`;
2. whether a document is a register's kept file, and what limits its use. `slice/registers` goes on filling the one slot in `content`.

Each package gives capture its own forgetter and its own name among those that forget. `slice/assistant` fills the translator's slot in `renditions`.

## Acts that touch both pieces, and how each stays one act

| Act | Writes in | How it stays one |
|---|---|---|
| A document is expunged | both | capture opens the transaction and calls each package's forgetter in it, as it does for every package today |
| `markPhoto`, `withdrawMark` | `renditions` alone | one package |
| `carry`, `coverDocument`, `originalSeal` | `renditions` alone | one package |
| A new reading makes a piece stale | `content` alone | the copies rest on the file, never on its text |
| `expungeObservation` | `content` alone | an observation has no copy, mark or seal |

`content-copies`, today's one consumer, goes over whole: all it does is make and clear copies. `content` then has none.

## Facts with one holder

- `content`: which pieces are held; what a piece says; whether it stands, is stale, attested or withdrawn; what it may earn; who gave an account.
- `renditions`: what is marked on a photo; which copy stands; what a copy covers; what seals an original; whether an archive may travel.
- What each case decided to cover is still `slice/case-preparation`'s (`slice/case-evidence` in its split), given to `carry` as today.

## Who uses it, and which piece each will use

By script, over the imports on `main` (20 packages, 44 files of source, 26 of tests; 6 and 2 change). Of these change:

- `slice/case-preparation`: 6 types and the calls for copies, from `renditions`; it keeps `content` for pieces;
- `slice/assistant`: `Translator`, from `renditions` alone;
- `app/plane`: starts both; `pictureOf` and `readCopy` from `renditions`;
- `edge/words`: its file of codes becomes two;
- `ui/document`: marks on photos and translation, from `renditions`;
- on the docket's branches also `slice/docket` and `slice/docket-signing` (`carry`, `carriageLapsed`, `originalSeal`, `readCopy`).

Unchanged: `slice/inquiry`, `find`, `contradiction`, `registers`, `steps`, `understanding`, `determinations`, `projects`, `filings`, `standing`, `import`, `case-drafts`, `ui/intake`, `ui/settings`.

**Cuts looked at**

| Cut | Sizes | Verdict |
|---|---|---|
| Copies, pictures and translation (this one) | 80 / 43 | chosen |
| Copies alone | 87 / 35 | spares only `slice/assistant`; leaves `content` larger |
| Members' own accounts apart | about 100 / 21 | an account is one of the two things that hold pieces, asked in nearly every read; it would need a slot both ways |
| Attesting and typing apart | about 105 / 16 | they decide what a piece may claim, asked wherever one is shown |

If `content` must come under 75, the next to go is whether a passage survives into another copy (6.5 KB). It keeps no table. It would need two inner readings of `content` promised, so it isn't worth it while two checkers will do.

## Order of building

`slice/case-facts` (from `case-document.md`) or the present `slice/case-document`; then `content` with its two promises; then `renditions`. After the split `content` uses nothing of a case at all.

## What is not known

- **Tables that move.** Marks, copies, covers, archives and seals change owner. While no copy of Civicsmith holds real data that costs nothing. After, the rows must be handed over, since a package can't read another's tables; and a lost seal can't be drawn again. I didn't look for whether any copy holds data.
- The seam was checked by the imports of today's source files: `renditions`' files use of the others only the sight of a call, a piece's words, and where a place lies. `viewer.ts` (7 KB) is partly written twice.

## Questions for Bob

None. What members see stays the same.

---

# Every item, by piece

By script from the contract: 174 items, 174 assigned, none missing, none twice. Bytes count an item with its comments and canon lines. The head of today's contract (7,374 bytes) and its section headings (0) are written anew for each piece.

## `slice/content`: 118 items

| Part | Bytes |
|---|---|
| assigned (measured) | 72,157 |
| opening words (guess) | 2,100 |
| imported types, headings, bound implementations (worked out) | 4,319 |
| new: where a place lies in a document, for a picture (guess) | 700 |
| new: whether a document is a register's kept file, and the limit on its use (guess) | 500 |
| **total** | **79,776** |

- **binding** (whole, 6,837): `CONTENT_PACKAGE`, `CONTENT_READINGS`, `Contents`, `ContentStart`, `RegistrationRefused`, `startContent`, `CONTENT_PAGE_MAX`, `ContentPage`, `contentRebuild`
- **where a passage is** (whole, 3,135): `HoldsContent`, `PlaceMalformed`, `PlaceOutside`, `PlaceWithoutText`, `PlaceRefused`, `PlaceFinding`, `NotCitableNow`, `PieceNamed`, `PieceAsked`, `ContentUnknown`
- **the rows of a public register** (whole, 2,789): `UseLimit`, `RowPlaces`, `RowPlacesRegistered`, `registerRowPlaces`
- **a piece of content** (whole, 11,317): `MadeBy`, `NoChainApplies`, `ContentCap`, `ContentStanding`, `BoundUntold`, `Withdrawn`, `ContentShown`, `WordsAbsent`, `KEPT_WORDS_MAX`, `WordStretch`, `ContentWords`, `readContent`, `contentOfDocument`
- **marking a passage** (whole, 2,607): `QuoteAbsent`, `QuoteMissing`, `markCitable`, `proposeCitable`
- **typing what a part says** (whole, 3,352): `TYPING_MAX`, `TypingMalformed`, `typePart`, `TypingShown`, `typingsOf`
- **attesting a text against the page** (whole, 5,192): `AttestationId`, `AttestationShown`, `OwnTyping`, `NothingToAttest`, `WordsChanged`, `ContentStale`, `AttestedAlready`, `AttestingOver`, `attestText`, `AttestationUnknown`, `AttestationWithdrawn`, `withdrawAttestation`
- **reading a passage in a member's language** (1 of 13, 169): `ProjectNotJoined`
- **whether a passage survives into another reading or a newer copy** (whole, 6,509): `SurvivalUntold`, `SIMILAR_AT`, `Survival`, `Affected`, `affectedBy`, `NEWER_COMPARED_MAX`, `NewerCopies`, `newerCopiesOf`, `survivesIn`
- **a member's own account** (whole, 12,990): `OBSERVATION_ID`, `ObservationId`, `OBSERVATION`, `OBSERVATION_MAX`, `Relays`, `ObservationStated`, `AccountMalformed`, `ObservedAtUnreadable`, `ObservedAtAhead`, `ObservationShown`, `recordObservation`, `ObservationUnknown`, `readObservation`, `observationsNamed`, `myObservations`, `NotTheAuthor`, `NotAnOwner`, `OpenAlready`, `WithdrawnAlready`, `openObservation`, `withdrawObservation`, `ObservationExpunged`, `DemandKindUnlisted`, `expungeObservation`, `ExpungedPosition`, `observationsExpungedUnderHold`, `memberAccounts`
- **for the packages that cite** (whole, 9,707): `Content`, `ObservationWithdrawn`, `cite`, `contentNamed`, `Earned`, `earnedBy`, `PortionEarns`, `ConnectionUnknown`, `portionEarns`, `StalePosition`, `staleAfter`
- **for a search of content itself** (whole, 5,391): `CitedReader`, `CitedReaderRegistered`, `registerCited`, `ContentSought`, `WordsAround`, `AROUND_MAX`, `ContentFound`, `CitedUnreadable`, `contentWhere`, `ObservationText`, `observationText`
- **for the kernel, and for removal** (whole, 2,162): `passageReader`, `forgetContent`

## `slice/renditions`: 56 items

| Part | Bytes |
|---|---|
| assigned (measured) | 33,725 |
| opening words (guess) | 1,500 |
| imported types, headings, bound implementations (worked out) | 2,157 |
| new: its own binding: declaration, readings, handle, start, consumer, slot (guess) | 4,500 |
| new: forgetting a document (guess) | 700 |
| **total** | **42,582** |

- **a part as a picture** (whole, 2,538): `NotPictured`, `PictureShown`, `PictureUnmade`, `pictureOf`
- **reading a passage in a member's language** (12 of 13, 4,682): `TranslationAsk`, `Translator`, `TranslatorRegistered`, `registerTranslator`, `NoTranslator`, `LanguageMalformed`, `TRANSLATED_MAX`, `TranslationOver`, `WordsNotKept`, `NothingToTranslate`, `Translated`, `translateContent`
- **photos: what a published copy covers** (whole, 7,978): `AreaShows`, `MarkedArea`, `MarkId`, `PhotoMark`, `MARK_AREAS_MAX`, `PhotoShown`, `PhotoCopyStands`, `PhotoCopy`, `CopyUnmade`, `NotAPhoto`, `AreaMalformed`, `StaffReasonMissing`, `photoMarks`, `markPhoto`, `MarkUnknown`, `MarkWithdrawn`, `withdrawMark`
- **how a document travels in a published case** (whole, 8,954): `ContainerCarried`, `Carried`, `howItTravels`, `carry`, `CarriageStated`, `carriageLapsed`, `CopyUnknown`, `readCopy`
- **what of a person stands in a document** (whole, 9,573): `PrintedDetail`, `PrintedDetails`, `NotLookedThrough`, `printedDetails`, `ToCover`, `CoveredCopy`, `CoverUnmade`, `CoverRefused`, `coverDocument`, `coveredText`, `tellsCovered`, `OriginalSeal`, `originalSeal`, `NeverSealed`, `originalShown`

