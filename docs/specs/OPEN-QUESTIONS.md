# Open questions for Bob

Rewritten 17 December 2026, after the specs were read whole by one reader, verified rule by rule against their sources by independent verifiers, filled from the three branches the first clone lacked, and corrected. The earlier version was drawn from the writers' own reports. A question is kept here only if it survived that reading and verification; new ones are added where they surfaced. The working record is in `verification/`.

Part 1 holds the questions that cut across specs and shape the kernel contracts. Part 2 lists the rest by spec. Each spec states its points in full under "Settled and open", with the sources' words and locations.

Nothing here is decided. Where I give a view it is marked *My view*, and it is mine, not a finding.

## Part 1. Questions that shape the contracts

### 1. Design Requirement 12 and every rule that lets a person approve, or a check refuse

Bob approved the new wording on 17 December: "No tool, and no person, has authority to approve or reject a member's work or to gate who takes part. The one gate is the record's own." The verification found many rules, most ruled by Bob before that date, that meet it:

| Rule | Where |
|---|---|
| A group may require named members to approve before a case is signed (off by default) | 08a rule 57, 13 rule 55 |
| Owners may require a second member's approval for named acts | 16 rule 53 |
| A template version approved by someone other than its sole author, reviewed by a professional; a jurisdiction rule confirmed by a second member, a professional at tiers 2-3, never its drafter | 16 rules 97, 98, 100, 102 |
| Joint approval across groups | 16 rule 189 |
| Review of bias statements at ratification; adoption of a group lens by administrators only | 07 rules 38, 48, 53, 55 |
| An administrator may resolve another member's To-do | 12 (queue requirement, Bob-approved) |
| Administrators control invitations and capabilities; owners control who joins a project | 01 |
| The assistant's Gate 1 decides which AI a group may use; its answer bank is private, so it is not "open to inspection" | 11; `verification/BRANCH-lane-ai-design.md` |
| Machine refusals of a member's act: an escalation step whose trigger is not met, a breach override without stated grounds, a counterparty check at stage 7 | 16 |

And in the other direction: the breach override and "send anyway" for a contradicted sentence (16) let a member's act pass the record's own gate.

**The question:** which of these survive the new wording, and in what form? Three readings are possible: an approval a group switches on for itself is a group's own rule, not a gate over a member; a refusal for a missing precondition is the record's mechanical gate, not judgment; or the rules go.

*My view:* the new wording is aimed at gatekeepers who judge worth. A refusal that says "the trigger is not met" or "no grounds stated" is the record checking itself and fits. Approval by named persons, and a professional credential that decides who may confirm, do not fit, even when a group opts in. The override is the hardest case and is yours alone.

### 2. The model of grade and strength

Bob decided that nobody sets a grade. The specs disagree on what is computed:

- **Axes of strength.** A pair (capture, connection) in the product brief, `PRINCIPLES.md`, spec 12 and Case Making R2. Three (capture, connection, testimony) in spec 08, from the requirements only. Spec 17f puts testimony at the lowest grade of the capture axis.
- **Grades of dimension facts.** Each event relation and each organisational line has two grades, the assertion's and its ends' (`events.md` R17; Ladders line 141 gives connections the same pair). Money has its own two (reading, parties). Spec 06 grades a connection with one letter, the weaker end's. No spec says how a dimension's two grades feed a leg's strength.
- **The bar.** A pair, "a letter per axis, or none" (Bob, 1 October). Called "a declaration, not a gate", yet it refuses an outward act at pre-flight and decides which findings may be load-bearing. The Investigation document says "the bar gates publication". The System Design attaches a standard of proof to the production, against Bob's ruling of 10 August that the bar belongs to the project. Who sets it: an owner (13) or a member (08).
- **A hunch's grade.** Bob's definition: "a suspicion AUTHORED with no captured basis", debt cleared before publication. A machine proposal the record cannot ground is "held at the hunch's grade". What that grade is (D, below D, none) is stated nowhere. Spec 08 calls a hunch "never a leg" and also speaks of a leg whose grade rests on a hunch.
- **D.** "D rests on a person's word" (12) against attestation, a person's word on fidelity, raising text to B (04, 05: "the ceiling for an earned act").

