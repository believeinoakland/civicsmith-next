# Meaning: entities, connections and progressions

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Content_Framework_v0_10.md` Part I, §1.1, §2, §3, §8, §8.1 to §8.4, §9, §9.1, §11 | Architecture approved by Bob, 30 July 2026. Amended in place since by dated rulings, which are applied here. §8.4 was added on Bob's ruling of 21 September 2026 | Whole |
| The same, §13, "The subject registry and the entity axis are the same construct" and "Where bias enters this framework's own judgments" | As above | Those two parts whole; the rest of §13 and §13.1 only to state the boundary |
| The same, §12 | As above | First paragraph only |
| The same, front-matter status paragraphs | Records of what was built and corrected | Skimmed. Two rules below rest on them and say so |
| `docs/architecture/CONSTRUCTS.md` | A dated inventory of 30 July 2026. History wherever the Content Framework differs | Whole |
| `docs/development/DOCUMENT-PROFILES.md`, on referential and temporal connections | Design of record, built | Whole |
| `docs/development/EXTRACTION-BREADTH-DESIGN.md` §4 | Draft of 14 September 2026, not yet reviewed by Bob | Whole |
| `build/requirements/` for `entities`, `connections`, `connection-grammar`, `progressions`, `id-spaces`, `explore` | Their status lines were not read | "Purpose" only |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md`, `STORAGE-ASSESSMENT.md` and `PRINCIPLES.md` |

Not read: Part II of the Content Framework beyond §14.2 and §16, including §14.5 on the choice of a connection's on-point mention; `BIO_Declared_Bias_v0_1.md`; the measurement files; the body of any requirements file; any module's code.

This spec covers construct 6. How a document is read is construct 5, in `05-document-profile-and-extraction.md`, whose invariants govern here too. The dimensions that hold particular kinds of meaning (time, money, organisations, the norms) are construct 17. Intent and declared bias have their own specs.

## What it is

Meaning is what the record holds about the world beyond any one document: the things a case is about, the ways documents and things are connected, and the sequences a public matter is supposed to pass through. Each connection carries a grade that says how it was established, and nothing else.

The canon's summary of the object: an entity "is not extracted from a document; it is RESOLVED across documents, and the resolution is a judgment with a grade like any other."

## Why it matters

Bob ruled on 30 July 2026 that the system "exists to support members in all aspects of case development", and set two measures of success. Both are carried by this construct.

- **Raise the grade of connections.** Connecting things across documents by hand is done from memory and left incomplete, so a case rests on connections a member believes and the record cannot show. The contribution is "converting connections a member would have asserted from knowledge into connections the source itself asserted and the record holds both ends of."
- **Reduce members' workload.** Finding every document that concerns a person, body, ordinance or fund; assembling a chain from end to end; noticing a skipped stage or a document that should exist and does not.

"A case is only as strong as the weakest link a member is relying on."

## Terms

| Term | Meaning |
|---|---|
| Entity | A thing a case is about, which outlives any document that mentions it: a person, a body, an ordinance, a parcel, a contract, a fund |
| Reference | A mention in a reading that may resolve to an entity |
| Resolution | The judgment that a reference names an entity, with the grade of how it was matched |
| Alias | Another name an entity goes by, held in the registry |
| Constitutive relation | A relation between two entities that the group declares, fixing what its own statements mean |
| Connection | A relation between two things in the record. Referential or temporal |
| Referential | Two things are about each other. Followed to understand scope |
| Temporal | One thing happened after another and the order matters. Followed to understand sequence |
| Connection grade | How a connection was established: A, B, C or D |
| Progression | A declared flow for one kind of happening: its stages, and what each presupposes |
| Instance | Real captured documents threaded through a progression's stages by following one entity |
| Junction check | A rule over an instance that raises a question |
| Exception document | The document that makes skipping a stage lawful |
| Identifier space | A set of identifiers one system assigns, in one or more forms |
| System | The origin that publishes an identifier. A host is not an origin |
| Crosswalk | A captured document that maps one form of an identifier to another |
| Theme | A connection through an idea, declared by a member with its test |
| Hunch | A connection proposed ahead of its evidence. Held apart, never counted |

## Rules

**The entity axis**

