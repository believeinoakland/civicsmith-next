# Contracts

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: `17a-time-and-events.md`, `17b-organisations-and-people.md`, `17c-money.md`, `17d-obligations.md`, `17e-norms.md`, `17f-analysis.md` and this one.

Bob ruled on 17 December 2026 that contracts are a dimension of their own ("also valuable"; harvest map §6 item 59), and asked for this spec (item 74). The canon has no document, section or module for contracts. What it says of them is scattered through the dimensions that touch them, and this spec gathers it. It is a first writing: where the canon is silent on contracts as a dimension, it says so.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2 (TIME, ORGANISATIONS AND OBLIGATIONS, MONEY, LAW), §3, §5 (ORGANISATIONS AND OBLIGATIONS), §5C (MONEY), §6 (LAW), §10, §11; and every other line of the document that names a contract or contractor (in §4.2, §5A, §5B, §6B, §8.2, §9) | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. Each passage rests on a ruling it cites; some rulings are Bob's, some a session's under his delegation | §1, §3, §5, §5C, §6 and §10 whole. §2 read for the four headings named. The other sections only at the lines found by searching for "contract" (marked as such where used). The status paragraphs at the head were skimmed |
| `BIO_Content_Framework_v0_10.md` §8.1 (grade D and "grade is improvable"), §8.2 (progressions), §8.3 (shared identifier spaces) | Part I architecture approved by Bob, 30 July 2026; §8.2 "RULED by Bob, 2026-07-30"; §8.3's rulings and measurements of 23 to 25 September 2026 by sessions under delegation | Those passages whole. The rest not read |
| `BIO_Investigation_v0_1.md`, "How answers are worded" (line 119) | In force; approved by Bob, 9 October 2026 | That paragraph only, found by search |
| `BIO_Action_v0_2.md` | Approved by Bob, 11 October 2026 | Searched only: its one use of "contract" is a section title in the software sense. It does not treat contracts |
| `build/requirements/money.md` | In force; R24 and R25 marked not yet met | Whole |
| `build/requirements/money-checks.md` | In force; every requirement met | Whole, but for its op names |
| `build/requirements/duties.md` | In force | Terms (the obligor), R1, R29; the rest searched for "contract" |
| `build/requirements/entities.md`, `lines.md`, `events.md`, `progressions.md`, `standards.md`, `people.md`, `calculations.md`, `id-spaces.md` | Each in force | Status line, "Purpose", and each requirement that names a contract, a contractor, an award, a change order or a vendor, found by search. Not read whole |
| `build/rulings.md` | The rulings log | Searched for real-world uses of "contract" (contractor, franchise, `contracts_with`, contract register, the `contract` kind). Four entries read: the obligor ruling of 5 October 2026, the rankings ruling of 5 October 2026, the money measurements of 5 October 2026, and the settlement of 7 October 2026 giving `standards` a `contract` kind. Not read whole |
| Specs `06-meaning.md`, `17a`, `17b`, `17c`, `17d`, `17e`, `17f` in this repository | Distilled 17 December 2026 | Searched for what each already says of contracts; 17c, 17d and 17e read whole |
| Bob's decisions of 16 and 17 December 2026 | Decided | `HARVEST-MAP.md` §2 (the tiers, storage and scale, the rules held from the first commit) and §6 whole; `PRINCIPLES.md` §3.0 and §3.7; `OPEN-QUESTIONS.md` part 2 at the contracts items. §6 includes the rulings of items 77 and 78 |

Not read: the Ladders' §4 to §9A apart from the lines named; the studies and reviews the Ladders cite, including the money study's measurements; the Functional Architecture; `entities.md`, `lines.md`, `events.md`, `progressions.md`, `standards.md` and `duties.md` whole; any module's code.

## What it is

A contract is an agreement a body enters with another party. The canon holds a contract today as a registered thing the record is about, an entity of kind "contract", and holds everything else about it in other dimensions: who the parties are, as lines; the award, the signing and a change order, as events; what was committed and paid, as money facts; what a contractor owes, as obligations; the procurement that led to it, as a progression.

The canon has no object for a contract's terms, its value, its period of performance or its amendments as a whole. Contracts became a dimension by Bob's ruling of 17 December 2026; how the dimension holds a contract is not yet designed.

