# Organisations and people

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: `17a-time-and-events.md`, this one, `17c-money.md` and `17d-obligations.md`.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2 (TIME, ORGANISATIONS AND OBLIGATIONS, PEOPLE, CONNECTIONS, cross-cutting rulings), §3, §5 (ORGANISATIONS AND OBLIGATIONS), §5A (PEOPLE), §10, §11; and, for rule 34 only, the design passage of §5B.4 (line 570) | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. Each passage rests on a ruling it cites. The document's status header (line 7), not §5A, says §5A to §5C are no longer provisional and that Bob ruled every decision of the second constructs study on 5 October 2026. §5A's own header says it was rewritten by a design session working under Bob's delegation, with Bob's rulings as premises; some passages in it are that session's decisions, not Bob's (for example the identifier-backed seeding, line 463) | Whole, except as below |
| `BIO_Design_Requirements_v2.md`, requirement 6 with its amendment | Finalised; governs on conflict. The amendment on naming people is Bob's, 5 October 2026 | Whole (the requirement and its amendment) |
| `BIO_Investigation_v0_1.md` §9 | In force; approved by Bob, 9 October 2026 | Whole (the section) |
| `build/requirements/` for `lines`, `people`, `roster-reader`, `entities` | Each in force | The "Purpose" paragraph and the status line only |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read: the Ladders' §4, §5B (apart from the passage named above), §5C and §6 to §9A; the two studies the Ladders cite; the body of any requirements file; any module's code; the canon's documents on members' pseudonymity and on the protection of sources, which the Ladders cite and do not restate.

The obligations half of the Ladders' §5 is distilled in `17d-obligations.md`.

## What it is

This dimension holds the organisations the work concerns, of every kind; the offices within them, held apart from the people who fill them; the dated lines between them; and every person the record is about, with their posts, careers, credentials, ties and interests.

Every fact is cited, dated and graded. Records of one person are linked, never merged. The system never concludes about a person.

## Why it matters

> Tracking the activities, statements, and connections between individuals is, and has always been, an essential element of investigations. (Bob, 5 October 2026)

> If somebody signed an order that was against a stated policy or law, then that's very important fact. (Bob, 5 October 2026)

> I think of connections as the heart of an investigation. (Bob, 5 October 2026)

- Accountability belongs to the role and the institution, and also to the person who acted. Staff turnover extinguishes neither.
- Every other dimension hangs on it: an event's participants, a payment's parties, an obligation's obligor and a norm's issuer are all entities held here.
- It is the part of the record most easily turned to harm: misidentification, a dossier, a tool of surveillance. Its rules are what prevent that.

## Terms

| Term | Meaning |
|---|---|
| Entity | A thing a case is about, which outlives any document naming it. It has aliases. Bodies, offices, people, funds, programs, places, contracts and proceedings are entities |
| Organisation | A body of any kind, with a sector |
| Office | A post within a body, distinct from whoever holds it |
| Holder | The person who holds an office over a period |
| Capacity | In what way a post is held: elected, appointed, acting and so on |
| Line | A dated, cited, graded claim about the world that links two entities |
| Two-part grade | A line's grade in two parts, kept apart: who asserts the line, and how each end was resolved to an entity. The Ladders call the parts "axes"; they are parts of one grade, not axes of strength |
| Scheme identifier | An identifier with the scheme that issued it and its basis: a source system's own id, a licence number, a filer number |
| Person | Someone the record is about |
| Member | One of the team's own people. Pseudonymous by design |
| Source | Someone who gave the team material. Protected by a consent regime |
| Identity claim | A graded claim that two person records are the same person, are not, or that it is unsure |
| Identity cluster | The set of records the claims link. Derived, never stored as a merge |
| Person fact | A dated, cited fact about a person: a name, a birth, a death, a locality |
| Overlap | An evidenced shared post, board, school, employer, event or stated tie between two people, with the size of the shared set |
| Member tie | A member's own declared tie to someone or something the team examines |
| Interest check | A data-defined computation over held facts that may raise a question about an interest |
| Roster | A payroll, staff list or directory, held as a captured table |
| Recorded basis | Why a published case may name a person. Checked before publication |

## Rules

**Every dimension**

