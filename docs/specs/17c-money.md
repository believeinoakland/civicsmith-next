# Money

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: `17a-time-and-events.md`, `17b-organisations-and-people.md`, this one and `17d-obligations.md`.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2, §3, §5C (MONEY), §10, §11 | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. §5C says of itself that it is no longer provisional; the rulings it rests on are Bob's of 5 October 2026 | Whole |
| `build/requirements/` for `money`, `money-checks`, `budget-doctypes` | Each in force | The "Purpose" paragraph and the status line only |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read: the Ladders' §6 to §9A, including §8 on analysis, where totals and calculations are ruled; the two studies the Ladders cite; the body of any requirements file; any module's code.

## What it is

Money is held as stated amounts. Each one, a money fact, is one source's reading of one amount, with its kind, its phase or stage, its basis of accounting, its accounting period, its parties and funds, and a grade.

It is never a single bare "amount", never a total, and never a truth about the world that the machine asserts. On those facts the dimension follows flows from their sources through funds to payees, sets what was committed against what was paid, and sets flows against rules, raising questions and never verdicts.

## Why it matters

> Another very important construct is money: where it comes from and where it goes, but also the rules that govern its movement, the commitments made, the things it buys and the amount produced for goods and services. (Bob, 5 October 2026)

> An investigative mantra is "If you want to understand you must follow the money" and the same is true of other dimensions, singularly and in combination. (Bob, 21 October 2026)

- The founding case is a money case: "$52.6 million diverted over nine fiscal years", the auditor's figure. Civicsmith quotes that figure and never restates it in its own words as a diversion.
- A budget is a plan and an audited statement is a report. Once the two are held as one "amount" they can never be told apart again, and every comparison built on them is false.
- A pattern in money is easily read as proof. The dimension's checks carry denominators and raise questions.

## Terms

| Term | Meaning |
|---|---|
| Money fact | One source's reading of one amount, with its axes and its grade |
| Kind | What sort of amount it is: revenue, expenditure, transfer and so on |
| Phase | Where in the cycle a figure stands: proposed, adopted, adjusted or actual |
| Stage | For an actual figure, how far it has gone: encumbered, incurred, paid; or assessed, collected |
| Basis | The basis of accounting the figure is stated on |
| Period | The accounting period the figure belongs to. Not the date of the occurrence, which is the event's |
| Parties | Who the money is from and to: entity, fund and account, and how the source wrote them |
| Fund | A fund or account, held as an entity with a scheme identifier |
| As read | The figure as the source printed it |
| Money trail | One flow followed across years and labels, declared by a member |
| Attribution | Payments a member counts toward a contract where no identifier joins them |
| Reconciling | Setting two readings of one figure side by side and naming the dimension in which they differ |
| Chain of authority | The appropriation, commitment, invoice and payment a figure rests on |
| Amount check | A comparison of held facts with each other on one contract or one declared flow |
| Detector | A data-defined pattern the machine runs on its own over the facts held |
| Total | A sum. It is a calculation, never a money fact |

## Rules

**Every dimension**

1. Every fact is cited to content, dated, and carries a grade. The grade says how the fact was established, never that it is true.
2. Nobody sets a grade. Each step of derivation can only weaken it. No dimension invents a scale of its own.
3. "Undetermined" is a first-class answer, given with its reason. It is never a default and never zero, and it is counted apart.
4. A statement of absence names which of the record's four search levels it was found at. What lies beyond them is "outside the record's reach".
5. Each fact has one owner. Every one-owner rule is a check at the record's gate, not a writer's convention.
6. The machine looks, finds, proposes and prepares. A member declares, adopts, determines, files and sends.
7. Machine words are labelled as the machine's until a member keeps them. Proposals are stored apart.
8. Extraction is targeted. The machine reads facts out of documents and tables only at a member's request for a basis or a claim, or by a member's act scoped to a body and a period. It never sweeps every reading.
9. No jurisdiction is in product code. Rules, holidays, weekends, vocabularies and vendor encodings are profile data with citations.
10. A score standing for a judgment is a signal, never a fact. It is shown only after a false-alarm test, is never cited by a claim, never moves a grade or a finding, and is never stored as a label on a person. A ranking by a stated, measured quantity is analysis and is allowed.
11. Nothing in a dimension may slow members' everyday reads and acts. Heavy or paid work runs in the background.

