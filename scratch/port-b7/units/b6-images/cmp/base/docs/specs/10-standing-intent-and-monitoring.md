# Standing intent and monitoring

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Intake_Doctrine_v1_1.md` §4 | Ratified 18 July 2026; amended in place by Bob on 27 July, 1 October and 6 October 2026. The document says §4 is written around a fetching daemon that is gone: "the rules stand, the actor is now the plane's scheduler". The retention of collected material never released is "deferred until forced" | §4 whole. Also §4a, §6 and §9, which §4 leans on. §2a for where the doorbell's inbox meets this construct. The rest not read |
| `BIO_Content_Framework_v0_10.md` §6 | Part I, architecture approved by Bob, 30 July 2026; §6 carries rulings of 23 September 2026 on frequency | §6 whole. Also the nine invariants of §2 and two short passages of §13 on bias and unattended work. The rest not read |
| `BIO_Technical_Architecture_Decisions_v10.md` §7.4, §7.6 | "The argument, not the system": written for a retired runtime. Where a decision is stated as a general rule it is live; where it names a mechanism, the mechanism is retired | Those sections whole |
| `docs/development/NOTIFICATIONS.md` | Written 1 August 2026 at Bob's direction, carrying his rulings of that day; later rulings folded in to 5 October 2026. The doctrine is settled and built; most of the generators it lists are designed and not built | Whole |
| `docs/development/SCHEDULER.md` | Decision record, in force | Whole |
| `build/requirements/` for `monitoring`, `link-sweep`, `following` | In force; approved by Bob, 26 September 2026 (`monitoring`), with later additions | "Purpose" whole for each. Beyond that: `link-sweep` whole; `following`'s sections on scheduling, policy watches and watches; `monitoring`'s invariants only. The rest of `monitoring` and `following` not read |
| `BIO_System_Design.md` §3 | The canon's map of constructs to modules | The row for construct 10 only |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md`, `SPLIT-DESIGN.md` and `PRINCIPLES.md` |

Not read: `ARCHIVE-FALLBACK.md`, `LINK-FIDELITY.md`, `OBSERVATION-LOG-DESIGN.md`, `STORE-AS-CACHE.md` and `MEMBER-KNOWLEDGE-DESIGN.md`, which hold the designs of the archive fallback, the frontier and the lead. Statements here about those three rest on a search or on another document's one-line summary, and are marked.

The queue as a surface belongs to construct 12. The alarm that drives everything here belongs to construct 14, `14-scheduler-and-operations.md`. Release from hold belongs to construct 2.

## What it is

Standing intent is the team's recorded decision about what its copy of Civicsmith fetches under the team's name when nobody is asking. Monitoring is the unattended work that follows from it: looking again at what the record holds, detecting change, and recording every look.

It is how the record stays current. It is not how the record decides anything: the instance watches and captures, and what a change means is never its to say.

## Why it matters

- A captured document is only evidence of what a source said on one day. Monitoring is what lets a team say what it said on other days, including that it said the same.
- Most looks find nothing, and that is where most of the system's evidence comes from. "Nothing changed" is "dated first-party evidence, not the absence of news".
- Fetches run as the team's infrastructure. "Why does the group have this?" must always be answerable from the record.
- An investigation that has gone quiet can choose to watch; later-found data is brought to the questions it bears on. Both depend on this construct.

## Terms

| Term | Meaning |
|---|---|
| Standing intent | Recorded state, written by a member, that authorises the instance to fetch. Two forms: the named request and the ratified sweep |
| Named request | Standing intent that names one document or source |
| Sweep | Standing intent that names a query: a set of listing pages and what to bring in from them |
| Ratify | A project owner's act that puts a sweep into force. Specs 01, 03 and 13 use "ratification" for publishing a case |
| Collected | The state of a capture that is safely held with full provenance and that no member has yet released or set aside. Spec 02 calls the same state "held"; spec 03 speaks of collected moving to verified |
| Release | A named member's act that moves a collected capture on. It belongs to construct 2 |
| Look | One check of one address, recorded whether or not it found anything |
| Monitoring contract | What a kind of content promises about being watched: `substance`, `membership` or `unmonitorable` |
| Shell | A page whose delivered bytes are stable while its content is absent from them |
| Follow | A member's standing instruction to read what happens at a body, a register, a register query or a data portal |
| Watch | A follow, a monitored address, a tracked duty or a standing question, seen as something running that a plan or a member relies on |
| Watch mark | A member's private bookmark on an item. It sets nothing running |
| Frontier | The derived list of what the record has looked for, or knows of, and does not hold |
| Due slate | Every named request and sweep currently due |
| Noticed item, To-do, Status item | The three classes of thing the system may put before a member, by the words members see. A Noticed item is something true about the world or the record that may become evidence; a To-do is something a named person must do for the record to proceed; a Status item is a signal about a working system. The notification design and the catalogue name them finding, obligation and condition. In these specs "finding" means a concluded inquiry, "obligation" a public body's duty, and "condition" an objective's condition, so this spec uses the members' words. What the internal classes are named is not settled |

## Rules

**What may be fetched unattended**