1. Every fact carries its basis and a grade that says how it was established, never truth.
2. A grade is earned from its basis and is never set above what the basis earns. Each step of derivation can only weaken it. No dimension invents a scale of its own.
3. "Undetermined" is a first-class answer, given with its reason. It is never a default and never zero, and it is counted apart.
4. A statement of absence names which of the record's four search levels it was found at. What lies beyond them is "outside the record's reach".
5. Each fact has one owner. Every one-owner rule is a check at the record's gate, not a writer's convention.
6. The machine looks, finds, proposes and prepares. A member declares, adopts, determines, files and sends.
7. Machine words are labelled as the machine's until a member keeps them. Proposals are stored apart.
8. Extraction is targeted. The machine reads facts out of documents and tables only at a member's request for a basis or a claim, or by a member's act scoped to a body and a period. It never sweeps every reading.
9. No jurisdiction is in product code. Rules, holidays, weekends, vocabularies and vendor encodings are profile data with citations.
10. A score standing for a judgment is a signal, never a fact. It is shown only after a false-alarm test, is never cited by a claim, never moves a grade or a finding, and is never stored as a label on a person. A ranking by a stated, measured quantity is analysis and is allowed.
10a. The machine produces a signal only with its method, its inputs, each input's contribution and its measured false-alarm rate. A member may take a signal up as a hunch or a hypothesis. A signal is never published unless a member proves the point with evidence.
11. Nothing in a dimension may slow members' everyday reads and acts. Heavy or paid work runs in the background.

**Organisations**

12. Organisations of every kind are held: governments, departments, boards, courts as bodies, special districts, joint powers authorities, companies, contractors acting for government, nonprofits, associations, social clubs and political organisations.
13. Every organisation carries a sector from a closed list: government, company, nonprofit, association, political, religious, education, other.
14. The team's own internal organisation is not part of this dimension.
15. An identifier carries its scheme and its basis. Anything shared or exported between teams is keyed on scheme identifiers, never on a copy's own ids.
15a. Identifier schemes are profile data. A person's scheme identifier may carry a validity. An identifier resolves a reference at grade A, so a later import matches at grade A.
16. A resolution of a document's reference to an entity is graded A, B or C by the recogniser. Grade D comes only from a member's testimony.
17. An entity's declared relations carry no evidence and no grade of their own, and never resolve a reference. Structure is never held in them. When walked, a declared relation is a hop marked "declared, not evidenced" at grade D, the lowest (rule 66).
18. Where the number of documents shown as concerning an office is capped, the truncation is stated, never hidden.

**Lines**

19. A line is a claim about the world: evidentiary, dated, cited and given a two-part grade.
20. The first part is who asserts the line: a captured source with its passage, a system rule, or a member's testimony. The second is how each end resolved.
21. Line kinds are a closed list, revised only by a deliberate change to the specification:

| Family | Kinds |
|---|---|
| Structure | part of; post in; holds, with capacity; reports to (administrative, functional or budgetary); oversees; appoints; seat on; funds; contracts with, with roles; acts for; responsible for; custodian of; successor of |
| A person's | belongs to; educated at; credentialed by; owns interest in; acts for (lobbyist, agent, counsel); related to, with the relationship as written; associate of, only where a document states it |
| Proceedings | parties and the links between proceedings |

22. New line families are added to the closed list rather than retrofitted.
23. A line carries validity in the common form (`17a-time-and-events.md`). A missing end date is "not stated", never "current".
24. A line holds no amount. Money given is a money fact (`17c-money.md`).
25. Lines are not walked here. Every chain is a preset of the one exploration, as of a date, bounded, each hop cited and graded, the weakest hop governing.
25a. The exploration is bounded: depth 8 by default and 10 at most on request; a fan-out of 1,000 per hop; 5,000 visited nodes in all. Past that the answer is "truncated" and undetermined, never a partial path shown as complete.
25b. A derived connection has a deterministic id, made from its kind, its two ends, its as-of date and its method, so a leg can cite it and the checker can derive it again.
26. "Successor of" is the line kind for a renamed, merged or split body. The Ladders state no obligation to record it; they name validity periods, "successor of" and "undetermined beyond the last basis" as what contains the risk of stale structure after a re-organisation.
27. Any line from a name match is a member's decision.

**Offices and holders**

28. An office is an entity distinct from its holder.
29. A holder is a person from the first import: the same person entity across every role they have had. A holder is never text on an office, and there is never one entity per role.
30. "Holds" carries a capacity from a closed list: employee, elected, appointed, acting, interim, ex officio, board member, officer or director, partner, military service, volunteer, contractor, other.
30a. "Seat on" is used only for a seat's place within a body. A person's post is a "holds" line.
31. Only a "holds" line to an office counts when asking who held it. An organisation-level line is never read as an office holder.
32. "Who held this office on this date" is undetermined when no line covers the date or two overlap.
33. A credential's number lives on the issuer's identifier of the person, and the "credentialed by" line cites it.
34. An appointment or a departure is an event, and it may bound a "holds" line.
35. At setup, each office a profile names is created as an office entity, marked as machine-written and asserted by a system rule.
36. The machine writes lines by itself only where an identifier backs the row: seats and their holders from a legislative system's own records. (This is a design session's extension, under Bob's delegation, of an earlier ruling of his; it is not Bob's own ruling.) Staff posts come from directories, charts, budget books and appointment resolutions, read by name, and so are a member's decision.

**People: three regimes**

