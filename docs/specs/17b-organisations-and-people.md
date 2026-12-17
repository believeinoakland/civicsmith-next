# Organisations and people

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: `17a-time-and-events.md`, this one, `17c-money.md` and `17d-obligations.md`.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2, §3, §5 (ORGANISATIONS AND OBLIGATIONS), §5A (PEOPLE), §10, §11 | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. Each passage rests on a ruling it cites. §5A says of itself that it is no longer provisional and that every decision in it is ruled by Bob | Whole |
| `BIO_Design_Requirements_v2.md`, requirement 6 with its amendment | Finalised; governs on conflict. The amendment on naming people is Bob's, 5 October 2026 | Whole (the requirement and its amendment) |
| `BIO_Investigation_v0_1.md` §9 | In force; approved by Bob, 9 October 2026 | Whole (the section) |
| `build/requirements/` for `lines`, `people`, `roster-reader`, `entities` | Each in force | The "Purpose" paragraph and the status line only |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read: the Ladders' §6 to §9A; the two studies the Ladders cite; the body of any requirements file; any module's code; the canon's documents on members' pseudonymity and on the protection of sources, which the Ladders cite and do not restate.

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
| Two-axis grade | A line's two grades, kept apart: who asserts the line, and how each end was resolved to an entity |
| Scheme identifier | An identifier with the scheme that issued it and its basis: a source system's own id, a licence number, a filer number |
| Person | Someone the record is about |
| Member | One of the group's own people. Pseudonymous by design |
| Source | Someone who gave the group material. Protected by a consent regime |
| Identity claim | A graded claim that two person records are the same person, are not, or that it is unsure |
| Identity cluster | The set of records the claims link. Derived, never stored as a merge |
| Person fact | A dated, cited fact about a person: a name, a birth, a death, a locality |
| Overlap | An evidenced shared post, board, school, employer, event or stated tie between two people, with the size of the shared set |
| Member tie | A member's own declared tie to someone or something the group examines |
| Interest check | A data-defined computation over held facts that may raise a question about an interest |
| Roster | A payroll, staff list or directory, held as a captured table |
| Recorded basis | Why a published case may name a person. Checked before publication |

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

**Organisations**

12. Organisations of every kind are held: governments, departments, boards, courts as bodies, special districts, joint powers authorities, companies, contractors acting for government, nonprofits, associations, social clubs and political organisations.
13. Every organisation carries a sector from a closed list: government, company, nonprofit, association, political, religious, education, other.
14. The group's own internal organisation is not part of this dimension.
15. An identifier carries its scheme and its basis. Anything shared or exported between groups is keyed on scheme identifiers, never on a copy's own ids.
16. A resolution of a document's reference to an entity is graded A, B or C by the recogniser. Grade D comes only from a member's testimony.
17. An entity's declared relations carry no evidence and no grade, and never resolve a reference. Structure is never held in them.
18. Where the number of documents shown as concerning an office is capped, the truncation is stated, never hidden.

**Lines**

19. A line is a claim about the world: evidentiary, dated, cited and graded on two axes.
20. The first axis is who asserts the line: a captured source with its passage, a system rule, or a member's testimony. The second is how each end resolved.
21. Line kinds are a closed list, revised only by a deliberate change to the specification:

| Family | Kinds |
|---|---|
| Structure | part of; post in; reports to (administrative, functional or budgetary); oversees; appoints; seat on; funds; contracts with, with roles; acts for; responsible for; custodian of; successor of |
| A person's | holds, with capacity; belongs to; educated at; credentialed by; owns interest in; acts for (lobbyist, agent, counsel); related to, with the relationship as written; associate of, only where a document states it |
| Proceedings | parties and the links between proceedings |

22. A new family is added to the list. An existing one is never retrofitted.
23. A line carries validity in the common form (`17a-time-and-events.md`). A missing end date is "not stated", never "current".
24. A line holds no amount. Money given is a money fact (`17c-money.md`).
25. Lines are not walked here. Every chain is a preset of the one exploration, as of a date, bounded, each hop cited and graded, the weakest hop governing.
26. A renamed, merged or split body is joined to its successor by a line. Beyond the last basis the answer is undetermined.
27. Any line from a name match is a member's decision.

**Offices and holders**

28. An office is an entity distinct from its holder.
29. A holder is a person from the first import: the same person entity across every role they have had. A holder is never text on an office, and there is never one entity per role.
30. "Holds" carries a capacity from a closed list: employee, elected, appointed, acting, interim, ex officio, board member, officer or director, partner, military service, volunteer, contractor, other.
31. Only a "holds" line to an office counts when asking who held it. An organisation-level line is never read as an office holder.
32. "Who held this office on this date" is undetermined when no line covers the date or two overlap.
33. A credential's number lives on the issuer's identifier of the person, and the "credentialed by" line cites it.
34. An appointment or a departure is an event, and it may bound a "holds" line.
35. At setup, each office a profile names is created as an office entity, marked as machine-written and asserted by a system rule.
36. The machine writes lines by itself only where an identifier backs the row: seats and their holders from a legislative system's own records. Staff posts come from directories, charts, budget books and appointment resolutions, read by name, and so are a member's decision.