Settled by the verification, and corrected: a machine-proposed connection is A, B or C as the record earns it, never D; a machine-proposed reading is never A (Content Framework §14.4). `PRINCIPLES.md` §3.4 and specs 04, 06 and 11 said "never the top grade" and are corrected.

**The questions:** two axes or three? Does a dimension fact's two-part grade reduce to one letter for a leg, and how? Is the bar a gate on publishing load-bearing findings, and who sets it? What is a hunch's grade?

*My view:* two axes, with testimony as a capture kind whose grade is fixed at D on the capture axis, matches Case Making and keeps "a pair, never a scalar". For dimension facts, the weaker of the two grades feeding the connection axis is the canon's own pattern for entities; I would propose it and have you confirm.

### 3. Does a member ever write a letter?

Kept from the first version. The canon still has members writing a letter under a computed ceiling: on a leg, on a hunch ("stated confidence… not counted"), on an identity claim, on a received capture, on a calibration. New from the verification: in spec 13, a member's chosen attribution level "sets the weight of the member's testimony". Closed by it: a firsthand observation is D, "asserted on the member's stated basis… recorded as testimony" (Content Framework Part I §8.1).

**The question:** is a member's letter removed everywhere, or kept only as a lowering, never a raising?

*My view, unchanged:* kept as a lowering only. The attribution level in 13 is the case to look at: choosing to be named should not raise a grade; it may decide whether testimony counts at all.

### 4. What a confidential project hides, and what "a project is a focus" changes

Bob decided the record is global and confidentiality is a project's or a source's choice until publication. The verification adds:

- The canon's line is that evidence stays shared: "the evidence corpus, which stays shared" (Membership §7.14); "a hidden project's run output is the project's thinking" (Membership §7.9, decided by a design session under delegation, not in Bob's words). Spec 17e rule 121 answers a policy captured from confidential material as absent to others, and 17a fences hidden-project rows. `SPLIT-DESIGN.md` hides what a confidential project files.
- Spec 09: a member's own searches are never logged (rule 40); the split design records widening beyond a project's focus.
- Several rules assume a project owns things: "the document's project" routes tasks (01, 14); determinations, escalations and plans live in a project, opening an escalation needs project membership, reads are scoped by project sight, a counsel matter is a project (16); money trails hold a project id (17c).

**The questions:** default visibility; does a hidden project hide its evidence or only its thinking; does publication open the thinking; and, for each project-owned thing above, is it group-scoped on the global record, and what replaces project membership and project sight?

*My view:* evidence always shared, thinking hidden; 17e rule 121 should follow the canon's line unless you want a specific exception for policy documents. For the action constructs, group scope with the project as the working focus.

### 5. The bias statement in a published case

Bob settled that the lens is printed as a disclosure and nothing rests on it. Still open: may a statement license an inference, or only tighten? May framing marked under a printed statement stay in a case's text (08a rule 53), given that a case carries no narrative? Spec 07 adds: who makes a question's own conclusion (one with no project), under which lens, and who owes its bias debt.

### 6. File safety and the hold

Kept. `PRINCIPLES.md` §5.1 said members have the last word on releasing a hold; corrected: a hold found by the built-in scanner alone may be released by a second engine's clean check (Interaction Constructs lines 938-940). The harvest map's file-safety row says "nothing enters the record unscanned", against its own §2 (capture unconditional, use gated).

**The questions:** is "scanned, nothing found" the only releasing verdict? Who releases in a group of one? May a second engine release with no member? Does the gate cover profiling and digests?

### 7. Grounds for expunging

The product brief and spec 02 allow only material that may not lawfully be held; lawful but confidential material goes to redaction. The built record (`record-core` R79) and specs 03 and 17b allow four: unlawful, confidential, court order, lawful demand; the draft has five. Who may expunge is left to the calling module. Court-ordered removal is built (docket, publication). Spec 16's litigation hold stops purge; the record's purge rules do not mention holds.

**The question:** one ground or four, and does a litigation hold bind purge?

### 8. What the beta needs that the map places after it

Kept, and longer:

| Placed after the beta | Needed by |
|---|---|
| Monitoring, following, link sweep | "Choose to watch" in investigation; clocks and triggers in action |
| Tasks, and the queue's producers | A capture with undetermined authority makes a task; the feed's To do items |
| Steps and the investigation module (milestones, status reports, intake interview) | Investigation (08a), and the AI answer for the beta includes the intake interview |
| Wizards | Setup, welcome, the publication ceremony |
| The docket, case check, withdrawal, review | Action depends on both; import re-evaluates on withdrawal |
| Calibration of reading engines | Every scanned-text grade is undetermined without it |
| Local calendars, source disclosure history, the stewards' service | Deadlines; confidential sources in a case; a public release |

New: is analysis a dimension? The product brief lists it; Bob's wording of 17 December names time, money, organisations, ties and the four norms "and the like". If it is not, "every dimension before the beta" does not place it. And `found/calc`, which supplies exact decimals, is placed after money.

*My view, unchanged:* the beta is close to the whole product. Saying so plainly is better than a beta that promises what it cannot do.

### 9. An action rests on a case, or on the record?

Kept. The verification adds a sharper form: what a determination rests on. The Ladders and the escalation requirement's stage 1 say "published findings"; the conformance purpose's later sentence and spec 16 give three kinds (published; checked and held unsigned, a state spec 13 does not define; accepted from another group).

### 10. Where do contracts, budgets, regulators and obligations belong among the norms?

Kept as it was. Added: the money dimension bars the word "obligation" while 17d is named obligations; Bob's two definitions (norm, dimension) appear in the harvest map only in the map author's paraphrase; please confirm your wording.

### 11. Which writes stay atomic once the record is split?

Kept as it was, with the litigation hold (question 7) added.

### 12. Administrators' powers

Spec 01 says administrators hold custodial powers over membership "and only those". Bob's own rulings give them more: widening a group's wizard script and granting translation per language (Interaction Constructs lines 602-606, 827-830). Specs 07, 12 and 17f add adopting the group's lens and its locks, resolving a member's To-do, recording a pattern's false-alarm rate. The canon also calls administrator status "irrevocable" (§4.4, §4.6, §5) and allows removal by majority (§4.7).

**The question:** is "and only those" wrong, or are the further powers to go?

*My view:* "only those" is the overstatement; your own rulings widen it. The list should be closed and named in one place, and checked against question 1.

### 13. Words used in two senses

Three need your decision; the rest the specs now flag.

- **Cover.** In 01 (and Content Framework §8.4) an administrator-only distinguishing label, never with content. In 04 and 13, an attribution level for a published case ("to the member's cover").
- **Manager of a project.** Used in 01, 07, 13, 14; defined nowhere in the specs. The old decisions record a default: "MANAGER IS THE EXISTING PROJECT OWNER ROLE, no third role minted" (`DECISIONS.md` lines 230-231), which supports 13 (publisher is a manager, by default the owner) over 08's older "an owner".
- **Finding.** A concluded inquiry (08), and a "Noticed" queue item, "internally a finding" (10, 12).

Flagged, not asking for a decision unless you want one: hunch, lead, observation, axis, gate, level, acknowledgement, attestation, confirmation, release, held/collected, ratify, focus, claim.

### 14. Unattended reading

Spec 10: unattended fetching comes only from a member-written standing intent. Spec 17b rule 86 (Ladders line 459): "Government sites are also read automatically"; spec 10 rule 59 watches every held policy with no member's act. Intake §9 says unattended captures are always collected; §4 says a named request may enter at the state its verification earns.

### 15. The assistant after the AI design's later posts

The design on `lane/ai-design` was never adopted: READY drafts, "not a ruling". What it changes:

- **Bob's own words on main supersede two lines the specs relied on:** failover between accounts is "allowed"; the four AI policy choices were answered. Spec 11 is corrected to them, as provisional ("for now ... bound to evolve").
- **Answers of 27 October** (owners see each member's use; Gate 1 replaces real test investigations; and others) cite rulings that are not on main. They are recorded beside the old rules, unverified.
- **"Do NOT add API support until subscription support fully running":** your note, set aside by the lane, never by you, while your later answers assume API keys. Your note forbids asking again, so this is put as a reconciliation for you to confirm, not a question.
- **Routing.** Bob decided only looking is routed to the assistant. The beta's assessed parts include ask, draft, transcribe and the case's account, which are not looking. Spec 11 says four roles "and no others" and one drafted text; the design assesses six parts and drafts many kinds.
- **Catalogue.** The design makes it closed and signed by Civicsmith, decided by you, served by a Civicsmith-run issuer: central authority, against Requirements 1 and 14 and "chosen by the group".
- **Capture requests.** The assistant may ask to capture "a public address under the question" (capture-requests purpose) or only addresses the record holds (spec 11 rule 7).

**The questions:** do the provisional October answers become the new repository's rules? Is routing widened to proposals, or do those parts stay outside `kernel/work`? Is a central catalogue acceptable? One catalogue contract for AI and file safety, or two?

### 16. A question's own conclusion

The product brief: a conclusion is written on the project, never on the shared question. The requirements write a conclusion on the question itself when no project is involved (`basis-versions` R19, R23) and also state the brief's invariant (R31). The canon contradicts itself.

### 17. One hosting provider, and people essential to the product

Kept, widened. Requirements 9 and 14 against Cloudflare only; Requirement 14 ("no person essential") against Bob alone holding the release and recovery keys; Requirements 1 and 4 against the stewards' power to withdraw shared services and listings, and the central AI catalogue (question 15).

### 18. "Group" or "team"

Narrowed. Bob ruled "team" on 15 October (Interaction Constructs line 838); the brand page is stale. The question left is only which word these documents use.

### 19. Whose rulings are whose

Kept, and now the most pervasive finding. In almost every spec the verifiers found decisions by design sessions acting under delegation, builders' choices, harvest-map proposals and `SPLIT-DESIGN.md` proposals stated as Bob's. The corrections relabel each. In addition: four "Bob, 17 December" quotations in spec 13 are not in those words in the harvest documents; Bob's definitions of norm and dimension are a paraphrase; the escalation stage table and "one escalation per determination" were decided by a session; "Commits in the owning scope" is Bob's inclination ("I tend to favor"), which the map files as decided.

**The question:** do you regard delegated rulings as yours? If not, which classes do you want to review before contracts are written against them?

*My view:* review the ones a contract would enforce and that cut across packages: the escalation stage table, the queue's set-aside scope, the money model, the dimension grade pairs, and the identifier-space rulings. The rest can stand as delegated until a contract touches them.

## Part 2. By spec

Only questions not already in Part 1. Each is stated in full in its spec.

### 01 Membership and authority
- Root of trust for a group; full export depends on it.
- A project's own document: publishable ("UNDECIDED" in one place) or refused ("CLOSED" in another)?
- "Project visibility is organization, not secrecy" against hidden projects that disclose nothing.
- Two kinds of machine credential spoken of as one.
- Founder and operator: one person (Distribution §5) or two (01)?

### 02 Intake, capture and provenance
- When does the archive fallback fire: after three failures or fourteen days, or only when the page cannot be reached from a member's browser?
- An unredacted original kept "under restricted handling" in a store with "no restricted tier".
- Can an upload or a pulled knock be released, given a received capture earns no fetched grade?
- Is a capture made through an archive graded C, and can it carry a load-bearing claim?

### 03 The record
- Who may purge, and when? The canon is silent.
- Is the relationship vocabulary closed, or what the dimensions register?
- The producing group: stamped "whatever a caller wrote", or "a caller's own statement is kept"?
- The catalogue is "never rewritten", yet rows were changed and one departed.
- "Focus" is a legacy record type, and Bob's word for a project.

### 04 Content and 09 Retrieval
- The on-point pair: the machine's strongest with the member's beside it (as built), or the on-point pair chosen (Bob)?
- Transcription grading: provisional, or ruled?
- Notice pushed to each holder (not built) against an answer computed only when asked.
- Meaning-level frontier rows on entity subjects are unfenced; the design asks for a ruling.
- A document awaiting a verdict on the content axis and in a search tally.

### 05 Document profile and extraction, and 06 Meaning
- Re-reading to tier 3 and the per-page rule: absent (Content Framework §16) or built (extraction breadth)?
- Member typing: an authored act or a derivation step?
- A calibration's cap letter computed from its scores?
- Declared relations: no grade, or walked "at the lowest grade"?
- A recogniser's label members read, against codes at the edge.

### 07 Declared bias
- One project, one lens: when projects share a question, whose lens and whose debt?
- The ruling against a single credence score says "Bob may overrule this".

### 08 Intent and inquiry, and 08a Investigation
- May a machine open a question from a proposal? The intent purpose says no, its rule 16 yes.
- Objective as a zero-leg open inquiry (System Design) against the intent requirement.
- A case: one object or several?
- The Investigation document's "their act" against Requirement 6 as amended ("acts, positions, ties and financial interests"). The 17b and 08a correctors read Investigation §9 differently: one as a summary citing the requirement, the other as narrower. Specs 13 and 17b also omit "positions" and "financial".
- The system gathers about a person only when a member tied them, against machine interest checks over everything.

### 10 Standing intent and 14 Scheduler and operations
- One alarm (map) or one per storage object (split design)?
- Who may take a sweep out of force: any writer, the instance included, or any member who may write?
- An item's kind: its name or a catalogue id?
- Staging against expunge.
- Registration of consumers against the fixed, weighted order of the registry; no task inbox in the beta.
- The third notification class: Bob's "Signal", changed by a session to "Status".

### 12 Member surfaces and interaction
- Is the two-part shape, the feed and the act, ruled? Its own document says "not a ruling".
- Mute: per kind only (requirements) or also a whole project (a design drawing)?
- "Adopt": a recorded state, or the name of take-up acts?
- A snooze hides the case's other items too.
- The queue's producer requirements and the task inbox grammar are unread; they are needed before the feed's contract.

### 13 Publication and import
- Pre-publication checks other specs assign to publication (17f rule 110, 17b rule 79) are not in 13's list. Should publication gather every check in one place?
- Removing a personal fact (13) against the record's expunge grounds (03).
- The "undetermined" domain verdict: ruled by a session, later called provisional.
- Off-the-record sources' grades; "whole and unredacted" against covered photos and cleaned copies; directory and list relation; where imported material is stored.

### 15 Distribution
- Several copies in one account; the step from level 1 to level 2; region choice at level 2; fleet workers with storage under foundations.
- The published file store and the published scope.
- The stewards' contact address is still unset.

### 16 Action
- Stages have no defined timelines beyond stage 3's member-stated clock (Requirement 7 says "defined timelines").
- Does a fix made in answer to the group's notice end an escalation by itself (v0.2 rule 19), or must it still be determined compliant and linked (rule 17)?
- The draft plan "reminds once at each checkpoint" against v0.2 rule 20.
- Suspend and stop pursuing: both kept, and what does the refusal say?
- Does a hold stop a scheduled publication, and may a hold be placed on a project or an entry?
- Basis kinds of a clock: four (17a, 17d) or five (16, adding the other side's stated deadline, which `duties.md` R23 places in action clocks)?
- The counsel packet: third tier only, or any stage; "candidate legal theories" against "never says you have a claim".
- Templates: no court-petition templates, and a Brown Act demand at tier 2, against Requirement 8.

### 17 The dimensions
- Which package owns a person's ties?
- "Precedes" stored, against "sequence is never stored".
- Is a workbook a calculation? A composite score refused, against "a combined measure with a stated formula is a computed fact".
- Calculations, tables and draws: group-wide or per project?
- What members see for a norm; whether "standard" includes accounting standards and a body's own targets; only "a policy" and "a waiver" remain open as words.
- Money detectors: off until a member switches them on (requirements), or on until switched off (Ladders)?
- The five absence terms are named and listed nowhere.

## What was not checked

- **Module code.** No verifier or corrector read it. Every "built" claim rests on the canon's and the requirements' own status lines.
- **Requirement bodies** beyond what each verifier and corrector read; each spec's Standing says what.
- **The queue's producers** (`queue-producers`, `notice-producers`, `action-producers`) and `INBOX-GRAMMAR.md`.
- **The 27 October AI rulings,** which are on a branch not fetched.
- **The lane's AI drafts** beyond their status lines and rule lists.
- **The full verifier reports;** only their digests were kept.