**The axes of an amount**

12. Every amount names its kind, its phase or stage, its basis, its currency and its period. No amount is held without them.
13. The axes are separate and each is a closed list:

| Axis | Values |
|---|---|
| Kind | revenue, expenditure, transfer, allocation, payment, contribution, gift, income, behested, settlement, debt, balance, fee charged, other |
| Phase | proposed, adopted, adjusted, actual |
| Stage, for an actual | encumbered, then incurred, then paid; or assessed, then collected; and signed adjustments of a named fact |
| Basis | budgetary, cash, modified accrual, accrual, undetermined |

14. The period is the accounting period only, held with precision and zone. The date a payment happened is the event's date, not the money fact's.
15. Fiscal years are mapped to dates per body, from the profile, by the one time engine (`17a-time-and-events.md`).

**The figure itself**

16. An amount is an exact decimal with a currency. No floating-point arithmetic is used on money.
17. Every amount keeps the figure as read: as the source printed it.
18. Every amount has an explicit sign.
19. Every amount states its precision: exact, rounded, approximate or a range.
20. Amounts at different precision are not a contradiction. "About $2 million" and "$2,097,431" may be the same transfer.
21. A figure read from a scan or by a machine is marked as such, and that never raises a grade.
22. A figure's revision history is evidence.

**One source, one grade on two axes**

23. Each money fact cites exactly one source: a part of captured content (a page region, a cell, a range, a table, or a row of a table derived from captured bytes), or another money fact.
24. A money fact's source is never a calculation.
25. A money fact carries a two-axis grade: one for the reading, one for the parties.
26. A fact drawn from a table a member bound, with identifiers at both ends, may be written by the machine and is marked as machine-written.
27. Until reading figures from PDFs is measured and passed, a figure from a PDF enters as a typed transcription attested by a second member.

**Parties and funds**

28. Payer and payee live on the money fact, once. They are never roles on an event.
29. Funds and accounts are entities with scheme identifiers, so flows join by identifier. A fund is never a name held as text.
30. A fund's balance uses the classes of its fund type's family.
31. A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade. Never by name alone as a fact.
32. Money a person gave or received is a money fact with that person as payer or payee. It is never a line between entities.
33. The money dimension does not depend on the people records or on obligations. It reaches a person only as an entity.

**Refusing to sum across axes**

34. A total is given only within one kind, one phase or stage, one basis, one currency and one period.
35. A total across any of those is refused, and the refusal names the axis.
36. Transfers between funds are flagged when amounts are summed across a whole city.
37. A total is a calculation. It is never entered again as a money fact.
38. A reading that differs from another is reconciled by naming the dimension that differs: basis, period or rounding. No event is created only to join two readings.

**Ledgers and bulk tables**

39. A ledger stays a captured table: a checkbook, a payroll, a contract register, a campaign-finance filing. It becomes money facts only at a member's request.
40. A captured register is held as hashed tables, read only on request, and never enters members' reads unless asked.
41. Until a member's request reads rows into facts, a ledger's rows are not connections, and a read says so by its search level.
42. Reading a financial document is not extraction. A reader presents its tables with every figure exactly as printed and the scale its heading states, and writes nothing to the record.
43. A check over rows not yet read into facts is a calculation. It may write money facts only when a member asks.

**Flows, trails and attribution**

44. A money trail is declared by a member. Each inclusion and each exclusion is the member's act, with a reason.
45. The machine may propose inclusions, labelled.
46. Where no identifier joins a payment to a contract, a member may attribute it. The read says "attributed by a member", with the reason.
47. Following a flow is a preset of the one exploration, as of a period, each hop cited and graded.
48. A change order is an actual, encumbered, signed amount. It concerns a change-order event that amends the award.

**Committed against paid, and rules**

49. A commitment's amount is a money fact that an obligation cites. An obligation never holds an amount (`17d-obligations.md`).
50. A rule on the movement of money is a norm or an obligation, never a thing of this dimension: a restriction, a threshold, a transfer authority, a fee limit.
51. Setting a flow against a rule or a commitment raises a question, never a violation.
52. The chain of authority is read with the level searched. It never answers "unauthorised".
53. "Improper" is never a stored state.