1. An entity has an identity, one or more references in readings that resolve to it, and a grade on each resolution.
2. A resolution is a judgment with a method. The method is the grade.
3. The recogniser that resolves a reference states how: by the source's own identifier, by an exact identifier match, or by correspondence such as a name. It earns A, B or C accordingly.
4. A resolution at D exists only as a member's testimony, with its author, its date and the basis the member stated. Testimony with no stated basis is refused.
5. The record answers, for any entity, which documents concern it and which name it.
6. The entity registry and the declared-bias subject registry are one construct. It is built once.
7. Aliases and declared relations are first-class: editable by members, each justified and citable.
8. A relation the group declares between two entities is constitutive, not evidentiary. It carries an author and a justification. It is not graded as testimony.
9. In exploration, a declared relation with no source is walked as a hop marked "declared, not evidenced", at the lowest grade. Attaching a source raises it. (Bob, 5 October 2026.)
10. A declared relation never resolves a reference.
11. A theme is not an entity. The entity kinds stay named things.

**Connections**

12. There are two kinds of connection, referential and temporal. They are never collapsed into one, and they are shown apart.
13. A temporal connection is strictly directional.
14. An expected document that has not appeared by its due date is a dated fact about the body, not a gap in the record.
15. Nothing is owed for a happening that did not occur. A cancelled meeting owes no minutes.
16. A time limit on an expected document is a threshold for raising a question, never for asserting a violation.
17. Two captured documents that resolve to the same entity are connected.
18. A connection keeps the reference that determined it on each side.
19. The kinds of connection to look for are data in the record, viewable and editable by members. Adding a kind is one row of data and no code.
20. A connection records who asserted it, and there are three authors: the source, the system on a rule a member can edit, and a member directly.
21. A rule and an instance of it are different objects. "Minutes follow a meeting within N days" is a rule. "These minutes were due on this date and have not appeared" is an instance that has come due.
22. A rule a member edits is a claim the group makes about how its institutions ought to behave. It is in the record with an author and a date.
23. A link the source itself made is recorded as asserted by the source.

**Connection grade**

24. Grade states how a connection was established, and nothing else.

| Grade | Established by |
|---|---|
| A | The source's own identifier, with both ends captured and hashed |
| B | An identifier the source uses, matched exactly in captured content at both ends |
| C | Correspondence, not identity: a name, a title, a nearness in date. Plausible, never presented as established, flagged for a member to confirm |
| D | Asserted on a member's stated basis, with no captured document. Recorded as testimony, with an author, a date and the basis stated |

