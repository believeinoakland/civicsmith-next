# How `substrate/organisations` is split

> **Mended on reading all the drawings together, 24 December 2026.** **The trim doesn't last.** `kernel/passages` takes one import out of `kernel/record`, which adds 53 bytes, and 99,975 becomes 100,028. The cut to `substrate/interest-checks` is therefore made in this round (`ORDER.md`, wave 4), and the trim is dropped.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (100,116 bytes), item by item, by script. The whole contract was read, and which source file reads which table.*

**In short**
- **It is 116 bytes over. The smallest cure is a trim:** two clauses of its opening say again what is said at `tieMatches` and `switchCheck`. Without them it is 99,975 bytes. No code and no user changes.
- That lasts until the next line is added. **The cut to make then** is the interest checks: `substrate/organisations` **92 KB** and `substrate/interest-checks` **15 KB**.
- **Cost to its users: nothing.** No package imports anything of the checks. Only `app/plane` and `edge/words` follow.
- Worst cost: the checks read whole tables of lines, claims and facts today, and organisations must offer that reading.
- `substrate/organisations` then still needs two checkers. Taking members' declared ties out as well gives 76 and 32 KB, but I advise against it (below).

## The trim, exactly

In the opening comment, take out:
1. "; the machine matches them against projects for their member and administrators alone" (85 bytes with its semicolon)
2. "; interest checks' switches are rows keyed by project" (56 bytes with its line break)

The promises themselves stay where they are made.

## The pieces, when it is cut

| Piece | What it holds | Contract today, assigned | Head, binding, what is written again or passed on | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `substrate/organisations` | Lines between bodies, offices and people; who held a post; identity claims; person facts; the protected link from a source; members’ declared ties and their disclosure; what the assistant proposes. 17 tables | 85.0 | 5.8 | 1.4 | **92** | 255 KB | nothing |
| `substrate/interest-checks` | The checks and their versions, their switch in each project, their gate, what they noticed, whom they counted and where a run was cut short. 6 tables | 9.2 | 5.8 | 0.0 | **15** | 55 KB | `substrate/organisations` |

KB are thousands of bytes. Assigned bytes are counted; heads are worked out from the names each piece uses; the binding and the new promises are estimates, good to about 3 KB a piece. Source is judged by file, roughly.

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
| who is claimed the same person | organisations |
| a member's declared tie, and who may read it | organisations |
| what a check asks, whether it is on and gated, what it noticed | interest-checks |

## Why ties should stay

It would bring organisations to 76 KB. But the canon has a declared tie be an ordinary line: it has a line's id, and `readLine`, `withdrawLine` and `expunge` take one. Apart, it would need an id of its own and three acts of its own. Its narrow sight, now kept by one package, would hang on a promise between two. `ui/settings` and `slice/projects` would move. That is much to pay for one checker fewer.

## Who uses it, and what each will use

| User | Will use |
|---|---|
| `slice/` action, case-preparation, escalation, export, filings, following, inquiry, projects, understanding; `substrate/` analysis, judgments, obligations; `ui/` entry, find, intake, settings | `substrate/organisations`, unchanged |
| `app/plane` | both: one start more, the position reader given to both, one more table set |
| `edge/words` | the codes, divided |

Seven packages use it only in tests.

## Order, and what isn't known

1. The trim, now. 2. At the next change that adds to the contract: organisations offers the reading; then `substrate/interest-checks` takes `checks.ts` (40 KB) and its tables; then the root and the words.

- Six tables change owner: as in `kernel/authority`, the store has no promise for that where a copy already holds data. The results can simply be found again; the definitions, switches and gates can't.
- *Canon to reword:* the package entry, and one for the new package.

*For Bob:* nothing.

## The full assignment

Every one of the 179 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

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