## Why it matters

- A contract is where public money is committed. "An award with no solicitation is a question about how public money was committed" (Content Framework §8.2).
- The canon's examples keep returning to it: "Is the hauler delivering what the franchise requires, and is the city enforcing it?" "The contract was $2M; we've found $3.4M paid." "Payments continued after the contract ended." "Six contracts at $49,900 under a $50,000 bid threshold." "Did the councilmember's top donors win contracts?"
- It joins the other dimensions: organisations (the parties), people (who signed, who decided, who benefits), events (award, signing, change orders), money (committed against paid), obligations (what the contractor owes and who enforces it), time (deadlines over years) and norms (a contract may be where a policy's force comes from).
- A contract is not a norm. Holding it as one would let a breach of contract read as an unlawful act. Bob's ruling sets it apart.

## Terms

| Term | Meaning |
|---|---|
| Contract | An agreement a body enters, held today as an entity of kind "contract" with aliases and scheme identifiers. Franchises, grants, memoranda of understanding and settlement agreements are contracts (rule 15a). The canon gives no fuller definition |
| Contractor | An organisation or person who contracts with a body. "Contractors acting for government" are among the organisations the record holds |
| Party role | The role a party takes on a "contracts with" line, from the open contracting party-role codelist |
| Award | The event in which a body awards a contract |
| Signing | The event in which a contract is signed; its signatories are participants with that role |
| Change order | An amendment to an award, held as an event that "amends" the award, with its amount a signed money fact |
| Procurement chain | The progression from a stated need through budget, solicitation, responses, recommendation and award to a signed contract and its amendments |
| Junction check | A rule over a progression instance, held as data, that raises a question |
| Exception document | The document that makes skipping a stage lawful, such as a published sole-source justification |
| Committed | For a contract, the money facts of stage "encumbered" concerning its award event, and its change orders |
| Paid | For a contract, the money facts of stage "paid" concerning it, and those a member counted toward it |
| Attribution | A member's act counting payments toward one contract where no identifier joins them, each with a reason |
| Amount check | A comparison of held money facts with each other on one contract |
| Contract or PO number | A contract or purchase order number: an identifier an institution may reuse across its systems |

## Rules

**Every dimension**

1. Every fact carries its basis and a grade that says how it was established, never truth.
2. Each step of derivation can only weaken a grade. No dimension composes or invents a scale of its own. Strength has three axes: capture, connection and testimony.
3. A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning (Bob, 17 December 2026). A hunch carries no grade. A confidential source's grade in a published case cannot equal a named source's (Bob, 17 December 2026).
4. Grade D rests on a person's word alone, with no captured document to check it against.
5. "Undetermined" is a first-class answer, given with its reason. It is never a default and never zero, and it is counted apart.
6. A statement of absence names which of the record's four search levels it was found at. What lies beyond them is "outside the record's reach".
7. Each fact has one owner. Every one-owner rule is a check at the record's gate, not a writer's convention.
8. The machine looks, finds, proposes and prepares. A member declares, adopts, determines, files and sends.
9. Machine words are labelled as the machine's until a member keeps them. Proposals are stored apart.
10. Extraction is targeted. The machine reads facts out of documents and tables only at a member's request for a basis or a claim, or by a member's act scoped to a body and a period. It never sweeps every reading.
11. No jurisdiction is in product code. Rules, vocabularies and identifier forms are profile data with citations.
12. A score standing for a judgment is a signal, never a fact. It is shown only after a false-alarm test, is never cited by a claim, never moves a grade or a finding, and is never stored as a label on a person.
13. Nothing in a dimension may slow members' everyday reads and acts. Heavy or paid work runs in the background.

**What a contract is, and is not**

14. Contracts are a dimension of their own (Bob, 17 December 2026: "also valuable").
15. A contract is not a norm. It is neither a law, a standard, a policy nor a judgment. A body's commitment or promise stays a policy (`17e-norms.md`, rule 4a).
15a. Franchises, grants, memoranda of understanding and settlement agreements are contracts, held in this dimension. A consent decree is a court's order, so a judgment, a norm (`17e-norms.md`, rule 133a); the agreement it approves may also be held here as a contract (Bob, 17 December 2026 (harvest map §6, item 78)).
16. A contract is registered as an entity of kind "contract", with aliases and scheme identifiers, so that documents resolve to it with a grade and everything that concerns it can be found.
17. A contract's text is captured content like any other. Its passages may be cited as legs.
17a. A contract's clause is shaped like a norm's provision (instrument, version, portion) through a shape that lives below both the contracts and the norms packages, never in the norms' storage, so a clause is never a norm and no binding answer reaches it. A clause's identity is fixed before obligations are adopted from contracts (Bob, 17 December 2026 (harvest map §6, item 85)).
18. Each fact about a contract lives in its owner's home:

| The fact | Where it is held |
|---|---|
| Whom the contract joins, and in what role | A "contracts with" line (`17b-organisations-and-people.md`) |
| The award, the signing, a change order, a payment | An event (`17a-time-and-events.md`) |
| An amount: awarded, committed, changed, paid | A money fact (`17c-money.md`) |
| What a contractor owes, to whom, by when | An obligation that cites the contract (`17d-obligations.md`) |
| The procurement that led to it | A progression instance (`06-meaning.md`) |
| A count, a total, a ranking | A calculation (`17f-analysis.md`) |
| A policy whose force comes from it | A norm that cites it (`17e-norms.md`, rule 123) |

**Parties**

19. Whom a contract joins is held as a "contracts with" line between registered entities, with a party role from the open contracting party-role codelist.
20. A line is dated, cited and graded in two parts, its assertion and each end's resolution, answered apart and never combined. A missing bound reads "not stated", never "always" or "current".
21. Organisations of every kind may be party: governments, companies, contractors acting for government, nonprofits and the rest.
22. A person who holds a post as a contractor is held on a "holds" line with the capacity "contractor".
23. A line holds no amount. Money paid under a contract is a money fact.
24. Who signed, who decided and who awarded are participants of the signing or award event, each as a document states it, never filled from who held the office.

**Identity and identifiers**

25. A contract or purchase order number is among the identifiers institutions reuse across their systems. Found in two systems, it raises a progression from connection grade C to grade B.
26. A match counts only when the referent agrees in two independent systems. Two publications of one source are one system. The same string naming two things is not a match.
27. A contract's resolution in a document is graded: A for a scheme identifier, B or C by the recogniser, D only by a member's testimony. A name alone never joins a vendor or a contract as a fact.
28. Where a city does not publish contract or PO numbers, that space reads "unpublished at source", not "undetermined".

**The procurement chain**

29. Procurement is one form of progression, held as rows of data, not code (Bob, 30 July 2026, as the Content Framework records it).
30. An instance is assembled by following one entity, such as a contract number. It inherits the weakest connection grade along its chain, and a case built on it says so.
31. A later stage held without the earlier one it presupposes (an award with no solicitation) is a missing predecessor.
32. A skipped stage is not in itself a finding. A skipped stage with no exception document is. The progression records which document discharges which skip.
33. Junction checks are rules over an instance, held as data. They raise questions, never violations.
34. A junction check that needs no amount (one response where a stage admits one; a payment placed after the term, judged by the placements' own dates) belongs to the declared flow. A check over amounts belongs to money.
35. Where the dates do not settle an order at their precision, the pair is "order undetermined", with why, never a finding and never a guess.

**Committed against paid**

36. What was committed on a contract is the money facts of phase "actual", stage "encumbered", concerning its award event, and its change orders: signed facts of the same phase and stage concerning a change-order event that amends the award.
37. What was paid is the money facts of phase "actual", stage "paid", concerning the contract, and those a member has counted toward it.
38. Each side's sum is computed under the summation rule and never stored. A sum the rule refuses is answered as that refusal, not as a figure.
39. Committed against paid never answers "overpaid" or "unauthorised".
40. Where no identifier joins a payment to a contract, a member may count it toward the contract. Each inclusion and exclusion is the member's act, with a reason, and the latest act on a fact governs. The read says "attributed by a member", with the reason.
41. An attribution concerns exactly one contract.
42. A payment's chain of authority (appropriation, award, resolution) is read through the events that authorise it, each hop cited and graded. Where none is held it says so, never "unauthorised".

**Checks and patterns**

43. An amount check compares held facts on one contract: paid above committed; a signed amount differing from its award's; change orders summing above a stated share of the award.
44. A threshold or share a check reads is stated in the check's definition with its citation (a held norm or the member's own word). A check with none answers "undetermined: no threshold stated".
45. A detector's subject may be a contract, a money fact, a money set or a pattern over facts, never a person. The canon names split contracts under a threshold, change-order growth, payments before approval and vendor concentration, each with its denominator. Detectors keep every rule of `17c-money.md` (rules 56 to 59a).
46. A ranking by one stated, measured quantity is analysis and is allowed: "The contractor with the most Public Works business, FY2024, with its share."
47. A combined measure may order contracts, with its formula shown beside the ranking (Bob, 17 December 2026). It never orders people.
48. A count over the record carries its denominator: "41 of 58 contracts at Grade B".

**Obligations under a contract**

49. An obligor that is not a government body may owe a duty only where it acts for a public body under a public law, contract, franchise or grant, and the duty names the office that enforces it.
50. A contractor's breach is routed to the office that enforces the contract.
51. A contract an obligation arises under is held in this dimension. The obligation cites it.
52. The machine may propose obligations from contracts. A proposal is never an obligation until a member adopts it, naming the clause.
52a. A contract's clause is a source kind of its own for an obligation, the fifth beside a held norm, a court source, measured practice and a dependency (`17d-obligations.md` rule 23a). Obligations are a dimension package of their own (Bob, 17 December 2026 (harvest map §6, item 80)).
53. A deliverable overdue under a contract raises a question, shown as "Noticed". Whether anything was breached is a member's determination, in Action.

**Contracts and the norms**

54. Where a policy's force comes from a contract, the policy cites the contract. The contract is held here, never as a norm.
55. A norm may cite a contract's passage where a rule asks for its source.
55a. A contract that commits a body to a standard binds the parties as a commitment under the contract, as its deadline does (rule 56a). A failure is a breach of the contract, a member's determination, and is never presented as unlawful unless a law adopted the standard. The signing is not an adopting act, so the standard does not bind the body as a norm by it (`17e-norms.md` rule 98b); the standard's read lists the commitment (`17e-norms.md` rule 66a) (Bob, 17 December 2026 (harvest map §6, item 84)).

**Time and wording of answers**

56. A contract's dates are held where their facts are: the award's and the signing's on their events, with precision and zone; sequence is three-valued.
56a. A contract's deadline is a commitment, one of the four kinds of due-date basis (rule, commitment, dependency, window). It is cited to the contract and its parties and binds them. It is never presented as a legal deadline unless a law or order makes it one (Bob, 17 December 2026 (harvest map §6, item 77)).
57. An answer sets a baseline beside what it rests on, with the measured difference: "900 days since the notice to proceed; contract time 540 days." It gives no verdict, likelihood or rating words.
58. Members' conclusions may say "late" where a finding at the bar shows that the contract's date has passed.

**Registers and bulk**

59. A contract register is captured as a table and read into facts only at a member's request. Held as a table, it never enters members' reads unless asked.

**People and contracts**

60. A tie between a person and a contract's party is raised as a question with its derivation, never as a verdict: "She voted on a contract with a firm her former employer owns: worth a look."
61. A data-defined check over people may name "contracts with" lines (a post in government followed by a post at an organisation the earlier office contracts with). Its results are questions.

**Words**

62. Civicsmith's own words for money on a contract include "committed", "paid" and "counted toward this contract".
63. In its own words, Civicsmith never says "overpaid", "unauthorised", "breach" or "conflict" of a contract. A breach is a member's determination.

## How it works

### Where a contract's facts are held

A member registers the contract as an entity, with its number as a scheme identifier where one is published. The parties are recorded as "contracts with" lines, each citing the passage that states them. The council's award and the signing are events, with their participants: "Event: contract signed, 12 March 2019; signatories the City Administrator and Acme Hauling's president (the contract's signature page); decided by the Council (minutes, item 7)." The award amount is a money fact concerning the award event; each change order is a signed money fact concerning a change-order event that amends the award.

### The procurement chain

The canon's example of a progression other than the meeting chain is Bob's (Content Framework §8.2):

| Stage | Typical content | After | How many | Within | Required |
|---|---|---|---|---|---|
| Need | staff report | — | 0..n | — | sometimes |
| Budget request | budget document | need | 0..n | — | usually |
| Budget approval | council action | request | 1 | 1 year | always |
| Solicitation | RFP, RFQ, IFB | approval | 0..1 | — | unless exception |
| Responses | bid list, proposals | solicitation | 0..n | by due date | usually |
| Recommendation | staff report | responses | 0..1 | — | usually |
| Award | council resolution | recommendation | 1 | — | always |
| Contract | signed agreement | award | 1 | 90 days | always |
| Amendment | change order | contract | 0..n | — | never |

The table is an example, held as data; a team declares its own flows. The junction checks the canon names: an award with no solicitation and no exception document; a solicitation with exactly one response, "which is lawful and interesting"; a signed amount that differs from the award; amendments past a threshold of the original; payments past the contract term; a budget approval with no traceable request.

### Committed against paid

The canon's example of the output: "Noticed: $3.4M paid on a $2.0M contract; two change orders held, $0.6M committed; $0.8M not explained at levels 1–2." It states what was found, at what search level, and concludes nothing.

### Where contracts sit on the other ladders

The canon gives contracts no ladder. They appear on the rungs of others:

| Ladder | Rung | What it says of contracts |
|---|---|---|
| Organisations | L1 | Bodies, offices, people, funds and contracts registered with aliases |
| Organisations | L2 | Contracts and agency, with roles |
| Obligations | L3 | Duties of private bodies acting for government: "the hauler's duty under the franchise"; obligations proposed from contracts |
| Time | L3 | "Contract, franchise, settlement and consent-decree deadlines over years" |
| Events | L1, L4 | A contract signed; "Payments before approval in 14 of 220 contracts" |
| Money | L3 | A contract's amount against what was paid, change orders included; payments past term |
| Money | L4 | Split contracts, change-order growth, vendor concentration |
| Money | L5 | Contract registers captured as tables |
| Analysis | L2 | Counts over the record: "41 of 58 contracts at Grade B" |

## Who does what

| | Does |
|---|---|
| A member | Registers a contract and its identifiers; records the parties' lines and the award, signing and change-order events; declares the procurement flow; counts payments toward a contract, with a reason; adopts obligations from a contract's clauses; asks for a contract register's rows to be read into facts; determines, in Action, whether a contract was breached |
| The system | Derives committed against paid, the chain of authority, missing and skipped stages, junction checks and amount checks, each as a question; refuses a sum across axes; judges whether a contract number counts as shared |
| The assistant, where enabled | Proposes obligations from contracts and lines from documents, labelled. It never adopts one, never attributes a payment and never says a contract was breached |

## Settled and open

**Settled by Bob:**

- Contracts are a dimension of their own (17 December 2026, harvest map §6 item 59).
- A combined measure may order contracts, with its formula shown (17 December 2026, item 71).
- A contract's deadline is a commitment, cited to the contract and its parties, binding on them, never presented as a legal deadline unless a law or order makes it one (17 December 2026, item 77; rule 56a).
- Franchises, grants, memoranda of understanding and settlement agreements are contracts. A consent decree is a court's order, so a judgment (a norm, `17e-norms.md`); the agreement it approves may also be held as a contract (17 December 2026, item 78; rule 15a).
- A contract that commits a body to a standard binds the parties as a commitment under the contract; its signing is not an adopting act; the standard's read lists the commitment (17 December 2026, item 84; rule 55a).
- A contract's clause is a source kind for an obligation, and obligations are a package of their own (17 December 2026, item 80; rule 52a).
- The contracts package's record is designed with its contract, after the norms core; the shape contracts and norms share lives below both packages; a clause's identity is fixed before obligations are adopted from contracts (17 December 2026, item 85; rule 17a).
- A ranking by a stated, measured quantity is analysis: "the contractor who has gotten the most business from the department of public works" (Bob, 5 October 2026).
- Procurement is one of the many shapes a happening takes, held as data (30 July 2026).
- How answers set a contract's time beside the measured time (the Investigation document, approved 9 October 2026).

**Settled by sessions under Bob's delegation:** who may owe a duty under a contract, and routing a contractor's breach to the enforcing office (5 October 2026); the money model, including committed against paid and attribution (5 October 2026, in the Ladders §5C and the `money` requirements); what makes a shared identifier count (23 to 25 September 2026).

**Settled by the later entry:**

- **Contracts leave the law.** The Ladders' §6.1 (5 October 2026, amended 6 October) held law to include "contracts and commitments held as binding", with a need "contracts, budgets and commitments as standards" and law's first rung "capture a code page, ordinance or contract". On 7 October 2026 a session under Bob's delegation settled that the old `standards` module gains a kind "contract"; the in-force requirements, last changed later, never list it. Bob's ruling of 17 December 2026 that contracts are a dimension of their own is the later entry and governs: a contract is not a norm (rule 15). Commitments stay policies.
- **"A member's Grade C hunch."** The Content Framework (30 July 2026) speaks of "a member's Grade C hunch that two documents concern the same contract", raised to B when the system finds the number in both. Later entries hold that a hunch is not treated as a fact (Bob, 5 October 2026) and is graded as true only on evidence (Bob, 17 December 2026). Read under them, what grade C records is the name appearing in both documents, which is evidence; the hunch itself carries no grade (rule 3).

**Not an entry:** the harvest map's table of what makes each norm bind says a standard binds where "a contract or the administration itself commits to it". That table is the map author's reading, a proposal, and supersedes nothing. The gap it pointed at is settled by Bob (17 December 2026, item 84): the standard binds the parties as a commitment under the contract, not as a norm; the signing is not an adopting act (rule 55a; `17e-norms.md` rules 66a, 98b).

**Open: the canon is silent on contracts as a dimension.** Each of these is a gap no entry fills, for design and, where policy, for Bob:

- **What the dimension owns.** The canon holds a contract only as an entity's identity, with every other fact owned elsewhere (rule 18). It holds no contract record of its own: no terms, value, period of performance, renewal or termination. Rule 51 says a contract an obligation arises under "is held in this dimension"; what is held is undesigned. How and when it is designed is ruled (Bob, 17 December 2026, item 85): the record (terms, value, period, amendments, renewal, termination) is designed with the contracts package's contract, after the norms core; the shape it shares with the norms lives below both packages (rule 17a). The design itself stays open until then.
- **Identity.** Beyond the entity's aliases and scheme identifiers, nothing says what identifies a contract. The old identifier spaces list twelve (enactment, project, fund, parcel, account, object, vendor, proceeding, person, body, office, institution); there is no contract or PO space.
- **Parties.** Parties are "contracts with" lines and signatories are event participants. No rule says which parties a contract must have, or how subcontracts are held.
- **Terms.** A clause is shaped like a provision, through the shared shape (rule 17a), and its identity is fixed before obligations are adopted from contracts. Whether a clause carries requirements as a norm's portion does, and how a contract's text is versioned within that shape, are designed with the record.
- **Amendments.** A change order is a money fact and an event that amends the award, and the procurement chain's last stage. No rule models an amendment to a contract's text or scope. The canon notes that one contract "amended into a different scope" is a progression that forks or merges, which it does not yet model.
- **The term.** "Payments past the contract term" are judged by the placements' own dates in a progression. Where a contract's term is held is not stated.
- **Debt schedules.** The canon names debt schedules among "commitments beyond contracts". Bob's ruling on scope (item 78) does not name them; where they are held is not stated.
- **Measurements.** Which identifiers join awards and contracts to payments in a real city: in the one city measured, contract and PO numbers are unpublished at source and no contract register or payment ledger is published, so payments reach a team by its own records request. How well obligations can be proposed from contracts: the canon cites a best published result of about 70% and asks for a hand-built set (one franchise among it) first.
- **Exports.** The canon names the open contracting standard for money exports, party roles and obligation milestones. Formats and timing are a technical choice.

**Added by the re-architecture, 16 and 17 December 2026:**

- Each dimension is one package that meets one contract and is read across by one traversal. A dimension is added by writing a package that meets the dimension contract, with no kernel or traversal change.
- Every dimension is in before the beta; dimensions other than time and money come between inquiry and the beta (Bob, 17 December).
- The record is as global as it can be, and a project is a focus on it (Bob, 17 December). Confidentiality is separate from focus.
- Grades: Bob's items 20, 32 and 36 (rules 3, 4). Design Requirement 12 now reads that no tool and no person gates a member's work or who takes part; the one gate is the record's own evidence check.

## In the new architecture

- **No package.** The harvest map places no contracts package. Its figure of the dimensions meaning is held in, and its table of substrate packages, list neither contracts nor obligations as a dimension of their own. The map was written before Bob's ruling of 17 December.
- **Where the pieces sit today, as the map places their old modules:**

| Piece | Package | Wave |
|---|---|---|
| The contract entity | `substrate/entities` | 4 |
| Award, signing and change-order events; the procurement progression and its amount-free junction checks | `substrate/time` | S1 |
| Committed against paid, attribution, amount checks, detectors | `substrate/money` | S1 |
| "Contracts with" lines; people's ties to parties | `substrate/organisations` | S2 |
| Obligations under a contract | `substrate/obligations`, a package of its own (Bob, 17 December 2026 (harvest map §6, item 80)) | S2 |
| Counts and rankings of contracts | `substrate/analysis` | S2 |
| Shared identifiers | `found/id-spaces` | S2 |

- **Contract:** `kernel/dimension`, once a package exists. The package's own record is designed with that contract, after the norms core; the shape it shares with the norms (instrument, version, portion) lives below both packages, not in the norms' storage (Bob, 17 December 2026 (harvest map §6, item 85)).
- **Timing:** by Bob's decisions, between inquiry and the beta. The map names no wave.
- **Storage scope:** not placed. The record is global and a project a focus (Bob, 17 December).
- **`kernel/work`:** proposing obligations or lines from a contract is looking, returned as a proposal. Adopting, attributing and determining are authored acts and are never routed.

## In the old code

- **No contracts module.** A contract is an entity kind (`entities`, old layer 5), held as an identity only.
- **Pieces built, each in old layer 5:** "contracts with" lines with party roles (`lines`); award and signing events and the "amends" and "authorises" relations (`events`); the procurement flow and its amount-free junction checks (`progressions`); committed against paid and attribution (`money`); amount checks and detectors with a contract as subject (`money-checks`); obligors acting under a contract (`duties`); a contract as a policy's source of force (`standards`); the people check over "contracts with" lines (`people`); counts over frozen sets (`calculations`). Each requirements file is in force; the status lines report their requirements met, apart from later ones marked not yet met.
- **Not built:** a contract or PO identifier space (`id-spaces`, old layer 1, has none); the `contract` kind of norm settled on 7 October 2026.
- **Tested only on fixtures:** committed against paid, since the one city measured publishes no payment ledger or contract register.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1; §2 (TIME, ORGANISATIONS AND OBLIGATIONS, MONEY, LAW); §3; §4.2 (A4, F1, G3); §5 (§5.1, §5.2 B2, C5, C7, §5.3 L1, §5.4, §5.5); §5A.2 (B3, E1, F4); §5B (§5B.1, A1, B2, F1, L1); §5C (§5C.2 B4, B6, C3, D1 to D3, F3, G2; §5C.4; §5C.5; §5C.6); §6 (§6.1, N11, §6.3 L0, §6.6); §6B.2 (PO8, PO10), §6B.4; §8.2 (B4, C3); §10; §11.
- `docs/architecture/BIO_Content_Framework_v0_10.md` §8.1 (grade D; "grade is improvable"), §8.2, §8.3 (the shared identifiers and the measurement of Oakland's spaces).
- `docs/architecture/BIO_Investigation_v0_1.md`, "How answers are worded" (line 119).
- `docs/architecture/BIO_Action_v0_2.md`, searched.
- `build/requirements/money.md`, whole: Terms (`concerns`, money sets), R1 to R4, R7, R9 to R15, R20 to R22, R25.
- `build/requirements/money-checks.md`, whole: Terms, R1 to R10, R17, and its open questions.
- `build/requirements/duties.md`: Terms (obligor), R1, R29.
- `build/requirements/entities.md` Terms (kinds); `lines.md` Purpose, Terms (kinds, capacity, roles); `events.md` Purpose, Terms (kinds), R57; `progressions.md` R32, R38; `standards.md` R1 (kinds), R38 (`force_source`); `people.md` R22, R41; `calculations.md` R21, R32; `id-spaces.md` Purpose (the twelve spaces).
- `build/rulings.md`: the obligor ruling and the rankings ruling of 5 October 2026; the money measurements of 5 October 2026; the investigation settlement of 7 October 2026.
- `build/modules.json`, for each module's layer.
- For Bob's rulings on the map revision's questions, 17 December 2026: `docs/harvest/MAP-QUESTIONS.md` questions 2, 6, 7; `docs/specs/verification/MAPQ-2-6-7-obligations-contracts.md`.
- In this repository: `docs/harvest/HARVEST-MAP.md` §2, §4 (the rows for `entities`, `events`, `progressions`, `money-checks`, `lines`, `duties`, `people`, `calculations`, `id-spaces`) and §6; `docs/harvest/PRINCIPLES.md` §3.0, §3.7; `docs/specs/OPEN-QUESTIONS.md` part 2; specs `06-meaning.md`, `17a` to `17f`.

## Corrections

### 17 December 2026, Bob's rulings on contracts

| Where | Change | Ruling |
|---|---|---|
| Rule 56a (new) | A contract's deadline is a commitment (one of the four due-date basis kinds), cited to the contract and its parties, binding on them, never presented as a legal deadline unless a law or order makes it one | Bob, 17 December 2026 (harvest map §6, item 77) |
| Open: performance and due dates | Closed and removed: which kind a contract's deadline takes is settled by rule 56a | Bob, 17 December 2026 (harvest map §6, item 77) |
| Rule 15a (new) | Franchises, grants, memoranda of understanding and settlement agreements are contracts; a consent decree is a court's order, so a judgment (a norm, `17e-norms.md` rule 133a); the agreement it approves may also be held as a contract | Bob, 17 December 2026 (harvest map §6, item 78) |
| Terms: Contract | Franchises, grants, memoranda of understanding and settlement agreements named as contracts | Bob, 17 December 2026 (harvest map §6, item 78) |
| Open: scope | Closed and removed: settled by rule 15a. Debt schedules, which the ruling does not name, kept as a narrower open item | Bob, 17 December 2026 (harvest map §6, item 78) |
| Settled by Bob | Both rulings added | Bob, 17 December 2026 (harvest map §6, item 77); Bob, 17 December 2026 (harvest map §6, item 78) |
| Standing | Items 77 and 78 named among Bob's decisions read | Bob, 17 December 2026 (harvest map §6, item 77); Bob, 17 December 2026 (harvest map §6, item 78) |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Rule 55a (new) | A contract that commits a body to a standard binds the parties as a commitment under the contract; a failure is a breach of the contract, never presented as unlawful unless a law adopted the standard; the signing is not an adopting act; the standard's read lists the commitment | Bob, 17 December 2026 (harvest map §6, item 84) |
| Not an entry | The gap it named is settled by rule 55a; the map's table remains a proposal | Bob, 17 December 2026 (harvest map §6, item 84) |
| Rule 52a (new) | A contract's clause is a fifth source kind for an obligation; obligations are a package of their own | Bob, 17 December 2026 (harvest map §6, item 80) |
| Rule 17a (new) | A clause is shaped like a provision through a shape below both packages, never in the norms' storage; a clause's identity is fixed before obligations are adopted from contracts | Bob, 17 December 2026 (harvest map §6, item 85) |
| Open: what the dimension owns; terms | How and when the record is designed recorded as ruled: with the package's contract, after the norms core, the shared shape below both. The design itself stays open | Bob, 17 December 2026 (harvest map §6, item 85) |
| In the new architecture | Obligations under a contract in `substrate/obligations` (was `substrate/law`, open); the record designed with the package's contract, the shared shape below both | Bob, 17 December 2026 (harvest map §6, item 80); Bob, 17 December 2026 (harvest map §6, item 85) |
| Settled by Bob | Items 80, 84 and 85 added | Bob, 17 December 2026 (harvest map §6, item 80); Bob, 17 December 2026 (harvest map §6, item 84); Bob, 17 December 2026 (harvest map §6, item 85) |
| Sources | `MAP-QUESTIONS.md` questions 2, 6, 7 and their evidence file named | Bob, 17 December 2026 (harvest map §6, item 80) |
