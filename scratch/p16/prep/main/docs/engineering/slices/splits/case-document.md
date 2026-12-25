# `slice/case-document` split (200.8 KB, `main`)

**In short**
- Yes, into three: about 73, 74 and 61 KB. Two can't do it: with their heads they would come to more than 200 KB together.
- `slice/case-facts` says what a finding rests on. `slice/case-document` is the document, its words and its pages. `slice/case-judging` checks sentences, the case and the case file.
- One way only, no slot. The package keeps no tables, so no act and no stored data is in the way. All three stay pure, so the stranger's checker can still carry them.
- **Worst cost:** it has the most users of the four. 14 packages change an import, in 66 files; the open checker and `slice/publication` most.
- **The lasting cost:** a new field in a case is often one change in all three packages. That is within the five a maintenance job may change, but no longer in one.
- `case-facts` and `case-document` are within 3 KB of the 75 KB line, on estimates.

## The pieces

| Piece | What it holds | Assigned + head, binding, new = KB | Source KB, about | Needs |
|---|---|---|---|---|
| `slice/case-facts` | How a case states a member, a source, a day; its findings and their legs; each document, how it travels, its sealed fingerprint; each calculation and the bytes of its inputs; what was searched and done | 70.2 + 2.4 = **73** | 50 | nothing of the others |
| `slice/case-document` | The format's version; sentences and cites; determinations, outcomes, disclosures; the whole document; its fixed words; the page that is signed and read back; the finding's text; the grading facts; what each cite holds; the complete edition | 68.0 + 5.5 = **74** | 215 | `case-facts`: 35 types |
| `slice/case-judging` | The check of a sentence; the publication checks, both lists; the check of a passage in a text; which records a case names; the case file's paths and manifest | 58.8 + 2.4 = **61** | 155 | `case-document`: 8 types; `case-facts`: 2 |

"Assigned" is measured. Heads are worked out from the names used. "New" (2 KB, in `case-document`) is a guess.

## Why here

- The page, the edition and the words are one piece because `src/content.ts` (86 KB) writes both forms with the words of `src/words.ts` (55 KB). A line between them would make a contract of their inner parts.
- `caseEvidence` is with the page: it says what a cite holds in the page's own phrases (it uses eleven of them).
- The checks are above, since they ask for nearly everything and only the case file's checks and the checker ask them.
- `RecordCheck` stays beside `DocumentCheck`, though `slice/case-preparation` judges it: one version names the whole set.

## What crosses, and what must be newly promised

Types only, but for the functions here. `case-judging` calls `chainFacts`, `caseEvidence`, `writeFinding`, `lensFingerprint` and `calculationKey`, all promised today. Three things now shared inside `src/` must be promised by `case-document` (2 KB):
1. what a case lists, by key, and which fingerprints an order or a source withholds (`facts.ts`);
2. when a cure stands and when an act fell short (`determined.ts`);
3. the four levels, and the reading of a format's name and bounds.

Small helpers that know nothing of a case (`shape.ts`, `visible.ts`, the plain reading of a word in `stated.ts`) are copied, or go to a foundation. How a register's row is quoted (`extracts.ts`) goes to `case-facts`. The reading of figures and names (the rest of `stated.ts`) goes to `case-judging`.

`src/hour.ts` finds what would tell the hour, and today a new field that holds an instant doesn't compile until it is judged there. That guard must be kept across the line: `case-judging` lists the fields of `CaseDocument` by type, as `hour.ts` does now. Nothing is lost, but the failure shows in another package than the one changed.

## Acts that touch two pieces

None. Nothing is stored. One signature still covers one text, written by one function in one piece. No byte of any signed text changes.

## Facts with one holder

- `case-facts`: the sealed fingerprint; a picture's digest; the bytes and key of a calculation; the covered mark.
- `case-document`: the version of the format; the fixed words; the page; a finding's signed text; what a leg's grade is worked out from.
- `case-judging`: the list of checks and what each means; where a file stands in a case file; which records a case names.

## Who uses it, and which piece each will use

By script, over the imports on `main` (16 packages, 67 files of source and 29 of tests; 44 and 22 change):

