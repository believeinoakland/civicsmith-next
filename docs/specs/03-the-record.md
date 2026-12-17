# The record

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_State_Rules_Consistency_v1_5.md` | The home document. Ratified 20 July 2026 "on the operator's word", and amended in place since, several times by Bob's rulings. Its own banner of 10 August 2026 says the store it describes "is not the store that was built": §1, §2.4 and §2.6 are history; everything from §3 on is shape and rules, which transferred | Whole. The status paragraph was skimmed |
| `BIO_Technical_Architecture_Decisions_v10.md` | A working document with no document-level approval. Its banner: "this is the argument, not the system". "Where a decision below is expressed as a general rule, it is live; where it named a mechanism, the mechanism is in the archive." It defers to the State Rules on the data store | Whole |
| `BIO_Bundle_Skill_Composite_Design_v1_7.md` | No approval by Bob is stated. "Superseded implementation, inherited format": the runtime is retired; the bundle format, the promotion semantics and the check catalogue are what the built system "must continue to satisfy" | Whole |
| `build/requirements/` for `record-grammar`, `record-core`, `promotion` | Each file's own status line: `record-core` and `promotion` "In force: approved by Bob 2026-09-26", with later folds reviewed; `record-grammar` "In force", worded by a design session acting for Bob, not stated as approved by Bob himself | The "Purpose" sections only. A few lines of `record-core` on purge and expunging were read after a search; rules resting on them are marked "by search" |
| Bob's decisions of 16–17 December 2026 | Decided | From `HARVEST-MAP.md` §2 and §6, `SPLIT-DESIGN.md` and `PRINCIPLES.md` |

Not read: the check catalogue itself and all module source; `docs/BIO_DATAPLANE_STATE.md`, which the sources say governs on what exists; the archived retired-runtime texts; the rest of the three requirements files. Where a canon document and the dataplane state disagree about what exists, the canon says the dataplane state is the system. This spec states rules, not what exists.

Only the rules that survived the change of substrate are distilled here. Mechanisms of the retired folder store (the pending-package queue, advisory claims, convergent promotion by racing actors, the chat, client and endpoint surfaces) are left out.

## What it is

The record is the shape everything a group holds is stored in and checked against. Its unit is the bundle: one object with an identity that never changes, a state, typed links to other objects, and a history that is only ever added to. Every change to a bundle goes through one write path, and that path runs a catalogue of mechanical checks and writes nothing if any check fails.

## Why it matters

- The product is the trustworthiness of the record. This construct is where "the record cannot claim more than it supports" becomes something a machine enforces at every write.
- Every other construct stores through it. The canon calls its home document "the most operationally load-bearing document in the corpus".
- A published edition pins bytes by hash. The rules here on immutable identity, append-only history and "a stored digest is of the stored bytes" are what make such a pin worth anything.

## Terms

| Term | Meaning |
|---|---|
| Bundle | The unit of persisted work: one object, its state surface, its record files and its history |
| State surface | The compact part of a bundle a reader can start from: machine-read front matter plus fixed prose sections |
| Front matter | The structured fields at the head of a bundle's state surface. A universal core, then a per-type extension |
| Canonical id | A bundle's immutable identity. The only thing one object may use to point at another |
| Schema stamp | The per-type schema version a bundle declares. A check applies only to bundles whose stamp carries the rule |
| Edge | A typed link from one object to another, with a status: proposed, confirmed or severed |
| Promotion | One write: a new version of a bundle becomes live and the version it replaced is kept in history |
| History | Every earlier version of a bundle, with a manifest of the promotions that produced them. Append-only |
| Base | The version a writer started from, recorded with the write so divergence can be detected |
| Accretive add | A write that only adds (an annotation, a log entry, a state-history entry, a history snapshot). It cannot conflict with another write |
| Cascade | Flagging every object that depends on something that changed, so that each is re-evaluated |
| Invariant | A numbered rule of the record that a mechanical check can decide |
| Check catalogue | The one set of executable checks, each tied to an invariant, an object type and the schema versions it applies to |
| Gate | The running of the applicable checks over what a write would leave, before it is allowed to land. The word is used in other senses elsewhere: the capture gate (02), the visibility gate on search (09), "the gate is at the act" (08), and the record's one evidence gate (Design Requirement 12 in the product brief) |
| Sanctioned repair | One of a closed set of fixes allowed for a given violation |
| Mechanical writer | A writer that is not a member's act: a scheduled or system operation. It may change only its operation's declared fields |
| Substrate locator | An address inside whatever stores the record: a file id, a path, a storage URL |
| Gated deletion | Removal with a recorded reason, the material preserved in history, and a cascade to dependents |
| Purge | Clearing stored rows, of one bundle or of the whole store |
| Expunging | Removing material that may not be held, leaving a tombstone that states the fact and authority of removal and none of the content |

## Rules

**Identity**

1. Every bundle has a canonical id, assigned at creation and immutable for the life of the object, including after retirement.
2. An id is unique within one instance and is never reissued, whether or not the store has since been purged.
3. The whole id is the identity. A part of an id that exists to make it legible (a year, a sequence number, a slug) is a hint, and no invariant is claimed for a hint. "A substrate that can promise uniqueness does not retroactively make that promise part of the identity."
4. A slug is frozen at creation. It is a handle, not a title. Titles live in front matter and may change.
5. An annotation is identified by its creation instant and its author, not by an allocated sequence, so that concurrent annotators cannot collide. A distribution keeps an allocated, readable sequence number.
6. An interrupted creation is completed at the same id, never duplicated.

**Substrate independence**

7. "No substrate locator — a host's file id, a URL, a path — ever appears as a link between objects." All references between objects are canonical ids.
8. A locator of the outside world (a city's URL, a statute citation) appears only inside an information item's source block, where it denotes the outside source itself.
9. Any index from ids to storage locations, and any reverse-edge graph, is derived, regenerable by scan, and never authoritative.
10. A writer that cannot see the storage writes a locator as null and never guesses one. "An invented one is a claim nobody can check."
11. No secret of any kind is ever written into the record. The record is the thing that replicates.

**The bundle**

12. A bundle has a lean state surface and fuller record files. A reader can start from the state surface alone.
13. Structured payloads are JSON; narrative is plain markdown with no escape drift; a rendered artifact is a view. The one fragile format is confined to the front matter, where it is mechanically validated.
14. For every rendered artifact the authoritative content is a machine-readable description held in the bundle. The rendering can be regenerated, and regeneration keeps the same name.
15. Lifecycle state lives in front matter only. A bundle never moves or is renamed because its state changed.
16. Relationships between objects are typed edges, never containment. Containment is only for material that is exclusively owned and has no life of its own: history, derived views, annotations, distribution snapshots.
17. Every list item a person reads carries both a concise label and a fuller description a newcomer can follow.

**Universal front matter**

18. Every bundle carries exactly the core fields, under their canonical names: id; object type; schema stamp; title; current state; prior state; created; last updated; what produced it (mode and capability tier); producing group; edges; state history; count of open annotations; the re-evaluation record; visual descriptions.
19. Field names are canonical and exclusive. A known alias is repaired by the gate and each repair is reported. New writes use canonical names.
20. Every top-level key starts at the first column. A key absorbed into a preceding list is a violation.
21. Prose section headings are literal, case-sensitive constants per type. A paraphrased or invented heading is a violation, not a variant.
22. The producing group is one recorded value per instance, written once, and never a literal in code or a deploy-time value, "because it is in signed bytes". The home document says every document the system creates carries it "whatever a caller wrote", and also that "a caller's own statement of its group is kept as the caller's"; see "Settled and open". A revision keeps the group its creation wrote.
22a. A replayed creation carries the past's bytes verbatim: "historical replay is not authorship".
23. A write that must name its producing group is never given a default. When none is recorded, it is refused by name.
24. Documents already written under a wrong group are not rewritten. Their bytes are signed.

**State**

25. The current state is a legal value for the type. Every recorded transition is a legal edge of that type's state machine. The prior state matches the last transition.
26. State history is append-only. Each entry has the instant, from, to, the author, and one sentence saying why the transition fired. Entries are never changed afterwards.
27. The check catalogue is the authority for each machine's set of edges. Widening an edge is a change to the specification first and to the catalogue second.
28. A legacy document validates against the vocabulary it was written under. A state no longer enterable is kept in a separate legacy set, read when validating bytes and by nothing that decides what the machine may do.
28a. "Concluded" belongs to a project's relationship with an inquiry. Conclusions already written into an inquiry's bytes are read as the concluding relationship's, and ratified bytes are never edited.
29. The information ladder is one-way. Nothing walks an authored state back. "A verification resting on a weaker check than today's is stated, not reverted."
30. Moving a captured item to verified is a named member's authored act, never a system or AI identity. Material taken in by a sweep lands at the lowest state and no higher; a member ratifies it document by document.
31. An object in a retired state is not citable, by any path and for every caller. Only the wording of the refusal may depend on who is asking. A state machine that means something else must name its state differently.
32. Retirement is refused while a live edge cites the item. The citation is withdrawn first, by the path its kind has: a project's edge is severed; a question's leg is withdrawn by an authored new version of its basis.
33. A publisher's withdrawal or change of a document is a separate axis from the group's lifecycle state. It is recorded beside the state, both versions are kept, and the item stays citable.
33a. A published finding cannot be set down. "Ageing is what happens to a finding nobody published"; the publishing relation refuses it by name.
33b. A work product carrying unsettled hunch debt (a connection graded ahead of its evidence) cannot be ratified for publication until it is cleared by re-running its evaluations under the current set. Ordinary bias debt (the cited bias manifest differs from the current set) is disclosed and travels with the work; it blocks no state transition and no ratification.

**Edges**

34. Every relationship between objects is an edge with a kind, a target, a status and a note.
35. The vocabulary of kinds is closed. A new kind needs a revision of the specification, "not an inline invention", and the gate rejects an unknown kind.
36. An edge is written on the object that depends on or points to the target. The reverse direction is derived, never hand-maintained.
37. Every edge's target resolves to an existing object or a preserved retired one.
37a. Required edges exist: an elevated focus has its edge to the project it was elevated into; a distributed work product has a distribution record.
38. Severing an edge discharges support, never connection. A severed leg adds nothing to strength, gates nothing and counts toward no bar; it still receives the re-evaluation obligation when what it named changes. A read never describes a severed leg as resting on its target.

**Cascade**

39. A cascade event is one of: a gated deletion; a change in a source's status; the retraction or re-issue of something published upstream; an annotation addressed with a substantive change. The drafted expunging invariant adds an expunging of cited material; by the home document's own law that draft binds nothing until its check exists.
40. A cascade sets the re-evaluation record on every direct dependent: the flag, the instant it was set, and the event that set it.
41. A cascade goes one hop. Each dependent's own re-evaluation decides whether to go further.
42. The flag is cleared only by a recorded re-evaluation.
43. A flag older than the policy age is a surfaced finding.
44. The removal of cited material is never silent.

**The one write path**

45. Every change to a bundle goes through one write path. Reads are open.
46. A promotion lands whole or not at all. Any refusal rolls the whole act back, so the record holds only what an act that landed wrote. A creation refused after its id was allocated leaves the id counter and ledger unchanged.
47. The document's own bytes are the record's word on what it is.
48. Written files are complete documents, never diffs. Every write refreshes the last-updated instant and adds a log entry.
49. A stored digest is of the stored bytes. The write path computes each inline file's digest and refuses a supplied value that names another; a large file's supplied digest must name its content address. An inline file's stored size is computed, not taken from the caller. A large file's size is not judged at the write; it is checked at ratification.
50. A substantive write carries the base it started from. A write over a base that no longer matches is never silently applied; overlapping divergence is never merged automatically, and a diverged branch is preserved, never discarded.
51. Accretive adds need no base check.
52. A promotion's creation instant is the real UTC instant of the write, never a declared or backdated one.
53. A write that exercises a member's authority names the deciding member as author. A mechanical write names the mechanical writer.
54. A write names the version of the component that produced it.
55. A mechanical write names a registered operation and changes only that operation's declared fields. A mechanical creation lands at the lowest state. The declared field sets are amended only by revising the specification.
56. "A guarantee the store states must be enforced by something the store controls." The producing surface's gate is the first line and never the only one.
57. A constrained endpoint (an operation invoked from outside, such as a scheduled trigger or a call by URL) takes no authoritative input from its caller beyond a selector checked against the record. It executes standing intent the record already holds, and it is idempotent: a replay or a race converges to the same state.
58. Every off-kernel component assumes it may be stopped at any instant, and relies on the order of its writes, never on cleanup at the end. Recovery is the ordinary path run again; nothing needs a repair mode.
59. Absence is information; failure is not permission. A derived index that could not be built fully halts work that creates, and records why.

**The Mechanical Verification Law**

60. "A correct prose contract does not reliably produce conforming output; only a mechanical check run against the written artifact does."
61. Every invariant has an executable check with a stable identity. An invariant with no check binds nothing: it enters the set only together with its check.
62. The applicable checks run against what was written, after every write and before anything is presented or promoted. On failure nothing is delivered.
63. There is one check codebase. Every place that judges runs those exact bytes. "A ported check is a second codebase wearing the first one's name." Divergence between two call sites is itself a defect.
64. The same holds for the divergence classifier: one implementation in the check codebase, called by the gate and by every promoter that classifies; a promoter never carries its own.
65. A check and what it reads are fed identical input wherever it runs.
66. Checks are versioned with schema stamps. An old bundle keeps validating against the version it declares.
67. The catalogue is added to, never rewritten. A schema change adds entries for the new version.
68. Migrating a bundle to a new schema is an explicit, history-preserving rewrite that changes the stamp.
69. A rule may be scoped by declared contract: a bundle that carries a certain register has thereby declared that the register's rules apply to it, and bundles that predate the contract are not judged by it.

**Repair**

70. The checker never free-edits and never offers free-form fixes.
71. Each violation maps to a closed set of sanctioned repairs. A person picks one.
72. A repair is itself a logged write through the one write path, checked like any other.
73. Only deterministic repairs are applied automatically, and each is reported. A finding that needs adjudication is never auto-applied.

**History**

74. History is append-only. Nothing in it is modified or deleted.
75. The write path refuses a history key the bundle already holds, before anything is written. A byte-identical re-send is a no-op.
76. "A wrong sentence already written stays as written; the read corrects it." A stored string is a fact about when it was written. No machine writes an "authored" correction onto a member's bundle.
77. Where two promotions carry the same creation instant, the earlier is the one written first. A caller-chosen key is not a clock.
78. The append-only surfaces are: state history, the session log, review notes, annotations, history, deletion records and distributions. Review notes are a person's words and are kept verbatim, never summarised or reordered.
78a. Distributed copies are immutable. A correction happens upstream and produces a new distribution; the cascade flags known recipients' copies stale.
78b. A grade upgrade in a provenance register is an accretive add: a new entry lands beside the old, never replacing it.
79. An annotation is never edited or deleted. A mistaken one is addressed with a response saying so.
79a. Addressing an annotation records the response (what was done, what changed, or why no change was warranted), when it was addressed and by whom.
79b. Writing an annotation is an accretive add and does not promote the target bundle's state surface. The count of open annotations refreshes on the target's next write or scan.

**Deletion, purge and expunging**

80. The store is accretive. Material is added, not removed.
81. A deletion needs all of: a stated reason in an append-only deletion record; preservation of the material in history; and a cascade to every object that refers to it, directly or through a citation.
82. Expunging is the one sanctioned exception to append-only history. As drafted in the home document, it is a named member's act on one of a closed set of grounds: unlawful to hold; confidential; a court order; a lawful demand of a kind the jurisdiction profile lists; or a recorded decision under the redaction rule's destruction branch, never for a personal fact outside the other grounds. The built operation, by search, accepts four grounds only (unlawful, confidential, court order, lawful demand), has no "recorded decision" ground, and never removes rows from history or the manifest. See "Settled and open".
83. An expunging leaves a tombstone carrying the fact, the instant, the authority, the ground and what was affected, and never the content. A gap in history with no tombstone remains a violation.
84. An expunging reaches live state, future exports and future editions. "Past published editions stand and a later edition states the correction."
85. By search: purge clears only tables their owner has declared; it never clears the id counter, the ledger of issued ids, or a table its owner declared exempt (such as the instance's identity and its settings), and it never removes a tombstone. Nothing read says that a hold stops purge; see "Settled and open".

## How it works

### The id grammar

The home document's grammar is a type prefix, the creation year, a zero-padded sequence and a frozen slug of two to six lower-case words, for four types: information, focus, project and action. The same document later adds record types with prefixes of their own (action plans, standards, conformance findings, consequences, escalations), and the requirements say, by search, that the ids of projects, cases, drafts and some others are opaque and "minted only by the act that creates them". So the grammar in force is wider than the one the home document writes out, and its authority is the grammar package's own vocabulary. This spec does not restate it; see "Settled and open".

### Types and their state machines

| Type | States and edges | Notes |
|---|---|---|
| Information | collected → verified → retired | One-way. Verified is a member's act. Retired means preserved, never deleted. Spec 02 calls the same states held and released |
| Information, source status | unchanged, modified, removed | A second axis kept by change detection. Removed is set after a confirmation window and flagged as possible concealment |
| Focus | surfaced → elevated, deferred or dismissed | Legacy: nothing produces these states now. Deferral and dismissal are reversible; an elevated one must carry its edge to a project; every one, in any disposition, carries a recheck trigger |
| Inquiry | Not written out in the sources read | The live machine. "Concluded" is read for a project's relationship with an inquiry, not for the inquiry. "Published" can no longer be entered; publication is the case relation |
| Project | forming → investigating → matured → closed | The first three are "always computed from the questions the project holds and what it has published, never set by hand". Closed is the owner's recorded act with a reason (resolved, superseded, abandoned), preserved and reversible. A project's title is unique across the instance |
| Work product readiness | absent, draft, internally checked, externally compliant, distributed | Advances only on recorded passing evaluations: internally checked needs passing internal-strictness runs of both evaluations; externally compliant, passing external-strictness runs; distributed, at least one distribution record. A rung shows "not yet evaluated" until the evaluation exists, never inferred |
| Action | planned → active → awaiting response → resolved, or abandoned | Resolved carries one of: complied, denied, escalated, withdrawn, completed. Abandoning needs a reason. Every dated clock entry names the statute, order or commitment the date comes from, and an overdue entry is marked overdue |
| Action plan | open → closed; also paused | Closed and paused only by a member's act with a reason. A plan never closes itself |
| Escalation | Not written out here | Gains "stopped pursuing": a member's act with a reason, never shown as success or as ended |
| Annotation | pending → addressed | Held inside its target bundle. Addressing records what was done or why nothing changed |
| Edge status | proposed, confirmed, severed | |

Two machines carry a retired state today: information and bias. The bias machine is not described in these sources.

Only a concluded finding may be a member of a case. That rule used to ride on a state edge; it is now an explicit refusal in the publishing act. Publishing appends no state transition, because it moves no state.

### The relationship vocabulary

| Kind | Meaning |
|---|---|
| cites | The citing object depends on the target as evidence |
| corroborates | The target independently supports the citing object; neither derives from the other |
| relates to | An edge in the graph of focuses |
| elevated into | A focus to the project it was elevated into |
| initiates | A project to an action |
| derived from | A successor, or a reopened lineage |
| supersedes | The source replaces the target |
| action basis | An action to the inquiry, determination or information it rests on or advances |
| responds to | A reply to the action it answers |
| references | A finding of non-response to the action |
| arose from | A matter or project to the response it arose from; read both ways |
| cures | A later act to the determination it cures |

### The invariant set

| No. | Invariant | What must hold | Standing |
|---|---|---|---|
| 1 | Canonical identity | Ids match the grammar, are unique, and never change | In force |
| 2 | Front matter contract | Core fields present under canonical names; a known schema stamp | In force |
| 3 | Heading contract | Exactly the required prose sections for the type | In force |
| 4 | State legality | Legal state, legal transitions, prior state consistent | In force |
| 5 | Append-only surfaces | The surfaces in rule 78 are only added to | In force |
| 6 | Reference integrity | Targets resolve; kinds are in the vocabulary; no storage locators; required edges exist | In force |
| 7 | Accretive discipline | No removal outside gated deletion; every deletion record complete | In force |
| 8 | Source-grounding | Every load-bearing claim of a checked work product has a citation entry that resolves to an information object, its archived capture, its hash and an as-of date; every verified item has a capture and a matching hash | In force |
| 9 | Evaluation gates | Readiness advances only on the recorded evaluations it requires; incoming work is evaluated locally before it is cited | In force; see "Settled and open" on trust |
| 10 | Cascade hygiene | Rules 40 to 43 | In force |
| 11 | Clock discipline | Every clock entry has a basis and a valid date; overdue is marked | In force |
| 12 | History coherence | The manifest is sequenced and complete, every snapshot it names exists, and no half-finished write is left | In force |
| 13 | Write completeness | Rule 48 | In force |
| 14 | Format hygiene | Clean markdown, legal file names, parsing JSON, visuals matching their descriptions | In force |
| 15 | Recheck coverage | Every focus carries a recheck trigger; time-bound ones are dated | Stated over the legacy focus type |
| 16 | Queue integrity | Every queued package well-formed, hashed, gated and consumed | History: stated over the retired queue |
| 17 | Base coherence | Every substantive write records its base; no promotion over a mismatched base without a recorded resolution; diverged branches kept | The rule is in force; it is stated over the retired manifests |
| 18 | Release authority | Rule 30, and a well-formed provenance register | In force, staged: the source still words "member" as "any named identity outside the closed system-and-AI set" |
| 19 | Expunge integrity | Rules 82 to 84 | Drafted in the home document with no check, so by its own law not binding there. By search, the operation has since been built; see "Settled and open" |
| 20 | Mechanical-writer conformance | Rule 55 | In force. Its audit is recorded as not yet keeping the tie rule of rule 77 |

One reserved slot is recorded and deliberately not entered: that a verified item requires a capture of at least the middle grade.

### Violation to repair

Each row is the closed set a person chooses from.

| Violation | Sanctioned repairs |
|---|---|
| Identity mismatch or malformed id | Restore the name from the id, or the id from the name if history confirms it |
| Duplicate annotation id (same second, same author) | Move the later record's timestamp on by one second, logged |
| Alias or mis-indented key | Rename; re-indent. Automatic, always reported |
| Missing or paraphrased heading | Insert the heading empty; rename keeping the body |
| Illegal state or unrecorded transition | Append a corrective entry restoring the last legal state; or legalise through the missing transition with a person's sentence |
| Changed append-only surface | Restore from history and re-append; if history lacks the original, record a tamper finding. Never repaired silently |
| Dangling edge | Restore the target; re-point to its successor; sever with a reason |
| Unknown edge kind | Map to the nearest kind; sever with a reason |
| Untracked removal | Restore; or convert to a gated deletion with reason, preservation and cascade |
| Claim without citation keys | Supply keys; demote to commentary; move to open questions |
| Capture hash mismatch | Re-capture, keep both, mark the source modified and cascade; or mark corrupt and restore from a mirror |
| Readiness ahead of evaluations | Run the evaluation; demote to the highest rung earned |
| Incoming work product cited without a local evaluation | Run the evaluation now; or sever the citation until it is evaluated |
| Stale re-evaluation flag | Perform and record the re-evaluation; or record an explicit acceptance of the risk, which then shows in trust signals |
| Clock entry without basis, or past due unmarked | Supply the basis; mark overdue; mark waived with a reason |
| Gap in history | Rebuild the entry from surviving files; or record a history-loss finding and snapshot the current state |
| Half-finished write | Run the write again. Deterministic and always safe |
| Partial write or missing log entry | Complete it; append the entry naming the gap |
| Format fault | Normalise; rename and update references; restore from history |
| Divergent base, disjoint files | Apply in sequence with both bases recorded |
| Divergent base, overlapping | Rebase by re-evaluating both; supersede, a person choosing one and the other kept; apply as disjoint if the overlap was illusory |
| Release by a system or AI identity; swept item above the lowest state | A named member re-makes the decision under their own identity; or the item returns to the lowest state pending ratification |
| Malformed provenance register | Re-produce it from the capture record. "A register is never hand-patched into plausibility" |
| Mechanical write outside its fields, or unnamed operation | Revert; or make the change as a member's write. Remove the mechanical marker if it was hand-authored |

The source states one limit of its own: the test that every repair can actually be reached checks a repair's destination state only where the repair names one.

### The check catalogue

The catalogue is declarative: each check names its identity, its invariant, the object types and the schema versions it applies to. The predicates take their file access as an input, so the same code runs wherever it is called. Its families follow the invariants:

| Family | Guards |
|---|---|
| Identity and format | Ids, file names, parsing, markdown hygiene, and a restricted front-matter parser that specifically detects a buried top-level key |
| Contract | Core fields, aliases, schema stamps, headings |
| State | Legal states and edges per type, including legacy sets |
| Append-only | The surfaces of rule 78, by comparing against history |
| References | Resolution, vocabulary, required edges, the absence of storage locators. Needs sight of the whole store |
| Grounding and evaluation | Citation entries, capture hashes, readiness against recorded evaluations |
| Cascade and clocks | Flags set, flags aged, clock bases and overdue marks |
| History and coherence | Manifest sequence, snapshot accounting, residue of unfinished writes, base records |
| Release authority and register integrity | Who made a release; the provenance register's shape; one capture hash appearing in two entries (a missed corroboration, folded into the earliest); crucial material with no co-attestation (a warning); the grammar of gathering requests |
| Mechanical writers | Field-set, body and envelope confinement, read from history after the fact |

The sources mention later families only in passing: digests and sizes at the write, the producing group, history keys, opaque ids, table declarations. The current catalogue is in code and was not read.

The gate runs the catalogue over a bundle at promotion and over a case document at ratification. The Technical Architecture runs it store-side for writes that are not mechanical, while mechanically authored writes are gated by their writer, which runs the same check set; the producing surface's own gate remains the first line.

### Limits the canon states

- A claim about bytes that exist nowhere can sit in the working record until publication or an audit, because the write path does not ask whether a large file's bytes exist under the address named. Settled by decision as a stated limitation.
- A project's citations are bounded cumulatively by the size limit on its state surface, about twelve thousand edges, and refused before anything is written. Settled by decision as a stated limitation.
- History rows overwritten before the append-only rule was enforced at the write are not recoverable and are not reconstructed. A census counts them.
- A confirmed edge onto a retired item that predates rule 32 survives and is not swept.

## Who does what

| | Does |
|---|---|
| A member | Authors every transition that binds: verifying, retiring, closing, severing, expunging. Picks a repair from the sanctioned set. Adjudicates overlapping divergence. Who may make a gated deletion is not stated in the canon read |
| A mechanical writer | Changes only its operation's declared fields; creates only at the lowest state |
| The system | Runs the gate at promotion and ratification and refuses whole; computes digests and sizes; stamps the group; keeps history; sets cascade flags; derives reverse edges and indexes; applies only deterministic repairs and reports each |

## Settled and open

**Settled:** identity and substrate independence; the accretive store; the front matter contract; the closed vocabulary; the cascade; the one write path and whole-or-nothing promotion; append-only history enforced at the write; the Mechanical Verification Law; constrained repair; the one-way information ladder; that a retired object is not citable; that severance discharges support and not connection; the producing group as one value per instance.

The producing group's mechanism (where the value comes from at first boot, and refusing a write when none is recorded) was decided by a design session at integration on 21 September 2026, not ruled by Bob. Bob's own ruling of that day covers only stores that predate the group value: no migration is owed: "everything captured so far is for testing purposes only", and at the first real release the record "will be thrown out (or at least not copied over to the instance running a real release)".

**Open, as the canon records it:**

- Cross-instance addressing. An id is unique within one instance, so two instances' ids collide and nothing addressed by id survives leaving. No shape is chosen. The canon notes that citation by content hash is the candidate its doctrine leans to.
- What a document signed under a wrong producing group can become; and what "group" means for a document that came from another group.
- Whether a work product is re-focused automatically or only flagged when what it cites changes, and how deep re-evaluation runs through chains of work products.
- The release-authority rule is to tighten from "any named identity outside the system-and-AI set" to an authenticated member. The source says this changes "the invariant's evidence, never its meaning".
- The inquiry and bias state machines are not written out in the home document; the body text of its state-machine section is unrevised after the amendments.
- *Purge and holds.* Spec 16 rule 124 says nothing named in a litigation hold is purged. The purge rules here (rule 85) do not mention holds, and nothing read in this construct's sources makes purge consult a hold. Whether purge must refuse held material, and where that refusal lives, is open.
- *What a hunch is and what grade it carries.* Rule 33b's hunch debt is "a connection graded ahead of its evidence". The specs use "hunch" in two senses (a member's declared assertion, spec 07; a machine proposal the record cannot ground, specs 04 and 06), and what grade a hunch carries is not settled across the specs.
- *The axes of strength.* The model of strength's axes differs across specs (a pair, three axes, a derivation cap, two-axis grades for dimension facts) and is an open question for Bob. This spec touches strength only in rules 33b and 38.
- *Constrained endpoints and every operation.* Rule 57 is stated for constrained endpoints. The Technical Architecture also says the endpoint criteria are "the plane's own boundary today — the criteria below are what an operation must satisfy to exist at all, whatever runs it". Read literally, that would bind a member's own authored writes, which do carry content. How wide the rule runs is not settled.
- *The catalogue "never rewritten".* Rule 67 says the catalogue is added to, never rewritten. The `promotion` requirements' status records catalogue rows changed, moved and one departed between versions ("37 changed, 21 arrived, 1 departed"). Whether that is a rewrite in rule 67's sense is not stated.

**Where the sources disagree:**

- *Expunging.* The home document drafts it as removing content "from live state and from history", and says that until its check exists "it binds nothing and the append-only law stands whole". The `record-core` requirements, by search, describe a built operation that removes rows only from tables declared for it and "never from history or manifest". Whether expunging reaches history is therefore not settled by what I read.
- *Grounds for expunging.* The home document's draft lists five grounds, including a recorded decision under the redaction rule's destruction branch; the built operation, by search, accepts four (unlawful, confidential, court order, lawful demand). Spec 17b agrees with the four. Spec 02 (rules 5 and 128) and the product brief allow expunging only for material that may not lawfully be held, and send lawful but confidential material to redaction. Which set of grounds holds is open.
- *Purge.* The home document has no purge: its only removal is gated deletion, which preserves. The `record-core` requirements, by search, call purge "the only sanctioned removal" from history. In what I read, the canon is silent on when purge is allowed and by whom.
- *The producing group and a caller's statement.* The home document's amendment says every document the system creates carries the instance's group "whatever a caller wrote", and two paragraphs later that "a caller's own statement of its group is kept as the caller's, exactly as before". Which governs a caller who names a different group is not settled.
- *Advisory claims.* This spec leaves self-expiring claims out as a retired mechanism. The Technical Architecture still decides them (§10.7, §10.8), under its banner that a named mechanism is in the archive, and spec 14 (rules 27 and 34) keeps them as live rules.
- *Call sites.* The Technical Architecture says "one check codebase, two call sites"; the home document says three. Both name the retired runtime's call sites. The rule (one codebase wherever judging happens) is common to both.
- *Trust in incoming work.* The Technical Architecture and invariant 9 say trust is never inherited and incoming work is stored as an information object and evaluated locally before any citation. The Technical Architecture's own header says this is revised elsewhere, to "accepted so long as it is disclosed in the provenance chain", in a document I did not read.
- *The id grammar.* See "The id grammar" above: the written grammar covers four types and the record now holds more, some with opaque ids.
- *Version stamps.* The home document's header says v1.5 and its footer v1.3; the Bundle Skill design's header says v1.7 and its footer v1.6.

**Where the canon and the decisions of 16–17 December 2026 differ:**

- *Incoming cases.* The canon here stores an incoming work product as an information object. The December decisions, restating the Publication document, import a case into a new read-only project and confirm each finding by recreating it. Which storage form holds is for the publication spec; this spec flags that the home document's text is the older one.
- *"Commentary or narrative" in a work product.* The home document's firewall lets a work product carry non-factual passages if each is "explicitly labeled commentary or narrative". Bob's ruling of 17 December is that a case carries no narrative, and that the declared bias appears only as a disclosure. The home document's wording predates that.
- *The closed vocabulary and registration.* The canon closes the vocabulary of edge kinds and requires a revision of the specification for a new one. The harvest map has each owner of a relationship kind register it with `kernel/dimension`, so that "a dimension is added by writing a package", with "no kernel or traversal change". Whether registration replaces the closed list, or the closed list is the set of registrations a release ships, is not decided.
- *"Focus".* Here a focus is a legacy record type. Bob's decision of 17 December is that "a project is a focus on the record". The same word names two different things.

**Changed by the re-architecture, 17 December 2026.** The record is split into five storage scopes (head, corpus, meaning, project, published), and "no transaction spans two scopes". The write path becomes a commit in the scope that owns the record, with an outbox row in the same transaction, followed by idempotent projections to other scopes. Bob favours this ("I tend to favor"). The applications in the table below are this spec's writer's reading of what that change does to each canon rule, not statements in the split design or the map:

| Canon rule | What changes |
|---|---|
| Rule 46: a promotion is one transaction; a refusal rolls back everything, including the id allocation | Holds within the owning scope only. The id ledger is in the head and an id is minted before the commit that uses it, so a refused commit in another scope cannot roll the mint back. Ids are still never reissued (rule 2), so the effect is an unused id |
| Rule 32: retirement is refused while a live edge cites the item; rule 31: a retired object is not citable at any path | The item and the edges that cite it may be in different scopes. The check reads the other scope before the commit and "records what it relied on". It is no longer atomic with the write, and a re-evaluation fires if what it relied on changes |
| Rules 39 to 44 and invariant 10: every cascade event has set the flag on all direct dependents | Dependents in another scope are flagged by a projection, at least once and idempotently. Between commit and projection the invariant does not hold as worded. The Technical Architecture's ordering, "cascade before change", is reversed: the change commits first, and the outbox row committed with it is what keeps the cascade from being lost |
| Rule 36: reverse edges are derived by an index | Unchanged in principle. Across scopes the derived index is a read model fed by the change feed, "never a join" |
| Rule 37: every edge target resolves | A target in another scope is resolved through the owning package's contract, by id |
| Purge and expunging as one transaction | Across scopes each becomes "a recorded sequence that each scope acknowledges, and is not complete until all have". The split design says expunging "needs this to be provable" |
| The gate: today one transaction in which many modules run checks and projections | Checks are registered per scope. A check that reads across scopes declares what it relies on |

At service level 1 all five scopes share one object and a commit and its projections may still run in one transaction; "the contract simply does not promise it".

Left untouched, in this spec's writer's reading: the id rules (ids "are unique across the record, encode no project, and are never reissued", which the split design says "is already right"); substrate independence, which the split design adopts as its own rule for references across scopes; append-only history; the front matter contract; the state machines; the closed vocabulary's content; the Mechanical Verification Law; constrained repair; the digest rule; the group value.

**Open, from the re-architecture:**

- Whether any write must stay atomic across scopes. The split design believes publication does not need it, "because an edition pins what it rests on by hash". Not settled.
- Which of the most-read record tables (the list of bundles, files) are exposed to other packages and which are reached through read functions. Decided as the work reaches each.
- The canon's uniqueness of a project's title across the instance, and the one-value group record, need a home that every scope can rely on. The split design's head is the natural reading; the map does not say so.
- The citation limit on a project's state surface (above) comes from a project bundle holding its citations. Whether it survives "a project is a focus on the record, not a container for part of it" is not addressed.

## In the new architecture

- **Packages, all kernel tier, wave 1:**
  - `kernel/grammar`: ids, canonical JSON, front matter, the one hash. From `record-grammar`. The map says to narrow it before anything builds on it.
  - `kernel/store`: the database handle, migrations, transactions, id allocation, leases, history and purge. From `record-core`. It gives each package a handle that sees only its own tables, by scope; a package "cannot tell whether two scopes share an object".
  - `kernel/record`: the bundle, the one write path, the check gate with a registration seam so that slices contribute checks without the kernel importing them, and a change feed. From `promotion`. It "promises a commit and an outbox, not a product-wide transaction".
  - `kernel/dimension`: where relationship kinds are registered. From `connection-grammar`.
- **Tables are private to a package by default** (Bob, 17 December). An exposure is declared in the owner's contract. That an exposed table is read-only to others is a proposal in the harvest map ("I would let"); that a table is exposed only within its scope is a proposal in the split design.
- **Storage scopes.** The id ledger and the list of bundles with their type, project and state are in the head, which also says which scope an id lives in. Held files and history are in the corpus. Signed editions are in published. Where each record type's bundles live follows the type: captures in the corpus, dimensions, questions and findings in meaning, a project's own thinking in its project scope.
- **Not placed by the map:** the violation-to-repair map and the checker's scan across a whole store; the cascade as a named mechanism (the split design speaks only of re-evaluation); expunging's tombstones.

## In the old code

- **Modules:** `record-grammar` (the shared grammar: ids and types, the restricted front-matter parser, canonical JSON, actor identity, the grade vocabulary, the one hash), `record-core` (storage: id allocation, leases, append-only history and manifest, purge) and `promotion` (the one write path, and the gate over a bundle or a case document). The check catalogue is a separate file the gate runs and holds no second copy of. `connection-grammar` registers relationship kinds.
- **Built, by the canon's own account:** the gate at promotion, over a bundle, and at ratification, over a case document; append-only history enforced at the write; digest, and an inline file's size, computed at the write; whole rollback on refusal; the retired-not-citable rule at every path; the group value; the severed-leg read; purge through per-module table declarations and, by search, expunging with tombstones.
- **Stated as not built or not closed:** the reachability check's limit on repairs; the mechanical-writer audit's ordering on a tie; a guard at the write on whether a large file's bytes exist.
- **Gone:** the folder layout, the pending-package queue, advisory claims and presence markers, promotion by racing actors, and the three delivery surfaces.
- The harvest map measures the coupling: the list of bundles is read directly by 66 other modules and the files table by 18. The split design adds that today's promotion is one transaction in which 28 modules run checks and projections.

No module source was read for this spec.

## Sources

- `docs/architecture/BIO_State_Rules_Consistency_v1_5.md`, whole: §0–§10, the cross-reference on declared bias, and the amendments on `concluded`, `published`, the producing group and the Action layer.
- `docs/architecture/BIO_Technical_Architecture_Decisions_v10.md`, whole; chiefly §2, §3, §4, §5, §6 (annotations), §7.2, §7.4, §8.4, §10.2, §10.4, §10.5, §10.7–§10.11, §12.
- `docs/architecture/BIO_Bundle_Skill_Composite_Design_v1_7.md`, whole; chiefly §1, §5, §8, §9, §10.
- `build/requirements/record-grammar.md`, `record-core.md`, `promotion.md`: "Purpose" and status lines; and in `record-core.md` the requirements on purge and expunging (R21–R24, R29, R79), by search.
- `build/modules.json`, for the three modules' entries.
- `docs/harvest/HARVEST-MAP.md` §2, §4 and §6, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16–17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | Gave the three requirements files' statuses: `record-core` and `promotion` approved by Bob 26 September 2026; `record-grammar` worded by a design session, not stated as Bob's approval | Each file's Status line, line 3 |
| Terms, Gate; state table, Information; Settled and open, "Focus" | Noted other senses of "gate", spec 02's held/released for the same states, and the two senses of "focus" | Reading notes; cross-cutting matter 11 |
| Rule 5 | Timestamp-and-author identity is for annotations only; distributions keep an allocated number (was "an accretive record") | State Rules §1.2, lines 304-316 |
| Rule 8 | Outside-world locators appear only inside an information item's source block | State Rules §5.3, lines 1080-1083 |
| Rule 22, new 22a; Settled and open | Stated the canon's own contradiction (stamped "whatever a caller wrote" vs "a caller's own statement ... is kept"); added replay verbatim; attributed the mechanism to a design session, Bob's ruling to no-migration only | State Rules, group amendment, lines 1785-1817 |
| New 28a | Conclusions in an inquiry's bytes are read as the project relationship's | State Rules, `concluded` amendment, lines 1716-1722 |
| New 33a | A published finding cannot be set down | State Rules, `published` amendment, lines 1766-1771 |
| New 33b; Settled and open | Hunch debt blocks ratification; ordinary bias debt is disclosed and blocks nothing; hunch senses and grade stated as open | State Rules, declared-bias cross-reference and correction, lines 1693-1713; cross-cutting matter 2 |
| New 37a | Required edges | State Rules I-6, lines 1207-1211 |
| Rule 39 | Expunging as a cascade event is drafted only | State Rules I-19, lines 1291-1315; §5.4, lines 1090-1093 |
| Rule 49; old-code bullet | Size computed for inline files only; a large file's digest must name its address; its size is checked at ratification | State Rules header, §8 notes, lines 18 and 23 |
| Rule 57; Settled and open | Scoped to constrained endpoints; the canon's wider sentence flagged | Technical Architecture §10.4, lines 1151-1196 |
| Rule 58 | "Off-kernel component" | Technical Architecture §10.7, line 1473 |
| Rule 64 | The divergence classifier, not "anything that classifies" | State Rules §5.5, lines 1155-1157; Bundle Skill design, lines 706-712 |
| Settled and open | Rule 67 meets the promotion requirements' record of rows changed and departed | `promotion.md` Status line |
| New 78a, 78b | Distributed copies immutable, correction upstream; register grade upgrades accretive | State Rules §4.5, lines 980-984; §4.1, lines 775-777 |
| New 79a, 79b | What addressing records; an annotation does not promote its target | State Rules §4.6, lines 1010-1019 |
| Rule 82; Settled and open | Stated the five grounds as drafted; the built operation's four and its "never from history"; the disagreement with spec 02 and the product brief | State Rules I-19; `record-core.md` R29, R79; cross-cutting matter 4 |
| Rule 85; Settled and open | Purge spares tables declared exempt; litigation-hold gap with spec 16 rule 124 stated | `record-core.md` R23; spec 16 rule 124 |
| State table, readiness; repair table | Added the readiness rungs' requirements; repair rows for a duplicate annotation id and an uncited-incoming-work violation | State Rules §4.3, lines 867-871; §7, lines 1367-1370 and 1440-1444 |
| How it works, the check catalogue; Who does what; old code | The gate runs at promotion and ratification, store-side for writes that are not mechanical (was "on every write") | Technical Architecture §10.11, lines 1559-1582 |
| Who does what | Who may make a gated deletion is not stated (was "a member") | State Rules §2.5, lines 480-495 |
| Settled and open | Purge silence hedged "in what I read"; advisory-claims disagreement with spec 14; axes of strength open | Reading notes; Technical Architecture §10.7-§10.8; cross-cutting matter 3 |
| Changed by the re-architecture; In the new architecture | Table applications and "Left untouched" marked as the writer's reading; read-only and within-a-scope exposure marked as proposals | `HARVEST-MAP.md` §4 exposure section ("I would let"); `SPLIT-DESIGN.md` line 76 |
| Omitted rules not added | Readiness rungs were added to the state table, not as a rule; "replay verbatim" was folded into 22a. All other listed omissions were added | Ten-rule limit; the table already held the ladder |
