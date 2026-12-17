# Money

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: `17a-time-and-events.md`, `17b-organisations-and-people.md`, this one and `17d-obligations.md`.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2, §3, §5C (MONEY), §10, §11 | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. The amendment note at the document's head (line 7) says §5A to §5C are no longer provisional. §5C's own header says it was written by a design session under Bob's delegation from a study and two reviews, with Bob's rulings of 5 October 2026 as premises, and that each rung is re-verified when its stage is planned (line 620) | Whole |
| `build/requirements/` for `money`, `money-checks`, `budget-doctypes` | Each in force | The "Purpose" paragraph and the status line; in the verification of 17 December 2026, the bodies of `money` and `money-checks` at the requirements it named |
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
| Money fact | One source's reading of one amount, with its axes (kind, phase or stage, basis, currency, period) and its grade |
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

1. Every fact carries its basis and a grade that says how it was established, never truth. (For a money fact, the basis is its one source, rule 23.)
2. A grade comes from the evidence. A letter a member writes, where a rule allows one, is bounded by a ceiling the record computes. Each step of derivation can only weaken a grade. No dimension invents a scale of its own.
2a. A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning. A confidential source's grade in a published case cannot equal a named source's.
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
22a. Withdrawing a money fact deletes nothing: the fact remains, shown withdrawn with who, when and why, and is never counted. A fact's adjustments are answered beside it, never netted into it.

**One source, one grade in two parts**

23. Each money fact cites exactly one source: a part of captured content (a page region, a cell, a range, a table, or a row of a table derived from captured bytes), or another money fact.
23a. A money fact follows its source capture's visibility; a fact whose source is another fact follows that fact's. A check's or detector's result is answered only to a viewer who may see every input it cites.
24. A money fact's source is never a calculation.
24a. No hypothesis appears in any field of a money fact, or as an input, subject or parameter of a check or detector.
25. A money fact carries a grade in two parts: one for the reading, one for the parties. These are parts of the fact's grade, not axes of strength; strength has three axes, capture, connection and testimony.
26. A fact drawn from a table a member bound, with identifiers at both ends, may be written by the machine and is marked as machine-written.
27. Until reading figures from PDFs is measured and passed, a figure from a PDF enters as a typed transcription attested by a second member.

**Parties and funds**

28. Payer and payee live on the money fact, once. They are never roles on an event.
28a. A party the source does not state reads "not stated in this source". It is never filled from another fact, an event's participants or an entity's role.
29. Funds and accounts are entities with scheme identifiers, so flows join by identifier. A party may also be held only as the source wrote it; such a party joins nothing.
30. A fund's balance uses the classes of its fund type's family.
31. A vendor is matched by an identifier at both ends, or by a member's attribution at the lowest grade. Never by name alone as a fact.
32. Money a person gave or received is a money fact with that person as payer or payee. It is never a line between entities.
33. The money dimension does not depend on the people records or on obligations. It reaches a person only as an entity.

**Refusing to sum across axes**

34. A total is given only within one kind, one phase or stage, one basis, one currency and one period.
35. A total across any of those is refused, and the refusal names the axis.
36. Transfers between funds are flagged when amounts are summed across a whole city.
37. A total is a calculation. It is never entered again as a money fact. A read of money facts answers facts, never a total.
38. A reading that differs from another is reconciled by naming the dimension that differs: basis, period or rounding. No event is created only to join two readings.
38a. Reconciling answers "consistent" where two readings are equal, or equal within the coarser one's precision. Otherwise it names each dimension that differs (basis, period, rounding, kind, phase or stage, currency, parties) with the value on each side. It never answers "contradiction".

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
49a. A money fact never concerns an obligation. The link between them lives on the obligation.
50. A rule on the movement of money is a norm or an obligation, never a thing of this dimension: a restriction, a threshold, a transfer authority, a fee limit.
51. Setting a flow against a rule or a commitment raises a question, never a violation. Committed against paid never answers "overpaid".
52. The chain of authority is read with the level searched. It never answers "unauthorised".
53. "Improper" is never a stored state.