| User | Source files that change | From |
|---|---|---|
| `tool/case-checker` | 12 of 16 | all three |
| `slice/publication` | 9 of 12 | all three (`public-docket` too, see `publication.md`) |
| `slice/import` | 6 of 10 | all three |
| `slice/content` | 4 of 4 | `case-facts` alone; after its own split only `slice/renditions` asks |
| `slice/public-read` | 4 of 5 | all three |
| `slice/docket` (`docket-signing` on its branch: 6 of 8) | 2 of 6 | all three |
| `slice/case-drafts` | 2 of 7 | all three |
| `slice/case-preparation` | its contract | all three |
| `slice/filings` | its contract | `case-facts`, `case-judging` |
| `slice/action`, `slice/plans` | their contracts | `case-facts` alone |
| `edge/words` | its one file of codes becomes three | all three |
| `slice/case-signing`, `slice/determinations` | none | `case-document`, as now |
| `slice/inquiry`, `slice/network` | none; one test file each | |

**A cut that disturbs fewer?** Every cut in three moves the evidence's types or the checks away from the name, and those are what users ask for. Keeping the name on the middle piece leaves the most asked-for names where they are (75 of the 95 importing files ask for something of it).

## Order, and how to do it in small jobs

`case-facts`, then `case-document`, then `case-judging`. Fourteen users are more than one job may change. So the old name first passes the moved names on, as `slice/registers` passes on two of another's; users then move, a few packages a job; the last job takes the passing on away.

## What is not known

- Whether `case-document` stays under 75. If not, two checkers, or `writeCompleteEdition`'s long description is shortened. There is no further clean cut in it short of parting the words from the page.
- The seams were checked by the imports between today's source files, and by reading parts of `evidence`, `finding`, `edition` and `content`. Not every function was traced.
- The most source stands behind the smallest promise: `case-document` has 215 KB of it, `src/content.ts` alone 86. A builder reads more there than the contract's size tells.

## Questions for Bob

None. What members and strangers see stays the same.

---

# Every item, by piece

By script from the contract: 182 items, 182 assigned, none missing, none twice. Bytes count an item with its comments and canon lines. The head of today's contract (3,810 bytes) and its section headings (0) are written anew for each piece.

## `slice/case-facts`: 92 items

| Part | Bytes |
|---|---|
| assigned (measured) | 70,174 |
| opening words (guess) | 1,200 |
| imported types, headings, bound implementations (worked out) | 1,181 |
| **total** | **72,555** |

- **when** (whole, 864): `CaseDay`, `CaseMoment`, `dayOf`
- **who, and what is withheld** (10 of 12, 5,777): `Credit`, `Recipient`, `NamedSource`, `WithheldSource`, `HowTheyKnow`, `RelayedSource`, `ShownGenuine`, `UnnamedSource`, `EntryRef`, `OrderRef`
- **the findings and what they rest on** (19 of 21, 13,807): `CitedPassage`, `CitedVersion`, `CitedEdition`, `AcceptedWork`, `StandardAccess`, `StandardBinding`, `CitedStandard`, `CitedOccurrence`, `CitedConnection`, `LegRests`, `CaseLegFacts`, `CaseLeg`, `CaseIndependence`, `DividedFrom`, `CaseFalsifier`, `OfficePart`, `AgainstOffice`, `ConcludedUnder`, `ChainFinding`
- **the evidence** (whole, 26,769): `CustodyHop`, `CustodyHopByDay`, `MemberAttestation`, `Attestation`, `ByDay`, `VouchedByDay`, `AttestationByDay`, `EarlierTimestamp`, `UseLimit`, `RegisterFile`, `RegisterExtract`, `HomeDetail`, `LeftVisible`, `LeftOutOfCopy`, `Travels`, `COVERED_MARK`, `OriginalSecret`, `sealedOriginal`, `sealedFingerprint`, `pixelsDigest`, `PixelsDigest`, `startPixelsDigest`, `ContentAuthor`, `ContentAuthorByDay`, `SelfAttested`, `ReleasedFromHold`, `Material`
- **the calculations** (whole, 17,580): `CalculationInput`, `WorkingCalendar`, `IdentifierReadings`, `CalculationSettings`, `CalculationOutput`, `CalculationStep`, `CalculationResults`, `writeCalculationInput`, `CalculationInputMalformed`, `readCalculationInput`, `calculationResults`, `calculationKey`, `evaluationOptions`, `CalculationTerms`, `CalculationKind`, `WorkbookMethodNote`, `WorkbookCheck`, `MoneyFactsGiven`, `AnyCalculation`, `RecipeCalculation`, `WorkbookBinding`, `WorkbookRecompute`, `WorkbookCalculation`, `CaseCalculation`
- **what was searched, what happened and what was done** (whole, 5,163): `SearchLevel`, `SearchOutcome`, `LevelSearched`, `Look`, `Searched`, `TimelineItem`, `OutwardAct`, `RiskTier`
- **the evidence's text** (1 of 9, 214): `ExtractedUnit`

