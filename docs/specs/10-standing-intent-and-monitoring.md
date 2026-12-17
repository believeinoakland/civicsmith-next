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

Standing intent is the group's recorded decision about what its copy of Civicsmith fetches under the group's name when nobody is asking. Monitoring is the unattended work that follows from it: looking again at what the record holds, detecting change, and recording every look.

It is how the record stays current. It is not how the record decides anything: the instance watches and captures, and what a change means is never its to say.

## Why it matters

- A captured document is only evidence of what a source said on one day. Monitoring is what lets a group say what it said on other days, including that it said the same.
- Most looks find nothing, and that is where most of the system's evidence comes from. "Nothing changed" is "dated first-party evidence, not the absence of news".
- Fetches run as the group's infrastructure. "Why does the group have this?" must always be answerable from the record.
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
| Finding, obligation, condition | The three classes of thing the system may put before a member. Members see them as "Noticed", "To do" and "Status". Each word has another sense elsewhere: a finding in spec 08 is a concluded inquiry; obligations in spec 17d are a public body's duties; a condition in spec 08a is an objective's condition. A finding here is not a concluded inquiry |

## Rules

**What may be fetched unattended**

1. The instance fetches only what the record's own state authorises. No caller ever directs a fetch by a parameter.
2. Fetching is governed by policy, never by the caller. Breadth is acceptable exactly when the breadth is the group's ratified policy.
3. The reasons are identity (the group chooses what it retrieves under its own name), auditability, and editorial choice (what the group declines to hold is the group's decision). The reason is not store integrity, which is protected regardless.
4. Standing intent takes two forms, the named request and the ratified sweep. Both are recorded state, and both are written by a member through the record's one write path.
5. Unattended, the instance creates only captured documents, only from named standing intent, and always at collected: "never anything else and never higher."
6. Bias never shapes what is captured or monitored, only how conclusions are weighed. A statement of scrutiny must not cause the system to collect less from a source, or more.
7. A goal may direct what is sought. It never filters what is recorded, retained or shown about what was found.
8. The instance's unattended fetching can be paused. The due slate can be exported for a member to run by hand. "The tool never becomes the only way the group's standing intent gets executed."
8a. Only an administrator pauses or resumes unattended fetching. A pause or resume asked by anyone else is refused and writes nothing. While paused, every look says so.

**The named request**

9. A named request names exactly one target document, with its identity or stable address, its credible-source constraint (the authoritative publisher first; named mirrors only as recorded fallbacks), its criticality and its cadence.
10. A request's addresses are ordered fallbacks for that one document, tried in order until one yields. They are never a list of several documents.
11. Capturing several documents means one request for each, so that a request's status means one thing: this document is, or is not, in the record.
12. The cadence vocabulary is closed. A value outside it is a grammar fault. An instance that meets one in a degraded record treats it as monthly, and neither refuses the request nor polls harder.
13. What a named request fetches may enter at the state its verification earns.
14. A document a member already has in hand enters under the intake rules directly. A request for it is optional and may be added afterwards, so that the source is watched from then on.

**The ratified sweep**

15. A sweep names a scope, constraints on the class of source, a cadence and a breadth budget.
16. What a sweep brings in always lands at collected, never higher.
17. What is ratified up front is the sweep's scope. What is decided afterwards is each document's standing, by a member, document by document. "AI and broad discovery range wide; verified stays earned by human decision."
18. Each document a sweep brings in records, in its provenance, the sweep that matched it and the actor that fetched it.
19. Any member who may write the record a sweep sits in may add or change an unratified sweep. Only an owner of its project may ratify one, and an owner's change to a ratified sweep ratifies it again. A machine never adds, changes or ratifies a sweep.
20. Anyone, the instance included, may take a sweep out of force. Stopping breadth is never refused.
21. A sweep follows one hop from its listing pages and no further. No sweep fetch reaches an address outside its scope; a redirect out of scope is recorded with its target and not followed.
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
41b. A source that a live objective or a published finding rests on, and that is not monitored, is proposed for monitoring to the members who own the objective or finding. The instance never turns it on; a member's adoption of the proposal is the ratification.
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
51a. An address's own frequency is set only by a member who owns a project holding a monitored document at that address, with a reason: one of four set reasons or the member's own words. A machine cannot set it. A setting is never edited; a later one replaces it, clearing it returns the address to rule 51's second clause, and every setting stays readable on the address's history.
51b. A watched address may be given an end date by a member, with who and when, append-only like rule 51a. After that day the address is never due, no look is written for it and no recheck item is drawn for it. Every watched address shows its end date, or that none is set.
52. The default intervals are daily for `membership` and weekly for `substance`.
52a. A source whose substance has not moved earns a longer interval: after 10 unchanged checks in a row it moves one step from daily to weekly to monthly, and after 10 more one step again, never past monthly. Only a contract default lengthens, never an authored or address frequency. Any change, or a check that is unreachable or undetermined, returns it to the default. The plan states the count and the step.
53. Frequency is scheduled per address, once, against its current version. It is not scheduled per captured version.
54. An `unmonitorable` address has no frequency. A look at one grades no change, raises no re-evaluation, and is logged as a look that could not determine. An address that has gone still reads as removed.

**Following**

55. Following watches and captures. Like monitoring, it never says what a change means. A difference between two snapshots of a portal's dataset is never a finding. (Monitoring's own items for a modified or removed source are findings: see "What generates items".)
56. A register or address behind a member's account or a fee is never read unattended. It is read only at that member's act, and the follow shows that a member's act is required.
56a. A member may follow a register's own query for one identifier they name, such as a filer id or a licence number. A query by name alone, or across registers, is refused. Each read takes only that query's answer, follows no link out of it and never searches for the person elsewhere.
57. A follow that is not being read says so, with the reason, wherever follows are listed, without waiting for the next run.
58. A follow may carry an end date, after which it ends by itself and is recorded as ended once.
59. Every policy the group holds, whose text came from a capture of a public address, is watched with no member's act. The watch ends only when the policy is superseded or withdrawn, and takes no end date. Each capture takes the sight of the policy it watches.

