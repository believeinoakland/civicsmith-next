# How `substrate/analysis` is split

> **Three pieces, not two.** The contracts are in [`contracts/`](contracts/), and they hold where this drawing says otherwise: `datasets` 55 KB, `analysis` 69, `patterns` 13. The machine's patterns became `substrate/patterns`: see [`w5-analysis-contracts.md`](../port/owed/w5-analysis-contracts.md). The users are brought into step by one chain of three jobs for this family, `publication` and `sources` together, since six of the nine worlds stand in all three lists ([`ORDER.md`](ORDER.md), wave 5); the first is done: see [`w5-starts.md`](../port/owed/w5-starts.md).

> **Mended on reading all the drawings together, 24 December 2026.** Drawn from `main`. Pull request 396 brings the contract to 109,192 bytes and the assigned part of `analysis` to 71.7 KB, of `datasets` to 31.8; its one new item, `EstimateOver`, goes with `spotCheck` to `datasets`. `analysis` then comes to about 77 KB: two checkers, or the patterns go out as well.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (105,386 bytes), item by item, by script. The whole contract was read, and which source file reads which table.*

**In short**
- Yes: `substrate/datasets` **42 KB** (what is counted: tables, money read from them, frozen sets, draws and visits) and `substrate/analysis` **74 KB** (what is computed: calculations, workbooks, patterns). Both under 75, the second barely.
- Analysis uses datasets, never the other way.
- **Cost to its users: none among the slices.** The four that use it use calculations, which stay where they are. `app/plane`, `edge/words` and `ui/find` follow.
- Worst cost: taking up the assistant's proposal of a table writes in both. It stays one commit by a promise datasets must make.
- Taking the machine's patterns out alone, the easiest cut, leaves 98 KB: too near the line to help.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding, what is written again or passed on | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `substrate/datasets` | Declared tables and their rows; the binding of columns to money and what was written from them; frozen sets, draws, visits and the estimate over them; frozen uses of powers; the reading of a capture. 9 tables | 31.6 | 7.8 | 2.7 | **42** | 115 KB | nothing |
| `substrate/analysis` | Calculations, their grade, acceptance and staleness; workbooks and their recompute; the machine’s patterns; what the assistant proposes. 14 tables | 68.4 | 5.1 | 0.0 | **74** | 250 KB | `substrate/datasets` |

KB are thousands of bytes. Assigned bytes are counted; heads are worked out from the names each piece uses; the binding and the new promises are estimates, good to about 3 KB a piece. Source is judged by file, roughly. An earlier study looked for the seam between sets and calculations and said "partly". It is cleaner one step lower: a calculation reads tables, sets and draws, and none of these reads a calculation.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| datasets, to analysis | 22: `ArgumentsMalformed`, `CaptureReader`, `CaptureUnknown`, `Column`, `DateMalformed`, `DocumentNotInUse`, `DrawKey`, `FocusRefused`, `HypothesesUnreadable`, `HypothesisCited`, `HypothesisTest`, `NotAMember`, `PortRefused`, `SchemaRefused`, `SetKey`, `SlotClosed`, `SourceExtent`, `TableKey`, `TableOver`, `TableUnknown`, `TextMalformed`, `VocabularyUnknown` | a table's rows whole, as the call sees them; a set, and a draw with its visits; what each is graded and rests on; its fingerprint now, for staleness; whether what was made in a project is seen, and may be named as focus; declaring a table with the caller's own mark in the same commit |
| analysis, to datasets | none but the handle, which each then has of its own | |

Two small helpers (reading a date, and hashing) are used by both: written in each, or taken from `found/calc`.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| `acceptAnalysisProposal`, for a table's types or structure | It declares the table (datasets) and marks the proposal taken up (analysis). Today both are in one transaction. Datasets' declaring takes a function run inside its own transaction, which analysis joins with its own handle (`fxd85v`). If the mark is refused, no table is declared |
| `createCalculation`, `bindWorkbookInput` | They write in analysis alone, and read datasets in the same turn |
| `freezeUses` | It writes a table: datasets alone |
| `writeMoneyFromTable`, and the run that writes the rows | Datasets alone, with `substrate/money` as today |
| the run that marks calculations stale | Analysis alone; it asks datasets for the fingerprint now |