**Checks**

54. An amount check compares held facts with each other on one contract or one declared flow: committed against paid, a signed amount against its award, change orders against the award.
55. Checks that involve no amount stay with declared flows: an award without a solicitation, a single response, payments past term by date.
56. A detector is data-defined and carries its denominator and its cited derivation.
57. The machine runs detectors on its own. A member may add one, or switch any one off per project.
58. A detector's results are held in their own table. They reach members only as "Noticed", labelled as the machine's, as a hypothesis.
59. No detector is shown before its false-alarm rate is measured.
60. Nothing a check produces is a fact, a finding about a person, or a score standing for a judgment. It is never called a "conflict".
61. A ranking by a stated, measured quantity names its quantity, scope and period, and is a calculation. "The contractor with the most Public Works business, FY2024, with its share" is allowed.

**The group's own money**

62. The group's own money is followed like anyone else's.
63. It is never marked as the group's. No "ours" mark is stored or derived, and there is no separate ledger of the group's money.
64. A fee quote stays the group's correspondence. The fact of what was paid cites it.
65. The standing ban on budget and cost entries in a group's action plan is unchanged.

**Words and naming**

66. Civicsmith's own words for money are "committed", "spent", "paid", "money trail" and "counted toward this contract".
67. Civicsmith never says "ledger", "obligation", "diverted" or "misused" in its own words.
68. A private payee is named in a published case where the payment bears on the finding. Otherwise the case says "a private party" with the amount.
69. An answer's figure is accepted only when it is a money fact or a calculation.

## How it works

### What money is not

| The thing | Where it is held |
|---|---|
| The occurrence an amount quantifies: a payment, a transfer, an award | An event |
| A promise to pay | An obligation that cites the amount |
| A rule of movement | A norm, or an obligation's prohibition |
| Arithmetic: totals, unit costs, budget against actuals | A calculation |
| A bulk ledger | A captured table |

### Following a flow

A member records an amount as a source states it. The canon's example: "FY2023-24, actual, paid, accrual basis: $2.1M, Sewer Service Fund → General Purpose Fund (cited)." The member then declares a trail: one flow followed across fiscal years and across changes of label, each inclusion with its reason. The founding case's trail is the Sewer Service Fund transfers over nine fiscal years, with the later cost allocations included by a member's stated decision.

### Reconciling two readings

Two sources of one figure disagree. The read names why: one is on the accrual basis and the other on the budgetary basis; or the periods differ; or one is rounded. That is an answer, not a contradiction.

### Committed against paid

The canon's example of the output: "Noticed: $3.4M paid on a $2.0M contract; two change orders held, $0.6M committed; $0.8M not explained at levels 1–2." It states what was found, at what search level, and concludes nothing.

### What money buys

A money fact may state what was bought, with quantities. Unit costs and budget against actuals across years are calculations over those facts, each year's cost and count cited, and a year with no source held reads "undetermined".

## The ladder

Each rung assumes every rung below it. Every rung keeps every rule above.

| Rung | What it adds |
|---|---|
| L0 Figures cited | Cite the passage, cell, range or table that holds an amount; formulas and hidden sheets as evidence |
| L1 Money facts held | An amount recorded as stated, with kind, phase or stage, basis, period, parties and fund, one source and a grade; totals only within one of each axis |
| L2 Flows and trails | Money followed from sources through funds to payees as of a period; member-declared trails across years and labels; chains of authority; balances in the classes of their fund type; reconciling that names the dimension that differs |
| L3 Rules and commitments | Restrictions, thresholds and transfer authority held as norms and obligations; commitments against payments, change orders included; amount checks raised as questions |
| L4 What money buys and delivers | Purchases and quantities; unit costs over years; budget against actuals across years; data-defined patterns with denominators |
| L5 Captured, assisted, watched | Whole ledgers and registers captured as tables and read into facts on request; proposals from budget books, labelled; changed sources told once; plain questions |

What must exist first, across dimensions: L1 needs entities, events, lines, norms and declared flows to refer to, and exact decimals in the calculation engine; L2 needs the one exploration; L3 needs obligations; L4 needs the readers for budget books and financial reports, and calculations.

## Who does what