37. People, members and sources are three regimes, kept apart and joined only where a rule says so.
38. People are held fully. The record holds what cited documents state.
39. Members are pseudonymous. A member carries no legal name. A member's ties are recorded only by their own act.
40. Being a source stays protected. A source's public facts as a person are ordinary.
41. The link from a source to a person the record examines is protected. It takes its own narrowest visibility.
42. No attribute of a member or user gates, filters or orders what the team sees or does.

**One person, one record, never merged**

43. There is one entity per person across every role and every source. A person is never created again per source or per role.
44. Identity claims link records and never merge them: "same as", "not the same as", "unsure".
45. A claim's grade is earned as follows:

| Grade | Earned by |
|---|---|
| A | An identifier at both ends |
| B | A name corroborated by a cited fact true at both documents' dates: the same post, licence or filer number |
| C | A name alone |
| D | A member's word alone, with no captured document to check it against |

45a. A member decides each identity claim and its grade, never above what its basis earns under rule 45.
46. The identity cluster is derived and rebuilt whenever a claim changes. It is transitive within a component, and undetermined where a "not the same as" sits inside it.
47. Civicsmith's own words are "claimed the same person, grade B, because …". Never "is the same person".
48. A possible match is explained field by field, never with a probability.
49. A name read from a staff directory can match a person only at grade C. The directory stays keyed by address.
50. Identity resolution never passes through a relation.

**Where each fact about a person lives**

51. Every fact lives with its one owner:

| Fact | Owner |
|---|---|
| Posts, careers, memberships, education, credentials, interests, ties | Lines |
| Statements and acts, including who decided, authored, signed or carried out an act | Events, as participants |
| Money given and received | Money facts, with the person as payer or payee |
| Dated names and life facts | Person facts |
| A filer's or registrant's duty | An obligation with a person as obligor |

52. There is no free-text biography field and no second home for one fact. A gift is never also a line.
52a. Person facts are dated names, birth, death, locality, and an address or contact as a document states it.
53. A government act's actor is recorded as the office, with the people who decided, signed or carried it out beside it where a document says so. A determination still judges the office's duty.
53a. An event's participants are those a document states. A participant is never filled in from who held the office.

**The system never concludes about a person**

54. The machine never concludes about a person.
55. It never says two people know each other. No "knows" is stored or derived.
56. It gives no measure of how connected a person is, and no network measure across mixed kinds of link. A count of one kind of link is a fact.
57. No prior by role and no suspicion flag stands as a fact.
57a. A planning run may read the people the record holds by their held facts, never by a judgment score except as a labelled signal.
58. A member may query and sort the people the record holds by any held fact, and rank them by a measured quantity.
59. A judgment score (importance, suspicion, connectedness) appears only as a signal under rule 10.
60. A signal attaches to a pattern or a transaction. It is never stored on a person.
61. A possible conflict is raised as a question with its derivation, never as a verdict.

**Overlaps**

62. An overlap is derived on read, as of a date, and is a preset of the one exploration. It is never stored.
63. Every overlap carries the size of its shared set: "both employed by the City, 2015–2018, with 5,000 others held".
64. A hub is named "too common to walk" by its measured size.
65. Independence fails on a shared person: two accounts that trace to one person are one source.
66. A declared grouping without a source is walked as "declared, not evidenced" at grade D, the lowest. A hunch may be a hop in a member's working inquiry, held as a hunch, ungraded and labelled. No finding rests on a chain with either.

**Rosters**

67. A payroll or staff roster stays a captured table. It is never copied into lines.
68. Staffing as of a date is read from rosters as tables. An overlap read says so: "payroll held as a table, not read for overlaps".
69. A roster, organisation chart or staff directory is read as content, for who is in an organisation and in which post, as the document states it.

**Interest checks**

70. The machine runs interest checks on its own over what the record already holds. A check computes; it never fetches about a person no member has tied to a question (rule 113). A member may also declare one.
71. A check is data-defined. Its condition names line kinds and reaches at most two hops through "related to" and "associate of".
72. Results go to their own table. They are never stored on the person.
73. A result reaches members as "Noticed", labelled as the machine's, with its cited derivation and its denominator. It is a hypothesis, never a fact, and never called a "conflict".
74. No check is shown before its false-alarm rate is measured on a known set.
75. A member may add checks, switch any one off per project, and decides which "Noticed" items to pursue.

**Members' ties**

76. Each member declares their own ties. Nobody declares another's.
77. A member's ties are seen by that member and by administrators.
78. A case concerning that entity discloses the tie at the attribution level the member chooses.
79. Before publication, each publishing member attests that they have no undeclared tie. Vendors named in the case's money facts are included.

**Sight**

80. The registry of people is team-wide.
81. A fact from a public document follows that document's visibility.
82. Testimony, identity claims, interest checks and hypotheses inside a hidden project stay fenced and uncounted.
83. Members' ties and the link from a source to a person each take their own narrowest visibility.
84. The exposure this creates is explained to the team at setup.
84a. This dimension's sensitive tables carry export classes. With sight and removal, they are how the warning that the record could become a dossier under legal process or seizure is kept: as a design constraint, not a limit on what is held.
85. Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read when it answers a question.

