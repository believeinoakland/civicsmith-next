# How `substrate/norms` is split

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` as pull request 396 has it (100,586 bytes; 98,738 on `main`), item by item, by script. The whole contract was read, and which source file reads which table. No second reader has read this drawing.*

The contracts are the two packages' own. `judgePassages` became `actCiting`, and every test's world must have changed by the day the code lands: see [`w4-norms-contracts.md`](../port/owed/w4-norms-contracts.md). They move before it, by one starter: see [`w4-norms-starts.md`](../port/owed/w4-norms-starts.md).

**In short**
- Yes, into two: `substrate/norms` **84 KB** (the norm, its words, its forces and relations, when it was in force) and `substrate/norm-binding` **31 KB** (whom it binds, and what is proposed).
- Binding uses norms, never the other way. One new slot, filled by binding's own start.
- **Cost to its users:** of 25 packages, five beside the root and the words move an import in contract or source, and ten more only in tests. The fifteen test worlds are the worst of it: each gives norms a kind of work that moves.
- **Worst crossing:** taking up a proposed norm, force or relation writes in both. It stays one commit by a promise norms must make.
- `substrate/norms` stays above 75 KB, so its job needs two checkers. Going below would cost more than the second checker (see the cuts compared).

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding, what is written again | New promises | **Estimated** | Source, est. | Needs of the other |
|---|---|---|---|---|---|---|---|
| `substrate/norms` | The declaration and its versions; portions; force, per provision; relations and overrides; known-through records and the in-force answer; what the layers register; the one dimension and its search. 10 tables | 72.8 | 3.8 | 7.8 | **84** | 225 KB | nothing |
| `substrate/norm-binding` | Adoptions, impositions, benchmark declarations; the binding answer; whom a norm binds, with commitments under contracts; the read of a norm with all that; proposals of every kind. 4 tables, and 2 of its own for withdrawals and for passages of no known place | 23.0 | 7.9 | 0 | **31** | 80 KB | `substrate/norms` |

KB are thousands of bytes. Assigned bytes are counted; the rest is estimated, good to about 3 KB a piece, with a new function at the 870 bytes the README found. Source is judged by file. Names are proposals.

## Which cut disturbs fewest

| What goes out | `norms` then | Contract or source that moves an import, beside the root | Only in tests | Verdict |
|---|---|---|---|---|
| Proposals alone | 95 | 1: `obligations` | 13 | The fewest, but over the 90 KB at which `ORDER.md` has a contract cut again |
| Binding alone | 92 | 5 | 3 | Over 90 too, and proposed adoptions then need a slot that writes |
| **Both, in one piece** | **84** | **5** | **10** | **Drawn here.** A proposed adoption is taken up inside one piece |
| Both, and what was in force | 77 | 6: `substrate/law` too | 9 | Still over 75, and the search by days must ask upward |
| What a layer registers, put below | about 85 | 4: every layer | 10 | Moves what all four layers are built on; the package holds nothing in a table |

Both in two pieces instead of one would make a third package of about 16 KB for no user's good.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| norms, to binding | 42, most of them codes; `Norm`, `RelationWrite`, `HeldPortion`, `ProvisionForce` | the eight below |
| binding, to norms | none | binding fills one slot |

1. `takeUpInNorms`: declare a norm, record a force or write a relation as the taking up of a proposal, running the caller's own function in the same transaction.
2. `relationToPropose`: a relation's detail judged by its layer, with the passages and events it names.
3. `kindHeld`: how a kind reads unbound, and whether it may impose.
4. `judgeAdoptionDetail`: an adoption's detail, judged by the layer that registered the kind.
5. `judgePassages`: `judgeCited` for one who holds no layer.
6. `portionsOf`, and 7. `withNewerCaptures`, for the read of a norm.
8. The slot `registerBesideNorms`: the bodies that adoptions, impositions and benchmarks name, and who recorded what at a passage, and when. The search needs both. Since binding's start fills it, a program without binding has no such facts, and "none" is then true.

`versionInForce`, which 396 adds, is just what binding reads of a version; it, `relationsAt` and `normOf` serve the rest. The earlier study said "no" here, since force, relations and binding are one; these three reads are what now parts them.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| `acceptNormsProposal`, for a norm, a force or a relation | `takeUpInNorms` writes in norms and runs binding's mark in the same transaction, which binding joins with its own handle (`fxd85v`). It asks whether the proposal is still open after each wait, as `acted` does today. If the mark is refused, nothing is written |
| the same, for an adoption or an imposition | Binding alone |
| `recordAdoption`, `recordImposition` | Binding alone; norms is read in the same turn |
| `withdrawFact` | Norms, for its own facts. An adoption, an imposition or a benchmark gets `withdrawBinding`. No screen calls either today |

## Facts with one holder

| Fact | Holder |
|---|---|
| a norm's words, versions, forces, relations, overrides | norms |
| was it in force on that day | norms, worked out at each read |
| who adopted it, on whom it is imposed, for whom it is a benchmark | norm-binding |
| does it bind this body on that day | norm-binding, worked out at each read |
| commitments under contracts | `substrate/obligations`, by its slot, now binding's |
| what was proposed, and how it was decided | norm-binding |
| the project a norm's proposal was made for | norm-binding; the norm's row keeps it as it stood when taken up. It never changes, and norms needs it to withhold the proposal's id |

## What changes inside

- **Ids.** `FACT_ID` stays norms'. Adoptions, impositions and benchmarks get a kind of their own (`BINDING_FACT_ID`), since an id kind has one owner.
- **The order at one passage.** Who recorded a passage first was told by the order of writing in one table. Over two packages it is told by the instant; at the same millisecond, norms' comes first.
- **A limited document:** each tells for its own (`normsResting`, `bindingResting`), and the root registers both.
- `readNorm` goes up, for its answer lists whom the norm binds. The op keeps its name and answer.
- Norms no longer needs `substrate/contracts`, and of `kernel/work` only the type of a proposal's id.

## Who uses it, and what each will use

| User | Moves to `substrate/norm-binding` | Stays |
|---|---|---|
| `substrate/obligations` | `binds`, `Binding`, `Commitment`, `CommitmentsReader`, `readProposal`, `HeldProposal` | the rest |
| `substrate/standards` | `binds`, `adoptionsOf`, `Adoption`, `AdoptionHeld` | the rest |
| `substrate/analysis` | `binds`, `BindingUndetermined` | the rest |
| `slice/following` | `readNorm`; it reads only the portions, so `portionsOf` spares it the second handle | the rest |
| `slice/determinations` (contract alone) | `Binding` | the rest |
| `app/plane`, `edge/words` | a start, `NORMS_WORK_KIND`, the commitments reader, one more reader of what rests on a document; the codes, divided | the rest |
| `substrate/` judgments, law, policies | in tests: `binds`, `recordAdoption`, proposals | all |
| `slice/` case-drafts, contradiction, docket, import, inquiry, registers, steps | in tests: `NORMS_WORK_KIND`, two lines | all |
| `slice/` action, case-preparation, escalation, filings, plans, restore, understanding; `ui/find` | nothing | all |

The first three and `slice/determinations` are given a second handle at their start. `tools/world` starts norms too.

No cycle: binding uses norms, `entities`, `time`, `contracts` and the kernel; obligations, analysis and standards use binding. By the joint script, with this drawing put in: 156 packages, no circle in what they run on, none with the tests' uses added, and no new name used elsewhere.

## Order, and what isn't known

1. `substrate/norms` offers the eight promises; 396's change to the in-force and the binding read comes with it, not with analysis. 2. `substrate/norm-binding` takes `proposals.ts`, `uptake.ts`, most of `binding.ts` and a third of `facts.ts`. 3. The test worlds. `NormsStart.work` may stay, unread, until the last world drops it, so on the day only the six that use binding must change (`obligations`, `standards`, `analysis`, `judgments`, `law`, `policies`).

- **After** `calendar`, `record` and `fetch` (waves 2 and 3), **before** `analysis` (wave 5): wave 4 of `ORDER.md`.
- Four tables change owner: as in `kernel/authority`, the store has no promise for that where a copy already holds data. Rows of withdrawals and of passages of no known place would have to be divided.
- If norms grows past 90 KB, what a layer registers (16 KB) goes next, below it.
- *Canon to reword:* `xcrk91` says that the core owns every norm table and answers "binds"; `kp42a9` that one package owns the shared storage; and an entry for the new package.

*For Bob:* nothing. No member sees a difference.

## The full assignment

Every one of the 162 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `substrate/norms` | `substrate/norm-binding` |
|---|---|---|---|
| ids | 1,252 | 1,252 |  |
| binding | 5,156 | 4,642 | 514 |
| what a layer registers | 16,449 | 16,449 |  |
| the slot the core declares: commitments made under contracts | 2,021 | 114 | 1,907 |
| codes | 3,985 | 3,985 |  |
| a passage whose place could not be told | 1,515 | 1,515 |  |
| a target, the one shape every layer's detail carries it in | 1,436 | 1,436 |  |
| a norm | 14,170 | 14,170 |  |
| portions | 2,549 | 2,549 |  |
| force, per provision | 3,127 | 3,127 |  |
| relations between norms | 6,127 | 6,127 |  |
| overrides | 2,036 | 2,036 |  |
| releasing a restricted norm | 954 | 954 |  |
| whether a norm binds a body | 11,292 |  | 11,292 |
| what was in force on a date | 9,656 | 9,656 |  |
| a measure | 828 | 828 |  |
| withdrawing a fact | 1,039 | 1,039 |  |
| proposals | 8,381 |  | 8,381 |
| reads | 3,869 | 2,940 | 929 |
| **all** | 95,842 | 72,819 | 23,023 |

### `substrate/norms`

- *ids (whole):* `NORM_ID`, `NormId`, `ProposalId`, `FACT_ID`, `FactId`
- *binding:* `NORMS_PACKAGE`, `NORMS_READINGS`, `NORM_BUNDLE`, `Norms`, `NormsStart`, `RegistrationRefused`, `startNorms`
- *what a layer registers (whole):* `NormKind`, `Unbound`, `KindRegistration`, `CoreRelationSet`, `TemporalRole`, `ReferentialRole`, `RelationRole`, `RELATION_ROLES`, `RoleClaim`, `OwnKind`, `DeclarationJudged`, `ForceJudged`, `DetailPath`, `DetailPart`, `NamedDetail`, `namedDetail`, `AdoptionJudged`, `RelationEndJudged`, `DetailValidators`, `LayerRegistration`, `LayerHold`, `KindsClosed`, `Claimed`, `RegistrationMalformed`, `registerLayer`, `openNorms`, `FIND_SCAN_MAX`, `roleKinds`
- *the slot the core declares: commitments made under contracts:* `SlotClosed`
- *codes (whole):* `ArgumentsMalformed`, `TextMalformed`, `DateMalformed`, `NormUnknown`, `KindUnregistered`, `EntityUnknown`, `EventUnknown`, `PassageUnknown`, `PassageOutsideDocument`, `CitationRefused`, `NotAMember`, `DetailRefused`, `DetailNotTaken`, `FactUnknown`, `FactWithdrawn`
- *a passage whose place could not be told (whole):* `PlaceUndetermined`, `judgeCited`
- *a target, the one shape every layer's detail carries it in (whole):* `Comparator`, `Target`
- *a norm (whole):* `HeldState`, `Held`, `PASSAGES_MAX`, `Issuer`, `SourceMatch`, `Instrument`, `CopyKind`, `Copy`, `PeriodBound`, `Period`, `VersionBasis`, `PassageStanding`, `NotPublic`, `Norm`, `SupersessionRefused`, `HeldMalformed`, `PeriodInverted`, `InquiryUnseen`, `RestrictionRefused`, `declareNorm`
- *portions (whole):* `HeldPortion`, `TextNotHeld`, `PortionNotInText`, `PortionHeld`, `PortionUnknown`, `holdPortion`
- *force, per provision (whole):* `Force`, `ProvisionForce`, `ForceHeld`, `ForceUnknown`, `recordForce`
- *relations between norms (whole):* `Relation`, `RelationKindUnregistered`, `RelationEndsRefused`, `RelationSelf`, `RelationUncited`, `EffectiveMissing`, `RelationWrite`, `writeRelation`, `SetUnknown`, `relationsOf`, `relationsAt`
- *overrides (whole):* `Override`, `KindNotTheLayers`, `writeOverride`
- *releasing a restricted norm (whole):* `releaseNorm`
- *what was in force on a date (whole):* `KnownThrough`, `ThroughPastRetrieval`, `recordKnownThrough`, `InForceReason`, `InForceAnswer`, `InForceAsk`, `inForce`, `VersionInForce`, `versionInForce`, `inForceAt`, `normsResting`, `inForceResolver`
- *a measure (whole):* `Measure`, `isMeasure`
- *withdrawing a fact (whole):* `Withdrawal`, `withdrawFact`
- *reads:* `normOf`, `portionOf`, `forcesOf`, `normsOfKinds`, `normsIn`, `versionsOf`
- *New promises, estimated bytes:* takeUpInNorms, NormTaking 2,200; relationToPropose 900; kindHeld 500; judgeAdoptionDetail 900; judgePassages 500; portionsOf 500; withNewerCaptures 700; registerBesideNorms, BesideNorms 1,570
- *Sum:* assigned 72,819 + opening 900 + imports 2,949 + written again 0 + new 7,770 = **84,438**

### `substrate/norm-binding`

- *binding:* `NORMS_WORK_KIND`
- *the slot the core declares: commitments made under contracts:* `Commitment`, `CommitmentsReader`, `registerCommitmentsReader`
- *whether a norm binds a body (whole):* `Adoption`, `AdoptingActRefused`, `recordAdoption`, `Imposition`, `NotAnImposer`, `recordImposition`, `BenchmarkDeclaration`, `declareBenchmark`, `BindingBasis`, `BindingUndetermined`, `Binding`, `binds`, `bindsAt`, `WhomItBinds`, `AdoptionHeld`, `adoptionsOf`, `whomItBinds`
- *proposals (whole):* `NormsProposal`, `HeldProposal`, `proposeToNorms`, `ProposalAdopted`, `ProposalAside`, `TextUnnamed`, `acceptNormsProposal`, `setAsideNormsProposal`, `ProposalUnknown`, `readProposal`, `proposals`
- *reads:* `NormRead`, `readNorm`
- *Written again here, for this piece's own part, bytes:* NORM_BINDING_PACKAGE 427, NORM_BINDING_READINGS 424, NormBindings, its handle 220, its start and what it is given 1,700, RegistrationRefused 204, BINDING_FACT_ID, BindingFactId 320, withdrawBinding 950, bindingResting 600
- *Sum:* assigned 23,023 + opening 900 + imports 2,118 + written again 4,845 + new 0 = **30,886**