**Checks**

54. An amount check compares held facts with each other on one contract or one declared flow: committed against paid, a signed amount against its award, change orders against the award.
54a. A threshold or share a check reads is a parameter stated in the check's definition with its citation (a held norm or the member's own word), never a default. A check with none answers "undetermined: no threshold stated".
55. Checks that involve no amount stay with declared flows: an award without a solicitation, a single response, payments past term by date.
56. A detector is data-defined and carries its denominator and its cited derivation.
56a. A detector's subject is a money fact, a money set, a contract or a pattern over facts, never a person. No result, label or text says "violation", "breach", "conflict" or "suspicious", or ranks a person.
57. The machine runs detectors on its own, but only those switched on for a project. A detector is off for a project until a member who takes part in that project switches it on; the latest act governs. A member may add a detector.
58. A detector's results are held in their own table. They reach members only as "Noticed", labelled as the machine's, as a hypothesis.
58a. Everything labelled "Noticed" that reaches a member carries the mark "Hint · machine work". Words shown to a member call what the machine raised a "hint", never a "signal".
59. No detector is shown before its false-alarm rate is measured.
59a. A detector version's results are shown only where its recorded false-alarm rate, measured on a named gold set, is at most 20%. Every other result is withheld and not counted.
60. Nothing a check produces is a fact, a finding about a person, or a score standing for a judgment. It is never called a "conflict".
61. A ranking by a stated, measured quantity names its quantity, scope and period, and is a calculation. "The contractor with the most Public Works business, FY2024, with its share" is allowed.

**The group's own money**

62. The group's own money is followed like anyone else's.
63. It is never marked as the group's. No "ours" mark is stored or derived, and there is no separate ledger of the group's money.
64. A fee quote stays the group's correspondence. The fact of what was paid cites it.
65. The standing ban on budget and cost entries in a group's action plan is unchanged.

**Words and naming**

66. Civicsmith's own words for money are "committed", "spent", "paid", "money trail" and "counted toward this contract".
67. In its own words about money, Civicsmith never says "ledger", "obligation", "diverted", "misused", "unauthorised" or "conflict", and money's own text never ranks payees (a ranking by a stated quantity is a calculation, rule 61).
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
| A member | Types or includes every figure; attests a second member's typed figure; declares a trail and each inclusion and exclusion, with a reason; attributes a payment to a contract; asks for rows of a ledger to be read into facts; adds a detector, or switches one on or off for a project they take part in; decides which "Noticed" items to pursue |
| The system | Refuses a total across axes, by name; reconciles two readings; derives committed against paid and the chain of authority; runs amount checks and detectors; writes facts from a table a member bound where identifiers back both ends |
| The assistant, where enabled | Proposes money facts, the roles of a table's columns, and trail inclusions, labelled, at a member's request. Never a sweep over every budget book |

## Settled and open

**Settled,** by Bob's own rulings of 5 October 2026 as the Ladders and requirements record them: money as a construct and held as stated amounts; the group's own money followed and unmarked; extraction targeted, ledgers as tables until asked, and a fact's source never a calculation; commitments as amounts an obligation cites, with flows against commitments raising questions; machine signals in the hypothesis layer and rankings by a stated quantity allowed; detectors run by the machine and shown as labelled hypotheses; the words members see; when a private payee is named.

**Settled by others, not by Bob's own ruling:** the detailed money model (the closed lists of the axes, exact decimals, the two-part grade, the summation refusals by axis) was written into §5C by a design session under Bob's delegation from a study and two reviews, with Bob's rulings as premises; the machine writing facts from a table a member bound, with identifiers at both ends, is that session's extension of a ruling of Bob's; the 20% false-alarm gate (rule 59a) and the split of checks and detectors into their own module were decided by a design session under Bob's delegation; the mark "Hint · machine work" (rule 58a) is a design session's wording under Bob's delegation.