**Looking people up**

86. By default the system reads public registers and public pages. Government sites are also read automatically.
87. A personal site or a platform behind a login is read only by a member's own act in their own browser, and captured as a cited source.
88. A paid people-search database is used only by a member's own act, on their own account, under the vendor's terms. Its results are cited sources at a lower grade and are never bulk-imported.
89. Never deception, fake accounts, or automated collection against a platform's terms. A source's limits on use are kept.
90. Members' searches are never logged. What they rely on is captured.
91. A watch may follow a register query a member names for a person: a filer id, a licence number. There is never an unattended crawl of, or search for, a person.
92. A register behind a fee or an account is never read unattended.
92a. A background process using a paid account of the team's is rejected. Keyed services are off by default. A paid officeholder feed is never a dependency; a member may consult one by their own act, on their own account, its results entering as cited sources.
93. No import bulk-copies home addresses or phone numbers. Addresses and phone numbers are never published.

**Removal**

94. A personal fact is removed, with a marker left, only where the material is unlawful to hold, is confidential, is under a recorded court order, or is under a lawful demand of a kind the profile lists.
95. Any other error is corrected forward, with notice. History is never rewritten silently.
96. Removal reaches this copy, future exports and future editions. Past published editions stand, and a later edition states the correction.
97. A court order addressed to the team is complied with openly: captured, named in a signed docket entry, and the edition stamped.

**Naming people in a published case**

98. Publication filters; the record does not.
99. A person materially involved in what a work product documents is named: by name, by title or role, or both, as the finding needs.
100. They are named with their documented acts (deciding, authoring, signing, approving, awarding, implementing), the positions they held, and their ties and financial interests where these bear on the finding.
101. A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding.
102. Every person a case names has a recorded basis, checked before publication: a documented act, position, tie or interest bearing on the finding; consent or prior publication; or "a private party".
103. The check covers every place a case names someone: authored statements, subjects, the printed bias disclosure, docket entries, timeline participants and money parties.
104. A missing basis refuses publication before it starts, and names the person to the publisher only.
105. The documents a case relies on travel whole and unredacted.
106. If an institution cannot answer for the acts of earlier holders of a role, that failure of recordkeeping is itself a compliance issue.
107. A published case may state an overlap that bears on its finding, as a cited fact.
108. A harmed party may be a person as well as a class. The record names a harmed person a document names. Published text names them only with their consent or where rules 99 to 102 allow. A source or whistleblower stays protected.
109. "Never name an individual except in official role" binds only Civicsmith's own voice and published surfaces. Members' screens show people as the record holds them.
110. Third parties' names and words "leave only by their own act", in line with Design Requirement 6. What others submit is never redacted.

**Investigations and actions**

111. An investigation may concern anyone whose acts bear on a public body's act. Officials are investigated in their official acts.
112. No investigation has as its subject a private person's private life. When an objective or a question names a person in no public role, the member is warned at the act, and decides.
113. The system never explores a person on its own. It gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run.
114. The team's own action is addressed to an office by role and body. It may show who holds the office on the date. It is never addressed to a person.

**Sharing between teams**

115. Structure, and what a pack holds about people, is shared only by an explicit act, like publishing.
116. The receiving team accepts it by a reasoned act and recreates it. Nothing is installed, and no grade is inherited.
117. Each fact about a person travels with its citation.

## How it works

### From a name to a holder

A document names a body or a person. The reference is resolved to a registered entity, with a grade. A line links the person to the office, dated and cited. "Who was Finance Director when the 2022 report was certified?" is then a read as of a date, answered with its grade or as undetermined.

### Following a person

A person's page gathers what their owners hold: positions and career from lines, statements and acts from events, money from money facts, names and life facts from person facts. Nothing is copied to make the page.

### Public registers

> The capability to pull from these data sources with and without the assistant should be in the design today … the unassisted capability is an important element that must be in the alpha, as a system without it isn't really usable. (Bob, 21 October 2026)

A member brings a public register in whole: campaign finance, economic-interest filings, a lobbyist directory, licence files, company officers. Each import is a capture with its source and date, processed in the background. The member searches it by person, organisation, amount and date, and cites a row as evidence. A named filer, licence or docket can be watched, and the member is told once when it changes. The assisted part (plain-word questions across registers, proposed matches, proposed watches) comes after, once several AI providers are supported and tested.

### Follow from here

From any person, organisation, payment, donation, event or document, a member follows it into any other dimension in place. Between two things the exploration lists every meaningful connection within its bounds, each cited and graded, and finds the most direct path: fewest hops, then the strongest weakest hop, then date. That ordering is fact-based and is never a score.

## The ladders

Each rung assumes every rung below it. Every rung keeps every rule above.

**Organisations.** The Ladders give organisations and obligations one ladder. Its obligation rungs are in `17d-obligations.md`.

