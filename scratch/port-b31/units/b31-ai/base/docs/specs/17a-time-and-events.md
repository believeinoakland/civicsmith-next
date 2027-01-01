# Time and events

## Standing

Distilled 17 December 2026. One of the specs for construct 17, one per dimension. Its neighbours here: this one, `17b-organisations-and-people.md`, `17c-money.md` and `17d-obligations.md`.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Capability_Ladders_v0_1.md` §1, §2, §3, §4 (TIME), §5B (EVENTS), §10, §11 | A planning reference, written 5 October 2026 and amended in place up to 21 October 2026. It states no single approval. Each passage rests on a ruling it cites. Some of these are Bob's own; many of the time and events rulings of 5 October 2026 were made by a design session under Bob's delegation, not by Bob himself (§11, line 1449), as were four of the events rulings and the extension that lets the machine write events from a followed body's own rows (rule 55) (§5B.4, lines 567 and 578). Rungs not yet built are "planned, not held" | Whole |
| `build/requirements/` for `civil-time`, `events`, `progressions`, `local-facts`, `jurisdictions` | Each in force. `civil-time`: every requirement met. The others each have later requirements marked not yet met: `events` R49 to R53, `progressions` R43 to R46, `local-facts` R15 to R17, `jurisdictions` R89 to R92 | The "Purpose" paragraph and the status line only; in correction, `events` R12, R17 and R51 were also read |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read: the Ladders' §6 to §9A (law, policies, standards, courts, analysis, questions, actions), which another spec distils; the two studies the Ladders cite, which are on a branch and not in the canon folder; the body of any requirements file; any module's code.

The Ladders treat TIME and EVENTS as two constructs. This spec joins them because the re-architecture places them in one package.

## What it is

Time is how the record says when: when bytes existed, when a body must act and on what basis, when a meeting is due, what applied on a date. Events are what happened in the world: a meeting held or cancelled, a vote, a contract signed, a payment made, a statement made.

The two are held apart on purpose. A document states dates. A happening is attested by one or more documents. Neither is the other.

## Why it matters

- Every other dimension reads it. Who held an office, which law was in force, which period an amount belongs to and whether an obligation is overdue are all questions of time.
- "The clock runs. Deadlines are deadlines." This is Operational Principle 3 of the Design Requirements. What follows is this spec's gloss: a deadline counted wrongly, or called a legal deadline when it is not one, is a defect in the record's trustworthiness.
- Many due dates follow from a dependency and not from regulation. The dimension must say which kind a due date is.
- Members see events as a timeline. It is where sequence is shown and where cause is most easily, and wrongly, read in.

> Understanding how actions are related is another important construct … the series of things that happen in the world and the relationships between these events that investigations must understand. (Bob, 5 October 2026)

Bob's word was "actions". The canon says "events", because an action is the team's own act in response to a finding.

## Terms

| Term | Meaning |
|---|---|
| Record time | When the record took something in. Kept apart from when a thing was true in the world |
| Dated fact | A document's own stated date: which capture, which part of it, what kind of date, its value, how it was read, and a grade |
| Event | A happening in the world that one or more records attest. Spec 05 uses "event" in another sense, for a kind of outcome |
| Attestation | One record's support for an event. An event may have several, of differing directness. The word is used in other senses in specs 02, 04, 05, 11 and 13 |
| Participant | An entity that took part in an event, with its role, as a document states it |
| Band | An imprecise date held as a range, never as a guessed day |
| Validity | The period over which something held: from, to, precision, zone and basis |
| Time rule | A rule for counting a period, held as profile data with its citation |
| Due date | A date by which something is expected, with its basis kind |
| Basis kind | Why a due date exists: a rule, a commitment, a dependency, a window, or the other side's stated deadline. The fifth is never on a duty and never presented as a legal one |
| Deadline | A due date whose basis is a rule: a law or an order. No other due date is called a deadline the law sets |
| Local fact | A fact about the local calendar or offices that members confirm: holidays, office hours and zone. The weekend is profile data (rule 9), not a local fact |
| Confirmation | A member's recorded confirmation, correction or dispute of a local fact. Specs 05 and 10 use the word in another sense (identical bytes on a later look) |
| Recurrence | A repeating schedule, such as a committee's meeting days |
| Fiscal period | A body's fiscal year or budget period mapped to dates |
| Declared flow | A team's declared sequence of stages for one kind of happening. The canon's name is "progression", and spec 06 uses that name |
| Timeline | Events in order over a stated scope, as members see them |
| Lane | One of the timeline's two sides: "what they did" and "what we did" |
| Sequence | Whether one thing came before another: before, after or undetermined |

## Rules

**Every dimension**

1. Every fact carries its basis and a grade that says how it was established, never truth.
2. Each step of derivation can only weaken a grade. No dimension invents or composes a scale of its own. A hunch has no grade: it is held as a hunch, ungraded and labelled, and a hunch or bias is graded as true only when the evidence supports it through solid reasoning.
3. "Undetermined" is a first-class answer, given with its reason. It is never a default and never zero, and it is counted apart.
4. A statement of absence names which of the record's four search levels it was found at, and uses the record's five absence terms. What lies beyond them is "outside the record's reach".
5. Each fact has one owner. Every one-owner rule is a check at the record's gate, not a writer's convention.
6. The machine looks, finds, proposes and prepares. A member declares, adopts, determines, files and sends.
7. Machine words are labelled as the machine's until a member keeps them. Proposals are stored apart.
7a. Sight: a fact from a public document follows that document's visibility. Testimony and hypotheses in a hidden project stay fenced and are not counted.
8. Extraction is targeted. The machine reads facts out of documents and tables only at a member's request for a basis or a claim, or by a member's act scoped to a body and a period. It never sweeps every reading.
9. No jurisdiction is in product code. Rules, holidays, weekends, vocabularies and vendor encodings are profile data with citations.
10. A score standing for a judgment is a signal, never a fact. It is shown only after a false-alarm test, is never cited by a claim, never moves a grade or a finding, and is never stored as a label on a person. A ranking by a stated, measured quantity is analysis and is allowed.
11. Nothing in a dimension may slow members' everyday reads and acts. Heavy or paid work runs in the background.
11a. Periodic work is mechanical and runs on the one scheduler alarm, never a cron and never a second alarm. Alarms fire at least once, so what they mark must be idempotent.
11b. Shared packs are shared only by an explicit act and accepted by a reasoned act. What they carry is recreated, never installed, and inherits no grade. Events travel in them with their citations.

**Dates and civil time**

12. One engine does every day computation. No other part of the system counts days.
13. The engine is pure: it has no storage, no network and no clock. "Now" always comes from its caller.
14. Every world date-time is held with its precision and its zone. The zone defaults to the jurisdiction's.
15. A day-precision fact is never an exact midnight. A civil date is never held as a bare instant, and never accepted on its shape alone: 31 February is refused.
16. An imprecise date is held as a band, graded, and never guessed.
17. Comparison is three-valued: before, after or undetermined.
18. Every computed answer carries a trace: the rule, its citation, the days skipped and why, and the version of the time-zone data used, so a past answer can be explained after that data changes.
19. A computed date is derived on read and never stored, so a corrected rule needs no migration. The one exception is an obligation's state changes, which are recorded (`17d-obligations.md`).
20. The local day is taken from an instant and a zone. Something is overdue on the local day, never on the day in universal time. (The second sentence is a reading: the Ladders record overdue marked on the universal-time day as a defect.)
20a. A query's date range is in inclusive local days and carries a note of its "as of".

**Validity and "as of"**

21. Validity has one form everywhere: from, to, precision, zone and basis. Tenures, lines, norms in force, obligations and dataset vintages all use it, so "as of a date" is one read across dimensions.
21a. Validity is read only through the engine's one "valid at" read.
22. A missing bound means "not stated". It never means "always" and never means "current".
23. A bound may refer to an event instead of holding a value, never both. When that event's date moves, the bound moves in the same transaction.
24. Valid time is kept apart from record time. "What was true on that day" and "what did we know on that day" are different reads.
25. No read caches "now".

**Due dates and deadlines**

26. Every due date carries its basis kind from the start:

| Basis kind | What it is |
|---|---|
| Rule | A law or an order, cited |
| Commitment | The body's own stated date, cited |
| Dependency | The event it must precede, the lead, and why. Derived from that event's date and recomputed if the event moves |
| Window | The team's own |
| The other side's stated deadline | A date the counterparty states, cited. It belongs to an action's clocks, never to a duty, which takes only the first four kinds, and it is never presented as a legal deadline |

27. Only a rule may be called a deadline the law sets.
28. A missed dependency date is a dated fact about sequence ("the report was published after the vote"). It is never a violation unless a rule also applies.
29. The team's own window is never a finding about government.
30. A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source. An unmeasured rule is not a basis. An absent rule reads "undetermined".
31. A holiday library is a research aid, never a source.
32. Rules count the law's way: in days, business days, hours or business hours, forward or backward from an anchor, rolling past closed days, with extension and tolling.
33. "Received" is defined once: the counterparty's receipt of the team's request.
34. A deadline is proposed from a rule and adopted by a member, in one act. No deadline is invented.
35. "Overdue" raises a question, shown as "Noticed" with its derivation. It never asserts a violation. Something met is shown with the same care.
36. Every wait says by when. Dates are written out, and times carry their zone.

**Calendars and their confirmation**

37. A profile's holidays, office hours, weekend and zone are researched facts.
38. Each member's confirmation, correction or dispute of a local fact is recorded. A member confirms; a machine never does.
39. For each local fact the system answers its status and the value that governs on this copy.
40. A confirmation lapses at its horizon. The facts a live deadline reads that are due for confirmation are listed.
41. A computed deadline states the calendar's confirmation, or says "undetermined" with why.
42. A recurrence is expanded within bounds: at most 24 months or 500 instances.
43. A shipped profile names bodies by its own names. A recurrence observed on a copy resolves to that copy's entity.

**Dated facts and events: two things, never one**

44. A document's own date and the happening it may attest are never held as one thing.
45. A dated fact is one of a closed list of kinds: meeting, adopted, effective, signed, entered, issued, published, received, hearing, period covered, edited.
46. An event holds its kind, status, when, where if known, participants, what it concerns, the larger event it is within if any, and its attestations.
46a. The act a determination judges is an event. The old separate identifiers for such acts become aliases of events.
47. An event's kind is one of a closed list: meeting, vote, adoption, enactment, signing, award, payment, transfer, filing, order, hearing, issuance, publication, statement, communication, appointment, departure, inspection, other.
48. One event is attested by several records and kept apart from them. There is never one event per document.
49. An attestation from a captured document cites the dated fact. It never copies the date.
50. A cancelled meeting is one event with a status, never a missing event.
51. An event's "when" is derived from its governing attestation and held with precision and zone. It is rebuilt in the same transaction as any change to the event's attestations, a change of which attestation governs, a merge or a split, and is refused, not served, when stale.
52. An event never holds an amount. The amount is a money fact (`17c-money.md`).
53. No event is created only to join two readings or to stand for an aggregate.
54. A dated fact is drawn out only for a capture a member cites or requests.
55. The machine writes events by itself only from a source's own rows that carry the source's own identifiers, and only for a body and period a member follows.

**Participants**

56. A participant is an entity with a role, as a document states it. It is never text.
56a. Each participant cites the attestation that states it: entity, role and attestation.
57. The roles are a closed list: actor, organizer, mover, seconder, voted, present, speaker, sender, recipient, copied, signatory, decider, author, implementer, party, subject.
58. A participant is never filled in from who held the office on the date.
59. There is no payer or payee role. The money fact owns its parties.
60. A participant resolved again to a different entity is corrected forward, and what depended on it is noticed.
61. Who was sent or shown something is stated as "sent to", "copied" or "present". Never "knew".

**Relations, cause and sequence**

62. Relations between events are a closed, cited list: authorises, answers, amends, reverses, stated cause and precedes. A sub-event is "within" a larger one. There is no generic "related". Each relation carries two grades, never combined: its assertion's (its attestation's) and its ends' (the governing attestations' grades). These are two parts of the relation's grade, not axes of strength. "Precedes" is a cited order, recorded only by a member, for a pair whose dates leave the order undetermined; once dates settle the order, the dates govern and the relation is shown beside them, agreeing or not.
63. Event relations are kept apart from the lines between organisations and from the relations between laws.
63a. Event relations and participants are walked across dimensions only within the one bounded exploration, as of a date, each hop cited and graded, the weakest hop governing. That walk writes nothing and asserts no connection.
64. Cause is stated, never inferred. A source's stated cause is held as that source's claim.
65. A member's hypothesised cause is a labelled hypothesis in the inquiry. It reaches publication only as an evidenced cause.
65a. No world fact references a hypothesis. A check at the store refuses a hypothesis in a leg, a total, a check or an absence level.
66. The machine shows sequence and cited relations. It never infers a cause from sequence. A possible cause from the machine appears only as a signal, "proposed: may have been a factor", under rule 10.
67. Sequence is never stored. It is computed from the events' dates each time, so it cannot go stale when a date is corrected. Where dates leave a pair undetermined, a standing "precedes" relation joining the two directly answers the order as cited, never as computed from dates; two that disagree answer undetermined, and no order is inferred through a chain of them.
68. Absence is never an event. "No reply came" is the state of an obligation or of a stage in a declared flow, with its search level.
69. A missing record is never read as a missing event.

**Timelines**

70. A timeline is read over a stated set of entities or events. Bands are shown as bands. An undated item is shown as "placed nowhere".
71. The team's own acts and the record's own acts are not events. They keep their own histories and are read beside world events in the "what we did" lane.
72. The two lanes are never interleaved as one.
73. A published case carries its findings' timeline, frozen at signing. Each item is sourced, and people appear as Design Requirement 6 allows (`17b-organisations-and-people.md`).
74. Agenda and minutes posting times are publication events and upper bounds only, so a lateness pattern never reads "last published" as a notice violation.
75. Lateness and anomalies of sequence are calculations with a denominator from the registry. They are raised as "Noticed", never as violations.

**Declared flows**

76. A declared flow states its ordered stages, what each presupposes, how many documents a stage may hold, how soon it must follow, and whether it is required.
77. An instance threads real captured documents through the stages by following one entity.
78. Derived on every read and never stored: the instance's grade, which is its weakest link; each required stage that is missing and not lawfully discharged; each missing stage that is overdue.
79. A stage is timed from the event's own date. Without one, the answer is undetermined, with the capture instant as a bound. It is never timed from when the team captured the document.
80. The derived questions are gathered one per flow and stage. A member's recorded decision ages a question without hiding it.

## How it works

### One engine, and data around it

The engine takes a view of the jurisdiction (zone, weekend, closures, hours, rules, fiscal years) and answers: the local day; a deadline counted from an anchor; a bounded recurrence; a fiscal period; whether a validity covers a date. Everything local is in the profile, so a new jurisdiction is data, and tests run against a fictional profile.

The first rule set the canon names: the California Public Records Act with its extension, the Brown Act, Oakland's 48 business hours, the Government Claims Act's six and twelve months, and the federal Freedom of Information Act's 20 working days, each only with a primary source.

### From a document to an event

A capture is read. When a member cites or asks for it, the dates the document states become dated facts. A member holds an event from a cited passage: what, when, where, who, concerning what. Further records attest the same event without becoming it. The canon's example: "The hearing: the newspaper account, my notes from the room, the transcript when it comes."

### What a body owes in time

A body's time duty is an obligation, not a thing of this dimension. This dimension supplies the due date and the calendar it is counted on. See `17d-obligations.md`.

### Planned beyond the ladder

- **A calendar download.** A member may download a one-off file of their own deadlines, which states its "as of" instant. A subscription feed is rejected.
- **Rule sets for further jurisdictions,** including the lead times bodies set for themselves.
- **Dated waits on an inquiry,** each saying what, from whom and by when.
- **Retention clocks and the litigation hold.** Ruled elsewhere; the canon records the member-facing parts as missing.

## The ladders

Each rung assumes every rung below it. Every rung keeps every rule above.

**Time**

| Rung | What it adds |
|---|---|
| L0 Record time | Prove what bytes existed when; every version of a page; the record's append-only history |
| L1 Stated dates | A member types a date with its basis, precision and zone; it shows overdue the day after; reminders as asked |
| L2 Computed on the local calendar | A deadline proposed from a profile rule, counted the law's way, with the calendar's confirmation stated or "undetermined" with why |
| L3 Civic calendar and a body's duties | Watching a body's meetings; what it owes, anchored on the event's own date; fiscal periods; which law was in force and who held an office on a date |
| L4 Temporal evidence | Document dates, imprecise ones included, as graded evidence; a cited chronology across documents; change over time told from contradiction; lateness with its denominator; a page or a search as of a date |
| L5 Assisted | Plain-word questions with cited answers; proposed deadlines, periods and dates, labelled, for a member to adopt |

**Events**

| Rung | What it adds |
|---|---|
| L0 Dates in documents | Dates found as text; the team's own dated histories |
| L1 Events held | An event recorded from cited passages, with several attestations kept apart; a document's own dates as dated facts; a source's own rows without hand entry |
| L2 Sequence, timelines and process | A timeline over any scope, three-valued; events placed on declared flows, so missing, overdue and out-of-order steps run from the event's own date; expected meetings against observed ones |
| L3 Relations and what should have happened | Cited relations between events; an obligation's occurrences matched to events; the act a determination judges is an event |
| L4 Reconstruction and patterns | Who was sent, shown or present when; statements in order; anomalies and lateness raised as questions; a published case carrying its timeline |
| L5 Assisted, imported, watched | Events and relations proposed from documents, labelled; "what happened between X and Y" answered with level and bound; structured imports and watched sources |

What must exist first, across dimensions: time's L3 needs events and obligations; its "who held an office" needs lines; its L4 recodification needs law's versions; Time's L5 needs the assistant's find role and plan mode deployed, with the acceptance rate measured.

## Who does what

| | Does |
|---|---|
| A member | Types a date with its basis; adopts a computed deadline; confirms, corrects or disputes a local fact; holds each event, attestation and participant from a passage; declares a flow; chooses which body to follow |
| The system | Counts every period; derives due dates, sequence, "when" and a flow's missing and overdue stages on read; writes events from a followed body's own rows; raises "Noticed" |
| The assistant, where enabled | Proposes dated facts, events, participants, relations and deadline entries, labelled. It never invents a rule, never confirms a local fact, and runs on no schedule except a member's standing question and exploring that an account owner has enabled |

## Settled and open

**Settled,** by the rulings the Ladders cite: one engine; precision and zone on every world date-time; the five basis kinds, of which a duty takes four; rules as cited profile data adopted by a member; two objects for dated facts and events; participants as documents state them; the closed relation list, with "precedes" as a cited order recorded by a member only where dates leave a pair undetermined; a relation's grade in two parts, assertion and ends; the fencing of testimony and hypotheses in a hidden project (rule 7a), as an exception to the global record; cause stated and never inferred; sequence computed; the two lanes; the timeline in a published case; the words members see ("events and timeline", "what they did", "what we did", "placed nowhere").

**Open, as the sources record it:**

- How a relation's two grade parts (assertion and ends) feed a leg's strength. A gap: strength has three axes (capture, connection, testimony), and the strength requirements list no leg kind for an event relation.
- Rule 8 limits extraction of dated facts to a member's request or act. Specs 06 and 09 describe derivation of connections and readings at admission. No entry sets them against each other: they concern different acts, and no source says how they meet. A gap.
- The record's five absence terms (rule 4) are named in the Ladders (§10) but not listed there. A gap.
- What happens to dependent findings when a re-import moves thousands of event dates. The Ladders record this as a question to be answered before timelines are built. A gap.
- Whether the runtime's newer date library replaces the present one. A technical choice with no effect a member sees; no entry on either side.
- The Ladders list measurements to make first, among them how accurately the calendar, agenda and minutes readers read dates. A plan, not a conflict.

**Added by the re-architecture, 16 and 17 December 2026:**

- "Dimension" is Bob's word for a body of knowledge an investigation traverses. The Investigation document calls these "the maps". Bob used the word in the canon already: "the same is true of other dimensions, singularly and in combination" (21 October 2026).
- Each dimension is one package that meets one contract and is read across by one traversal.
- Time and money are built first, before inquiry, to prove that contract.
- The record is as global as it can be, and a project is a focus on it, not a container for part of it (Bob's decisions). Events, dated facts and declared flows are therefore team-wide; the split design, a proposal, names only events among its team-wide tables. Confidential projects are supported until publication, and existing decisions on them stand, which keeps rule 7a.
- Evidence and reasoning are parties to the relationship: "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning" (Bob). A confidential source's grade in a published case cannot equal a named source's (Bob). Design Requirement 12's new wording: no tool and no person gates a member's work or who takes part; the one gate is the record's own evidence check.

**Settled by Bob, 17 December 2026, on the map revision's questions:**

- **Local facts are in S1, with time,** reshaped, the mode provisional (harvest map §6, item 81). They are calendar facts that time's L2 needs (rule 41), and the declared flows, already in S1, read the governing zone through them. Their one later read, of organisations' reporting lines for an office's governing path, is optional and falls back to the profile's entry until S2. The member-drafted jurisdiction rules the old module also holds may later sit better beside the norms core.

**Not settled by the map:**

- The canon holds time and events as two constructs with separate owners. The map puts `events` and `progressions` in the one time package. Whether rule 5's "one owner" is then one package or two parts inside it is a contract question with no entry on the map's side but a proposal; it stays open as design.

## In the new architecture

- **Packages:** `found/civil-time` for the engine (foundations tier, wave 0); `found/jurisdictions` for the profiles (wave 0); `substrate/time` for events, dated facts and declared flows (substrate tier, wave S1). `local-facts` is in `substrate/time`, wave S1, reshaped, provisional (Bob, 17 December 2026 (harvest map §6, item 81)).
- **Contract:** `kernel/dimension`. The package cites content for every record with a grade, registers its record and relationship kinds, writes through the one write path in `kernel/record`, and publishes typed reads.
- **Traversal:** `substrate/traverse` reads across it. Event relations and participants are among what it walks.
- **Storage scope:** meaning. Team-wide; a project is only a focus. Rule 7a's fenced rows follow the rule for confidential projects.
- **`kernel/work`:** proposing dated facts and events is looking, routed to a member or the assistant, and returned as a proposal.
- **`kernel/scheduler`:** the map does not say where the check for overdue items runs. The canon's general rule is that periodic work runs on the one scheduler alarm (rule 11a); its "one consumer on the one alarm, waking at the next local midnight" is said of the planned dated waits on an inquiry.

## In the old code

- **Modules:** `civil-time`, `jurisdictions` (old layer 1); `events`, `progressions`, `local-facts` (old layer 5).
- **What the canon says is built:** each module's requirements file is in force. `civil-time` reports every requirement met; the others report nearly all met, with later ones marked not yet met (see Standing), among them `events`' "precedes". The Ladders' own account of what is built is dated 5 October 2026, before these modules existed, and is out of date.
- **Not established here:** how far L4 and L5 are built.

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §1, §2 (TIME, EVENTS, CONNECTIONS, cross-cutting rulings), §3, §4, §5B, §10, §11.
- `build/requirements/civil-time.md`, `events.md`, `progressions.md`, `local-facts.md`, `jurisdictions.md`: "Purpose" and status line.
- `build/modules.json`, for each module's layer.
- For Bob's ruling on the map revision's questions, 17 December 2026: `docs/harvest/MAP-QUESTIONS.md` question 3; `docs/specs/verification/MAPQ-3-local-facts.md`.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` (the scope table only) and `docs/harvest/PRINCIPLES.md` in this repository.
- In correction: `docs/architecture/BIO_Design_Requirements_v2.md`, Operational Principles, line 454; `build/requirements/events.md` R12, R17, R51 and the status lines of all five requirements files.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 1 | Now "Every fact carries its basis and a grade that says how it was established, never truth" (was "cited to content, dated") | Ladders §10, line 1412; cross-cutting matter 8 |
| Rule 4 | Adds the five absence terms | Ladders §10, line 1413 |
| Rules 7a, 11a, 11b | New: sight of public-document facts and hidden-project rows; periodic work on the one alarm; shared packs recreated, never installed | Ladders §2 cross-cutting rulings, lines 156, 160; §4.5 line 274; §5B.5 line 600; §10 line 1421 |
| Rules 20, 20a, 21a | Rule 20's second sentence marked as a reading; new: inclusive local-day query ranges with "as of"; validity read only through the engine | Ladders lines 222, 233, 48 |
| Rules 46a, 56a, 51 | New: a determination's act is an event; a participant cites its attestation. Rule 51: "when" also rebuilt on a change of governing attestation, merge or split | Ladders §5B, lines 77, 561, 570 |
| Rules 62, 67 | "Precedes" added; the two grades named (assertion, ends); rule 67 states how a cited order is read | `events` requirements, line 23, R17, R51; Ladders line 141 |
| Rules 63a, 65a | New: relations walked only in the bounded exploration; no world fact references a hypothesis | Ladders lines 79, 561, 1424, 1425 |
| Rule 74 | Limited to agenda and minutes posting times | Ladders §5B.4, line 578 |
| Term "Local fact" | Holidays, office hours and zone; weekend is profile data | `local-facts` Purpose; Ladders line 233 |
| Terms "Attestation", "Confirmation", "Event", "Declared flow", "Basis kind" | Notes on other specs' senses | Reading notes; cross-cutting matters 9, 11 |
| Why it matters | "The clock runs..." attributed to Operational Principle 3; the rest marked a gloss | Design Requirements v2, line 454 |
| Standing; In the old code | Delegated rulings labelled as such; requirement statuses stated | Ladders §11 line 1449, §5B.4 lines 567, 578; requirements status lines |
| Who does what | Assistant also runs in exploring an account owner enabled | Ladders §10, line 1421 |
| The ladders | Time's L5 needs find and plan mode | Ladders §4.4, line 251 |
| Settled and open | "Precedes" bullet rewritten; added: four vs five basis kinds, strength axes, targeted extraction vs background derivation, hidden-project fencing vs the global record, unlisted absence terms. "No project" attributed: the split design names events only | Cross-cutting matters 3, 9; reading notes; `SPLIT-DESIGN.md` line 43 |
| In the new architecture | Scheduler bullet: the general rule is one alarm; "one consumer" is said of dated waits | Ladders lines 274, 1421 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Terms "Basis kind"; rule 26; Settled | Five basis kinds; the fifth, the other side's stated deadline, never on a duty and never presented as legal; open bullet struck | K1431, Bob, four kinds (Ladders L168; 5 Oct) | Action v0.2 r6, five (Bob-approved, 11 Oct); `duties` R23, a duty takes four (T45, 11 Oct) |
| Rules 62, 67; Settled | "Precedes" stands as written; open bullet dropped, moved to Settled. A delegated entry refining the Ladders' line, for Bob to see | Ladders L81 "Sequence is never stored" (5 Oct) | `events` R51 (T48, K3145, delegated, 14 Oct) |
| Rule 7a; Settled; Storage scope | Rule 7a stands as an exception to the global record; open bullet closed | Spec 01 r110, r114, evidence shared (session, 24 Sep) | K1489 (Bob, 5 Oct), kept by Bob's decision on confidential projects (17 Dec) |
| Rule 62; Settled and open | A relation's two grades are parts of one grade, not strength axes; "axes differ across specs" bullet removed; how the parts feed a leg stays open (gap: `strength` R35 lists no leg kind for an event relation) | Connections CF §8.1, one letter (26 Sep) | Ladders L141 `grade {assertion, ends}` (session on Bob's K1469, 5 Oct); `connections` R63 (5 Oct); strength's three axes, `strength` R1, R10, DEC-82 (Bob, 29 Sep) |
| Rule 2; Added by the re-architecture | "Nobody sets a grade" removed: not Bob's wording but a proposal (HARVEST-MAP §2 L419) and writer's text (PRINCIPLES §3.0). Replaced by the Ladders' rule (derivation weakens; no new or composed scale), a hunch has no grade, and Bob's decisions 20, 32, 36 | HARVEST-MAP L419 (proposal, 16-17 Dec); Ladders §10 L1412 (5 Oct); CF §14.4 hunch's grade | `connection-grammar` R1, K1487 (Bob, 5 Oct) a hunch has no grade; HARVEST-MAP §6 items 20, 32, 36 (Bob, 17 Dec) |
| Added by the re-architecture; Storage scope; Correction row "'No project' attributed" amended | Team-wide by Bob's decisions, not by this spec's reading; the split design is a proposal | `SPLIT-DESIGN.md` (proposal) | HARVEST-MAP §6 items 22, 29, 32 (Bob, 17 Dec) |
| Not settled by the map; In the new architecture | `local-facts` before the beta; its coming with time before inquiry is a reading | HARVEST-MAP §4 `local-facts` "deferred" (proposal) | HARVEST-MAP §6 items 15, 27 (Bob, 17 Dec) |
| Today's verification row "Settled and open" | Of the items it added, four (basis kinds, strength axes, precedes, hidden-project fencing) are now closed by the rows above | Verification correction (17 Dec) | This pass (17 Dec) |
| Settled and open, rule 8 | Stays open: a gap, not a contradiction. K1468 (Bob, 5 Oct) governs extraction of facts; derivation at admission is a different act, and K1505 (9) (5 Oct) already allows an after-read hook opted in by the administrator | — | — |
| Settled and open, absence terms; re-import; date library | Stay open: gaps with no entry on either side | — | — |
| Not settled by the map, "one owner" | Stays open: design question; the map's side is a proposal | Canon, two constructs (5 Oct) | HARVEST-MAP §4 (proposal) |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Settled and open | "Not settled by the map: `local-facts`" closed and moved to a new "Settled by Bob" list: local facts are in S1, with time, reshaped, provisional; the reading that they come with time is now Bob's ruling. Supersedes the by-recency row that left the wave to design | Bob, 17 December 2026 (harvest map §6, item 81) |
| In the new architecture | `local-facts` in `substrate/time`, wave S1 (was "no wave before the beta") | Bob, 17 December 2026 (harvest map §6, item 81) |
| Sources | `MAP-QUESTIONS.md` question 3 and `verification/MAPQ-3-local-facts.md` named | Bob, 17 December 2026 (harvest map §6, item 81) |