**People: three regimes**

37. People, members and sources are three regimes, kept apart and joined only where a rule says so.
38. People are held fully. The record holds what cited documents state.
39. Members are pseudonymous. A member carries no legal name. A member's ties are recorded only by their own act.
40. Being a source stays protected. A source's public facts as a person are ordinary.
41. The link from a source to a person the record examines is protected. It takes its own narrowest visibility.
42. No attribute of a member or user gates, filters or orders what the group sees or does.

**One person, one record, never merged**

43. There is one entity per person across every role and every source. A person is never created again per source or per role.
44. Identity claims link records and never merge them: "same as", "not the same as", "unsure".
45. A claim's grade is earned as follows:

| Grade | Earned by |
|---|---|
| A | An identifier at both ends |
| B | A name corroborated by a cited fact true at both documents' dates: the same post, licence or filer number |
| C | A name alone |
| D | A member's word |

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
53. A government act's actor is recorded as the office, with the people who decided, signed or carried it out beside it where a document says so. A determination still judges the office's duty.

**The system never concludes about a person**

54. The machine never concludes about a person.
55. It never says two people know each other. No "knows" is stored or derived.
56. It gives no measure of how connected a person is, and no network measure across mixed kinds of link. A count of one kind of link is a fact.
57. No prior by role and no suspicion flag stands as a fact.
58. A member may query and sort the people the record holds by any held fact, and rank them by a measured quantity.
59. A judgment score (importance, suspicion, connectedness) appears only as a signal under rule 10.
60. A signal attaches to a pattern or a transaction. It is never stored on a person.
61. A possible conflict is raised as a question with its derivation, never as a verdict.

**Overlaps**

62. An overlap is derived on read, as of a date, and is a preset of the one exploration. It is never stored.
63. Every overlap carries the size of its shared set: "both employed by the City, 2015–2018, with 5,000 others held".
64. A hub is named "too common to walk" by its measured size.
65. Independence fails on a shared person: two accounts that trace to one person are one source.
66. A declared grouping without a source is walked as "declared, not evidenced" at the lowest grade. A hunch may be a labelled hop in a member's working inquiry. No finding rests on a chain with either.

**Rosters**

67. A payroll or staff roster stays a captured table. It is never copied into lines.
68. Staffing as of a date is read from rosters as tables. An overlap read says so: "payroll held as a table, not read for overlaps".
69. Reading a roster, chart or directory is reading, not extraction: it states who is in an organisation and in which post as the document states it.

**Interest checks**

70. The machine runs interest checks on its own over what the record holds. A member may also declare one.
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

80. The registry of people is group-wide.
81. A fact from a public document follows that document's visibility.
82. Testimony, identity claims, interest checks and hypotheses inside a hidden project stay fenced and uncounted.
83. Members' ties and the link from a source to a person each take their own narrowest visibility.
84. The exposure this creates is explained to the group at setup.
85. Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read when it answers a question.

**Looking people up**

86. By default the system reads public registers and public pages. Government sites are also read automatically.
87. A personal site or a platform behind a login is read only by a member's own act in their own browser, and captured as a cited source.
88. A paid people-search database is used only by a member's own act, on their own account, under the vendor's terms. Its results are cited sources at a lower grade and are never bulk-imported.
89. Never deception, fake accounts, or automated collection against a platform's terms. A source's limits on use are kept.
90. Members' searches are never logged. What they rely on is captured.
91. A watch may follow a register query a member names for a person: a filer id, a licence number. There is never an unattended crawl of, or search for, a person.
92. A register behind a fee or an account is never read unattended.
93. No import bulk-copies home addresses or phone numbers. Addresses and phone numbers are never published.

**Removal**

94. A personal fact is removed, with a marker left, only where the material is unlawful to hold, is confidential, is under a recorded court order, or is under a lawful demand of a kind the profile lists.
95. Any other error is corrected forward, with notice. History is never rewritten silently.
96. Removal reaches this copy, future exports and future editions. Past published editions stand, and a later edition states the correction.
97. A court order addressed to the group is complied with openly: captured, named in a signed docket entry, and the edition stamped.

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
114. The group's own action is addressed to an office by role and body. It may show who holds the office on the date. It is never addressed to a person.

**Sharing between groups**

115. Structure, and what a pack holds about people, is shared only by an explicit act, like publishing.
116. The receiving group accepts it by a reasoned act and recreates it. Nothing is installed, and no grade is inherited.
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
| L5 Network-scale civic model | Structure shared between groups as material the receiver recreates; standard identifiers and exports |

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
| A member | Registers entities; decides every line from a name match; makes identity claims; declares their own ties; adds or switches off checks; decides which "Noticed" items to pursue; looks up a person on a personal or paid site by their own act; decides any removal; records each named person's basis |
| The system | Resolves references with a grade; derives the identity cluster, holders, staffing and overlaps on read; seeds offices and identifier-backed seats; runs interest checks; refuses publication where a named person has no recorded basis |
| The assistant, where enabled | Proposes people, roles and lines, labelled, at a member's request. It never explores a person on its own |

