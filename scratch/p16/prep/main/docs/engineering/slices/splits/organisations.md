# How `substrate/organisations` is split

> **Three pieces, not two:** with what was asked of it, `organisations` passed 90 KB again, and what is held of a person beside lines stands above it in `substrate/people`. The contracts are in [`contracts/`](contracts/), and they hold where this drawing says otherwise; why the ties stay is said below. `interest-checks` and `people` land first, `organisations` ends with what is left.

> **Mended on reading all the drawings together, 24 December 2026.** **The trim doesn't last.** `kernel/passages` takes one import out of `kernel/record`, which adds 53 bytes, and 99,975 becomes 100,028. The cut to `substrate/interest-checks` is therefore made in this round (`ORDER.md`, wave 4), and the trim is dropped.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (100,116 bytes), item by item, by script. The whole contract was read, and which source file reads which table.*

**In short**
- **The cut:** `substrate/organisations` **86 KB** (90 bound to its code), `substrate/people` **30 KB** and `substrate/interest-checks` **17 KB**, as measured on the contracts.
- **Cost to its users.** No package imports anything of the checks: only `app/plane` and `edge/words` follow. `substrate/people` has users: one job first makes it as a package that only passes its items on, and moves `slice/export`, `ui/subjects`, `ui/find` and `ui/intake` to it.
- Worst cost: the checks read whole tables of lines, claims and facts today, and organisations must offer that reading.
- `substrate/organisations` then still needs two checkers. Taking members' declared ties out as well gives 76 and 32 KB, but I advise against it (below).

## The pieces

| Piece | What it holds | Contract, KB | Source today | Needs of the others |
|---|---|---|---|---|
| `substrate/organisations` | Lines between bodies, offices and people; who held a post; members’ declared ties and their disclosure; sectors; where an office comes from, and whether an administrator confirmed it; what the assistant proposes | **86** (90 bound) | the rest | nothing |
| `substrate/people` | Identity claims; person facts; a person as of a date; the protected link from a source. 5 tables, and one of what was removed | **30** (32 bound) | `identity.ts`, `people.ts` and parts of others | `substrate/organisations` |
| `substrate/interest-checks` | The checks and their versions, their switch in each project, their gate, what they noticed, whom they counted and where a run was cut short. 7 tables, a `run` of its own among them | **17** (18 bound) | 55 KB | `substrate/organisations` |

KB are thousands of bytes. Source is judged by file, roughly.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| organisations, to checks | 9: `ArgumentsMalformed`, `HypothesesUnreadable`, `HypothesisCited`, `LineKind`, `NotAMember`, `NotAnAdministrator`, `Sector`, `TextMalformed`, `VocabularyUnknown` | lines, claims and person facts read a page at a time for the scheduler, never a declared tie; the sector as a call sees it, with its document; whether a line, claim or fact is seen by a call |
| checks, to organisations | none | |

The scheduled run's bookkeeping (where a pass stopped) is shared by the checks and the matching of ties. Each keeps its own.

## Acts that touch two pieces

None. `defineCheck`, `switchCheck` and `recordCheckGate` write in the checks' tables alone; the run reads organisations, money and time and writes its results in one place. Expunging a line leaves a result that names it, as today: `checkResults` shows one only where the call sees everything it cites, so it is no longer shown.

## Facts with one holder

| Fact | Holder |
|---|---|
| a line, who held a post, a sector | organisations |
| who is claimed the same person, a person's facts, which source a person is | people |
| a member's declared tie, and who may read it | organisations |
| what a check asks, whether it is on and gated, what it noticed | interest-checks |

## Why ties should stay

It would bring organisations to 76 KB. But the canon has a declared tie be an ordinary line: it has a line's id, and `readLine`, `withdrawLine` and `expunge` take one. Apart, it would need an id of its own and three acts of its own. Its narrow sight, now kept by one package, would hang on a promise between two. `ui/settings` and `slice/projects` would move. That is much to pay for one checker fewer.

## Who uses it, and what each will use