1. The instance fetches only what the record's own state authorises. No caller ever directs a fetch by a parameter.
2. Fetching is governed by policy, never by the caller. Breadth is acceptable exactly when the breadth is the team's ratified policy.
3. The reasons are identity (the team chooses what it retrieves under its own name), auditability, and editorial choice (what the team declines to hold is the team's decision). The reason is not store integrity, which is protected regardless.
4. Standing intent takes two forms, the named request and the ratified sweep. Both are recorded state, and both are written by a member through the record's one write path. A member's follow or watch is standing intent of the same kind. One later ruling adds a standing watch that no member writes: every policy the team holds whose text came from a public address is watched (rule 59). Government sites and public registers may be read by the instance itself, not only by a member in their own browser; what is read, and when, is still named by standing intent: a member's follow or watch, or the team's standing watch of each policy it holds whose text came from a public address (rule 59). No government site is read unless one of these names it. Nothing behind an account or a fee is read unattended (rule 56).
5. Unattended, the instance creates only captured documents, only from named standing intent, a member's follow or watch, or the team's standing watch of held policies (rule 59), and always at collected: "never anything else and never higher."
5a. What unattended work captures passes the capture gate like any capture: it is kept, and nothing is used before a scan verdict. A clear verdict releases it to acquisition, where it is read.
6. Bias never shapes what is captured or monitored, only how conclusions are weighed. A statement of scrutiny must not cause the system to collect less from a source, or more.
7. A goal may direct what is sought. It never filters what is recorded, retained or shown about what was found.
8. The instance's unattended fetching can be paused. The due slate can be exported for a member to run by hand. "The tool never becomes the only way the group's standing intent gets executed."
8a. Only an administrator pauses or resumes unattended fetching. A pause or resume asked by anyone else is refused and writes nothing. While paused, every look says so.

**The named request**

9. A named request names exactly one target document, with its identity or stable address, its credible-source constraint (the authoritative publisher first; named mirrors only as recorded fallbacks), its criticality and its cadence.
10. A request's addresses are ordered fallbacks for that one document, tried in order until one yields. They are never a list of several documents.
11. Capturing several documents means one request for each, so that a request's status means one thing: this document is, or is not, in the record.
12. The cadence vocabulary is closed. A value outside it is a grammar fault. An instance that meets one in a degraded record treats it as monthly, and neither refuses the request nor polls harder.
13. What a named request fetches enters at collected, like everything the instance captures unattended (rule 5). Verification is a member's act afterwards; the instance never verifies.
14. A document a member already has in hand enters under the intake rules directly. A request for it is optional and may be added afterwards, so that the source is watched from then on.

**The ratified sweep**

15. A sweep names a scope, constraints on the class of source, a cadence and a breadth budget.
16. What a sweep brings in always lands at collected, never higher.
17. What is ratified up front is the sweep's scope. What is decided afterwards is each document's standing, by a member, document by document. "AI and broad discovery range wide; verified stays earned by human decision."
18. Each document a sweep brings in records, in its provenance, the sweep that matched it and the actor that fetched it.
19. Any member who may write the record a sweep sits in may add or change an unratified sweep. Only an owner of its project may ratify one, and an owner's change to a ratified sweep ratifies it again. A machine never adds, changes or ratifies a sweep. This stands under Requirement 12: within a team, membership and project membership are the team's own acts, and "a project owner ratifies a sweep": Bob, 17 December 2026 (harvest map §6, item 48).
20. Anyone, the instance included, may take a sweep out of force. Stopping breadth is never refused. There are two doors: a member who may write the record does it by their own act, and the instance by the record's write rule.
20a. A sweep is a team-scoped record that names a project as its focus. Rules 19, 22 and 32 read "its project" in that sense.
21. A sweep follows one hop from its listing pages and no further. No sweep fetch reaches an address outside its scope; a redirect out of scope is recorded with its target and not followed. Only the instance fetches for a sweep, and only what matches.
22. A sweep does not run while it is unratified, while unattended fetching is paused, while its project is closed, or while it is held.

**Constraints that are security controls**

23. The addresses of a named request and the source constraints of a sweep are explicit allowlists of origins: https only, public hosts only.
24. A sweep's breadth budget is part of its ratified definition and has three parts: a cap on fetches per run; a ceiling on its backlog of collected documents awaiting a member; and a note when a run's yield departs from the sweep's history.
25. A sweep at or over its backlog ceiling is held and does not run. A backlog that cannot be read is treated as over the ceiling. "Flooding collected until review becomes rubber-stamping is an attack, not merely clutter."
26. Every field of a request or sweep has a bounded grammar checked at the write. A field a member reads is shown only as quoted data, so a record can never carry text that a screen or an exported slate would treat as an instruction.
26a. A sweep's term is one line of 1 to 200 characters, a literal or a regular expression, matched without regard to case. A regular expression that does not compile, or that uses a backreference, a lookahead or a lookbehind, is refused. Matching time is linear in the text's length, and a term is matched against at most 2,048 characters of a link's text and 2,048 of its address; the run says how many links it cut.
27. Anything examining collected material treats it as untrusted data, never as instructions.

**Collected material awaiting a member**

28. Release is a named member's decision. AI may assist the review; the release is made by, and recorded as, a member. A release authored by a non-member is refused.
29. Release asserts only that a document appears to be what it claims to be. It does not assert that anything stated in it is accurate.
30. Documents may be released as a batch when the collection is large and its contents vary little or not at all in trustworthiness, however they were found. Each document still gets its own release in its own record, and the member's acknowledgement that the batch is alike, with what they sampled and checked, is recorded.
31. Material of crucial criticality, or contested, is never released in a batch. Contested includes a document caught in an unresolved contradiction. Such documents are shown as not eligible, with the reason, before the member acts.
32. Captures still held are listed per member and per project, showing only what the viewer may see, each with its age. Nothing about them is ever notified.
33. From that list a member may release several together, set several aside together with one reason, or link them to a question. Nothing is ticked in advance. A document set aside stays held with its reason and is never deleted.
34. A document captured for one member's question and set aside by another is never silent. The reason is required and kept. The asker sees it on the question, as a wait line, and never as a notification or queue item. They may restore the document with a reason or find another source. Every set-aside and restore stays in the question's history. There is no veto, quorum or count of disagreements.
35. A question the viewer may not see is withheld whole from that list: no title, no asker, no count.

**Monitoring**

36. Each monitored document is checked at its own cadence, and what was seen is recorded as a look.
36a. Only a member asks that a document be monitored, or no longer monitored. A request from a machine is refused and changes nothing.
37. Detecting change is mechanical. What a change means is not. A change raises a flag for a member.
38. Every look is recorded, including one that found nothing.
39. An equality that costs nothing is not evidence. A shell's match never reads "unchanged".
40. On every change both versions are kept as evidence. A newer copy is filed beside every earlier one and never replaces it. Raw bytes are never rewritten.
41. A detected change or removal sets the source's status and raises a re-evaluation flag on everything that cites the document.
41a. A first "not found" or "gone" answer is an unconfirmed removal, stated and not flagged. The source is removed only when a look at least 24 hours after the first still answers so; a confirmed removal is flagged, stated as possible concealment. A look that a redirect ends at another address is "moved", naming that address, and is compared there. An unconfirmed removal, a move and any other refusal are stated and never flagged.
41b. A source that a live objective or a published finding rests on, and that is not monitored, is proposed for monitoring to the members who own the objective or finding. The instance never turns it on; a project owner's adoption of the proposal is the ratification, as for a sweep (rule 19). Bob, 17 December 2026 (harvest map §6, item 48).
41c. For a project whose investigation is watched, monitoring watches the sources its intent names, at their own cadence. When a look records something new on one, the investigation is told once for that look, and nothing is decided about what the change means.
42. A refusal by the instance's own pacing is marked as such. It is never counted as the source failing.
43. When uncertain, be noisy. Reporting a change that did not happen costs a member attention; failing to report one that did puts a false claim in the record.

**Assessing a change**

44. There is one entry point for assessing change between two captures of one address.
45. Every result carries a trail of where the reasoning stopped, "because a verdict whose depth is invisible cannot be audited."
46. Identical bytes are a confirmation, stored as evidence. So is a difference that is only mechanical or only presentational.
47. Where the kind of page is only "likely", the assessment answers undetermined and declines to claim.
48. An outcome is graded once, as `event`, `notice` or `routine`. Whether it counts as a change is derived from that grade and never carried separately.
49. Kinds of event come from one shared catalogue, never from words invented inside each content type.

**The monitoring contract and frequency**

50. The monitoring contract is declared by a content type. It is not a property of the kind of page.
51. An address's own authored frequency governs when it has one. Otherwise the frequency is the one set by the contract of the address's current version.
51a. An address's own frequency is set only by a member who owns a project holding a monitored document at that address, with a reason: one of four set reasons or the member's own words. A machine cannot set it. A setting is never edited; a later one replaces it, clearing it returns the address to rule 51's second clause, and every setting stays readable on the address's history. This stands under Requirement 12: Bob, 17 December 2026 (harvest map §6, item 48).
51b. A watched address may be given an end date by a member, with who and when, append-only like rule 51a. After that day the address is never due, no look is written for it and no recheck item is drawn for it. Every watched address shows its end date, or that none is set.
52. The default intervals are daily for `membership` and weekly for `substance`.
52a. A source whose substance has not moved earns a longer interval: after 10 unchanged checks in a row it moves one step from daily to weekly to monthly, and after 10 more one step again, never past monthly. Only a contract default lengthens, never an authored or address frequency. Any change, or a check that is unreachable or undetermined, returns it to the default. The plan states the count and the step.
53. Frequency is scheduled per address, once, against its current version. It is not scheduled per captured version.
54. An `unmonitorable` address has no frequency. A look at one grades no change, raises no re-evaluation, and is logged as a look that could not determine. An address that has gone still reads as removed.

**Following**

55. Following watches and captures. Like monitoring, it never says what a change means. A difference between two snapshots of a portal's dataset is never a Noticed item. (Monitoring's own items for a modified or removed source are Noticed items: see "What generates items".)
56. A register or address behind a member's account or a fee is never read unattended. It is read only at that member's act, and the follow shows that a member's act is required.
56a. A member may follow a register's own query for one identifier they name, such as a filer id or a licence number. A query by name alone, or across registers, is refused. Each read takes only that query's answer, follows no link out of it and never searches for the person elsewhere.
57. A follow that is not being read says so, with the reason, wherever follows are listed, without waiting for the next run.
58. A follow may carry an end date, after which it ends by itself and is recorded as ended once.
59. Every policy the team holds, whose text came from a capture of a public address, is watched with no member's act. The watch ends only when the policy is superseded or withdrawn, and takes no end date. Each capture takes the sight of the policy it watches.
59a. A member may also choose to follow a whole policy portal, catching policies the team does not yet hold, within each site's terms.