## `slice/case-document`: 56 items

| Part | Bytes |
|---|---|
| assigned (measured) | 68,042 |
| opening words (guess) | 1,400 |
| imported types, headings, bound implementations (worked out) | 2,108 |
| new: what a case lists, by key, and what it withholds (`facts.ts`) (guess) | 900 |
| new: what a determination and a cure come to (`determined.ts`) (guess) | 600 |
| new: the levels and the format check, for judging (guess) | 500 |
| **total** | **73,550** |

- **the format** (whole, 2,048): `CaseFormat`, `CASE_FORMAT`, `ChecksVersion`, `CHECKS_VERSION`, `CASE_LIMITS`
- **who, and what is withheld** (2 of 12, 905): `WithheldByOrder`, `orderedWords`
- **sentences** (4 of 9, 3,814): `Cite`, `Sentence`, `Evidence`, `SentenceEvidence`
- **the findings and what they rest on** (2 of 21, 956): `FindingRole`, `CaseFinding`
- **what the team determined, and what came of it** (whole, 8,174): `ShownBy`, `SaidAndShown`, `NormJudged`, `DeterminedOn`, `CaseDetermination`, `JudgedRef`, `CaseOutcome`
- **what the case discloses** (whole, 14,526): `DeclaredStake`, `Stakes`, `StatementKind`, `StatementWriter`, `Acknowledgments`, `LensStatement`, `BiasManifest`, `lensFingerprint`, `ContradictionStanding`, `DisclosedContradiction`, `CarriedSide`, `NamedPerson`, `TieAttestation`, `DraftablePart`, `MachineDraft`, `OpenedThinking`, `PreviousEdition`, `RelatedWork`
- **the case document** (11 of 13, 15,458): `CaseDocument`, `writeCaseDocument`, `CaseFormatUnknown`, `CaseMethodUnknown`, `CaseTooLarge`, `CaseMalformed`, `CasePageDiffers`, `readCaseDocument`, `writeFinding`, `chainFacts`, `caseEvidence`
- **the complete edition** (whole, 2,176): `writeCompleteEdition`
- **the format's own words** (whole, 19,985): `EditionSection`, `EDITION_SECTIONS`, `FixedLabel`, `FixedWordKey`, `fixedWords`, `gradingMethodText`

## `slice/case-judging`: 34 items

| Part | Bytes |
|---|---|
| assigned (measured) | 58,765 |
| opening words (guess) | 1,200 |
| imported types, headings, bound implementations (worked out) | 1,184 |
| **total** | **61,149** |

- **sentences** (5 of 9, 3,224): `SentenceUnsupported`, `SentenceFactNotCited`, `SentenceContradicted`, `SentenceFault`, `checkSentences`
- **the case document** (2 of 13, 1,724): `RecordNamed`, `recordsNamed`
- **the publication checks** (whole, 43,195): `DocumentCheck`, `RecordCheck`, `CHECKS`, `HourToldBy`, `CheckFault`, `checkCaseDocument`
- **the evidence's text** (8 of 9, 3,426): `writeExtractedText`, `PassageAddressDiffers`, `ExtractedTextMalformed`, `PassageNotFound`, `PassageTextNotCarried`, `PassageNotLookedFor`, `checkPassage`, `checkPassages`
- **the case file** (whole, 7,196): `CaseFileEntry`, `caseFilePath`, `readCaseFilePath`, `MANIFEST_PATH`, `ManifestFile`, `Manifest`, `partDigest`, `writeManifest`, `ManifestMalformed`, `readManifest`, `ManifestFaultCode`, `ManifestFault`, `checkManifest`