## Settled and open

**Settled,** by Bob's rulings of 5 October 2026 as the Ladders record them: that people are tracked; one entity per person; identity linked and never merged, and what earns each grade; holders as people; where each fact lives; the two-axis grade; no "knows" and no connectedness score; interest checks as labelled hypotheses; members' ties; sight; lookup conduct; removal; the amended Design Requirement 6. The Ladders record that the earlier doctrine "offices, never private individuals" was replaced, and that the earlier limits (holders only of registered offices; per-person rows only aggregated) were retired, keeping one: no bulk copy of home addresses or phone numbers. By Bob's ruling of 21 October 2026: registers, unassisted, in the alpha.

**Open, as the sources record it:**

- The Ladders record an earlier open question about people that "stays on its own trigger", without stating it in the sections read.
- Export formats for structure and people, and their timing, are left as a technical choice.
- Rule 110 quotes the Ladders' own terse wording. Whose act "their own act" is, the third party's or the group's, is not stated in the sections read.
- How many documents an office's connections may reach is capped at 32 to 100, while a city body is concerned by thousands. The Ladders record a fuller mechanism to be reopened when a stated trigger fires.

**Differences between sources, not resolved here:**

- The Ladders say "the member decides: identity claims and their grade". The same passage fixes what earns each grade (rule 45), and Bob's decision of 17 December 2026 is that nobody sets a grade. Rule 45 is written here as earned, and the Ladders' sentence is noted.
- Design Requirement 6 as amended lets a person outside a public role be identified where their "documented act, tie or interest" bears on the finding. The Investigation document §9 says "only where their act bears on a finding". Rule 101 follows the requirement, which governs on conflict.
- The Investigation document says "the system never explores a person on its own". The Ladders have the machine run interest checks "on its own over everything the record holds". They can be read together, since a check computes over held facts and gathers nothing, but neither source says so.

**Added by the re-architecture, 16 and 17 December 2026:**

- Each dimension is one package that meets one contract and is read across by one traversal. This one is built after inquiry and before the beta.
- The record is global to the group. Rules 80 to 84 already hold the registry of people group-wide, with hidden-project material fenced: that fencing is the choice of confidentiality the December decisions keep.
- A machine score is a signal, shown only after a false-alarm test and never stored as a label on a person. The canon already holds this (rules 10, 60, 72).

**Not settled by the map:**

- The map lists organisational structure, roles and participants under `substrate/organisations`, and "ties" under `substrate/ties`, noting that "people's ties are held in `lines` today". The canon holds a person's ties as lines beside their posts, with one owner (rule 51). Which package owns a person's ties is a contract question.
- The safeguard the map names for this dimension, that identity claims are something time and money do not exercise, is to be checked on paper against the dimension contract before inquiry is built.

## In the new architecture

- **Packages:** `substrate/entities` for the registry (wave 4); `substrate/organisations` for lines, people, identity claims, person facts, members' ties and interest checks (wave S2); `found/readers-civic` for the roster reader (wave S2). The check on who a case names is in `slice/publication`.
- **Contract:** `kernel/dimension`. The package cites content for every record with a grade, registers its record and relationship kinds, writes through the one write path in `kernel/record`, and publishes typed reads.
- **Traversal:** `substrate/traverse` is the one exploration. Chains, overlaps and paths are its presets.
- **Storage scope:** meaning. Group-wide; no project. The map does not say in which scope the fenced rows of a hidden project, members' ties, or the link from a source to a person are kept.
- **`kernel/work`:** proposing people, lines and matches is looking, returned as a proposal.
- **`kernel/authority`:** the narrowest-visibility rules (41, 77, 83) are for it to enforce. The map does not place them.

## In the old code

- **Modules:** `entities`, `lines`, `people` (old layer 5); `roster-reader` (old layer 1). The check on named people is in `case-disclosures`.
- **What the canon says is built:** each module's requirements file is in force, and its status line reports the requirements met apart from a few later ones marked not yet met. The Ladders' own account of what is built is dated 5 October 2026, before `lines` and `people` existed, and is out of date.
- **Not established here:** how far L4 and L5, the registers and the exports are built.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1, §2 (ORGANISATIONS AND OBLIGATIONS, PEOPLE, CONNECTIONS, cross-cutting rulings), §3, §5, §5A, §10, §11.
- `docs/architecture/BIO_Design_Requirements_v2.md`, requirement 6 and its amendment.
- `docs/architecture/BIO_Investigation_v0_1.md` §9.
- `build/requirements/lines.md`, `people.md`, `roster-reader.md`, `entities.md`: "Purpose" and status line.
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` (the scope table only) and `docs/harvest/PRINCIPLES.md` in this repository.