**What a limited document leaves behind** is told by each for its own. Datasets answers how a table, set or draw then stands; analysis asks it for each input. The chain "a table resolved through another table that goes" is followed inside datasets, and only once.

## Facts with one holder

| Fact | Holder |
|---|---|
| a table's rows, columns, vintage; which version is valid on a date | datasets |
| which money binding a member adopted; which rows were written | datasets |
| what was frozen, drawn, visited and found | datasets |
| a calculation's result, grade, acceptance, and whether it is stale | analysis |
| what a workbook's cells are tied to, and what a recompute found | analysis |
| which patterns are on, gated, and what they found | analysis |

## Who uses it, and what each will use

| User | Will use |
|---|---|
| `slice/inquiry`, `slice/determinations`, `slice/understanding`, `slice/case-preparation` | `substrate/analysis`, unchanged |
| `app/plane` | both: `bindingResolver` and `rosterSource` from datasets, one start more, one more reader of what rests on a document |
| `ui/find` | `declareTable` from datasets |
| `edge/words` | the codes, divided by package |
| `substrate/money`, `substrate/organisations` | neither: their slots are filled by the root, with the same shapes |

Six packages use it only in tests, and start it in their test worlds.

## Order, and what isn't known

1. `substrate/datasets`. 2. `substrate/analysis`, reading by its promises instead of its tables. 3. The root, the words and `ui/find`.

- Nine tables change owner: as in `kernel/authority`, the store has no promise for that where a copy already holds data.
- If analysis grows past 75 KB, patterns (7 KB, four tables of their own, asked by nothing else here) go next, into a package of about 15 KB.
- *Canon to reword:* the package entry, and one for the new package. The name is a proposal.

*For Bob:* nothing.

## The full assignment

Every one of the 177 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `substrate/datasets` | `substrate/analysis` |
|---|---|---|---|
| ids | 1,656 | 804 | 852 |
| the ports the composition root binds | 4,473 | 2,039 | 2,434 |
| binding | 6,179 | 500 | 5,679 |
| the slots analysis declares | 2,056 | 349 | 1,707 |
| what analysis offers the slots of lower packages | 2,635 | 1,958 | 677 |
| codes | 2,517 | 2,037 | 480 |
| tables | 8,084 | 8,084 |  |
| money from tables | 4,966 | 4,966 |  |
| calculations | 27,779 |  | 27,779 |
| frozen sets, draws and visits | 10,139 | 10,139 |  |
| the machine's patterns | 6,821 |  | 6,821 |
| workbooks | 13,172 |  | 13,172 |
| what the assistant proposes | 6,240 |  | 6,240 |
| limiting a document afterward | 3,221 | 700 | 2,521 |
| **all** | 99,938 | 31,576 | 68,362 |

### `substrate/datasets`

- *ids:* `TableKey`, `BindingKey`, `SetKey`, `DrawKey`
- *the ports the composition root binds:* `SourceExtent`, `CaptureRead`, `CaptureOver`, `CaptureReader`
- *the slots analysis declares:* `SlotClosed`, `HypothesisTest`
- *what analysis offers the slots of lower packages:* `bindingResolver`, `rosterSource`
- *codes:* `ArgumentsMalformed`, `TextMalformed`, `VocabularyUnknown`, `DateMalformed`, `NotAMember`, `CaptureUnknown`, `DocumentNotInUse`, `EntityUnknown`, `HypothesisCited`, `HypothesesUnreadable`, `PortRefused`, `FocusRefused`
- *tables (whole):* `ColumnRole`, `COLUMN_ROLES`, `Resolves`, `FigureLocale`, `Column`, `Vintage`, `CellWhy`, `CellUndetermined`, `Table`, `TableOver`, `SchemaRefused`, `TableUnknown`, `declareTable`, `TableRow`, `readTable`, `ValidOn`, `tableValidOn`
- *money from tables (whole):* `MoneyBinding`, `BindingRolesRefused`, `BindingUnknown`, `adoptBinding`, `IngestKey`, `MoneyIngest`, `ReasonMissing`, `IngestUnknown`, `writeMoneyFromTable`, `readMoneyIngest`
- *frozen sets, draws and visits (whole):* `FrozenSet`, `IdsRefused`, `IdsOver`, `SetUnknown`, `freezeSet`, `RecordedDraw`, `DrawRefused`, `recordDraw`, `Finding`, `Visit`, `ItemNotDrawn`, `TestimonyRefused`, `DocumentUnknown`, `recordVisit`, `Estimate`, `NoneJudged`, `spotCheck`, `FrozenUses`, `freezeUses`
- *Divided; the bytes that go here:* `startAnalysis` 500, `AnalysisStart` 0, `analysesResting` 700
- *Written again here, for this piece's own part, bytes:* ANALYSIS_PACKAGE 300, ANALYSIS_READINGS 450, Analysis 195, AnalysisStart 1,400, RegistrationRefused 167, startAnalysis 900, registerHypothesisTest 500, analysesResting 900, calculationsOutside 600
- *New promises, estimated bytes:* a table's rows, whole, as the call sees them 500; a set, a draw and its visits, as the call sees them 600; what a table, set or draw is graded, and what it rests on 500; whether what was made in a project is seen, and whether a project may be named 400; the fingerprint of a table, set or draw now 300; declaring a table with the caller's own mark in the same commit 400
- *Sum:* assigned 31,576 + opening 1,000 + imports 1,368 + written again 5,412 + new 2,700 = **42,056**