**Settled by the later entry:**

- A detector is off for a project until a member who takes part in it switches it on (rule 57). Bob's earlier ruling had the machine run detectors with a member free to switch one off per project; the later entry, made under his delegation, reads "switched on" as the latest act, with no act meaning off. The later entry governs; it overrides an earlier ruling of Bob's.
- Checks and detectors have their own owner, and restrictions, thresholds, transfer authority and pay obligations belong to obligations (rules 50, 54 to 60). The Ladders allowed this split "if" size required it; the requirements record that it was made. Not a contradiction.
- The checks that involve no amount (one response, a payment past term) belong to declared flows (rule 55). The `money-checks` requirements' open question, written when the module was drafted, kept all four checks in the module; the requirement itself was later amended to give the amount-free two to declared flows. The later governs.
- The word "obligation". Rule 67 bans it only in Civicsmith's own words about money; members see "obligation" for a duty elsewhere. Not a contradiction: the two entries are of the same date and have different scopes.
- The fact's grade in two parts (reading, parties) is the form of a dimension fact's grade; it does not compete with strength's three axes (capture, connection, testimony). Not a contradiction: "axis" is used in a second sense (rule 25).
- Money is built before obligations, norms and the organisations package, though the canon's order put it after events, lines, norms and declared flows. Bob's later decision that time and money come before inquiry, and the other dimensions between inquiry and the beta, governs. Rule 33 keeps money free of people and obligations.
- The record is global to the group, and a project is a focus on it. Money facts carry no project. A detector's switch is a project's own setting (rule 57). A trail is a record of the group that may name a project as its focus, so a project's trails can be listed; a fact recorded while asking an inquiry keeps that inquiry beside it, shown only to a viewer who may see the inquiry, by the rule that a project's thinking is hidden.

**Open:**

- Figures from PDFs wait on a re-measurement of how exactly they are read (rule 27). A gap: no entry dates the re-measurement.
- Whether Design Requirement 12 in its new wording ("no person has authority to approve or reject a member's work") reaches rule 27's attestation by a second member. Not raised among the contradictions resolved by recency, so left as written; the like rule for jurisdiction rules in action was resolved by making others' confirmations a disclosure, never a condition. For Bob.
- Which identifiers join awards and contracts to payments in a real city. Oakland publishes no contract or purchase-order numbers, which is why attribution (rule 46) exists. A gap: a measurement.
- The Ladders list measurements to make first, among them the export format and basis statement of a city's finance portal, and whether any vendor-payment ledger is published at all. A gap.
- Left open in the `money` requirements, for a decision by a design session: whether two periods must be equal for a sum, or one may contain the other (proposed: equal); which kinds take which stage family; where a fund's type is held, so a balance's class can be checked (rule 30). Where a team states its fiscal year waits on Bob's ruling. Gaps: no entry decides them.
- How a money fact's two-part grade feeds a leg's strength. A gap: the strength requirements list no leg kind for a money fact.
- Where trails, and a fact's asking inquiry, are stored, and what replaces project membership for "a member who takes part" (rule 57). Design: the only entry on placement is a proposal.
- How the first build of money refers to dimensions not yet built (lines, norms, declared flows). Design: no entry addresses it.
- Whether checks and detectors are one package with money facts or a part inside it. Design: no entry.
- Money is placed in wave S1, but exact decimals (rule 16), which every money fact needs, are in `found/calc`, which the map places in wave S2. Bob's decision puts money first, so the map must give money exact decimals before it; how is open, as the map's waves are a proposal.

**Added by the re-architecture, 16 and 17 December 2026:**