| Rung | What it adds |
|---|---|
| L0 Free text | A body named only as a string |
| L1 Registry | Bodies, offices, people, funds and contracts registered with aliases; documents resolved to them with a grade; everything that concerns a subject |
| L2 Structure as of a date | Evidenced, dated, graded lines and holders; renames; scheme identifiers; actors and addressees linked to the registry |
| L3 Obligations held | See `17d-obligations.md` |
| L4 Declared against observed | Chains walked as of a date; patterns about an office with a registry-defined denominator. For the rest see `17d-obligations.md` |
| L5 Network-scale civic model | Structure shared between teams as material the receiver recreates; standard identifiers and exports |

**People**

| Rung | What it adds |
|---|---|
| L0 Names in text | A name found as a string; the people a document's metadata and minutes name, as strings |
| L1 Identity | A person registered once with aliases and scheme identifiers; documents resolved with a graded match; identity claims, linked and never merged; a wrong match reported |
| L2 Positions, career, credentials, staffing | Dated, cited posts held anywhere, with capacity; education, credentials, memberships; who held a post on a date; staffing as of a date; dated names and life facts; a person's statements and acts in order |
| L3 Interests, money and ties | Disclosed interests, company roles, lobbying, money given and received, stated ties; members' declared ties; interest checks; the check on every person a case names |
| L4 Overlaps and patterns | Shared posts, boards, schools, employers, events and stated ties as of a date, each with its set size; movement between government and the bodies it oversees, with denominators; independence that sees one person behind two accounts |
| L5 Imported, assisted, watched | Public registers with their identifiers; the assistant proposing people and lines, labelled; told once when a watched register changes |

The check on every person a case names (rules 102 to 104) is placed earlier than its rung, because it guards every later one.

## Who does what

| | Does |
|---|---|
| A member | Registers entities; decides every line from a name match; makes identity claims and grades them within what their basis earns; declares their own ties; adds or switches off checks; decides which "Noticed" items to pursue; looks up a person on a personal or paid site by their own act; decides any removal; records each named person's basis |
| The system | Resolves references with a grade; derives the identity cluster, holders, staffing and overlaps on read; seeds offices and identifier-backed seats; runs interest checks; refuses publication where a named person has no recorded basis |
| The assistant, where enabled | Proposes people, roles and lines, labelled, at a member's request. It never explores a person on its own |

## Settled and open

**Settled,** by Bob's rulings of 5 October 2026 as the Ladders record them: that people are tracked; one entity per person; identity linked and never merged, and what earns each grade; holders as people; where each fact lives; no "knows" and no connectedness score; interest checks as labelled hypotheses; members' ties; sight; lookup conduct; removal on four grounds; the amended Design Requirement 6. The Ladders record that the earlier doctrine "offices, never private individuals" was replaced, and that the earlier limits (holders only of registered offices; per-person rows only aggregated) were retired, keeping one: no bulk copy of home addresses or phone numbers. By Bob's ruling of 21 October 2026: registers, unassisted, in the alpha.