### `substrate/analysis`

- *ids:* `CALCULATION_ID`, `CalculationId`, `PatternId`
- *the ports the composition root binds:* `EngineIdentity`, `EngineCell`, `EngineAnswer`, `SheetEngine`
- *binding (whole):* `ANALYSIS_PACKAGE`, `ANALYSIS_READINGS`, `Analysis`, `AnalysisStart`, `RegistrationRefused`, `startAnalysis`, `ANALYSIS_WORK_KINDS`
- *the slots analysis declares:* `registerHypothesisTest`, `SuggestionsReader`, `registerSuggestionsReader`
- *what analysis offers the slots of lower packages:* `occurrenceEvidence`
- *codes:* `PassageUnknown`, `PassagesUnreadable`
- *calculations (whole):* `Engine`, `CalculationKind`, `CALCULATION_KINDS`, `InputRef`, `Input`, `Threshold`, `Terms`, `Value`, `CountedApart`, `Results`, `TargetReading`, `InputGradeWhy`, `GradeFacts`, `RecomputeStatus`, `EvidenceOf`, `Calculation`, `CalculationUnknown`, `InputUnknown`, `RecipeRefused`, `ThresholdRefused`, `PopulationMissing`, `RankingRefused`, `EvidenceRefused`, `createCalculation`, `Trial`, `trialEvaluation`, `RecomputeDiffers`, `AlreadyAccepted`, `acceptCalculation`, `readCalculation`, `calculationsOf`, `ExportRefused`, `exportCalculation`, `gradeFactsOf`, `ComputedOver`, `ComputedRow`, `EvaluationSettings`, `WorkbookForCase`, `CalculationForCase`, `CalculationStale`, `calculationForCase`, `StalePosition`, `Staled`, `staleSince`
- *the machine's patterns (whole):* `Pattern`, `PatternResult`, `PatternUnknown`, `NotAContributor`, `NotAnAdministrator`, `GateMalformed`, `patterns`, `recordPatternGate`, `switchPattern`, `patternResults`
- *workbooks (whole):* `WorkbookBinding`, `BindingComparison`, `RecomputeOutcome`, `NotRecomputedWhy`, `Recompute`, `LintKind`, `LintFinding`, `MethodNote`, `SecondCheck`, `Workbook`, `WorkbookOver`, `WorkbookUnknown`, `RangeRefused`, `BindingWithdrawn`, `OwnCheckRefused`, `addWorkbook`, `bindWorkbookInput`, `unbindWorkbookInput`, `recomputeWorkbook`, `readWorkbook`, `FindingUnknown`, `noteLint`, `recordMethodNote`, `recordSecondCheck`
- *what the assistant proposes (whole):* `AnalysisProposal`, `SuggestionsOff`, `proposeToAnalysis`, `openAnalysisProposals`, `ProposalUnknown`, `acceptAnalysisProposal`, `setAsideAnalysisProposal`
- *limiting a document afterward (whole):* `analysesResting`, `calculationsOutside`
- *Sum:* assigned 68,362 + opening 900 + imports 4,241 + written again 0 + new 0 = **73,503**