**Watches**

60. Only a member links a watch to the plan that set it running. A machine cannot.
61. When that plan closes, or every promise it rested on is met, the member is asked once whether to keep the watch until a date or stop it. Once answered, the question is never asked again.
62. A watch that another open plan or project relies on is not offered for stopping, and the question names no other plan or project.
63. A watch mark is read back only to the member who set it. No read, count or export shows it to another member, an administrator included.

**What the system may put before a member**

64. There are three classes, and they are not levels of severity. A finding is something true about the world or the record that may become evidence. An obligation is something a named person must do for the record to proceed. A condition is a signal about a working system, the instance's own machinery included.
65. A finding and a condition are never merged. "Merging them lets our plumbing dilute the record's findings."
66. A condition has one of three dispositions: recorded, with no surface at all; shown in place, as status where the thing lives; or actionable, which alone earns a queue item. A condition is never a queue item merely because the system noticed something about itself.
67. There is one queue. Each class also has a home beyond it: findings compose into a case, obligations into a model of how the institution is supposed to work against how it does, and conditions into a status history.
68. Members see the classes as "To do", "Noticed" and "Status". In everything members and readers see, "obligation" is kept for a public body's own duty.
69. The options on an item come from the part of the system that raised it, never from the screen.
70. An item's summary is in the record's voice and invents nothing.
71. An item carries its basis. An item asserting something about a public body shows how it was derived, or says that it cannot.
72. Nothing is ever deleted from the record by handling an item. The word is "handled", and its scope differs by class:
    - An obligation resolved is record state and leaves everyone's list. The act that resolves it is a property of its kind, and the item names it.
    - A finding is adopted, deferred or dismissed by an authored act with its author and reason. It leaves the list and stays in the record.
    - A condition is acknowledged or muted personally. It leaves that member's list and persists for everyone else.
73. A mute is personal. A member may mute a finding for themself, per item or per case over the kinds present when the mute is made; their own feed states what it suppresses, and no other member's list moves. An obligation cannot be muted. A condition cannot be muted by kind across the whole record.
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
| Each policy the group holds | Weekly, with no member's act; every version seen is kept |

A follow is due daily from its last read unless it names a longer cadence. A read whose bytes equal the last capture lands nothing new. One whose bytes differ is kept as a new capture. A followed body's reads go to the reader of legislative records and to events, which write machine-attributed events, participants and votes. A matter's changed enactment record is captured as a new version of its address, so that a version notice follows through re-evaluation; following raises no notice itself. A changed policy is handed to the norms that hold it as a new version, whose text is never edited, and reaches members as a "Noticed" item to review.

### A source that stops answering

A source that has stopped answering becomes eligible for an archive fallback after three failures or fourteen days. That figure is from the notification catalogue's one-line entry; the fallback's design was not read.

### The frontier of deferred links

