# How `substrate/money` is split

*Built on 25 December 2026 with what 714 adds (pull request 778, item [802](../../../harvest/rulings/802.md)); the worlds and `substrate/contracts` followed (787), and the screens (790). `substrate/money` has 88,452 bytes, and `substrate/money-sums` 44,651. Drawn that day, under rulings 528 and 529, before what the rule on figures ([714](../../../harvest/rulings/714.md)) adds to it. Measured from `contract.ts` on `main` (93,640 bytes, bound to its code), item by item, by script. The whole contract was read, and which source file reads which table and which other file. Both contracts were put together by script and measured, with the new functions and what the rule adds written out in full once; those words are a measure and stand in no contract. No second reader has read this drawing. Bob has agreed to it (`qcy604rqg`, item 770).*

**In short**
- **Two packages:** `substrate/money` **73 KB** (every amount as its source wrote it, with members' trails and attributions) and, above it, `substrate/money-sums` **29 KB** (adding, comparing, checking against a contract, and the detectors). With what the rule adds: **79 and 33**. Undivided it would be 103.
- **The cut runs where the rule does:** a figure is *held* as its source wrote it, and whether two count as one is judged when they are *used* (`47tz5j`, `5hqfdw`).
- **It divides the code and the tables:** about 85 of 295 KB of source and 7 of 15 tables go up.
- **Who changes:** `slice/contradiction`, `ui/subjects`, `edge/words`, `app/plane`; on paper `slice/understanding`; and 19 test worlds lose two lines each.
- **Which reading of one payment counts** is answered in one place, and is chosen with each question, never stored. That ends the open flaw `nzc6x7mf5`.
- **Worst cost:** five jobs, of which one is for the cut alone; and 7 tables change owner, which is free only until the first installation.

## The pieces

| Piece | What it holds | Items of today | Assigned | New promises | **Bound** | **With the rule** | Source, est. |
|---|---|---|---|---|---|---|---|
| `substrate/money` | The money fact and its axes, parties, period, source and grade; recording, withdrawing, attesting; writing from a table; every read of facts, the feed, the search; flows and the chain of authority; trails and attributions; a fund's type; the assistant's proposals; the slots for lines, tables and hypotheses | 128 | 64.9 | 3.1 | **73** (72,855) | **79** (78,772) | 210 KB |
| `substrate/money-sums` | Whether facts may be added; two readings reconciled; what was committed and paid on a contract, and a debt's schedule; the amount checks and their parameters; the detectors, their switches, gates and results; the slot for a member's position in a project | 39 | 23.3 | 2.9 | **29** (29,377) | **33** (33,445) | 85 KB |

KB are thousands of bytes. `substrate/money` then has 11 KB to the 90 at which it would be cut again. It stays over 75, so two checkers read it; one reads `money-sums`.

**What decides where a new item goes:** what is true of a fact, or was said of it by its source or a member, whoever asks, goes to `money`. What comes of taking facts together for a question goes to `money-sums`.

**What the rule adds** (from [`rulings-figures.md`](../port/owed/rulings-figures.md)), as written out: 5.4 KB to `money` (a fact's standing with its words and passage, in every act, read, name and search; the act by which a member says whether two facts state one figure or two; `statesOf`) and 3.7 KB to `money-sums` (what is chosen for a sum; what it waits for; a period suggested; what was left out and why; `standing` among what may differ), with 0.6 for new lines on items that stand. The types of standing, resolution and way of combining are `found/calc`'s.

**What else is asked of money.** `slice/registers` wants its rows made money facts at a member's request ([`OWED.md`](../port/OWED.md), some 1 KB, in `money`). The contracts on paper in [`contracts/`](contracts/) take nothing that it doesn't have. The other notices open on it are the entries of the rule. Of the two flaws that `rulings-figures.md` asks to be raised, one is money's (`nzc6x7mf5`); the other stands on `substrate/datasets` (`n09de5ydk`).

## Which cut disturbs fewest

| Cut | `money` then, with the rule | Who changes | Verdict |
|---|---|---|---|
| None | 103 | nobody | Not allowed (528) |
| **What is made of facts, above** | **79, and 33 above** | **four packages, one paper, 19 worlds by two lines** | **Drawn here** |
| The checks and detectors alone, above | about 88 (estimated) | three packages, the same worlds | At the line at once, and the sums they rest on would be offered upward |
| The detectors alone, above | about 94 (estimated) | the same | Over the line |
| All types, beneath | about 56, and 56 beneath (estimated) | nobody | The most room, one job. But no code is divided, and the rule itself would touch both: it adds a field to a fact and to every act that takes or gives one. It can still follow, item by item |
| Trails and attributions above too | about 73 (estimated) | the same, and the work kinds | The assistant proposes a fact *or* a fact's place in a trail by one act, held in one table. That act, its list, its acceptance and its setting aside would be needed twice. And a trail is something members said, not something made of facts |

## What crosses

One direction: `substrate/money-sums` rests on `substrate/money`, and nothing of `money` asks upward. Everything else it rests on (`found/calc`, `found/civil-time`, the kernels, `calendar`, `contracts`, `entities`, `time`, `traverse`) `money` rests on today, and nothing among those uses either, so no circle can come of it. The name is used nowhere else.

**What `money` newly gives,** 3.1 KB:

1. `standingFactsOn`: the standing facts of a phase and stage that concern given ids, as the call may see them, and whether any was left out for sight. By that a check that rests on an unseen fact is withheld whole (`gkb9v6`).
2. `factsAttributed`: the same for the payments that members counted toward a contract.
3. `setsIncluding`: each set with the facts it includes, for detectors over sets.
4. `moneyMoved`: a text that differs once a fact, an act in a set or a fiscal year has moved, so the detectors know they are due. Today `recordFact` and `actInSet` write that mark into the detectors' own table. The text is read *before* a run, so what comes in during one brings on the next.
5. `hypothesisNamed`: the test is filled once, in `money`, for both.

With the rule, 6. `statesOf`, below. `factOf`, `factsListed` and `factsOutside` serve as they are.

**What they must never do.** `money` never says which state counts, nor answers a sum. `money-sums` never keeps a sum or a choice, and never works out by itself whether two facts are one payment. That a fact was left out for sight is told to no caller of an op.

**What rests on a limited document** parts in two readers. `factsResting` keeps trails, attributions, adjustments and funds. `parametersResting`, above, tells a check's parameter and a detector's version. The root gives both to `intake/withholding`.

**No act touches two pieces.** Each write stays one transaction in one package. The only write that crossed is the mark, which 4 replaces.

## Facts with one holder

| Fact | Holder |
|---|---|
| what a source says: the figure, its axes, its period, its standing | `money`, on the fact |
| that two facts state **one figure or two** | `money`: a member's act with a reason, the latest governing, or undetermined (`statesOf`) |
| in what order the states of one figure stand | `money` (`statesOf`), by the sources' own dates, asked of `substrate/time`; one without a date stands out of order |
| **which reading of one payment counts** | **nobody holds it. It is chosen with each question (`h8fhyy`) and judged by one function, which every sum goes through** |
| whether facts may be added, over which period, and what is suggested | `money-sums` |
| what was committed and paid on a contract | `money-sums`, worked out at each read |
| whether a fact is held, seen, withdrawn; its period now | `money` |
| whether a payment is counted toward a contract | `money`: the latest act in an attribution |
| whether a detector is on, its gate, what it noticed | `money-sums` |

**The one function that says which states count** is best put in `found/calc`, beside the types it works on. It is given the figures, their states and dates and what was chosen, and answers which count, which are left out and why, or what must be chosen first. `substrate/analysis` needs the same judgment for the figures it cites, and must not work it out again.

**What one figure in several states goes through,** at each use:

| How two facts stand | In a sum | What moves it on |
|---|---|---|
| nothing alike, or two rows of one document | each counts | |
| alike in all axes, parties and what they concern, from two documents, and nobody has said | undetermined, both named | a member says one or two |
| said to be two | each counts | a later act |
| one figure, the amounts equal | counts once | |
| one figure, the amounts differ, nothing chosen | waits, all shown, none leading (`dk2vmd`) | a choice given with the question |
| one figure, a choice given | the chosen one counts, the others are named as left out | it holds for that answer alone |

A fact withdrawn leaves the table, and its figure stands by the states that are left. An unseen state is never told of; in a check it withholds the answer, as now. A detector has nobody to ask: where the amounts differ, its subject is undetermined and counted apart.

*Two of these were the session's reading, and Bob has agreed to them (item 770 (c)):* that likely doubles aren't added until a member has spoken, and what a detector does. `rulings-figures.md` says of a contract's sum "The later state counts, or, where the member must choose, the side is undetermined". The canon (`dk2vmd`) has a calculation wait wherever the figures differ, so the first half holds only once "the latest" was chosen.

## Who uses it, and what each changes

| User | Uses | Changes for the cut | For the rule |
|---|---|---|---|
| `slice/contradiction` | `factOf`, `factsListed`; `reconcile`, `ReconcileDimension` | the last two from `money-sums`, and its handle | its own test for the same payment (`same_payment`) asks `statesOf`, so that a preliminary figure is no contradiction |
| `ui/subjects` | thirteen acts and reads, and types; `contractChecks`, `reconcile`, `AmountCheck`, `Reconciled` | the last four from `money-sums`; the ops keep their names | the standing, the choice and the act that says one or two |
| `edge/words` | the codes and closed lists | those of sums, checks and detectors move to a heading of their own | the new words |
| `app/plane` | the start, slots, readings | one start more; `contractMoneyReader`, `registerPositionReader` and the second reader of what rests on a document from there; two lines leave money's start | |
| `slice/understanding` (paper) | `detectorNoticedBy` | one import and one handle | |
| `substrate/contracts` | is given the contract's money through its slot | nothing | its reader takes the choice along |
| `substrate/datasets` | `writeFactsFromTable`, `BoundRow` | nothing | gives a table's standing with its rows |
| `substrate/analysis` | `factOf` | nothing | asks `statesOf` |
| `substrate/obligations`, `organisations`, `interest-checks`, `patterns`; `slice/export`, `ui/find`; on paper `determinations`, `success-records`, `projects`, `case-checks` | facts and types | nothing: `PositionReader` and `ContributeReader` stay types of `money` | whoever records a fact states its standing |
| 19 worlds: `analysis`, `datasets`, `interest-checks`, `judgments`, `obligations`, `organisations`, `patterns`, `people`, `case-drafts`, `contradiction`, `export`, `following`, `import`, `inquiry`, `registers`, `review-copies`, `steps`, `tools/world`, `tools/world-docket` | `startMoney` | `scheduler` and `contribute` leave the start. Only those of `contradiction` and `export` also start `money-sums`; the list in the test of `slice/restore` names it | the seven that call `recordFact` give a standing |

The worlds can be left until last: for one merge the two fields of `MoneyStart` are optional and unread.

## When it is built

After `found/civil-time` and `found/calc` (step 1 of `rulings-figures.md`), and before `substrate/analysis`. The cut and the rule go in together, so that the long tests above money run once for both and not twice.

1. **The contracts,** both, with what the rule adds, read by somebody else against the whole of today's. The entries of the canon go with them.
2. **The name and its users:** `money-sums` with its own start, while it still passes its items on; then `slice/contradiction`, `ui/subjects` and `app/plane` take them from there. This is the one job that the cut alone costs.
3. **`money`:** what goes up is taken out, and standing and states come in.
4. **`money-sums`:** the sums, checks and detectors are moved, not written anew; what counts, the period asked for and the suggestion are written. The flaw closes here.
5. **The worlds,** 19, and the two fields go. `substrate/contracts` takes the choice along.

3 and 4 land as one pull request, with `app/plane` and `edge/words`. `substrate/datasets` (a table's standing) can go beside 1 to 3. The jobs of waves 8 to 11 that open the same worlds go first, or meet 5 in the same files.

**Where it would be cut again:** `money` at 90, by its types beneath, which changes no user; `money-sums` by the detectors (about 12 KB), which touch nothing of the rest but a sum. Both are far off.

## For whoever writes the contracts

- *Tables that go up:* the checks' parameters and the detectors' six, of which two (due, and the years last read) become one kept text. *New in `money`:* what members said of two facts.
- *States linked through a third* are linked too, unless a later act parts them. A link between facts that differ in an axis or a party is refused by name, and an adjustment (`adjusts`) is no state.
- *`moneyMoved` and a copy put back:* a kept text that isn't the present one only brings on a run, so nothing has to be repaired.
- *Canon:* a new entry for `substrate/money-sums` under the substrate packages, implementing the groups `spvyjw` (totals and reconciling) and `bkt87w` (checks and detectors), with `g2kmmr`, `ff7mcn`, `zdtd89` and `1h6fmx`; `bb0wwv` says today that money refuses sums and has the checks, and is reworded. The entries of the rule are divided as the facts are above. No rule changes.
- *Tests worth writing first:* one that walks the table of states, through a sum, a contract's page and a detector; and one that a check resting on an unseen fact is withheld.

*For Bob:* he has agreed to it and to the two readings above (item 770 (c)). The split alone changes nothing a member sees.

## The full assignment

Every one of the 167 exported items, by the section it stands in today, each in exactly one piece (by script). Bytes.

| Section of today | Bytes | `money` | `money-sums` |
|---|---|---|---|
| ids | 941 | 941 |  |
| binding | 4,767 | 4,767 |  |
| the slots money declares | 5,116 | 4,467 | 649 |
| what money offers the slots of lower packages | 2,450 | 638 | 1,812 |
| the axes of an amount | 4,857 | 4,857 |  |
| parties and funds | 2,038 | 2,038 |  |
| a money fact | 4,959 | 4,959 |  |
| what an act or a read is given | 4,150 | 2,542 | 1,608 |
| codes | 5,716 | 5,716 |  |
| acts on facts | 7,523 | 7,523 |  |
| reads of facts | 10,198 | 10,198 |  |
| what money answers to a search | 2,134 | 2,134 |  |
| totals and reconciling | 4,033 |  | 4,033 |
| flows, trails and attribution | 8,043 | 8,043 |  |
| funds | 1,621 | 1,621 |  |
| amount checks | 6,722 |  | 6,722 |
| detectors | 8,495 |  | 8,495 |
| what the assistant proposes | 4,422 | 4,422 |  |
| **all** | 88,185 | 64,866 | 23,319 |

### `substrate/money`

- *ids (whole):* `MONEY_FACT_ID`, `MoneyFactId`, `MONEY_SET_ID`, `MoneySetId`
- *binding (whole):* `MONEY_PACKAGE`, `MONEY_READINGS`, `Money`, `TeamFiscalYearReader`, `ContributeReader`, `MoneyStart`, `RegistrationRefused`, `MONEY_WORK_KINDS`, `startMoney`
- *the slots money declares:* `SlotClosed`, `LineReader`, `registerLineReader`, `PositionReader`, `TableKey`, `BindingKey`, `AdoptedBinding`, `BindingResolver`, `registerBindingResolver`, `HypothesisTest`, `registerHypothesisTest`
- *what money offers the slots of lower packages:* `moneyLane`
- *the axes of an amount (whole):* `MoneyKind`, `Phase`, `Stage`, `STAGE_FAMILIES`, `Basis`, `FiscalYearUnread`, `AccountingPeriod`, `DebtPart`
- *parties and funds (whole):* `Party`, `FundType`, `BalanceClass`, `BALANCE_FAMILIES`
- *a money fact (whole):* `FactSource`, `ReadingMethod`, `MoneyGrade`, `FigureAttestation`, `Withdrawal`, `MoneyFact`, `FactRead`
- *what an act or a read is given:* `PassageAsked`, `PeriodAsked`, `PartyAsked`, `BuysAsked`, `SourceAsked`
- *codes (whole):* `ArgumentsMalformed`, `TextMalformed`, `ContactInText`, `FigureMalformed`, `VocabularyUnknown`, `StageMismatch`, `PeriodMalformed`, `BalanceClassRefused`, `SourceNotOne`, `PassageUnknown`, `DocumentNotInUse`, `PassageOutside`, `PassagesUnreadable`, `CitationRefused`, `FactUnknown`, `BindingRefused`, `BindingsUnreadable`, `EntityUnknown`, `EventUnknown`, `LineUnknown`, `LinesUnreadable`, `ConcernsObligation`, `HypothesisCited`, `HypothesesUnreadable`, `NotAMember`, `FactWithdrawn`, `AttestationRefused`, `InquiryUnseen`
- *acts on facts (whole):* `recordFact`, `withdrawFact`, `attestFigure`, `BoundRow`, `RowRefusal`, `RowWritten`, `RowsOver`, `writeFactsFromTable`
- *reads of facts (whole):* `readFact`, `moneyOf`, `factsFromPassage`, `SideLabel`, `FactLabel`, `factLabelsOf`, `factOf`, `factsResting`, `factsOutside`, `factsConcerning`, `FactPosition`, `FactChanged`, `factsChangedAfter`, `factsListed`, `factsOfParty`, `flowKind`
- *what money answers to a search (whole):* `MONEY_FACT_TYPE`, `MONEY_LOOK_MAX`, `MONEY_FIND_FIELDS`
- *flows, trails and attribution (whole):* `SetPurpose`, `SetAct`, `MoneySet`, `SetUnknown`, `NotAContract`, `ActStanding`, `createSet`, `actInSet`, `readSet`, `setsOf`, `followFlow` (`authorityChain` with its two types went to `substrate/money-sums` later, for want of room here: it only reads)
- *funds (whole):* `FundTypeAbsent`, `setFundType`, `FundTypeRead`, `fundTypeOf`
- *what the assistant proposes (whole):* `MoneyProposal`, `proposeToMoney`, `openMoneyProposals`, `ProposalUnknown`, `acceptMoneyProposal`, `setAsideMoneyProposal`
- *New:* `FactsGiven`, `standingFactsOn`, `factsAttributed`, `setsIncluding`, `moneyMoved`, `hypothesisNamed`. With the rule: `FactStanding`, `StandingAsked`, `SameSaid`, `NotOneFigure`, `SameStanding`, `sayWhetherSame`, `FigureState`, `StatesHeld`, `statesOf`

### `substrate/money-sums`

- *the slots money declares:* `registerPositionReader`
- *what money offers the slots of lower packages:* `contractMoneyReader`
- *what an act or a read is given:* `CitesAsked`, `PopulationAsked`, `ConditionAsked`, `ParameterAsked`
- *totals and reconciling (whole):* `SumAxis`, `Summable`, `FactsOver`, `summable`, `ReconcileDimension`, `Reconciled`, `reconcile`
- *amount checks (whole):* `Noticed`, `CheckParameter`, `AmountCheckName`, `AmountCheckUndetermined`, `AmountCheck`, `ParameterUnknown`, `stateCheckParameter`, `contractChecks`, `InstanceUnknown`, `flowChecks`
- *detectors (whole):* `DetectorId`, `Population`, `Detector`, `DetectorUnknown`, `RecipeMalformed`, `PopulationRefused`, `NotAContributor`, `PositionsUnreadable`, `NotAnAdministrator`, `GateMalformed`, `defineDetector`, `switchDetector`, `recordDetectorGate`, `detectors`, `detectorResults`, `detectorNoticedBy`
- *New:* `MONEY_SUMS_PACKAGE`, `MONEY_SUMS_READINGS`, `MoneySums`, `MoneySumsStart`, `startMoneySums`, `parametersResting`. With the rule: `SumChosen`, `WaitsOn`, `Suggested`, `LeftOut`
