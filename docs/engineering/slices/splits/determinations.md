# Splitting `slice/determinations`

*25 December 2026, with its contracts written, which are the two packages' now: [`slice-determinations.ts`](../../../../packages/slice/determinations/contract.ts) and [`slice-success-records.ts`](../../../../packages/slice/success-records/contract.ts). Measured on them. No second reader has read it.*

**In short.** Two packages, since what the design and the rulings ask would bring the one contract to some 104 KB bound to its code.
- `slice/determinations`, **90 KB** bound: the judgment, how it stands, the comparison before it, the harm of a breach, its cures.
- `slice/success-records`, **31 KB** bound, above it: what changed for the better, what a member carries into a case, and what a case is given to state.
- Nothing is asked upward and there is no slot between them. The lower one knows nothing of the upper.
- **Worst cost:** a case is told of a change by two records, the upper package's own and the lower one's feed, so `movedAfter` reads both and how each thing stands.

## The pieces

| Piece | Holds | Items of today | Assigned | Formatted | Bound | Source, a guess |
|---|---|---|---|---|---|---|
| `slice/determinations` | determining, looking again, standing; the pin of a finding; comparisons; harm, whether it was put right, cures; the feed, the To-do, expunging | 129 | 62,147 | 87,119 | **89,940** | 260 KB |
| `slice/success-records` | success records; outcomes carried; `determinationsForCases`; their expunging | 23 | 10,701 | 29,032 | **30,510** | 75 KB |

Bytes, measured again with the rule on figures (714) in both; three items more stand in both, each its own, and three are gone. The contract was 80,007 formatted, 82,847 bound, on `main` at `ad953ee07`.

The lower one has two checkers, being over 75. The halves part at "the comparison prepared before it": 48 KB before it with the head, 39 after. It stands at the line of 90 where a package is cut again: nothing is added to it without a cut first.

## The lines looked at

| What goes out | The lower one then, bound | Cost | Verdict |
|---|---|---|---|
| Nothing | about 104 (worked out from the two papers, less the second head and binding and what crosses) | | over the limit of 100 |
| Success records alone, as the design named them | about 96 | a case's outcomes stay beneath and need a slot upward for a success | still over 90, and a slot |
| **Success records, with what goes into a case** | **90** | four functions beneath, written for it (`consequenceOf`, `cureOf`, `determinationsOnFindings`, `outcomeStands`, 2.5 KB) | **drawn here** |
| What followed a breach, harm and cures, as well | about 81 | 41 inside names of the judging become contract, some 12 KB, and `supersede` carries harm over through a slot | held back: not needed |

The second and the fourth are estimates from the sections' measured sizes. Why the outcomes go with the successes: an outcome is a success, a harm put right or a cure, and only the upper package sees all three.

## What crosses

- **To `slice/success-records`:** 22 types, ids, evidence, figures, words and refusals; and `determinationWhole`, `determinationsOnFindings`, `outcomeStands`, `consequenceOf`, `cureOf`, `figureNow`, `determinationsChangedAfter`.
- **Upward:** nothing.
- **What `determinationsOnFindings` and `outcomeStands` must never do:** ask how a prepared case stands. That case may ask this in turn, and the two would go on without end. One that rests on a held finding is given with no standing, and so is an outcome of one. `movedAfter` asks these two alone how a thing stands, never `cureOf` or `determinationOf`.
- **Acts that touch two pieces:** none. No act of one writes in the other, so no transaction is joined. An outcome that stops holding because a determination fell is worked out at the read.

## Facts with one holder

By the design's numbers ([`determinations-build.md`](../contracts/determinations-build.md), §1 and §2).

| Fact | Holder |
|---|---|
| F1, who reads a project's thinking, and who acts in it | beneath both: `gate` of `slice/project-stances` |
| F2, what the call may see of what is named | beneath both: `thingsSeen` and `tellsOfSource` there |
| F3, T2, is this a finding to rest on, and how does it stand since | `slice/determinations`: `judgeFinding`, `findingStands` |
| F4 to F7, T1, T5, T7: one spelling, the act's day, a row, how a determination stands, what is noted | `slice/determinations` |
| F8, F9, T3, T4: how a figure reads and whether it moved (`figureNow`), how much, did it come of the act, was all put right, which cure stands | `slice/determinations` |
| F10, words: held once, under the act that wrote them | each its own acts' |
| F11, who is told | `slice/determinations`; the upper one raises no item |
| T6, does an outcome wait, and does it hold | `slice/success-records` |
| what a case states of all this, and whether it moved | `slice/success-records`: `determinationsForCases` |
| what is the team's own act | `slice/action-keeping`, by the slot `registerOwnActs`, now of `slice/success-records` |

## Who uses it, and what each will use

| User | Moves to `slice/success-records` | Stays |
|---|---|---|
| `slice/action-keeping` | `SuccessId`, `OwnActsReader` | the rest |
| `slice/action` | `SuccessUnknown`, `successOf`; `successes: Successes` in its start | the rest |
| `slice/action-dates`, `slice/plans`, `slice/filings`, `slice/escalation`, `edge/words` | nothing | all |
| `slice/case-checks` | nothing in code: its slot `registerDeterminations` is filled from there | |
| `app/plane` | the start, `determinationsForCases`, `registerOwnActs`, the feed, the readings, the rebuild | the rest |

No cycle, by script over the contracts on `main` with every paper in their place: neither piece is in its own reach.

## Order

`slice/determinations`, then `slice/success-records`, one after the other, both before `slice/action-keeping`. In how many pull requests, and by which worlds of tests: [`six-determinations-contracts.md`](../port/owed/six-determinations-contracts.md), "Owes".