| User | Will use |
|---|---|
| `slice/` action, case-preparation, escalation, export, filings, following, inquiry, projects, understanding; `substrate/` analysis, judgments, obligations; `ui/` entry, find, intake, settings, subjects | `substrate/organisations`, unchanged |
| `slice/export`, `ui/subjects`, `ui/find`, `ui/intake` | `substrate/people` beside it |
| `app/plane` | all three: two starts more, the position reader given to organisations and the checks, two more table sets |
| `edge/words` | the codes, divided |

Seven packages use it only in tests.

## Order, and what isn't known

1. The name `substrate/people`, which passes items on, and its users. 2. `interest-checks` and `people`, each with its part of organisations, the root and the words. 3. `organisations` with what is left.

- The tables of the checks and of people change owner: as in `kernel/authority`, the store has no promise for that where a copy already holds data. The results can simply be found again; the definitions, switches and gates can't.

*For Bob:* nothing.

## The full assignment

By the drawing in two, before `substrate/people` was cut out: which 35 items went there, the contracts say. Every one of the 179 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `substrate/organisations` | `substrate/interest-checks` |
|---|---|---|---|
| ids | 1,394 | 1,133 | 261 |
| binding | 3,806 | 3,506 | 300 |
| the slots organisations declares | 8,299 | 8,299 |  |
| what organisations offers the slots of lower packages | 2,518 | 2,518 |  |
| organisations and offices | 752 | 752 |  |
| lines | 7,480 | 7,480 |  |
| codes | 5,578 | 5,578 |  |
| acts on lines | 7,895 | 7,895 |  |
| reads of lines and structure | 8,303 | 8,303 |  |
| what organisations answers to a search | 2,363 | 2,363 |  |
| members' declared ties | 12,281 | 12,281 |  |
| identity: one person, one record, never merged | 6,006 | 6,006 |  |
| person facts | 4,632 | 4,632 |  |
| the protected link from a source to a person | 2,187 | 2,187 |  |
| expunging and export | 6,959 | 6,809 | 150 |
| interest checks | 8,459 |  | 8,459 |
| what the assistant proposes | 5,293 | 5,293 |  |
| **all** | 94,205 | 85,035 | 9,170 |

### `substrate/organisations`