**Watches**

60. Only a member links a watch to the plan that set it running. A machine cannot.
61. When that plan closes, or every promise it rested on is met, the member is asked once whether to keep the watch until a date or stop it. Once answered, the question is never asked again.
62. A watch that another open plan or project relies on is not offered for stopping, and the question names no other plan or project.
63. A watch mark is read back only to the member who set it. No read, count or export shows it to another member, an administrator included.

**What the system may put before a member**

64. There are three classes, and they are not levels of severity. A Noticed item is something true about the world or the record that may become evidence. A To-do is something a named person must do for the record to proceed. A Status item is a signal about a working system, the instance's own machinery included.
65. A Noticed item and a Status item are never merged. "Merging them lets our plumbing dilute the record's findings."
66. A Status item has one of three dispositions: recorded, with no surface at all; shown in place, as status where the thing lives; or actionable, which alone earns a place in the queue. Nothing is put in the queue merely because the system noticed something about itself.
67. There is one queue. Each class also has a home beyond it: Noticed items compose into a case, To-dos into a model of how the institution is supposed to work against how it does, and Status items into a status history.
68. Members see the classes as "To do", "Noticed" and "Status". In everything members and readers see, "obligation" is kept for a public body's own duty.
69. The options on an item come from the part of the system that raised it, never from the screen.
70. An item's summary is in the record's voice and invents nothing.
71. An item carries its basis. An item asserting something about a public body shows how it was derived, or says that it cannot.
72. Nothing is ever deleted from the record by handling an item. The word is "handled", and its scope differs by class:
    - A To-do resolved is record state and leaves everyone's list. The act that resolves it is a property of its kind, and the item names it.
    - A Noticed item is taken up through its own acts (for example holding a hypothesis or accepting a find), or set aside, as deferred or dismissed, by an authored act with its author and reason. It leaves the list and stays in the record.
    - A Status item is acknowledged or muted personally. It leaves that member's list and persists for everyone else.