**Where each would be cut again:** the lower one at "what a breach did", at the cost above. The upper one needs none.

**Cut there on 27 December 2026** (item [995](../../../harvest/rulings/995.md)), since what the evidence decides needs room: `slice/breach-effects`, 29 KB, holds what a breach did and what cured it, and `slice/determinations` is 80 KB with the slot `EffectsOfBreach`, by which it asks for them. The lines above and the lists below are as they were before.

**For Bob:** he has agreed to the cut (`qm1wzm2jx`, item 762 (b)). No answer, refusal or screen changes by it.

---

# The full assignment

By script from the contract: 158 items, 157 exported and `ActRefused`, none missing.

## `slice/determinations`

- **binding** (16; 7,998 bytes): `DETERMINATIONS_PACKAGE`, `DETERMINATIONS_READINGS`, `DETERMINATION_ID`, `DeterminationId`, `CONSEQUENCE_ID`, `ConsequenceId`, `DETERMINATIONS_TYPES`, `DETERMINATIONS_TEAM_TEXTS`, `Determinations`, `HeldCases`, `DeterminationsStart`, `DeterminationsConsumer`, `startDeterminations`, `DETERMINATIONS_PAGE_MAX`, `DeterminationsPage`, `PositionMalformed`
- **shared by the acts** (10; 2,126 bytes): `DETERMINATIONS_TEXT_MAX`, `DETERMINATIONS_MAX`, `TooMany`, `TextMalformed`, `DayMalformed`, `Wording`, `DeterminationActId`, `EvidenceAsked`, `Evidence`, `EvidenceRefused`
- **the act judged** (4; 1,503 bytes): `ActAsked`, `ActShown`, `NotAnOffice`, `ActUnshown`
- **what it rests on** (7; 2,928 bytes): `FindingAsked`, `FindingsMissing`, `EditionNotStanding`, `NotHeld`, `HeldUntold`, `FindingRefused`, `RestsOn`
- **the outcome for each norm** (19; 6,868 bytes): `NormOutcome`, `DidAsked`, `Did`, `RowAsked`, `Row`, `DenominatorMissing`, `OpenAsked`, `QuestionsMissing`, `QuestionNotOpen`, `NormAsked`, `NormsMalformed`, `NormNotInForce`, `NormNotBinding`, `NormBindingUndetermined`, `NormRefused`, `NormShown`, `CauseAsked`, `CauseUnshown`, `CauseOfNoBreach`
- **determining** (10; 5,688 bytes): `DeterminationAsked`, `DeterminationRefused`, `determine`, `DeterminationUnknown`, `DeterminationSuperseded`, `supersede`, `ActDiffers`, `DeterminationSeen`, `DeterminationMoved`, `reevaluate`
- **how it stands, and reading it** (7; 5,527 bytes): `Unsettled`, `Stirred`, `Standing`, `DeterminationListed`, `DeterminationShown`, `readDetermination`, `determinations`
- **the comparison prepared before it** (9; 4,843 bytes): `ComparisonProposal`, `COMPARISON_WORK`, `askForComparison`, `proposeComparison`, `openComparisons`, `ComparisonUnknown`, `setComparisonAside`, `NotAContradiction`, `comparisonFrom`
- **what a breach did** (28; 15,076 bytes): `AffectedAsked`, `Affected`, `PersonNotNamed`, `MeasureAsked`, `Measure`, `FigureFrom`, `FigureRead`, `ExtentAsked`, `Extent`, `AmountMalformed`, `UnitDiffers`, `ConsequenceAsked`, `NotABreach`, `DeterminationUnsettled`, `ConsequenceRefused`, `recordConsequence`, `ConsequenceUnknown`, `AlreadyRevised`, `reviseConsequence`, `Follows`, `PutRight`, `AddressedShown`, `ConsequenceShown`, `AddressedUnshown`, `stateAddressed`, `ConsequenceTotal`, `AllAddressed`, `consequencesOf`
- **what cured a breach** (6; 2,416 bytes): `CureShown`, `NotACure`, `CureStands`, `linkCure`, `CureUnknown`, `endCure`
- **removing what may not be held** (3; 1,638 bytes): `NothingThere`, `DemandKindUnlisted`, `expungeFromDeterminations`
- **what members are told** (2; 917 bytes): `LookAgainCode`, `DETERMINATIONS_ITEMS`
- **for the packages above** (8; 4,619 bytes): `determinationOf`, `BreachStands`, `breachStands`, `breachEnded`, `DeterminationsPosition`, `DeterminationsChanged`, `determinationsChangedAfter`, `determinationsExpungedUnderHold`

## `slice/success-records`

- **binding** (2; 242 bytes): `SUCCESS_ID`, `SuccessId`
- **what changed for the better** (12; 6,163 bytes): `SuccessAsked`, `SuccessUnshown`, `CauseOwnActOnly`, `OwnActsUnreadable`, `SuccessUnknown`, `SuccessShown`, `recordSuccess`, `successRecords`, `readSuccess`, `OwnActsReader`, `SlotFilled`, `registerOwnActs`
- **what goes with a case's next edition** (9; 4,296 bytes): `OutcomeCarriedAsked`, `OutcomeCarried`, `AlreadyCarried`, `NothingToCarry`, `carryOutcome`, `CarriedUnknown`, `withdrawCarried`, `outcomesCarried`, `outcomesPublished`

## In both, or gone

- In both, each its own: `RegistrationRefused`, `Written`, `ActRefused`.
- Gone: `HeldFinding`, `HeldStands`, `registerOpened`.