**Settled by the most recent entry** (Bob's instruction of 17 December 2026: where entries contradict, the most recent governs):

- Grades. A member decides each identity claim and its grade, never above what its basis earns (rules 45, 45a), as the Ladders record. No later entry removes a member's grade bounded by what the basis earns. What Bob decided on 17 December 2026 is: "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning"; a confidential source's grade in a published case cannot equal a named source's; and the new wording of Design Requirement 12. "Nobody sets a grade" is not Bob's wording.
- Interest checks and gathering. The system gathers about a person only once a member has tied them to the question (rule 113); the machine's interest checks compute over what the record already holds and fetch nothing (rule 70).
- Removal. Four grounds (rule 94), as spec 03 has them; spec 02 and the product brief are brought into line.
- Unattended reading. Government sites are read automatically (rule 86); spec 10 gains that exception.
- Declared relations. They carry no grade of their own and are walked as "declared, not evidenced" at grade D, the lowest (rules 17, 66).
- Hunches. A hunch is held as a hunch, ungraded and labelled (rule 66). In this spec "hunch" means a member's, in their working inquiry.
- A line's grade. Its two parts (who asserts it; how each end resolved) are parts of one grade, not axes of strength. Strength has three axes: capture, connection, testimony. A connection's one letter (spec 06) is the weaker end's, held as the first part, each end in the second.
- Naming people. Rules 99 to 102 follow the amended Design Requirement 6, which the Investigation document's §9 cites and summarises.
- Fencing. Testimony, identity claims, interest checks and hypotheses inside a hidden project stay fenced and uncounted (rule 82); Bob's decisions of 17 December 2026 keep existing decisions on confidential projects.

**Decided under Bob's delegation, not by Bob himself:** the closed list of line kinds (rules 21, 22) and the two-part grade (rules 19, 20) rest on a design decision the Ladders record as made under Bob's delegation (§11, line 1449; §5.4, line 356), with a review's finding for the two parts; the identifier-backed seeding of rule 36 is a design session's extension of an earlier ruling of Bob's (§5A.4, line 463).

**Open:**

- The Ladders record an earlier open question about people that "stays on its own trigger", without stating it in the sections read. Nothing to date: the question is not stated.
- Export formats for structure and people, and their timing, are left to a design session under Bob's delegation (§5.5, line 379). A gap: no entry decides them.
- Whether reading a roster for staffing as of a date falls under rule 8 (targeted extraction). The Ladders say rosters "are not connections until a member's request reads rows into facts" and have staffing read from roster tables; no source says whether that read is extraction. A gap, both sides of one date.
- Rule 110 quotes the Ladders' own terse wording. Whose act "their own act" is, the third party's or the team's, is not stated. A gap.
- How many documents an office's connections may reach is capped at 32 to 100, while a city body is concerned by thousands. The Ladders record a fuller mechanism to be reopened when a stated trigger fires. A gap until then.
- How a line's two grade parts feed a strength leg. No leg kind for a line, an event relation or a money fact is listed. A gap.
- How government sites are scheduled for automatic reading (rule 86). A gap.
- The attestation of no undeclared tie (rule 79) is a check before publication that spec 13's list of checks before signing does not include. Not a contradiction: a gap between the specs. It is the member's own act about themselves, not an approval by another, so Design Requirement 12 does not withdraw it.

**Added by the re-architecture, 16 and 17 December 2026:**

- Each dimension is one package that meets one contract and is read across by one traversal. This one is built after inquiry and before the beta.
- The record is global to the team, and a project is a focus on it. Rules 80 to 84 already hold the registry of people team-wide, with hidden-project material fenced; Bob's decisions of 17 December 2026 keep existing decisions on confidential projects, and so this fencing.
- A machine score is a signal, shown only after a false-alarm test and never stored as a label on a person. The canon already holds this (rules 10, 60, 72).

**Not settled by the map:**

- The map lists organisational structure, roles and participants under `substrate/organisations`, and "ties" under `substrate/ties`, noting that "people's ties are held in `lines` today". The canon holds a person's ties as lines beside their posts, with one owner (rule 51). Bob's decisions of 17 December 2026 name "ties" among the dimensions without placing them. Which package owns a person's ties stays open: the later side is only the map's proposal.
- The map recommends a safeguard (a recommendation in its §3, line 456, not a recorded decision): before the first dimension wave (time and money) is declared done, each remaining dimension's contract is written out on paper and checked against the dimension contract, so that what time and money do not exercise, identity claims among them, is found before inquiry is built.

## In the new architecture

- **Packages:** `substrate/entities` for the registry (wave 4); `substrate/organisations` for lines, people, identity claims, person facts, members' ties and interest checks (wave S2); `found/readers-civic` for the roster reader (wave S2). The check on who a case names is in `slice/publication`.
- **Contract:** `kernel/dimension`. The package cites content for every record with a grade, registers its record and relationship kinds, writes through the one write path in `kernel/record`, and publishes typed reads.
- **Traversal:** `substrate/traverse` is the one exploration. Chains, overlaps and paths are its presets.
- **Obligations:** what binds a person (a filer's or registrant's duty, held as an obligation with the person as obligor) is read from `substrate/obligations`, a package of its own in S2, through a read that package registers. Organisations never import obligations; obligations read organisations' lines. The two packages never import each other (Bob, 17 December 2026 (harvest map §6, item 80)).
- **Storage scope:** meaning. Team-wide; no project. The fenced rows of a hidden project are team-scoped records that name the project as their focus; members' ties and the link from a source to a person take their own narrowest visibility. Where each is stored is design.
- **`kernel/work`:** proposing people, lines and matches is looking, returned as a proposal. This is the writer's reading; the map does not say it.
- **`kernel/authority`:** the writer's reading is that the narrowest-visibility rules (41, 77, 83) are for it to enforce. The map does not place them.

## In the old code

- **Modules:** `entities`, `lines`, `people` (old layer 5); `roster-reader` (old layer 1). The check on named people is in `case-disclosures`.
- **What the canon says is built:** each module's requirements file is in force, and its status line reports the requirements met apart from a few later ones marked not yet met. The Ladders' own account of what is built is dated 5 October 2026, before `lines` and `people` existed, and is out of date.
- **Not established here:** how far L4 and L5, the registers and the exports are built.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1, §2 (TIME, ORGANISATIONS AND OBLIGATIONS, PEOPLE, CONNECTIONS, cross-cutting rulings), §3, §5, §5A, §5B.4 (line 570, for rule 34), §10, §11. Rule 34 rests on §5B.4 (appointment and departure among the closed event kinds) and §2 TIME, line 48 (a validity bound may be an event reference; lines and tenures use it).
- `docs/architecture/BIO_Design_Requirements_v2.md`, requirement 6 and its amendment.
- `docs/architecture/BIO_Investigation_v0_1.md` §9.
- `build/requirements/lines.md`, `people.md`, `roster-reader.md`, `entities.md`: "Purpose" and status line.
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` (the scope table only) and `docs/harvest/PRINCIPLES.md` in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 1 | Now "Every fact carries its basis and a grade that says how it was established, never truth" (was "cited to content, dated, and carries a grade") | Ladders §10, line 1412; common rule 1 corrected alike in 17a to 17d |
| Rule 10a | Added: a signal only with method, inputs, contributions and false-alarm rate; never published unless a member proves the point | Ladders §10, line 1426 |
| Rule 15a | Added: schemes are profile data; optional validity on a person's identifier; grade A | Ladders §2 PEOPLE, line 68 |
| Rule 21 | "Holds, with capacity" moved to the structure family | Ladders §5.4, line 359 lists `holds` among the structure kinds |
| Rule 22 | Now "New line families are added to the closed list rather than retrofitted" (was "an existing one is never retrofitted") | Ladders §2, line 56 |
| Rules 25a, 25b | Added: exploration bounds, truncated is undetermined; deterministic ids for derived connections | Ladders §2, lines 143, 145; §10, line 1425 |
| Rule 26 | Restated: "successor of" is the kind; the source names it as containing a risk, not as an obligation | Ladders §5.2 A4, line 316; §5.5, line 380 |
| Rule 30a | Added: "seat on" only for a seat's place; a post is "holds" | Ladders §5A.4, line 462 |
| Rule 34 | Not changed; its sources now cited | Ladders §5B.4, line 570; §2 TIME, line 48 |
| Rule 36 | Labelled as a design session's extension under Bob's delegation | Ladders §5A.4, line 463 |
| Rules 52a, 53a | Added: what person facts are, address or contact as stated; participants never filled from the office holder | Ladders §5A.4, line 462; §2, line 78 |
| Rule 57a | Added: a planning run reads people by held facts, never a judgment score | Ladders §10, "People are tracked" row (C2 rows 3, 4) |
| Rule 69 | "Is reading, not extraction" dropped; restated from the roster reader's purpose; the question moved to "Settled and open" | No source found for the phrase; Ladders §2, line 146; `build/requirements/roster-reader.md` Purpose |
| Rule 84a | Added: export classes for the sensitive tables | Ladders §10, "People are tracked" row (C2 row 16); §5A.5, line 491 |
| Rule 92a | Added: no background use of a team paid account; keyed services off; paid feeds never a dependency | Ladders §2, line 158; §5.5, line 378 |
| Standing, Sources | Status header (line 7), not §5A, makes §5A to §5C non-provisional; §5A is a delegated design session's text; §2 TIME and §5B.4 added to what was read; §4, §5B, §5C added to what was not | Ladders lines 7, 399, 463 |
| Settled and open | Two-axis grade and closed line kinds moved from Bob's rulings to decisions under his delegation; export formats likewise | Ladders §11, line 1449; §5.4, line 356; §5.5, line 379 |
| Settled and open | Design Requirement 6 against Investigation §9 removed from the differences: §9 cites the requirement and summarises it | Investigation §9, line 150 |
| Settled and open | Added: removal grounds, unattended reading, link grading, axes of strength, declared-relation grade, hunch, the tie attestation missing from spec 13 | Reading notes, "17b"; cross-cutting matters 2, 3, 4 |
| Added by the re-architecture; Not settled by the map | Fencing sentence marked as the writer's reading; the safeguard's trigger is "before S1 is declared done", and it is a recommendation | `HARVEST-MAP.md` §3, line 456 |
| In the new architecture | `kernel/work` and `kernel/authority` statements marked as the writer's reading | `HARVEST-MAP.md` does not place them |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 2; Settled and open | "Nobody sets a grade" replaced: a grade is earned from its basis, never set above it; the attribution of "nobody sets a grade" to Bob's decisions of 17 December removed, Bob's items 20, 32 and 36 quoted instead | Ladders §10 "derivation steps weaken; no composed or new scale" (Bob's rulings, 5 Oct, Ladders date) | "Nobody, member or machine, sets a grade" is a proposal (HARVEST-MAP §2, line 419) and writer's text in `PRINCIPLES.md`, not an entry; Bob's entries are HARVEST-MAP §6 items 20, 32, 36 (17 Dec). Earlier stands |
| Rule 45a (new); rule 45, grade D; Who does what | A member decides each identity claim and its grade within what its basis earns; D reads "a member's word alone, with no captured document to check it against"; the Ladders' "the member decides: identity claims and their grade" item closed | Ladders §5A.4, line 464, K1488 C5 (Bob, 5 Oct, Ladders date) | No later entry removes a grade bounded by what the basis earns (RECENCY-VERDICTS, "Does a member write a letter"); D's meaning: DEC-82 (Bob, 29 Sep) and CF §8.1, as verdict "What D means". Earlier stands |
| Rule 70 | Adds "over what the record already holds"; a check never fetches about an untied person; item closed | K1491 (Bob, 5 Oct): checks on the machine's own | Investigation §9 (Bob-approved 9 Oct): gathers only once tied. Later governs gathering; checks over held records are computation and survive (verdict, inferred) |
| Rule 94; Settled and open | Four grounds stand; the "grounds for removal" item closed | Intake Doctrine 0.7 (18 Jul): only unlawful; confidential to redaction | K1493 C10 (Bob, 5 Oct), built as `record-core` R79. Later governs |
| Rule 86; Settled and open | Stands; the "unattended reading" item closed; how government sites are scheduled added as an open gap | Intake §4, §9 (18, 20 Jul); `monitoring` R1 (Bob-approved 26 Sep) | K1492 C9 (Bob, 5 Oct) "may also be read automatically"; K1727 D8 (Bob, 6 Oct). Later governs |
| Rules 17, 66; Settled and open | Declared relations: no grade of their own, walked at grade D, the lowest; item closed | Approved text "outside the A-to-D scale" (verdict, date as given there) | `entities` R26 on K1487 (Bob, 5 Oct) "walked ... at the lowest grade"; `connection-grammar` R1. Later governs; "lowest = D" is inferred |
| Rule 66; Settled and open | A hunch is held as a hunch, ungraded, labelled; hunch-grade item closed; this spec uses only the member's sense of "hunch" | Bob 1 Aug "a temporary high enough grade"; DEC-104 (1 Oct); CF §14.4 | K1487 (Bob, 5 Oct) via `connection-grammar` R1, `explore` R6 "no grade"; `strength` R9 (~20 Oct). Later governs |
| Terms; rules 19, 20; Settled and open | "Two-axis grade" renamed "two-part grade"; the parts are not strength's axes; the "grading a link" item closed except how the parts feed a leg (stays open, gap) | CF §8.1, `connections` (26 Sep), Case Making R2: one letter, weaker end | Ladders line 141 (session on K1469, 5 Oct) `grade {assertion, ends}`; `connections` R63 (5 Oct). Later governs the form; no conflict in substance. The later entry is a session's, under delegation |
| Settled and open | "Axes of strength" item removed: strength has three axes, capture, connection, testimony | Case Making R2 two axes (DEC-21, 2 Aug) | `strength` R1, R10 (Bob-approved 26 Sep, amended to ~20 Oct); DEC-82 (Bob, 29 Sep). Later governs |
| Rules 99 to 101; Settled and open | Stand, following K1483; noted under "Settled by the most recent entry" | Investigation §9 (Bob-approved 9 Oct), a summary citing DR6 | K1483 (Bob, 5 Oct). The verdict lets K1483 govern because §9 cites it; strict date order would favour §9. Bob may confirm |
| Settled and open, "Investigation never explores a person" | Closed by rule 70's new wording | As rule 70 | As rule 70 |
| Added by the re-architecture; In the new architecture | Fencing no longer "the writer's reading": Bob's item 32 keeps existing decisions on confidential projects; hidden-project rows are team-scoped records naming the project as focus, storage is design | K1489 (Bob, 5 Oct; Ladders §2, line 156) | HARVEST-MAP §6 items 22, 29, 32 (Bob, 17 Dec). Later keeps the earlier as a specific exception |
| Settled and open, ties' owner | Stays open: the later side is only the map's proposal (`substrate/ties`); Bob's item 40 names "ties" as a dimension without placing them | Ladders (5 Oct): lines beside posts | HARVEST-MAP `substrate/ties` (proposal); item 40 (Bob, 17 Dec) |
| Settled and open, tie attestation | Stays open as a gap between specs (spec 13's list omits rule 79); not withdrawn by Design Requirement 12, since it is the member's own act | Ladders §5A (5 Oct) | DR12 new wording (Bob, 17 Dec): no person approves a member's work; a mechanical precondition stands |
| Settled and open, roster reading | Stays open: a gap, both sides the Ladders' (5 Oct, same date) | Ladders §2, line 146 | Ladders §2, line 72 |
| Settled and open, rule 110 | Stays open: a gap; neither the Ladders nor DR6's amendment says whose act | Ladders §10, C2 row 14 (5 Oct) | — |
| Settled and open, document cap; export formats; the people question "on its own trigger" | Stay open: gaps (a reopening trigger not yet fired; formats left to design; the question not stated in the sections read) | Ladders (5 Oct) | — |
| 17 December corrections from verification | Reviewed; none conflicts with a later entry. The row adding the open items (removal, unattended reading, link grading, axes, declared relations, hunch) is superseded by the closures above | — | — |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| In the new architecture | New: what binds a person is read from `substrate/obligations` through a read that package registers; organisations never import obligations, so the two packages never import each other | Bob, 17 December 2026 (harvest map §6, item 80) |