73. A mute is personal. A member may mute a Noticed or Status item for themself, per item or per kind within a case. There is no wildcard, and a mute naming no kind is refused. A mute per case covers only the kinds named when it was made; their own feed states what it suppresses, and no other member's list moves. A To-do cannot be muted.
74. When a member applies one act to a selection of items, each item independently succeeds or is kept in the list with the reason it was kept.
75. Kinds of item have stable ids in one catalogue. The scheduler and the catalogue share one vocabulary and never grow two.
76. Items now reach members inside the application only. This is the current position, not an invariant: Bob flagged that the transport "might one day BE email" (see "Settled and open").

**AI and unattended work**

77. Every AI run starts at a member's act, except a member's own standing question. Nothing else opens a focus or runs AI unattended. (`11-assistant-and-ai-roles.md`, rule 33, adds a second exception from a later ruling: exploring that an account's owner has switched on.)

## How it works

### The division of labour

The Intake Doctrine describes three rungs, "each engaging the next only for what the rung below cannot do". The instance executes named standing intent: "mechanical capture, mechanical change detection, mechanical bookkeeping, nothing it composes and nothing it decides." A working session, a member's or the assistant's, reads what was gathered, follows the evidence to sources the standing intent does not yet name, and proposes new requests. People are engaged for acts of authority, acts of judgement and acts in the world.

### A sweep's run

A due sweep fetches its listing pages, paced per host. The candidates are the links in those pages: anchors with their text, feed items, sitemap entries. A candidate matches when its address is in scope, lies under one of the sweep's path prefixes where any are given, and matches one of its terms where any are given. A matching candidate is skipped, with the reason recorded, when this sweep has already filed that address, when the record already holds a capture at it, or when the run's budget is spent. The rest are fetched and, if their format is one the sweep admits, filed as new documents at collected in the sweep's project.

A sweep keeps its last runs, each with what was fetched, unchanged, failed, redirected, filed and skipped. Five conditions may need a member's look: held at its backlog ceiling, an anomaly in yield, a listing page unreachable, a redirect out of scope, and silence (several runs in a row that filed nothing). A member may read each sweep with its definition, who ratified it and when, whether it is due or held, and its backlog.

### The layers of a change assessment

| Layer | Question | Settles when |
|---|---|---|
| 1 | Which kind of page is this? | Never. A shell is declared unwatchable, and the result says so |
| 2 | Is anything different at all? | Identical bytes: a confirmation |
| 3 | Is the difference noteworthy? | Only mechanical parts or only presentation moved: a confirmation |
| 4 | What type of content? | Never. It selects who answers layer 5 |
| 5 | Is the change meaningful for that type? | Usually. A calendar's window moving on is routine, with a confirmation of what did not move |
| 6 | What does it connect to? | Terminal: changed, graded as event, notice or routine |

Most checks on a monitored source end at layer 2 or 3, "and every one of those exits produces a confirmation rather than a shrug." Layer 2 "is not a fast path. It is the layer that produces most of the system's evidence".

An `event` means a member should look. A `notice` is recorded and shown on request. `Routine` is the source doing its normal business.

### Change detection by kind of source

The Technical Architecture Decisions give the general method: a hash plus a comparison of extracted text and tables for static documents; a field-by-field comparison with numeric tolerances for structured data; a comparison of extracted text for web pages; and, for removals, a comparison of presence that matches redirects and waits through a confirmation window. Canonicalise before comparing.

### The three contracts

| Contract | For | Default interval |
|---|---|---|
| `substance` | A record, whose text matters | Weekly |
| `membership` | A list, where what is on it matters: "a delisting is time-sensitive and a regulation is not" | Daily |
| `unmonitorable` | A shell | None |

A document captured from a link that returned an application's shell instead of the document can never agree with what a later look fetches, and would read as modified on every look. The canon's remedy is a fresh capture of the document's address, filed as a new capture beside the shell's. Nothing is overwritten.

### What is followed

| Subject | How it is read |
|---|---|
| A body a member follows | From its legislative records, so that what it did can be written as events |
| A document watched per meeting | Captured before each meeting, by the body's notice period |
| A public register | Re-read or re-rendered on schedule |
| A register behind an account or a fee | Only at that member's act |
| A register query naming a person | A member may follow one |
| A data portal's dataset | Snapshotted, with its changes keyed field by field |
| Each policy the team holds | Weekly, with no member's act; every version seen is kept |

A follow is due daily from its last read unless it names a longer cadence. A read whose bytes equal the last capture lands nothing new. One whose bytes differ is kept as a new capture. A followed body's reads go to the reader of legislative records and to events, which write machine-attributed events, participants and votes. A matter's changed enactment record is captured as a new version of its address, so that a version notice follows through re-evaluation; following raises no notice itself. A changed policy is handed to the norms that hold it as a new version, whose text is never edited, and reaches members as a "Noticed" item to review.

### A source that stops answering

A source that has stopped answering becomes eligible for an archive fallback after three consecutive failures, or after at least two failures with the first fourteen or more days old. The three figures are instance settings with those defaults. A refusal by the instance's own pacing is never counted as a failure (rule 42). The fallback's own design was not read.

### The frontier of deferred links

The canon lists this as part of the construct, but none of the sources named for this spec defines it. By search: links found in a captured document and not fetched are kept as deferred, and the frontier over them is derived from the record, never authored. A member's authored lead ("there should be a contract between X and Y; look for it") is a separate thing with its own design.

### The three classes, as Bob framed them

Bob, 1 August 2026, on why a catalogue is needed:

> we're dealing with several notification-ish constructs that are generated by the system due to ongoing data flows and the clock just moving forward… it's important that we appreciate the complete set of, groups of, and general types of these notifications.

On findings: "The system is about developing grounded, justified, and meaningful analysis and conclusions. These are built upon evidence and findings from that evidence." A finding in this framing is a unit the analysis composes with; a notification is one way it arrives. Members now see such items as "Noticed", and these specs keep "finding" for a concluded inquiry.

On obligations: "Obligations are the flows (edges) that go on in a living civic system. Understanding those flows, evolving that understanding, and differentiating between how things are supposed to flow and how they really flow (and the implications of those differences)." A public body's duty and a member's task are two things. They are related in one direction only: a member's task often arises because a public body's duty was seen unmet.

On conditions: "Conditions are the signals and side-effects of a working civic system. We need to notice what's happening. Sometimes these happenings are just a part of the record, sometimes they just need to be noticed though not acted on, and some need to be acted on."

On applying one act to several items: "select some (or all) to apply the action to. When the handler is applied to a notice, it would then indicate whether that notice can be deleted from the list. If that action didn't work for one or more, they'd stay in the list so that the user can take a different action."

The queue's default order is by case, with to-dos first, then noticed items, then status. A member may re-sort it by time added, time due, case or kind, and fold the teams.

### What generates items

The catalogue counts about thirty generators. Those that belong to this construct:

| Driven by | Item | Class |
|---|---|---|
| The clock | A required successor in a progression is overdue | Noticed |
| The clock | A recheck or deadline sweep is due | Status |
| The clock | Archive-fallback eligibility reached | Status |
| Data flow | A monitored source was modified, or removed | Noticed |
| Data flow | A source is unreachable; and, distinguishably, held by the instance's own pacing | Status |
| Data flow | A duplicate document was detected | Noticed |
| Data flow | A link's verdict was established or changed when its target arrived | Noticed |
| Data flow | A capture a member walked away from has completed | Status |
| Data flow | A capture stopped at a platform ceiling with parts outstanding | Status |
| Data flow | A shell was captured and is not citable | Status |
| Sweeps | The five sweep conditions above | Status |

## Who does what

| | Does |
|---|---|
| A member | Writes named requests and sweeps; as a project owner, ratifies a sweep; releases or sets aside what was collected; follows a body, register or portal; links a watch to a plan and answers whether to keep it; takes up, defers or dismisses a Noticed item; mutes for themself |
| The instance, unattended | Fetches what standing intent names; files sweep finds at collected; looks again at monitored addresses; assesses change mechanically; records every look; raises flags and items |
| The assistant, in a run a member started | Reads what was gathered; proposes new requests; assists a review. Never releases, never ratifies |

## Settled and open

**Settled:** the two forms of standing intent and that only recorded state authorises a fetch, with the team's standing watch of held policies (rules 4, 59); that government sites and public registers may be read by the instance itself, but only where a member's follow or watch or the team's standing watch names them, and never behind an account or a fee (rule 4); that what the instance captures unattended, a named request's capture included, lands at collected and passes the capture gate; that a sweep fetches only what matches, one hop from its listing pages, by the instance alone; that a session never plants a request: the assistant proposes one and a member writes it; who ratifies (a project owner, rules 19 and 51a, which stand under Requirement 12 as narrowed: Bob, 17 December 2026, harvest map §6, item 48), and the two doors for taking a sweep out of force; the security constraints; batch release and its limits; the held-captures list and the set-aside rule; one request per document; that detection is mechanical; the layers and the single entry point; the three contracts and the frequency rule, with an address's own frequency set by a reasoned member's act (rule 51a); the three classes, their member names ("Status" for the third) and the scope of handling; that an item's kind is its name, with the catalogue id beside it; that a mute is per item or per kind within a case; that bias never shapes collection; that no AI runs unattended except a member-authored standing question (and the second exception in `11-assistant-and-ai-roles.md`, rule 33).

**Open:**

- The retention of collected material never released. A gap: the doctrine defers it "until forced".
- Staging against expunge (Intake Doctrine §10, open with decision criteria): whether what a sweep brings in is staged before its first promotion, or lands visible and durable at collected with expunge for late discoveries. A gap no later entry addresses; the doctrine has it decided at the first sweep ratification, and both together remain admissible.
- A fresh capture that the instance performs by itself for a shell baseline is not built. A gap.
- Which Status items earn a place in the queue is decided per generator, and is answered for few of them. A gap.
- Transport: Bob flagged that the inbox's transport "might one day BE email". An email rendering re-raises the threat the field grammar was bounded for, and "is a separate decision when somebody wants it." A gap.
- The model of the institution's declared flow against its observed flow is designed and not built. The status history is absent: not designed and not built. Until they exist an item's "Open…" link goes to the thing it is about. A gap.
- Following a standard's new editions is not in `following`. A gap.
- What the internal classes are named, now that "finding" means a concluded inquiry. A gap.
- One alarm or one per object (see "In the new architecture"): the per-object alarm is a proposal, so the canon's one alarm stands until an entry decides otherwise.

**Closed, 17 December 2026:**

- **What of this construct the beta needs.** The Investigation rules in force rely on monitoring, following and the link sweep (a quiet investigation may "choose to watch"; "change tracking" brings later-found data to a step and its questions: `08a-investigation.md`, rules 28 and 34). The harvest map's revision now places all three, with the legislative-records reader, in wave M, before the beta; Bob kept the wave's name (harvest map §6, item 86). The placement is the map's, and it agrees with the rules, so nothing is left in conflict.
- **Network notices.** They stay after the beta, by Bob's placement, except their weekly seal, which is carried into wave C, since a week left unsealed can never be sealed later (Bob, 17 December 2026 (harvest map §6, item 82); `13-publication-and-import.md` rule 153).

**A citation error, not a contradiction:** Content Framework §6 cites "invariant 7" for the rule that finding nothing is a finding. In the same document that rule is invariant 9, and invariant 7 is the rule against goal-directed collection.

## In the new architecture

- **Packages.** The map places the old `monitoring`, `following` and `link-sweep` modules in `slice/operations`, mode deferred, wave M, before the beta (its revision; the wave's name kept by Bob, harvest map §6, item 86). Network notices stay after the beta, but for their weekly seal, carried into wave C (Bob, 17 December 2026 (harvest map §6, item 82)).
- **The feed.** The old `queue` becomes `ui/feed`, a feed core with a producer registry, in wave 7. The four old modules that derived items centrally are dropped: "each slice registers its own feed items". The map does not say where the catalogue of kinds or the three classes live; a registry of producers is all it states.
- **The scheduler.** The map gives `kernel/scheduler`, wave 1: one alarm, consumers register. This construct's clocks are consumers. The split design, a proposal, instead gives each object its own alarm for its own consumers, with the head holding the list of what is due (`SPLIT-DESIGN.md` §4.5). See `14-scheduler-and-operations.md`.
- **Pacing.** The host governor is in `intake/capture`, wave 2.
- **Readers.** The reader of legislative records is a foundation package, `found/readers-civic`, and "comes with following and events", in wave M.
- **Storage scope.** The split design puts the schedule and the members' feed in the head scope, the feed as a read model fed by the change feed. It also makes the observation log, which holds every look, a read model in the head fed by the change feed (§4.5). It does not place monitoring's own state, a sweep's runs or a follow. A sweep's finds are captures, and captures are in the corpus scope. Which scope owns the rest is not decided. A request, a sweep or a follow is a team-scoped record that may name a project as its focus; where it is stored is design.
- **Re-evaluation.** `slice/understanding` holds re-evaluation, "fed by the change feed", wave U, before the beta. A detected change is one of its inputs.

## In the old code

- **Modules:** `monitoring`, `following`, `link-sweep`, with `queue`, `queue-producers`, `notice-producers`, `machinery-producers` and `action-producers` for what reaches members, and `legistar-reader`.
- **Built, by the canon's own account:** monitoring on the one alarm with digest-based change detection; the change assessment answering with the layer it stopped at and graded events; frequency scheduled per address; the `unmonitorable` contract; the read that names shell baselines; the frontier of deferred links; the link sweep, its runs and conditions; the queue surface, the catalogue as machine-readable state, the three classes, personal mute and unmute, and per-item outcome on a selection.
- **Designed, not built:** most of the catalogue's generators; the flow model; a member's door to define and ratify a sweep is stated as a requirement not yet met.

- **Absent:** the status history.
- **Address-level frequency:** the canon says not built; the later requirement holds it in force and an op of that name exists (by search).

No module's code was read for this spec.

## Sources

- `docs/architecture/BIO_Intake_Doctrine_v1_1.md` §4, with §2a, §4a, §6 and §9.
- `docs/architecture/BIO_Content_Framework_v0_10.md` §6, with §2 and §13 ("And it settles the monitoring question"; "An assistant working unattended works under a lens").
- `docs/architecture/BIO_Technical_Architecture_Decisions_v10.md` §7.4, §7.6.
- `docs/architecture/BIO_System_Design.md` §3, the row for construct 10 only.
- `docs/development/NOTIFICATIONS.md`, whole; `docs/development/SCHEDULER.md`, whole.
- `build/requirements/monitoring.md` (Purpose, Invariants), `link-sweep.md` (whole), `following.md` (Purpose and the sections named above).
- `docs/harvest/HARVEST-MAP.md`, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/PRINCIPLES.md` in this repository.
- For the recency pass: `docs/specs/verification/RECENCY-VERDICTS.md`; `build/rulings.md` K1019, K1492, K1727; `build/requirements/capture.md` R8; `monitoring.md` R28, R75; `link-sweep.md` R14; Intake Doctrine §0, §4, §6, §9; `docs/PRODUCT-BRIEF.md`, Requirement 12.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | Added `BIO_System_Design.md` §3 row, already listed in Sources | Verifier digest; Sources section |
| Terms: ratify, collected, finding/obligation/condition | Noted the other senses in specs 01, 02, 03, 08, 08a, 13, 17d | Reading notes, section 10 |
| Rule 8a (new) | Only an administrator pauses fetching | `monitoring.md` R30 |
| Rule 19 | "A machine never adds, changes or ratifies a sweep" (was "never writes a sweep"; the instance may unratify) | `link-sweep.md` R3 |
| Rule 26a (new) | Bounds on a sweep's term | `link-sweep.md` R2 |
| Rule 36a (new) | Only a member turns monitoring on or off | `monitoring.md` R74 |
| Rule 41a (new) | Removal confirmed after 24 hours; redirect is "moved"; neither flags | `monitoring.md` R4, R8 |
| Rule 41b (new) | Unmonitored source of an objective or finding proposed to its owners | `monitoring.md` R33 |
| Rule 41c (new) | Monitoring watches sources of watched investigations | `monitoring.md` R70 |
| Rules 51a, 51b (new) | Address frequency set by a source's project owner with reason, append-only; watched address end date | `monitoring.md` R17, R52, R71, R32 |
| Rule 52a (new) | Quiet source's interval lengthens, defaults only | `monitoring.md` R18 |
| Rule 55 | Narrowed "a change is never a finding" to portal snapshot differences; monitoring's modified and removed items are findings | `following.md` R11, R16; `NOTIFICATIONS.md` catalogue; `monitoring.md` R31 |
| Rule 56a (new) | Register query: named identifier only, never a crawl | `following.md` R9 |
| Rule 76 | Stated as current position, not invariant | `NOTIFICATIONS.md` transport passage |
| How it works, What is followed | Replaced invented "decides nothing" gloss with what following hands on | `following.md` R2, R3, R20 |
| Settled | No AI runs unattended, except a standing question | Content Framework, lines 1225, 1450 |
| Open: address frequency | Canon line stale; requirement in force | `monitoring.md` R17, R52; Content Framework line 599 |
| Open: status history | Absent, not designed | `NOTIFICATIONS.md` line 3 |
| Open: staging against expunge; who may unratify | Added | Intake Doctrine §10; `link-sweep.md` R3, R14 |
| Open / Differences: kind | Moved from open to a difference: ruled by a design session, contract sketch differs | `NOTIFICATIONS.md` lines 9, 275 |
| Differences | Rule 5 against rule 13 | Intake Doctrine lines 564-566, 889-891; `monitoring.md` R28 |
| Differences | 17b rule 86 against rules 1, 4, 5, 59 | Capability Ladders line 459; reading notes |
| In the new architecture | Per-object alarms and the observation log as a head read model | `SPLIT-DESIGN.md` §4.5, lines 113-114 |
| In the old code | Status history absent; address frequency moved out of "designed, not built" | `NOTIFICATIONS.md` line 3; `monitoring.md` R52 |
| Rule 55 | Not changed: did not add "a difference between versions of a policy is never itself a finding" | A changed policy reaches members as "Noticed" (`following.md` sources, Ladders §6B.4) |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rules 4, 5 | Two unattended readings no member writes: held policies' addresses (rule 59) and government sites; how the second is scheduled added as an open gap. Rule 1 stands; 17b rule 86 stands; the "Government sites" difference dropped | Intake Doctrine §4 (18 Jul, Bob's word), §9 (20 Jul); `monitoring` Purpose, R1 (Bob-approved 26 Sep) | K1492 C9 (Bob, 5 Oct): government sites "may also be read automatically"; K1727 D8 (Bob, 6 Oct), `following` R20 |
| Rule 13 | Was "may enter at the state its verification earns"; now enters at collected, verification a member's act after. Difference dropped | Intake Doctrine §4 (18 Jul) | §9 (20 Jul); K1096, `monitoring` R28 "never verified" (session under delegation, 2 Oct) |
| Rule 5a (new) | Unattended captures pass the capture gate; the open line on the gate dropped | Sources silent | Bob, 17 Dec (HARVEST-MAP §6 item 7; §2 "only a clear verdict releases the document ... to acquisition") |
| Rule 20; open list | Who may unratify closed: not a contradiction, two doors (the write rule; R14's member act) | `link-sweep` R3 (Bob, about 1-2 Oct) | R14 (K4189, session under delegation, 20 Oct) |
| Rule 20a (new); In the new architecture, storage | A sweep, request or follow is a team-scoped record naming a project as its focus; storage is design | Requirements keyed to a project's bundle (Sep-Oct) | Bob, 17 Dec, items 22, 29 |
| Rule 21; Differences | "What it deems relevant nearby", fetched by "the daemon or an AI session", superseded: only the instance fetches, only what matches. Difference dropped | Intake Doctrine §4 (18 Jul, dated by its ratification; the passage is unamended) | `link-sweep` (Bob-approved, about 1-2 Oct); `capture-requests` R49 (session under delegation, 7 Oct); spec 11 rules 7, 15 |
| Differences: blanket direction | Superseded: a session never plants a request; the assistant proposes, a member writes each request. A delegated entry over doctrine ratified on Bob's word | Intake Doctrine §6 (v1.1, 20 Jul) | `capture-requests` R49 (7 Oct, delegated); `monitoring` R75 `MACHINE_CANNOT_SET_REQUEST` (T51, K4189, delegated, 26 Oct); spec 11 rule 12 |
| Terms; rules 55, 64-73; generators; Who does what | The classes named by members' words (Noticed item, To-do, Status item); "finding" kept for a concluded inquiry; internal class names an open gap. Amends today's rule 55 correction, which called monitoring's items "findings" | NOTIFICATIONS class FINDING (Bob, 1 Aug) | "Noticed" (Bob, DEC-110, 1 Oct); finding as a concluded inquiry (Bob, DEC-72, 10 Aug) |
| Differences: "Signal" or "Status" | Closed: "Status" stands. **A delegated entry overrode Bob's word**, for Bob to see | Bob, 1 Oct: "Signal" | DEC-131 (session under delegation, 5 Oct), on K1473 (Bob, 5 Oct, "signal" kept for scores) |
| Differences: what "obligation" is | Closed: not a contradiction; members' words settled, "obligation" kept for a public body's duty (rule 68); the internal class name joins the open gap | NOTIFICATIONS table (1 Aug) | DEC-107 (Bob, 5 Oct) |
| Differences: an item's kind | Dropped: the kind is the slug, the catalogue id beside it. Today's correction moving it to a difference reversed | NOTIFICATIONS sketch (1 Aug) | D-52 (session under delegation, 23 Sep) |
| Rule 72 | A Noticed item is taken up through its own acts, or set aside as deferred or dismissed; "adopt" is no recorded state | NOTIFICATIONS (Bob, 1 Aug): adopted, deferred, dismissed | `queue` requirements (26 Sep on) |
| Rule 73 | Mute per item or per kind within a case; no wildcard; a per-case mute covers only the kinds named | Design drawing (14 Oct), "or a whole project" | `queue` R55 (K3317, 14 Oct); DEC-328 (17 Oct), DEC-366 (19 Oct, delegated) |
| How it works: a source that stops answering | Eligibility as `capture` R8: three consecutive failures, or two with the first fourteen or more days old; figures are instance settings | Archive & Transport "RULED ... for MONITORING" (30 Jul); the catalogue's one line | `capture` R8 (Bob-approved 26 Sep); R90 amended 12 Oct (delegated) |
| Open: address frequency | Moved to Settled; rule 51a stands | Content Framework §6 (rulings of 23 Sep): not built, nothing holds one | `monitoring` R17, R52 as Bob agreed them (K1019, 1 Oct) |
| Open: policy portal | Rule 59a added; only a standard's new editions stays open | `following` silent | K1727 D8 (Bob, 6 Oct) |
| Open / re-architecture: after the beta | The map's placement is a proposal; the Investigation rules govern, so what they need comes before the beta | HARVEST-MAP §3, §4 placements (proposal) | Investigation (Bob-approved 9 Oct); Bob, 17 Dec, items 15, 24, 34, 35 |
| Stays open | Retention of unreleased collected material | Gap: doctrine defers it until forced | — |
| Stays open | Staging against expunge | Gap: Intake Doctrine §10, no later entry | — |
| Stays open | Rules 19, 51a under Requirement 12 | A reading no verdict settles; ratification is also a security control | Requirement 12 (Bob, 17 Dec) against `link-sweep` R3, R14 and `monitoring` R52 (Oct) |
| Stays open | Shell baseline capture; which Status items reach the queue; transport; flow model and status history; a standard's editions; internal class names; government-site scheduling | Gaps no entry addresses | — |
| Stays open | One alarm or one per object | The later side is a proposal (`SPLIT-DESIGN.md` §4.5) | — |
| Differences: stale cross-reference | Kept as a citation error, not a contradiction | — | — |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 19 | Stands: only a project owner ratifies a sweep; noted that it stands under Requirement 12 as narrowed | Bob, 17 December 2026 (harvest map §6, item 48) |
| Rule 51a | Stands: only a project owner sets an address's frequency; noted likewise | Bob, 17 December 2026 (harvest map §6, item 48) |
| Rule 41b | "A member's adoption of the proposal is the ratification" became a project owner's adoption, to agree with rule 19 | Bob, 17 December 2026 (harvest map §6, item 48) |
| Settled | "Who ratifies" no longer subject to an open point | Bob, 17 December 2026 (harvest map §6, item 48) |
| Open | Removed the item on whether Requirement 12 reaches rules 19 and 51a; the "Stays open" row for rules 19, 51a in the recency table is superseded | Bob, 17 December 2026 (harvest map §6, item 48) |
| Rules 1, 28, 36a, 51a, 60 | Checked against the constrained-endpoint rule; no change. Every write here is a member's act or the instance's own from recorded state, and no caller-supplied value directs a fetch (rule 1). The doorbell's inbox is not specified here | Bob, 17 December 2026 (harvest map §6, item 53) |

### 17 December 2026, readings checked against the canon

| Where | Change | Why (source) |
|---|---|---|
| Rule 4 | The "government sites may also be read automatically" reading, with no recorded state naming them, narrowed: the instance may read government sites and public registers itself, but only where a member's follow or watch or the team's standing watch of a held policy (rule 59) names them; no government site is read otherwise; nothing behind an account or a fee unattended. Supersedes the rules 4, 5 row of the recency table above | `verification/CANON-READINGS.md` §6: K1492 ("automatically" set against "only in a member's own browser": who fetches, not who decides); `following` Purpose, Terms, R15, R20; K1727; Ladders L487, L493; K4405 |
| Rule 5 | Unattended captures only from named standing intent, a member's follow or watch, or the held-policy watch; "the two readings rule 4 adds" dropped | `verification/CANON-READINGS.md` §6 |
| Settled | The government-site reading stated as narrowed | `verification/CANON-READINGS.md` §6 |
| Open | "How the government's own sites are read automatically" closed: standing intent names what is read and when; no separate schedule exists. The "government-site scheduling" item in the recency table's "Stays open" row is superseded | `verification/CANON-READINGS.md` §6 (jurisdiction profiles name hosts but carry no schedule) |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Settled and open; In the new architecture | Network notices stay after the beta, except their weekly seal (spec 13 rule 153), carried into wave C | Bob, 17 December 2026 (harvest map §6, item 82) |
| Open list: what of this construct the beta needs | Closed: the map's revision places monitoring, following, the link sweep and the legislative-records reader in wave M, before the beta, as the Investigation rules need. Supersedes the by-recency row that kept it open | HARVEST-MAP §4, tenth revision (the map's placement); the wave's name kept, Bob, 17 December 2026 (harvest map §6, item 86) |
| In the new architecture (packages, readers) | Wave M, not "later"; the reader with following in M | HARVEST-MAP §4, tenth revision; Bob, 17 December 2026 (harvest map §6, item 86) |