The canon lists this as part of the construct, but none of the sources named for this spec defines it. By search: links found in a captured document and not fetched are kept as deferred, and the frontier over them is derived from the record, never authored. A member's authored lead ("there should be a contract between X and Y; look for it") is a separate thing with its own design.

### The three classes, as Bob framed them

Bob, 1 August 2026, on why a catalogue is needed:

> we're dealing with several notification-ish constructs that are generated by the system due to ongoing data flows and the clock just moving forward… it's important that we appreciate the complete set of, groups of, and general types of these notifications.

On findings: "The system is about developing grounded, justified, and meaningful analysis and conclusions. These are built upon evidence and findings from that evidence." A finding is a unit the analysis composes with; a notification is one way it arrives.

On obligations: "Obligations are the flows (edges) that go on in a living civic system. Understanding those flows, evolving that understanding, and differentiating between how things are supposed to flow and how they really flow (and the implications of those differences)." A public body's duty and a member's task are two things. They are related in one direction only: a member's task often arises because a public body's duty was seen unmet.

On conditions: "Conditions are the signals and side-effects of a working civic system. We need to notice what's happening. Sometimes these happenings are just a part of the record, sometimes they just need to be noticed though not acted on, and some need to be acted on."

On applying one act to several items: "select some (or all) to apply the action to. When the handler is applied to a notice, it would then indicate whether that notice can be deleted from the list. If that action didn't work for one or more, they'd stay in the list so that the user can take a different action."

The queue's default order is by case, with to-dos first, then noticed items, then status. A member may re-sort it by time added, time due, case or kind, and fold the groups.

### What generates items

The catalogue counts about thirty generators. Those that belong to this construct:

| Driven by | Item | Class |
|---|---|---|
| The clock | A required successor in a progression is overdue | Finding |
| The clock | A recheck or deadline sweep is due | Condition |
| The clock | Archive-fallback eligibility reached | Condition |
| Data flow | A monitored source was modified, or removed | Finding |
| Data flow | A source is unreachable; and, distinguishably, held by the instance's own pacing | Condition |
| Data flow | A duplicate document was detected | Finding |
| Data flow | A link's verdict was established or changed when its target arrived | Finding |
| Data flow | A capture a member walked away from has completed | Condition |
| Data flow | A capture stopped at a platform ceiling with parts outstanding | Condition |
| Data flow | A shell was captured and is not citable | Condition |
| Sweeps | The five sweep conditions above | Condition |

## Who does what

| | Does |
|---|---|
| A member | Writes named requests and sweeps; as a project owner, ratifies a sweep; releases or sets aside what was collected; follows a body, register or portal; links a watch to a plan and answers whether to keep it; adopts, defers or dismisses a finding; mutes for themself |
| The instance, unattended | Fetches what standing intent names; files sweep finds at collected; looks again at monitored addresses; assesses change mechanically; records every look; raises flags and items |
| The assistant, in a run a member started | Reads what was gathered; proposes new requests; assists a review. Never releases, never ratifies |

## Settled and open

**Settled:** the two forms of standing intent and that only recorded state authorises a fetch; that a sweep lands at collected; who ratifies; the security constraints; batch release and its limits; the held-captures list and the set-aside rule; one request per document; that detection is mechanical; the layers and the single entry point; the three contracts and the frequency rule; the three classes, their member names and the scope of handling; that bias never shapes collection; that no AI runs unattended except a member-authored standing question (and the second exception in `11-assistant-and-ai-roles.md`, rule 33).

**Open, as the sources record it:**

- An address-level frequency setting: Content Framework §6 says it is not built and nothing holds one. The later `monitoring` requirement carries it in force, as Bob agreed it, with a reasoned act (rule 51a), and an op of that name exists in the old code (found by search). The canon's line is stale.
- The retention of collected material never released.
- A fresh capture that the instance performs by itself for a shell baseline is not built.
- Which conditions earn a queue item is decided per generator, and is answered for few of them.
- Transport: Bob flagged that the inbox's transport "might one day BE email". An email rendering re-raises the threat the field grammar was bounded for, and "is a separate decision when somebody wants it."
- The model of the institution's declared flow against its observed flow is designed and not built. The status history is absent: not designed and not built. Until they exist an item's "Open…" link goes to the thing it is about.
- Staging against expunge (Intake Doctrine §10, open with decision criteria): whether what a sweep brings in is staged before its first promotion, or lands visible and durable at collected with expunge for late discoveries. To be decided at the first sweep ratification; both together remain admissible.
- Who may take a sweep out of force: `link-sweep`'s write rule lets any writer, the instance included, set a sweep unratified; its served act lets any member who may write the record do so. Rule 20 follows the first.
- Following a whole policy portal, and a standard's new editions, is not in `following`.