| | Does |
|---|---|
| A member | Types or includes every figure; attests a second member's typed figure; declares a trail and each inclusion and exclusion, with a reason; attributes a payment to a contract; asks for rows of a ledger to be read into facts; adds or switches off a detector; decides which "Noticed" items to pursue |
| The system | Refuses a total across axes, by name; reconciles two readings; derives committed against paid and the chain of authority; runs amount checks and detectors; writes facts from a table a member bound where identifiers back both ends |
| The assistant, where enabled | Proposes money facts, the roles of a table's columns, and trail inclusions, labelled, at a member's request. Never a sweep over every budget book |

## Settled and open

**Settled,** by Bob's rulings of 5 October 2026 as the Ladders record them: money as stated amounts on separate axes; exact decimals; the refusal to sum across axes; one source per fact, never a calculation; ledgers as tables until asked; commitments as amounts an obligation cites; questions and never verdicts; the group's own money followed and unmarked; detectors run by the machine and shown as labelled hypotheses; the words members see; when a private payee is named.

**Open, as the sources record it:**

- Figures from PDFs wait on a re-measurement of how exactly they are read (rule 27).
- Which identifiers join awards and contracts to payments in a real city. Oakland publishes no contract or purchase-order numbers, which is why attribution (rule 46) exists.
- The Ladders list measurements to make first, among them the export format and basis statement of a city's finance portal, and whether any vendor-payment ledger is published at all.

**Stated two ways in the sources; the later is followed here:**

- The Ladders' §5C places amount checks and detectors in the money store, with a split "if" size requires it. The requirements files record that the split was made: checks and detectors have their own owner, and restrictions, thresholds, transfer authority and pay obligations belong to obligations. Rules 54 to 60 follow the split.

**Added by the re-architecture, 16 and 17 December 2026:**

- Each dimension is one package that meets one contract and is read across by one traversal.
- Time and money are built first, before inquiry, to prove that contract. The map's reason for choosing money: it is table-heavy and has document kinds of its own, unlike time.
- The record is global to the group. Money facts carry no project. A detector switched off "per project" (rule 57) is a project's own setting.
- Nobody, member or machine, sets a grade.
- A machine score is a signal, shown only after a false-alarm test and never stored as a label on a person. Rules 10 and 58 to 60 already hold this.

**Not settled by the map:**

- Money is built before obligations, norms and the organisations package. Rule 33 keeps it free of people and obligations, but a money fact may concern a line or a norm (L1's needs above). How the first build refers to dimensions that do not yet exist is a contract question. The canon's own order puts money after events, lines, norms and declared flows.
- Whether checks and detectors are one package with money facts or a part inside it.

## In the new architecture

- **Packages:** `substrate/money` for money facts, trails, attribution, checks and detectors (substrate tier, wave S1); `found/readers-civic` for the readers of financial documents (wave S1); exact decimals in `found/calc`, which the map schedules for wave S2 with calculations.
- **Contract:** `kernel/dimension`. The package cites content for every record with a grade, registers its record and relationship kinds, writes through the one write path in `kernel/record`, and publishes typed reads.
- **Traversal:** `substrate/traverse`. Flow walks are its presets.
- **Totals:** `substrate/analysis`, wave S2. Until it exists the dimension can refuse a sum but the map names no home for an allowed one.
- **Storage scope:** meaning. Group-wide; no project.
- **`kernel/work`:** proposing money facts and trail inclusions is looking, returned as a proposal.
- **`kernel/scheduler`:** detectors run in the background. The map does not place them.

## In the old code

- **Modules:** `money`, `money-checks` (old layer 5); `budget-doctypes` (old layer 1).
- **What the canon says is built:** each module's requirements file is in force. The status lines report every requirement met for `money-checks` and `budget-doctypes`, and for `money` all but two later ones (who recorded a fact from a passage; the money trail). The Ladders' own account is dated 5 October 2026, before these modules existed, and is out of date.
- **Not established here:** how far L4 and L5 are built.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1, §2 (MONEY, ANALYSIS's last item, CONNECTIONS, cross-cutting rulings), §3, §5C, §10, §11.
- `build/requirements/money.md`, `money-checks.md`, `budget-doctypes.md`: "Purpose" and status line.
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` (the scope table only) and `docs/harvest/PRINCIPLES.md` in this repository.
