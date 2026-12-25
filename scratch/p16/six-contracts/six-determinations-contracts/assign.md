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