**Differences between sources, not resolved here:**

- **A sweep and "nearby".** Intake Doctrine §4 says that within a sweep's scope "the daemon or an AI session may fetch what matches and what it deems relevant nearby". The later `link-sweep` requirement admits only what matches, one hop from a listing page, fetched by the instance. The assistant's own rules (`11-assistant-and-ai-roles.md`, rules 7 and 15) have it request a capture only of an address the record already holds or a link inside a held capture, and never perform one. Whether "deems relevant nearby" survives is not stated.
- **Blanket direction.** Intake Doctrine §6 lets a member direct a session, within a named investigation scope, to plant the requests its discovery warrants; the direction is recorded, is the ratification for each request in scope, and never extends to release. §4 says standing intent is "written through the gated path by a human". The doctrine treats these as reconciled. Whether an assistant's run may plant a request under such a direction, given the assistant's rules above, is not stated in what I read.
- **The third class's name.** Bob ruled "Signal" on 1 October 2026. On 5 October the design session, under Bob's delegation, changed it to "Status", because "signal" is used for the machine's judgement scores. This spec uses "Status".
- **What "obligation" is.** The catalogue's own table defines it as a member's task. Bob's framing of 1 August makes the public body's duty the primary object and the member's task downstream. The ruling of 1 October settles the words members see. The internal class still covers member tasks.
- **What a named request's capture enters at.** Intake Doctrine §4 says what a named request fetches "may enter at the state its verification earns" (rule 13). §9 of the same document says the instance creates documents "from named standing intent only, always at collected, never anything else and never higher" (rule 5). The `monitoring` requirement lands a named request's capture at the state its grade earns for a mechanical writer, never verified.
- **An item's kind.** A design session ruled that an item's kind stays its name (slug), with the catalogue id carried beside it. The catalogue's own list of incomplete sections notes this is not the item contract's sketch, which carries the id as the kind.
- **Government sites.** `17b-organisations-and-people.md`, rule 86, says "Government sites are also read automatically" (Capability Ladders, line 459). Rules 1, 4 and 5 here say the instance fetches unattended only what member-written standing intent names. Rule 59 here also watches every held policy with no member's act. Neither says how unattended reading of government sites or held policies rests on standing intent.
- **A stale cross-reference.** §6 cites "invariant 7" for the rule that finding nothing is a finding. In the same document that rule is invariant 9, and invariant 7 is the rule against goal-directed collection.

**From the re-architecture, 16 and 17 December 2026:**

- Monitoring, following and the link sweep are placed after the beta. The Investigation rules already distilled rely on them: a quiet investigation may "choose to watch", and "change tracking" brings later-found data to a step and its questions (`08a-investigation.md`, rules 28 and 34). The map does not say how those rules are met in the beta.
- The capture gate decided on 17 December (nothing is used before a scan verdict) applies to what monitoring and sweeps bring in as to any capture. The sources predate it and are silent.

## In the new architecture

- **Packages.** The map places the old `monitoring`, `following` and `link-sweep` modules in `slice/operations`, mode deferred, wave "later": after the beta. It names them, with network notices and the docket, as what is left for after the beta.
- **The feed.** The old `queue` becomes `ui/feed`, a feed core with a producer registry, in wave 7. The four old modules that derived items centrally are dropped: "each slice registers its own feed items". The map does not say where the catalogue of kinds or the three classes live; a registry of producers is all it states.
- **The scheduler.** The map gives `kernel/scheduler`, wave 1: one alarm, consumers register. This construct's clocks are consumers. The split design instead gives each object its own alarm for its own consumers, with the head holding the list of what is due (`SPLIT-DESIGN.md` §4.5). See `14-scheduler-and-operations.md`.
- **Pacing.** The host governor is in `intake/capture`, wave 2.
- **Readers.** The reader of legislative records is a foundation package, `found/readers-civic`, and "comes with following and events", after the beta.
- **Storage scope.** The split design puts the schedule and the members' feed in the head scope, the feed as a read model fed by the change feed. It also makes the observation log, which holds every look, a read model in the head fed by the change feed (§4.5). It does not place monitoring's own state, a sweep's runs or a follow. A sweep's finds are captures, and captures are in the corpus scope. Which scope owns the rest is not decided.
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