- *ids:* `LINE_ID`, `LineId`, `IDENTITY_CLAIM_ID`, `IdentityClaimId`, `PERSON_FACT_ID`, `PersonFactId`
- *binding (whole):* `ORGANISATIONS_PACKAGE`, `Organisations`, `CoverReader`, `OrganisationsStart`, `RegistrationRefused`, `startOrganisations`
- *the slots organisations declares (whole):* `SlotClosed`, `registerPositionReader`, `Binding`, `BindingReader`, `registerBindingReader`, `RosterAsk`, `RosterEntry`, `TableKey`, `RosterNotReadCode`, `RosterAnswer`, `RosterSource`, `SourceNameTaken`, `registerRosterSource`, `HypothesisTest`, `registerHypothesisTest`, `SourceReader`, `registerSourceReader`, `ProjectConcerns`, `ProjectConcernsReader`, `registerProjectConcerns`
- *what organisations offers the slots of lower packages (whole):* `lineReader`, `SignatoriesUnread`, `partyReader`, `lineKinds`, `overlapKinds`
- *organisations and offices (whole):* `Sector`, `SectorHeld`
- *lines (whole):* `LineKind`, `LINE_KINDS`, `Capacity`, `LINE_ROLES`, `LineBasis`, `LineEnd`, `Attribution`, `Line`
- *codes (whole):* `ArgumentsMalformed`, `TextMalformed`, `ContactInText`, `VocabularyUnknown`, `EntityRefused`, `LineSelf`, `ValidityMalformed`, `EventUnknown`, `PassageUnknown`, `DocumentNotInUse`, `PassageOutside`, `PassagesUnreadable`, `CitationRefused`, `BasisRefused`, `AmountRefused`, `HypothesisCited`, `HypothesesUnreadable`, `LineUnknown`, `LineWithdrawn`, `NotAMember`, `NotOwnTie`, `ProjectUnknown`, `ProjectNotConcerned`, `ProjectPublished`, `CoverAbsent`, `TieDisclosed`, `ProjectsUnreadable`, `NotAnAdministrator`, `DateMalformed`
- *acts on lines (whole):* `recordLine`, `withdrawLine`, `SourceLineRow`, `RowsOver`, `SourceRowRefusal`, `importSourceLines`, `setSector`, `sectorsOf`, `SeededOffice`, `seedOffices`, `seededOffice`
- *reads of lines and structure (whole):* `readLine`, `linesOf`, `Truncated`, `Structure`, `structureAt`, `HolderAt`, `holderAt`, `holderOf`, `ProceedingParties`, `partiesOf`, `partiesFor`, `proceedingLinks`, `careerOf`, `Staffing`, `staffingAt`
- *what organisations answers to a search (whole):* `LINE_TYPE`, `IDENTITY_CLAIM_TYPE`, `PERSON_FACT_TYPE`, `ORGANISATIONS_LOOK_MAX`, `ORGANISATIONS_FIND_FIELDS`
- *members' declared ties (whole):* `declareTie`, `tiesOf`, `tiesConcerning`, `TieAttestation`, `attestTies`, `tieAttestation`, `TieDisclosure`, `ShownAs`, `DisclosedTie`, `discloseTie`, `tieDisclosuresOf`, `disclosedTies`, `TieNoticed`, `tieMatches`
- *identity: one person, one record, never merged (whole):* `ClaimKind`, `ClaimBasis`, `IdentityClaim`, `GradeAboveBasis`, `ClaimEndsRefused`, `ClaimUnknown`, `claimIdentity`, `withdrawIdentityClaim`, `IdentityCluster`, `identityOf`, `Candidate`, `samePersonCandidates`
- *person facts (whole):* `PersonFactKind`, `PersonFact`, `FactUnknown`, `recordPersonFact`, `withdrawPersonFact`, `personFactsOf`, `ObligationsUnread`, `PersonAt`, `personAt`
- *the protected link from a source to a person (whole):* `SourceLink`, `SourceUnknown`, `SourcesUnreadable`, `linkSourceToPerson`, `sourceLinksOf`
- *expunging and export (whole):* `DemandKindUnlisted`, `expunge`, `EXPORT_CLASSES`, `ORGANISATIONS_READINGS`, `linesResting`, `linesOutside`, `linesListed`, `personFactsListed`
- *what the assistant proposes (whole):* `OrganisationsProposal`, `proposeToOrganisations`, `openOrganisationsProposals`, `ProposalUnknown`, `acceptOrganisationsProposal`, `setAsideOrganisationsProposal`, `ORGANISATIONS_WORK_KINDS`
- *New promises, estimated bytes:* lines, claims and facts read whole for a check, with the documents each rests on 900; a sector as a call sees it, and its document 300; whether a line, claim or fact is seen by a call 200
- *Sum:* assigned 85,035 + opening 950 + imports 4,853 + written again 0 + new 1,400 = **92,238**

### `substrate/interest-checks`

- *ids:* `CHECK_ID`, `CheckId`
- *interest checks (whole):* `CheckEnd`, `CheckCondition`, `InterestCheck`, `CheckNoticed`, `CheckCut`, `CheckUnknown`, `ConditionRefused`, `NotAContributor`, `PositionsUnreadable`, `GateMalformed`, `defineCheck`, `switchCheck`, `recordCheckGate`, `interestChecks`, `checkResults`
- *Divided; the bytes that go here:* `startOrganisations` 300, `EXPORT_CLASSES` 150
- *Written again here, for this piece's own part, bytes:* ORGANISATIONS_PACKAGE 300, Organisations 200, OrganisationsStart 650, RegistrationRefused 197, startOrganisations 700, SlotClosed 223, registerPositionReader 700, registerHypothesisTest 500, EXPORT_CLASSES 300, ORGANISATIONS_READINGS 450
- *Sum:* assigned 9,170 + opening 700 + imports 874 + written again 4,220 + new 0 = **14,964**