- Each dimension is one package that meets one contract and is read across by one traversal.
- Time and money are built first, before inquiry, to prove that contract. The map's reason for choosing money: it is table-heavy and has document kinds of its own, unlike time.
- Bob's decisions of 17 December on grades: "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning." "A confidential source's grade in a published case cannot equal a named source's." And Design Requirement 12's new wording: "No tool, and no person, has authority to approve or reject a member's work or to gate who takes part. The one gate is the record's own: a work product carries only what its evidence supports through reasoning the record can show, and that check is mechanical, the same for everyone, and open to inspection." Rules 2 and 2a.
- A machine score is a signal, shown only after a false-alarm test and never stored as a label on a person. Rules 10 and 58 to 60 already hold this.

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
- `build/requirements/money.md`, `money-checks.md`, `budget-doctypes.md`: "Purpose" and status line; in the verification, `money.md` R7, R9, R11, R14, R20 to R22, R25, R28, R34, R35 and its open questions, and `money-checks.md` R1, R3 to R5, R9, R10, R12 to R14, R17 and its open questions.
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` (the scope table only) and `docs/harvest/PRINCIPLES.md` in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing, Ladders row | "No longer provisional" placed in the document's amendment note; §5C's header gives its author (a design session under Bob's delegation) and says each rung is re-verified when planned | Ladders line 7; §5C header, line 620 |
| Standing, requirements row; Sources | Records the requirements read in verification | `money.md`, `money-checks.md` as listed in Sources |
| Rule 1 | Now "every fact carries its basis and a grade that says how it was established, never truth"; "cited to content, dated" dropped as not universal | Ladders §10, line 1412 (cross-cutting matter 8) |
| Rule 29 | A party may be held only as written, joining nothing (was "a fund is never a name held as text") | `money.md` Terms (party `as_written`), R35 |
| Rule 37; rule 51 | A read answers facts, never a total; committed against paid never answers "overpaid" | `money.md` R9, R14 |
| Rule 57 | Detectors off for a project until a participant switches them on; latest act governs (was "switch any one off") | `money-checks.md` R5, R6 |
| Rule 67 | Limited to words about money; adds "unauthorised", "conflict" and no ranking of payees | `money.md` R22; Ladders §5C.5 L4 |
| Rules 22a, 23a, 24a, 28a, 38a, 49a | New: withdrawal deletes nothing, adjustments never netted; sight follows the source; no hypothesis in money; unstated party never filled; reconcile's full list and "consistent"; a fact never concerns an obligation | `money.md` R7, R11, R20, R21, R25, Terms (`concerns`); `money-checks.md` R12, R13; Ladders §5C.4 L1 |
| Rules 54a, 56a, 58a, 59a | New: cited threshold or undetermined; detector subject never a person, banned words; the "Hint · machine work" mark; the 20% gate | `money-checks.md` R3, R4, R8, R9, R10, R14, R17 |
| Who does what | Member switches a detector on or off, per project | As rule 57 |
| Settled and open, "Settled" | Split into Bob's own rulings and those by a design session under his delegation | Ladders line 7, §5C header and §5C.4; `money.md`, `money-checks.md` Satisfies |
| Settled and open, open items | Added: periods, stage families, fund type, team fiscal year; axes of strength; the word "obligation"; detector default stated two ways; amount-free checks stated two ways in `money-checks`; project on trails and the asking inquiry; `found/calc` in S2 against money in S1 | `money.md` open questions, R2, R28, R34; `money-checks.md` R1 and open question 1; Ladders §5C.5 L4; reading notes for 17c; cross-cutting matter 3 |
| Not settled by the map | A money fact may concern a line, never a norm (was "a line or a norm") | Ladders §5C.4 L1; `money.md` Terms (`concerns`) |
| Terms; In the new architecture | Not changed: no term in the table is one of the multi-sense terms, and the digest names no module placed after the beta | Cross-cutting matters 11, 12 |


### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 2; new rule 2a | "Nobody sets a grade" removed: it is the harvest map's proposal and the principles writer's text, not Bob's. Replaced by a grade from the evidence, a member's letter bounded by a computed ceiling (no later entry removes it), and Bob's words on hunches and confidential sources | `strength` R9, `provenance` R51 (Bob-approved 26 Sep) | HARVEST-MAP §6 items 20, 32, 36 (Bob, 17 Dec); HARVEST-MAP L419 is a proposal |
| Settled and open, "Added by the re-architecture" | "Nobody, member or machine, sets a grade" replaced by quotations of Bob's items 20, 32 and 36 | as above | as above |
| Rule 25; heading; Terms; "Settled by others" | "Two-axis grade" now "a grade in two parts", not axes of strength; strength has three axes | Case Making R2 two axes (Bob DEC-21, 2 Aug) | `strength` R1, R10 three axes (Bob-approved 26 Sep, amended to ~20 Oct); DEC-82 (Bob, 29 Sep); `connections` R63 grade parts (5 Oct) |
| Open item, axes of strength | Removed; restated as a gap: how the two-part grade feeds a leg (`strength` R35 lists no leg kind for a money fact) | as above | as above |
| Open item, the word "obligation" | Closed: not a contradiction, same date, different scopes; rule 67 stands, money words only | K1486 C3 (Bob, 5 Oct) | B20, DEC-107 (Bob, 5 Oct) |
| Rule 57; "Settled by the later entry" | Rule stands; moved from "stated two ways" to settled. A later delegated entry overrides Bob's earlier ruling | K1491 C8 (Bob, 5 Oct; rulings log): a member may switch a detector off | `money-checks` R5, K1787 (a session under delegation, 6 Oct; rulings log): off until switched on |
| Rule 55; "Settled by the later entry" | Rule stands; "stated two ways in one source" closed | `money-checks` open question 1, written at drafting, K1505 (5 Oct; rulings log) | `money-checks` R1 as amended citing K1521 (5 Oct) and K1563 (a session under delegation, 6 Oct; rulings log). K-number order within 5 Oct |
| Split of checks and detectors | Closed: not a contradiction; the Ladders' split was conditional and the requirements record it was made | Ladders §5C (5 Oct) | K1504 (5 Oct; rulings log) |
| Trails and the asking inquiry; "Settled by the later entry" | A trail is a group-scoped record that may name a project as its focus; the asking inquiry is shown through the hidden-thinking rule. Placement and what replaces membership stay open as design (the only entry is a proposal) | `money` requirements (Sep-Oct) | HARVEST-MAP §6 items 22, 25, 29 (Bob, 17 Dec) |
| Build order (was "Not settled by the map") | Money before lines, norms, obligations and organisations is settled; how the first build refers to them stays open as design | Ladders §5C, L1's needs (5 Oct) | HARVEST-MAP §6 items 15, 27 (Bob, 17 Dec) |
| Exact decimals in S2 | Stays open: Bob's item 27 puts money first, so decimals must come before it; the waves are the map's proposal, so how is design | HARVEST-MAP waves (proposal) | item 27 (Bob, 17 Dec) |
| Checks one package or a part | Stays open: design, no entry on either side | — | — |
| "Settled by others", mark "Hint · machine work" | Now names its author: a design session under delegation | — | DEC-131 (a session under delegation, 5 Oct), cited by `money-checks` R17 |
| Open: rule 27 and Design Requirement 12 | Added; stays open. Not among the verdicts, so rule 27 is left as written; whether a second member's attestation is a person approving a member's work is a reading for Bob. `money` R3 (in force) says only that a typed transcription is the member's act | Ladders §5C.5 (5 Oct) | DR12 new wording (Bob, 17 Dec) |
| Open: PDFs, identifiers, measurements, periods, stage families, fund type, team fiscal year | Stay open: gaps no entry decides | — | — |
| Earlier correction row "Settled and open, open items" (17 December, from verification) | Amended: of the items it added, the axes of strength, the word "obligation", the detector default, the amount-free checks, and the project on trails are now settled as above; the rest stay open | as above | as above |