25. Grade is not credibility. A grade D connection from a member who was in the room may be the most valuable thing in a case. It is labelled by its author, not discounted.
26. Grade is not the author. The author says who claims the connection; the grade says what would be needed to check it. A case file shows both.
27. What grade D lacks is a captured document, not a basis.
28. A connection between two documents through an entity is graded by the weaker of how each end resolved.
29. Grade is improvable. A connection rises to B when the same identifier is found in both captures, and to A when the source links them itself.
30. A grade is earned from what the record holds. No one assigns it.
31. Where one entity is mentioned several times in a document, the connection's determining mention is the strongest-graded one unless a member has chosen the on-point mention. A part of a document that cites a connection resting only on the machine's selection among several mentions is answered "undetermined". *(From the Content Framework's status paragraphs; the section that states it was not read.)*

**Progressions**

32. A happening takes many shapes. The meeting chain is one; a procurement chain, from a stated need to a signed contract and its amendments, is another. The system must hold both as rows of data.
33. A connection rule is a progression of two stages. There is one table, not two.
34. Each stage states what it presupposes, how many documents it may hold (one, at most one, or any number), the interval after which its absence is overdue, and whether it is required: always, usually, sometimes, never, or unless an exception applies.
35. When a later stage exists and an earlier one does not, that is a finding. It is usually sharper than a missing successor, which may simply not have happened yet.
36. A skipped stage is not in itself a finding. A skipped stage with no exception document is. The table records which document discharges which skip.
37. Junction checks are rules over an instance, held as data. They raise questions.
38. An instance is assembled by following one entity: a contract number, a project number, a parcel, a fund.
39. An instance inherits the weakest connection grade along its chain, and a case built on it says so.
40. An instance's grade, its missing stages and its overdue stages are derived on every read and never stored.
41. A progression definition is the declared flow: the group's claim about how a body ought to behave, authored and dated. Its instances are the observed flow.
42. A definition is append-only. A revision writes a new version with its author, its date and its basis: the member's statement of where the declared flow comes from, and a citation. A revision without both is refused.
43. The earlier version stands and can be read back. A re-definition that changes nothing writes nothing.
44. An instance, and each finding read from it, names the version of the definition it was read against.
45. The derived questions are gathered one per progression and stage.
46. A member's decision about such a question records the version of the definition the member was looking at. An act that names no version, or names one that is no longer current, is refused, and the member reads again.
47. After a revision the question is open again at the new version, and carries the earlier decision with it. A decision ages; it is never deleted.
48. A decided question shows its decision wherever it is read. A decision never hides a finding: a dismissed finding stays listed and counted.

**Identifier spaces**

49. A progression inside one system can reach grade A, because the system links its own stages. One that crosses systems falls to C unless a shared identifier is found.
50. An identifier found in two systems raises a whole progression from C to B.
51. Which identifiers an institution reuses across its systems is found by measurement and recorded per institution.
52. A match counts when the referent agrees in two independent systems. The same string naming different things is not a match.
53. Two publications of one source are one system, however many documents carry the number.
54. A system is the origin that publishes the identifier. A host is not an origin. A host that serves many offices' publications names no system, and a pair through it is "system undetermined" and is not counted.
55. What settles a document's origin system is a member's attributed declaration: one per document, dated, append-only, the latest governing. It is never a table a machine applies.
56. No machine reads a referent. A referent reading supplied by a caller is labelled the caller's.
57. Each space carries its own check that the referent agrees. A fund code counts only when the fund's name agrees too.
58. A space may run in several forms at once. Forms are told apart by shape, never by date, and each form has its own recogniser.
59. An identifier matches across forms only through a crosswalk that is itself a captured document with provenance. It is never matched through an inferred pattern. A document that names both forms is not a crosswalk.
60. A space carries the record's coverage floor. A citation below it reads "outside the record's reach", never "not found".
61. A parcel absent from a roll is never "no such parcel". It reads "retired" only where the assessor's own lineage records it. Otherwise it reads "undetermined", naming the roll years searched.
62. A "no" always says which kind: outside a floor, undetermined, unjoined, a different value, or one system.
63. The judgment is made in a fixed order: the value, its form, the independence of the two systems, the referent.
64. Every local fact the judgment needs (spaces, forms, systems, floors) comes from a jurisdiction profile. None is held in code.

**Themes**

65. A theme is declared by a member. No machine declares one, and no theme is anonymous: every reading of it shows the declarer's handle.
66. A theme carries its test: a sentence a document or a passage passes or fails, so any member can check a placement. A theme without its test cannot be declared.
67. Placing a document or a passage in a theme is an attributed member's act, graded as any connection is.
68. A machine's proposed placement is a hunch until a member confirms it. A hunch is never membership, and is shown apart under its own label.
69. A theme is never the basis of a claim. It may be searched, shown and followed to find material. No support for a conclusion, and no basis for an action, may rest on a theme or on membership of one. The attempt is refused by name.

**Machine-proposed connections**

70. A connection the machine proposes is a hunch until the record earns it.
71. A machine-proposed reading carries an AI step in its chain. The grade of what it names is computed: B where an identifier is in the text, C for a name. It is never A, and is never offered by the caller.
72. It is labelled as machine work on every surface and held apart, so that it is never counted as extraction coverage.
73. A relation the machine infers from position or containment is labelled as machine work, graded as inferred, and never presented as the publisher's own link. *(Designed, not built.)*
74. A link the source made explicitly is not a hunch. *(Bob's review comment of 14 September 2026, as the Content Framework's status paragraph records it; the section it was folded into was not read.)*

**Walking the connections**

75. Every relationship the record holds is presented in one shape. Each owner of a kind of relationship registers its kinds and how to read its neighbours.
76. There is one read across every registered owner. It is bounded, and it answers as of a date.
77. Every hop is cited and graded, and the weakest hop governs the path.
78. The read writes nothing, asserts no connection, ranks nothing, and keeps no log of who explored what.

## How it works

### From readings to entities

A reading carries references as they appear in a document. The entity axis resolves each to a registered entity and records how. The reverse index, every document that concerns one ordinance or one fund, is what removes the largest single piece of manual work.

The canon's example of a relation the registry must be able to hold, and that an entity model deriving identity only from source identifiers could not: "the registry relates MAGA to Trump".

### How grade is raised

| From | To | By |
|---|---|---|
| D: "I remember these are connected" | B | Finding a shared identifier in both captures |
| C: "the same name appears in both" | B | Resolving the reference to an entity by an identifier |
| B | A | Finding the source's own link |

"Raising grade is work a machine does well and a person does slowly."

### The connection table

The canon's sketch of the rules, as rows of data:

| From | To | Relation | Kind | Timing |
|---|---|---|---|---|
| meeting | agenda | has agenda | referential | before the meeting |
| meeting | attendees | has attendance | referential | after |
| meeting | minutes | has minutes | temporal | after, within N days |
| meeting | transcript | has transcript | temporal | after, within N days |
| meeting | body | held by | referential | |
| agenda item | regulation | proposes amendment to | referential | |
| person | body | serves on | referential | |

### The two chains

| | Meeting chain | Procurement chain |
|---|---|---|
| Span | Days | Months to years |
| Bodies | One | Department, council, contractor |
| Source systems | One | Often three or four |
| Stages | 3 to 4 | 8 to 12 |
| Shape | Linear | Branching, with one-to-many and lawful skips |
| What is usually missing | The successor: minutes not yet posted | The predecessor: an award with no solicitation |

Of a stage's "after" field the canon says: "Read forwards it predicts; read backwards it accuses." A missing successor leads to a records request. A missing predecessor is an absence in the past: the document exists somewhere or never existed, "and either answer is worth having."

The junction checks the canon names: an award with no solicitation and no exception document; a solicitation with exactly one response; a signed amount that differs from the awarded amount; amendments passing a threshold of the original; payments past the contract term; a budget approval with no traceable request.

### The declared flow and the real one

Bob, 1 August 2026: "differentiating between how things are supposed to flow and how they really flow (and the implications of those differences)." Two shapes of that difference are derived: the missing predecessor and the overdue successor. A third, a stage observed out of order, waits until a placed document carries its own date.

On decisions about derived questions, Bob ruled on 24 September 2026 that "authored acts bind what was authored": a decision is about the version the member saw.

### One city's identifier spaces

The canon records a first measurement in Oakland as an example of the work, not as product behaviour. Resolution and ordinance numbers were the best-evidenced space, and showed why the referent must be checked: a budget book cited one resolution number for a policy that is in fact another number, and joining on the number alone "would assert a false edge". Project numbers ran in two forms concurrently for eleven years. Fund codes collide across years without the fund name. Parcel numbers are normalised by parsing their parts, because one system pads them and another does not. Contract and purchase order numbers were found to be unpublished at source.

### Themes

Bob, 21 September 2026: "Reporters are connecting disparate ideas all the time. That's part of their job. Sometimes this is done as a hunch that doesn't pan out." Because "these fuzzy ideas could become a narrative without basis", a theme is fenced by rules 65 to 69. Two reports about deferred maintenance are connected through a member's declared lens, visibly theirs.

### Where this meets declared bias

Declared bias requires a subject registry of sources, institutions, offices and movements, with aliases and declared relations. That is the entity registry. Resolving a reference in a reading to a registered entity is the source attribution that lets a bias statement bind mechanically.

The judgments made here (that two references resolve to one entity, that a page is of one stack) are not bias-bearing. They carry their own provenance and are revised by improving a recogniser, never by declaring a lens.

### Where the framework expects to bend

- **Progressions that fork or merge.** One approval covering many contracts; a project split between two funds. The canon models a chain, not a graph, "and the first real procurement case will probably need the graph."
- **Change that is not between two captures of one address.** A regulation superseded at another address; a department renamed.
- **Aggregate claims.** A claim across documents is not modelled as an object here.

## Who does what

| | Does |
|---|---|
| A member | Declares aliases and relations, with a justification; testifies to a connection, stating the basis; chooses the on-point mention; edits connection rules; defines and revises a progression, with basis and citation; decides a derived question; declares a document's origin system; declares a theme with its test and places material in it; confirms or sets aside a hunch |
| The system | Resolves references and records the method; derives connections and their grades; threads instances; derives missing and overdue stages on read; judges whether a shared identifier counts; walks the registered relationships |
| The assistant, where enabled | Proposes readings, connections and theme placements, each labelled and held apart as a hunch |

## Settled and open

**Settled:** case development as the purpose and the two measures (Bob, 30 July 2026); entities resolved across documents; one registry for entities and bias subjects; referential and temporal connections kept apart; the four grades and what they are not; the connection table as data; progressions and the missing predecessor (Bob, 30 July 2026); the declared flow as append-only versions; what makes a shared identifier count, what a system is, and forms and crosswalks (Bob, 23 to 25 September 2026); themes and their four fences (Bob, 21 September 2026).

**Open, as the sources record it:**

- **Pairwise connections.** A connection is one row per pair of documents concerning an entity, so k documents make k(k−1)/2 rows. The canon bounds derivation at 500 pairs by default (32 documents) and 5,000 at most (100 documents), and leaves open "whether pairs should be materialised at all above some k". It reopens the model when one entity is concerned by more than 32 documents in a live record.
- A stage observed out of order is deferred, as is scoping a progression definition to one institution.
- Progressions as a graph.
- No surface proposes a theme placement; a member places by typing an identifier.
- The choice of on-point mention has a rule and no finished member surface.
- Rules 71 and 72 rest on `EXTRACTION-BREADTH-DESIGN.md` §4, a draft Bob has not reviewed, though the step it describes is recorded as built.
- In the one city measured, contract numbers and parcel numbers across systems remained undetermined or unpublished.

**Slip in the canon, noted and not resolved:** §8.2 calls the progression table "a generalisation of the connection table in §8.3". The connection table is in §8.1.

**Differences between the sources:**

- **A declared relation's grade.** The approved text says a constitutive relation "sits outside the A-to-D scale". Bob's amendment of 5 October 2026 has it walked in exploration "at the lowest grade". Rules 8 and 9 state both: outside the scale as a resolution, lowest grade as a hop. Whether "lowest grade" means D or a mark below D is not stated in what was read.
- **`CONSTRUCTS.md`** lists the connection table as not existing and connections as "emitted, discarded". The Content Framework and the requirements have them built. The inventory is history.

**Decisions of 16 and 17 December 2026 that bear on this construct:**

- **Entities and ties are dimensions** in the substrate tier. Each dimension meets one contract, `kernel/dimension`, and all are read across by one traversal, `substrate/traverse`. The old `connection-grammar` registry and `explore` read are the seed of both.
- **The `connections` table is a design problem.** The storage assessment measured it growing with the square of the documents on one subject (398 MB for one subject with 1,000 documents) and says no storage engine fixes it. The canon's own bound makes the cost refusable and does not decide the model. The redesign is open.
- **Nobody, member or machine, sets a grade.** The canon is consistent with this where grade is the method of establishment. Three places need a contract to be careful: a member's testimony yields D because of what it is, not because the member chose D; a theme placement is "graded like any connection" and the old code records a member's placement at D and a machine's hunch at C; and a machine-proposed reading's grade is "never offered by the caller".
- **The record is global; a project is a focus.** Entities, resolutions and connections carry no project. A decision about a derived question is a fact about the shared record, not a project's thinking.

## In the new architecture

- **`substrate/entities`** (wave 4): the entity axis every dimension hangs its records on. The map brings the registry and aliases first and the bias subject registry later. The canon holds these to be one construct; the later step must extend the same registry.
- **`substrate/ties`** (waves 4 and S2): the old `connections`, needed early because strength rests on the weakest connection. Themes live in the old `connections` module; the map does not place them separately.
- **Identifier spaces:** the map places `id-spaces` in two ways, under `substrate/ties` in its table of dimensions and as a pure foundation, `found/id-spaces`, in its table of modules. Both put it at wave S2. The old module is pure and holds no record.
- **`substrate/time`** (wave S1): progressions, with events.
- **`substrate/traverse`** (wave S1): the one read, from the old `explore`. Traversal starts with read functions through each owner's contract and is measured only if the first two dimensions show a problem.
- **`kernel/dimension`** (wave 1): what a dimension declares, widened from the old `connection-grammar`.
- **Storage scope:** meaning. Entities, resolutions and connections are group-wide.
- **`kernel/work`:** a connection or reading the assistant proposes is looking, returned as a proposal a member's act decides.

## In the old code

- **Modules:** `entities`, `connections`, `connection-grammar`, `progressions`, `id-spaces`, `explore`.
- **Built, by the sources' own account:** the entity registry with aliases and declared relations; resolution with its grade; derived connections with their determining references and a member's choice of mention; the edges between documents and backlinks; progression definitions with versions, instances, the two derived findings, exception discharge and decisions bound to a version; the identifier-space recognisers and counting rule, described as partial; themes, in the system and on a member screen; the one read across owners.
- **Not built:** the out-of-order finding; a graph of progressions; a surface that proposes theme placements; any model for connections above the pairwise bound.

No module's code was read for this spec. The list is from the Content Framework's own account, the requirements' "Purpose" sections and the module registry.

## Sources

- `docs/architecture/BIO_Content_Framework_v0_10.md` Part I §1.1, §2, §3, §8, §8.1, §8.2, §8.3, §8.4, §9, §9.1, §11, and the two parts of §13 named above.
- `docs/architecture/CONSTRUCTS.md`, whole.
- `docs/development/DOCUMENT-PROFILES.md`, "Referential and temporal connections are different things".
- `docs/development/EXTRACTION-BREADTH-DESIGN.md` §4.
- `build/requirements/`: `entities.md`, `connections.md`, `connection-grammar.md`, `progressions.md`, `id-spaces.md`, `explore.md` ("Purpose"); `text-chain.md` "Invariants" for rule 62.
- `build/modules.json`, for the module list.
- `docs/harvest/HARVEST-MAP.md`, `docs/harvest/SPLIT-DESIGN.md`, `docs/harvest/STORAGE-ASSESSMENT.md` and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.
