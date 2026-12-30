# Action

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Action_v0_2.md` | In force. Approved by Bob as a whole, 11 October 2026 ("Approve the canon draft as a whole"). The home document of this construct | Whole |
| `BIO_Action_v0_1.md` | Superseded by v0.2 and kept as history. Approved by Bob, 30 September 2026 | Whole, to understand v0.2. No rule that v0.2 replaced is distilled here |
| `BIO_Capability_Ladders_v0_1.md` §9A (ACTIONS) and §10 (doctrine every rung keeps) | §9A was added on 11 October 2026 and approved together with Action v0.2. §10 binds "every rung of every construct" | Both whole. The rest of the document was not read |
| `BIO_Design_Requirements_v2.md`, requirements 7 and 8 | Finalised; govern on conflict. Requirement 7 was amended by Bob on 26 and 30 September 2026, requirement 8 on 26 September 2026 | Both whole, with the document's status paragraph |
| `BIO_Functional_Architecture_v3.md`, "Layer 2: Analysis" and "Layer 3: Action" | A working document; no approval is stated. Action v0.2 governs where they differ | Both layers whole. The rest was not read |
| `docs/development/action-design/ACTION-PLAN.md` | A draft design of 29 September 2026 for the action plan, with Bob's ten rulings of that day. Its content was carried into Action v0.1 and then v0.2, which changed parts of it | Whole |
| `build/requirements/`: `conformance`, `consequences`, `action-grammar`, `action-records`, `actions`, `action-holds`, `action-clocks`, `action-replies`, `filing-templates`, `filings`, `escalation`, `action-plans`, `plan-work`, `standards`, `duties` | Module requirements of the old build | The "Purpose" paragraph of each only |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md` and `PRINCIPLES.md` |
| `build/requirements/escalation.md` (old `main`, at `b356b42`) | In force: approved by Bob on 26 September 2026. Its stage 6 and stage 7 requirements are Bob's own ruling; the refusal to end an escalation while consequences are undetermined was approved by him; the opening reason, the decline to escalate and its read are as Bob approved them, the pre-assembled reason being his own addition. Its section "Decided by BOB" (lines 140-147: the stage table with its edges 6 to 4 and 7 to 4, one open escalation per determination, one escalation per attached action, paging) holds decisions by a session working under Bob's delegation, not Bob's own. Its requirements from stopping pursuit onward (lines 69-83, 149) were added by later build sessions and were last recorded as not yet met | Whole. Added 17 December 2026 at correction |
| Branch `design/actions` (commit `9185526c`, 11 October 2026): `docs/development/actions-design/DECISIONS.md` | The design register behind v0.2. Rows 1-28 (lines 7-34) are Bob's rulings, each quoting his words; rows 12-16 and 18 were typed by Bob in a delegated session and relayed verbatim. Where a row says "Read", the reading is the design session's, not Bob's words: rows 20-23 and 26 are such readings, which Bob did not object to. The "settled readings" at line 37 await Bob's confirmation. Line 35 records his approval of v0.2 as a whole | Whole. Added at correction |
| Same branch: `DESIGN.md` | The design session's design, written for Bob; his rulings govern it. Its §8 and §10 are details "settled by the lane", that is, by the design session under delegation; they bind only through Bob's approval of v0.2 as a whole | §2.8, §8, §9 and §10 whole; the rest searched. Added at correction |
| Same branch: `build/requirements/escalation.md`, `REQUIREMENTS-HANDOFF.md`, `canon-draft/ladder-ACTIONS.md`, `research/S1-synthesis.md` | The branch's `escalation.md` is an older copy of the one on `main` and is not used here. The others are the session's proposals, the ladder approved with v0.2, and its synthesis | Through a read-only worker's report (`docs/specs/verification/BRANCH-design-actions.md`), checked against the documents above; `S1-synthesis.md` §D item 11 read |

Not read:

- In `action-design/`: `INVENTORY.md` and `MATRIX.md` beyond their opening paragraphs, and the four files under `sources/`.
- Every requirement of the fifteen modules beyond its "Purpose" paragraph, except `escalation`, read whole.
- On the branch: the twenty use cases and the research files other than as named above.
- `BIO_State_Rules_Consistency_v1_5.md` §4.4 and §5.1, which hold the action's stored shape and the closed list of links.

One consequence: the fixed vocabularies are given here only as far as Action v0.2 gives them, and must be read whole before a contract for this construct is written. (The stages' entry conditions, acts and triggers, unread when this spec was first written, are now given under "How it works" from the `escalation` requirement.)

This spec follows the home document. Matters it cites and does not restate (questions, findings, the publication checks, the docket, import and acceptance, the jurisdiction profile, the assistant's rules) belong to their own specs.

## What it is

Action is where a team turns what it has learned into what it does: from the first suspicion that something is wrong or working, through planning, preparing, checking, deciding and sending, to tracking the response and recording how it ended.

Its contract, from the home document, which Bob's later chain does not contradict: an action rests on the record. An action that asserts a breach rests on a case, one that is published, checked for publication and held, or accepted from another team, and on a member's determination, against a norm held in the team's own record, made on its findings (rules 12a, 13). Evidence-seeking actions may be taken at any point, before any case exists, and are never held back. A plan may be developed and acted on before any case is published. The team plans and decides every act; the assistant proposes and prepares, and never files or sends. Compliance is recorded as carefully as noncompliance. Every deadline names its basis.

It is the last step of the chain Bob stated on 16 December 2026:

> Actions are based on cases. Cases are based on investigations. Investigations are based on understanding. Understanding comes from meaning. Meaning comes from content. Content comes from documents.

## Why it matters

- It is the "impacting" end of the member's path, and what Operational Principle 6 asks for: "We pursue accountability to completion. Compliance restored. Consequences addressed."
- It is where the record first speaks outward in the team's name to a public body. A sentence sent that the record cannot support damages the one thing the product is. (This sentence is the spec writer's gloss, not a source's.)
- Teams act differently on the same record: "a reporter reports, an activist works to fix, a lawyer supports or changes a claim, an oversight body refers, an administrator responds." A team may take many actions on one matter, or none, and may act on a success as well as on a breach.
- Bob, 9 October 2026: "we need to dive every bit as deeply into the requirements, current capabilities, additional capabilities needed, design, and use cases of Actions" as for investigations, so that Civicsmith supports members "throughout the action plan to the greatest and most appropriate extents possible".

## Terms

| Term | Meaning |
|---|---|
| Norm | What a government act is measured against: a law, a standard, a policy or a judgment, held as captured text with its citation and the period it was in force. The canon's word for this wide sense is "standard" |
| Matter | What a plan addresses: something suspected (an open inquiry) or determined (one outcome of a determination). The member-facing word, ruled by Bob on 1 October 2026 |
| Determination | A member's statement that a named government act is compliant, noncompliant or unclear against named norms, one outcome per norm, resting on findings |
| Consequence | What a breach did and to whom, with whether each part has been addressed. Belongs to breaches only |
| Success record | For one matter, a member's statement of what changed and when, resting on evidence |
| Action plan | The team's working material, which may name a project as its focus, for deciding what to do about one or more matters. Never published |
| Option | Something the team could do about a matter, proposed by the system or written by the team |
| Scenario | One layout of the chosen options in phases, with checkpoints a member judges |
| Action | One outward engagement: its kind, addressee, partners, risk tier, clock, what it rests on, whether it is confidential, its lifecycle, correspondence and resolution |
| Filing | What the team files with a venue, prepared from the record into a template or the member's own words |
| Communication | Anything else the team sends, prepared from the record as a draft |
| Counsel packet | A briefing prepared for counsel's review. Never published and never in a form that can be filed as it stands |
| Filing template | Approved starting wording, with named blanks, for one kind of filing |
| Procedure guide | A sourced guide to one kind of action, labelled legal information, not legal advice |
| Clock | An action's deadlines, each with its basis |
| Basis | Why a date is due: one of five kinds (rule 55). A duty's date takes only the first four. Spec 08 uses "basis" in another sense, for what a finding's legs rest on |
| Reminder | A member's own request to be told about a date |
| Hold | A litigation hold: a member's act that stops anything it names from being purged. Spec 02 uses "hold" in other senses: a scan hold on a file, and a capture's held state |
| Pressure | Stonewalling, retaliation, discrediting or legal harassment aimed at the team or its supporters. Recorded as evidence |
| Response | What came back, wherever it is found: a direct reply, a press quote, a report, a decision |
| Escalation | The seven-stage protocol that pursues one noncompliant determination |
| Trigger | The condition that, once met, causes the next stage to be proposed |
| Risk tier | How much lasting legal harm a wrong filing can do: 1, 2, 3 or undetermined |
| Cure | A later act of the same office, determined compliant against the same norm, that a member links to the breach it corrects |
| Jurisdiction profile | The data a place's kinds, venues, templates, offices, deadlines, holidays and legal stages come from |
| Watch | Something a plan set running: following a body, watching a page, a promise watched as a duty, a standing question |

## Rules

**Who decides**

1. A member takes every act that commits the team: declaring a norm, determining, assessing a consequence or a success, choosing an option, approving, sending, advancing or stopping a stage, resolving, closing.
2. The machine may find, compare, compute, propose and draft, always labelled as machine work. It never does any act in rule 1, and it never files or sends.
3. The machine's own writes are mechanical marks that decide nothing. There are three: a pending clock entry is marked overdue when its date passes; dates are recomputed, phases opened and options marked when a response changes their premise; and actions are marked while the findings they rest on are voided or under re-evaluation.
4. Everything in this construct works without AI. The assistant, where the account's owner has enabled it, adds labelled proposals.
5. A machine comparison of an act against a norm never yields "breach", "within powers", a verdict or a determination. A proposal cannot determine.
6. No rule and no fact comes from a model's own knowledge. System rules come from the system, the team's rules from its record, jurisdiction rules from the profile, and a norm's text from the record.

**Norms and what binds**

7. A determination is made only against a norm held in the team's own record.
8. A provision's force is taken from its own words and cited. The machine never raises it. A finding names the force it rests on.
9. A norm that does not bind a body is a labelled benchmark. A departure from it is compared ("slower than", "below"), never called a violation or nonconforming.
10. An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly. Until then members keep it "as heard" in their own accounts. The body's silence after the team's confirming letter is recorded as a dated fact.
11. Civicsmith judges nothing about the merit of a norm.

**What an action rests on**

12a. An action rests on the record. An action that asserts a breach rests on a case: one that is published, checked for publication and held, or another team's case whose findings the team has accepted. Evidence-seeking actions (records requests, requests for comment, a request that an office examine something) may be taken at any point, before any case exists, and are never held back. A plan may be developed and acted on before any case is published. (Action v0.2 §2 and rule 2 (Bob, 11 October 2026); D22 (Bob, 9 October 2026); Investigation §3 (Bob, 9 October 2026): "A step is not an action ... A records request a step needs is started as an action, and what comes back is the step's product." Bob's chain of 16 December 2026, "Actions are based on cases", read as "breach actions rest on cases", does not contradict these. Spec 08a rule 13a states the same from the investigation's side. See `verification/CANON-READINGS.md` §1.)

**Determinations**

12. A determination names one government act and one or more norms, and states an outcome for each norm: compliant, noncompliant or unclear.
13. It rests on findings of one of three kinds: published; checked for publication and held (the case passed every publication check and is held unsigned); or another team's findings that the team has accepted.
14. Accepted findings are read-only, marked as another team's, and never stronger than the edition they came from.
15. A determination is always made by a member of the team itself. Another team's determination is never adopted as such.
16. A compliant determination is recorded with the same care as a noncompliant one, and may start a plan.
17. An unclear determination names its open questions and sends each back to an inquiry.
18. A determination resting on held findings moves to the edition when the case is published.
19. A determination reads "undetermined" until a member re-evaluates it when the check behind its held findings is voided by a change to the evidence, or when the source team withdraws or revises the accepted edition. Every action resting on it is marked meanwhile.
20. The determination judges the office's duty. The people who decided, signed or carried out the act are recorded as its actors, beside the office.

**Consequences and success**

21. A consequence states who or what was affected (a class, a fund, a programme, a service, a body, or a person a document names), the measure, and the period.
22. A consequence is computed from the record where the record holds the figures, each with its basis and grade. Otherwise it is undetermined, and a member assesses it. Each part is recorded as what it is.
22a. "Undetermined" is first-class: never a default, never zero, and counted apart (Capability Ladders §10).
23. That the harm follows from the act is a finding of its own and needs evidence. Cause is stated by a source or established by evidence, never inferred from sequence.
24. Published text names a harmed person only with their consent or where Design Requirement 6 allows. A whistleblower who is a source stays protected.
25. Whether each part of a consequence is addressed is a member's reasoned statement with evidence for that part. Plain words are offered (remedied, mitigated, compensated, acknowledged, cannot be undone). No percentage is ever given.
26. Consequences belong to breaches only. A success record is never a consequence.
27. A success record may state the sequence of events. It says the team's action caused the change only on evidence other than the team's own act.
27a. A success record may carry figures, computed from cited sources.
28. A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome.

**No significance, no score**

29. Whether a matter warrants action, and how urgently, is a member's judgement, recorded only in acts and their reasons. No field holds significance, severity, priority or a score.
30. No ending is rated. A matter's progress is a plain state, never a percentage.
31. Responses across a team's actions to one body are shown as facts, with counts and dates. A pattern is never a verdict, and a chain of responses is shown, never counted.

**The gate at the outward act**

32. The gate is at the outward act, not at the reasoning. A plan may address a matter that is only suspected; its premises not yet established are shown as hunch debt.
32a. Bias is factored out of the action options. No option is proposed, justified or ordered by a declared lens or a hunch, and a hunch is never shown as an option's support. (Bob, 17 December 2026, which governs Action v0.2 where they differ. Whether a premise merely not yet established counts as bias, so that an option resting on it may not be listed, is open: see "Settled and open".)
33. Outward acts are classed by what their text does. Asking an office to examine something, seeking evidence (a records request, a request for comment), and enforcing the team's own request on its own dated record are never held back.
34. A sentence that asserts a breach as the team's finding needs a live noncompliant determination.
35. Sentences that read as assertions are pointed out before approval, for every member, from a list of phrasings held for each language, which a profile may extend. The assistant also points them out where enabled.
36. The member resolves each sentence pointed out: they rewrite it, confirm in their own recorded words that the act only asks, or treat the act as a breach claim. Nothing is refused for wording alone.
37. Without a determination, an act asserting a breach may proceed only on one of two grounds, together with the member's reason: a legal deadline that falls before a determination could be made (cited, with its date), or an imminent irreversible act (what, and when). This override stays: a letter, demand or filing is an outward act, not a work product, and removing the grounds would push urgent action outside the record (Bob, 17 December 2026 (harvest map §6, item 49): "The override for a missing determination stays, on its two grounds").
38. An override without one of the two grounds is refused, and the refusal names the two grounds.
39. The ground and the reason are disclosed on the action and on everything prepared from it.
40. Where the law's window is short, the window is shown beside the refusal with a quick route: a case of one finding, run through every publication check, on which a member may determine.
41. An action sent on these grounds may join its escalation once a determination is made. The override stays in its history.
42. A departure from the team's standard is visible to every reader.

**The check against the record**

43. Every filing and communication gets the same sentence-by-sentence check that a case's account gets.
44. A sentence the record does not support is pointed out. A statement of fact the record contradicts is not sent: the evidence check is final for statements of fact in any medium, and no member's act sends it anyway. A member's own words offered as opinion or as a question are never flagged. (Bob, 17 December 2026 (harvest map §6, item 49): "'Send anyway' for a sentence the record contradicts is withdrawn: the evidence check is final for statements of fact in any medium." This replaces Action v0.2's "held back by default and sent only by a member's open act with a reason", which rested on the old wording of Design Requirement 12.)
45. Claims about a body rest on findings of the three kinds in rule 13, or on the team's own dated correspondence. Statements about what the team itself is doing need neither.
46. Everything prepared from an action resting on held findings says so: "rests on findings checked for publication on 3 Nov, not yet published".
47. Everything resting on accepted findings names them: "rests on findings of Hayward Parents for Accountability, edition of 3 Sep 2026, accepted by us on 20 Sep". It also shows that team's identity and declared stake.

**Sending**

48. Nothing leaves by a system path. The instance transmits nothing.
49. A member sends by the venue's own means, and records the sending with the bytes sent.
50. Each filing and communication is approved by the member who sends it, before it is sent. Approving is kept separate from recording the sending.
51. Anything addressed carries the in-band stamp.
52. Everything the team sends or publishes carries its public identity and its declared stake.
53. **Withdrawn 17 December 2026.** It let a project's owners require a second member's approval. Under the new wording of Design Requirement 12 no person approves or rejects a member's work: the member who sends approves their own act (rule 50).
54. A plan is never published. A counsel packet is never published and is never fileable as it stands.

**Clocks, deadlines and business days**

55. Every deadline names its basis. The basis is one of five kinds: a rule (cited); the body's own commitment; a dependency; the team's own window; or the other side's stated deadline, which is never presented as a legal one. The fifth belongs to an action's clock and is never the basis of a duty, which takes only the first four.
56. Dates are computed in the office's local day, including a time of day where one applies and counts that run from service.
57. A deadline from a profile is counted in calendar days, or in business days on the profile's holiday calendar. The entry says whether a member has confirmed that calendar.
58. Computed dates are derived, never stored. No deadline is invented.
59. A clock entry computed from a profile's deadline is a proposal, kept apart. A member states every entry.
60. A missed date is shown as a question ("Noticed: no reply recorded by 25 Oct") with its derivation, until a member determines noncompliance on the record. A due threshold raises a question, never a violation.
61. A date that was met is shown with the same care as one that was missed.
62. Receipt is recorded as a fact (how, when) where the law counts from it.
63. An action to a body that owes the team no reply never records silence as non-response.
64. What the team itself owes a venue (service, filings, contact reports, a requester's own deadlines) is held as the team's own deadlines, distinct from a body's duties.
65. The team's own checkpoint is never a finding about government. A dependency date is a fact about sequence, never a legal deadline.

**Reminders**

66. A deadline reminder is the member's own request, set when the option is chosen, from defaults the member sees. It fires as asked. Its response offers another reminder or none.
67. An overdue date notifies once. A nearing date changes display only. No outside channel is used. Nothing repeats unless the member asks.
68. One date gives one reminder. A step's "by when" and the action's clock entry for the same date are one item. An adopted duty's "Noticed" item replaces the clock's overdue item.
69. A reminder is a record of a member's request. It is never part of the action's document.

**Addressees and names**

70. An action is addressed to a role, never to a private individual: a government office by role and body; a reporter by role and outlet; an organisation or another civic team by role; or a described audience.
71. An action asserting a breach is addressed to an office. An action about a person's statutory duty is addressed to the office that enforces it.
72. One action is made per office addressed. Others are copied on it. A venue's delivery point is held on the venue, never as the addressee.
73. The page may show who holds the office on the date, from the record. The addressee comes from the record's register of offices, never from a typed name.
74. A reporter's name is kept inside the team as the role's holder and is never published by the system.
75. Partners on a joint action are organisations by role.
76. A write-up or letter names the office and the official responsible in that role. Staff below that level are named only where the evidence turns on their own act, and each such name is pointed out for the member to confirm.

**Who speaks**

77. At a meeting a member speaks for the team, approved, stamped and held to every rule here, or as themselves, in their own notes and not as the team's act.
78. Press terms (on the record, embargo, release time) are noted on each press action.
79. A request for comment states that the reply may be quoted unless it says otherwise.
80. At signing, each request for comment still open on the case is shown once as one line of fact: whom the team asked, when, when the window closes, and what any reply received answers. No reason is asked, and it is never a gate.
81. No member is named spokesperson.

**The doctrine's limits**

82. Civicsmith takes no position on what policy should be, and does not rule on policy even when members or teams do.
83. Its outputs (published cases, suggested options, templates, guides, the assistant's drafts) never take or propose a policy position or a position on a vote. The planning run never suggests advocacy.
84. Policy advocacy and candidate support are not actions.
85. Political accountability means: asking officials to act on a breach; requesting oversight and audits; testifying to facts; asking a body to examine or apply an existing requirement; and supporting legislation that restores or enforces an existing requirement. Lobbying is an option only for the last.
86. In testimony prepared as the team's act, a sentence stating a policy position is pointed out for the member to remove.
87. Civicsmith must not be weaponised by members or teams with a policy agenda. Its only involvement in material that supports a policy position is assessing whether the positions taken are supported by the evidence in the record, and pointing out where they are not.
88. For that check, a member brings text they wrote. Each claim and position is shown as supported, not supported or contradicted. The text and its check are kept in the member's own hidden project: never in the team's record, never prepared, sent, recorded as the team's act or certified. The check carries no mark outside.
89. When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once as legal information. This includes thanks to an elected office whose holder is a candidate.
90. Any team may use Civicsmith. A team with a stake in a matter discloses it.

**The work varies, not the person**

91. A project may declare the kind of work it does (reporting, fixing, legal, oversight, other). This shapes what the assistant suggests and nothing else.
92. No attribute of a member gates, filters or orders anything. Nobody's reading of a notice is tracked.
92a. The people the record holds may be searched and sorted by any held fact and ranked by a measured quantity. A judgment score appears only as a signal in the hypothesis layer. A combined measure with a stated formula and cited inputs is a computed fact, shown with its formula, and never orders people (Bob, 17 December 2026 (harvest map §6, item 55)).
93. Nobody assigns anybody. Nothing counts hours or measures members.

**Jurisdiction lives in data**

94. Kinds, venues, templates, offices, legal organisations, deadlines, holidays and the stages each law has come from a jurisdiction profile. A missing fact reads "undetermined", never a default.
95. The product's own kinds are only those whose rules it enforces: records request, request for comment, other. Every other kind comes from the profile.
96. Legal facts are shown with their citations at the moment they matter.
97. A member may draft a jurisdiction rule (a deadline or a legal fact) citing a held extent of its primary source; a rule with no cited source is refused, and a machine never drafts one. It governs in that team from the draft, shown with its citation, its drafter and date, and withdrawable by any member with a reason. Other members may confirm, correct or dispute it, each act recorded with how they checked and shown beside the rule, never a condition of its applying. A rule may be offered to the shared profile, the offer stating its confirmations. (The canon's own pattern for local facts, `local-facts` R1-R3, R5, approved 1 October 2026, and R10, applied over Action v0.2 rule 11's required confirmation, which Design Requirement 12 (17 December 2026) strikes. See `verification/CANON-READINGS.md` §8.)
98. **Withdrawn 17 December 2026.** It required a professional's confirmation for a tier 2 or 3 matter, which gates by credential who may confirm. Under Design Requirement 12's new wording no person has authority to approve or reject a member's work. (Rule 97's wording follows the canon's pattern for local facts.)
99. A state is supported when a team there asks.

**Templates and guides**

100. Each profile carries an approved set of starting templates, written by a named person from public sources, reviewed by a professional, approved and attributed. This starter set is Civicsmith's own, not a member's work (a reading, under Design Requirement 12).
101. A template is offered only after a member has chosen the act.
102. A template version is never edited. A change is a new version. Each version carries its notes, its whole attribution and its reviews, each recorded and shown. A member's version needs no other person's approval.
103. Every version in use (for the starter set, every approved version) is offered for a filing, the latest by default. A retired template offers none.
104. A machine proposes template wording and nothing else.
105. Each profile carries a sourced procedure guide for each kind of action, labelled legal information, not legal advice. It lists the replies to expect and the routes in the profile's order, unranked. Teams may add their own guides.

**Risk tiers and the counsel packet**

106. Evidence is separated from legal strategy. Available actions are classified by risk, in three tiers (see "The three risk tiers").
107. A kind's tier comes from the profile, and an action's tier is set by a member. A filing is governed by the stricter. An undetermined tier is never read as tier 1.
108. A tier 2 filing carries its advisory note recommending legal review before filing.
109. At tier 3, counsel drafts and files. Tier 3 filing templates are excluded from evidence packages.
110. A counsel packet holds the facts with their citations, a chronology, exhibits with provenance, the norms' text, candidate legal theories and remedies, each labelled as a candidate, and any deadline that binds a claim. It never asserts a claim. It is marked as prepared for counsel's review.
111. Counsel may be briefed at any tier and any stage, for a claim or for the team's defence, without a determination. Named counsel is required at tier 3 and optional below it, where the packet may also serve the team's own use. The packet shows each matter's support as it stands.
112. A defence packet holds each challenged statement with its findings and sources, the pressure received and the defence deadlines.
113. A packet never says "you have a claim", nor whether a protection applies.
114. Taking part as a formal party before a venue is a tier 2 action, with its advisory and the counsel packet offered. Civicsmith never says whether to become a party.
115. The risk classification is included in the evidence package's metadata.

**Evidence grades and venues**

116. The venue sets the standard of evidence. No action is refused for its evidence grade.
117. Every filing and counsel packet shows each exhibit's grade and, where the profile states it, the venue's standard beside it. Where a filing rests on a grade the opposition could contest, it says so.
118. Grade A is the highest grade the product offers, not a minimum.

**Opposition, pressure and holds**

119. People are presumed to want better outcomes. A bad actor is identified by evidence, never by role.
120. Every plan is checked for a branch that answers a hostile response.
121. Pressure against the team or its supporters is recorded as evidence wherever it arrives, on a received entry or outside any action, and can open an inquiry of its own.
122. Lawful demands are complied with openly.
123. Any member who can see an action, an entry, a case or a project may place a litigation hold on it with a reason, and a member may release it the same way. (That a hold on a project covers the records that name it as their focus is a reading, since a project is a focus on the record.)
124. Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while the hold stands.
125. A plain notice telling members what to keep outside Civicsmith is prepared and sent by a member's own hand. Nothing records whether any member received, read or complied with it.
126. What counsel or another team needs to carry a matter on survives the team's disruption.

**What stays inside**

127. Three scopes of confidentiality exist. Each is set by a member's act with a reason, is removable the same way, and is never applied retroactively to anything already published.
128. A confidential act is seen inside the team and never in anything published.
129. A counsel matter is a project of its own. Only its members see counsel's correspondence and dates. It is never published or used as evidence. Its packets are marked privileged, with a warning on sharing outside.
130. A member's own role as a source is kept in their hidden project. The team's act rests on the documents they choose to share.
131. Promises the team made to people (an embargo, a source's anonymity) are notes on the action that every participant sees.
132. A published case's record of actions holds the team's outward acts only: never the plan's deliberation, never a confidential act, never a counsel matter.

**Responses**

133. A response is recorded wherever it is found.
134. Its outcome is recorded in the fixed outcome vocabulary, with the office's own status wording quoted beside it.
135. A reply to a request for comment is laid out claim by claim: new evidence, disputed without evidence, not addressed. A member lays it out. The assistant's layout is a proposal kept apart. Nothing rates a reply.
136. Each recorded response sets off a re-examination of every action taken or planned with the same project as its focus, and with projects linked to it by a response.
137. What the team chose changes only by a member's act.
138. A response that may itself be an infraction becomes a new matter, suspected until a member determines it against the norm that governs it. The member gives it the same project as its focus or a linked one, and the link is kept both ways.
139. The body's response is evidence. The team's own act never is.
140. A reply that is slow or unwelcome is not by itself an infraction. A missed date that a rule sets may be determined noncompliant.
141. The case changes only through evidence. A member's act puts a relevant reply on the published case's docket at once.
142. A body's promise in a response, or a report's required responses, may be adopted by a member as duties with their dates.

**Records requests**

143. A records request and its reply are one round trip.
144. Its due date cites a governing law, and every law that governs the body and the request is named.
145. A fee quote is held as evidence. It stays the team's correspondence, and the fact that a fee was paid cites it.
146. Reconsideration is a stage on the request. Mediation, an ethics complaint and a court petition are new actions linked to it, each with its own addressee, tier and clock.
147. A records request's next-stage due date lives on its correspondence entry.

**Escalation**

148. An escalation pursues one noncompliant determination. Each determined breach keeps its own.
149. There are seven stages: Discovery and Documentation; Notification; Clock Starts; Response Evaluation; Escalation to Legal Tools; Sustained Attention; Political Accountability.
149a. A member may move an escalation only along an edge of the stage table: 1 to 2, 2 to 3, 3 to 4, 4 to 5, 4 to 7, 5 to 6, 5 to 7, 6 to 4, 7 to 4. No stage is skipped. (The table, with its edges back from 6 and 7 to 4, was decided by a session under Bob's delegation, not by Bob; see "How it works".)
150. Each stage has defined entry conditions, defined actions, defined timelines and documented trigger conditions for the next stage.
151. A met trigger proposes the next stage, with its age. A member advances it with a reason, and only along an edge whose trigger is met; or declines it with a reason, and the proposal stays, with its age and the declines. The protocol never advances itself.
151a. At stage 4 a member evaluates each response, with a reason: complied, partial, denied, or none (nothing came back by the clock). Evaluations are never edited; the latest is the one in force. "Complied" proposes no next stage and points to ending (rule 154a).
151b. Advancing or declining is refused unless the escalation is open, with its own sentence (Bob, 17 December 2026 (harvest map §6, item 65)): "This escalation isn't open. A suspended one is resumed first; one that has ended or been stopped doesn't move. Nothing was written."
152. The proposal is computed from the record at the time of reading.
153. Any team or individual can start the protocol independently (Design Requirement 7). An escalation is opened by a member, never by the machine. Where the determination names a project as its focus, the member opening the escalation has joined that project, for now; this is revisited with the storage design for project-focused records (Bob, 17 December 2026 (harvest map §6, item 68); open item 6). (The condition comes from the old `escalation` requirement, approved by Bob on 26 September 2026. It was dropped earlier on 17 December as "gating who takes part" and restored once Bob's ruling narrowed Design Requirement 12 so that project membership is the team's own act, recorded and attributed (Bob, 17 December 2026 (harvest map §6, item 48)).) In that requirement it is refused when the determination is missing, superseded or void, or has no noncompliant outcome; and at most one escalation of a determination is open or suspended at a time (that last a decision by a session under Bob's delegation).
153a. Opening an escalation takes the member's reason why the breach is worth pursuing. The system may offer that reason pre-assembled from the determination's record, labelled as machine work; it is a reason only once a member sends it, as offered or edited, as their own.
154. An escalation ends only when compliance is restored and the consequences are addressed.
154a. Ending is a member's act. It is refused, naming what is missing, unless for every norm the escalation pursues a live compliant determination, recorded after it opened, exists of the same act or of a curing act; and unless the consequences of the determination read addressed. Consequences never recorded read undetermined and block the end. A team that judges the breach did no harm records an assessed part saying so, and addresses it. An ended escalation is never reopened; a new breach is a new determination.
155. Compliance is restored by a cure: a later act of the same office, determined compliant against the same norm and linked by a member as the cure. A fix, once determined compliant and linked by a member as the cure, restores compliance. Ending still needs the consequences addressed (rule 154a).
156. Partial compliance is documented and does not stop the clock (Functional Architecture, Layer 3, Function 5, a working document).
157. A member may stop pursuing an escalation, with a reason. Stopping is never shown as success or as ended, and proposes no next stage.
157a. A member may record, with a reason, why the team is not pursuing a live noncompliant determination now. A decline to escalate is refused where an opening would be, so none is recorded while an escalation of the determination is open or suspended. It is never edited: a later decline, or a later opening, supersedes it, and every decline stays readable. A determination reads as escalated, declined or neither, by the latest of its openings and declines. (That a later decline supersedes an earlier one is a reading by a session under Bob's delegation.)
157b. A member may suspend an escalation with a reason, and resume it at the same stage. While it is suspended, its proposals are not reported as due, and its actions' clocks keep running. Suspending is not stopping and never ends it.
157c. An open or suspended escalation may be stopped; a suspended one is stopped directly, without being resumed first. Stopping one that has ended or been stopped is refused with its own sentence (Bob, 17 December 2026 (harvest map §6, item 65)): "This escalation has already ended or been stopped, so it can't be stopped. Nothing was written."
158. A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped.
159. A published record of actions shows "stopped pursuing" with its date. The reason stays inside unless a member writes it into the case.
159a. In the old `escalation` requirement (written by a build session), an escalation's openings, stage moves, attachments, ends, stops and reopenings are public in the published record of actions; its evaluations, declines and suspensions are the team's deliberation and are not. Evidence-seeking actions that rest on the determination (records requests, requests for comment) are shown beside it as context, never as stage acts, and never meet a trigger.
160. A member attaches a breach action to its determination's escalation, by an act with a reason, and only at stage 2, 5 or 7. An action is attached to one escalation at one stage.
160a. An action sent on the override grounds (rule 37) is attached only once a member's revision makes it rest on the determination. The override then shows in the escalation's history.
160b. At stage 7 each attachment states one of five purposes (asking an elected office to act on the breach, an oversight request, an audit request, testimony, or legislation that restores or enforces an existing requirement) and names a norm the escalation pursues. An official request to an office the profile marks not elected is refused; an oversight or audit request to an office with no oversight line to the actor's office, valid on the day, and marked by the profile as no oversight body, is refused. Where neither the record nor the profile says, the attachment lands and the office's standing reads undetermined.
161. The plan never moves an escalation. (The action plan draft says "never opens, advances or ends".)
161a. Nothing the machine writes opens, declines to open, attaches to, evaluates, advances, declines, suspends or ends an escalation. Every opening, decline to escalate, stage move, evaluation, decline, suspension and end is kept with who, when and why, and never edited. No stage act has a purpose outside enforcing a norm the escalation pursues.
161b. Every read of an escalation honours the reader's sight. An attached action the reader may not see is withheld whole, with no id, placeholder or count, and meets no trigger for that reader; the escalation says only that something was withheld.

**Infractions: document first, and always offer the chance to fix**

162. For a matter that may be an infraction, the first option the plan offers is to describe and document it: what was done and by which office, the norm it is measured against, the evidence for each point with its grade, and what is still uncertain.
163. Documenting is first and the default, never a gate. A member who takes another step first records why.
164. Every plan for an infraction offers the violating party the chance to fix and remediate: a notice saying what correcting the act and remedying its harm would look like, with the law's period or a time the team sets.
165. The chance to fix is offered before any other step and again after each later step. The plan never withdraws it.
165a. When the violating party fixes the act, recognition is offered.
166. A notice offering the chance to fix, or a demand, asks only for what the rule requires, for remedy of the harm, and for the routes the law provides. The system drafts nothing that asks anything for the benefit of the team or its members.
167. When an action is prepared, the team's open items with the same office are shown as facts, never as a block.

**Plans**

168. A plan is the team's, never a person's. It may name a project as its focus; who sees it follows the rule that a project's thinking is hidden by default.
169. A plan may open as soon as an inquiry does, before anything is published or determined, and may also rest on a compliant or unclear determination.
170. Suggested options come from reasoning over the matter, the routes the profile's guides list, and the team's own earlier plans. There is no fixed catalogue.
171. The planning run lists every option it proposes, with no cut-off, each collapsed to its summary.
172. A suggestion is kept apart and labelled as the machine's. It becomes an option only when a member adopts it.
173. An option left unticked is undecided. Declining one is an act with a reason.
174. A plan holds any number of scenarios. A scenario no longer in use is set aside by a member with a reason, kept, and may be restored.
175. A checkpoint's condition is written in words and judged by a member. The system never judges a condition.
176. The plan holds no costs, assignees or hours. It is not a project-management system.
177. A plan is open, paused or closed. A member closes it with a reason; a plan never closes itself.
178. A paused plan carries a reason and an optional date to look again. What it set running continues, and the plan says so.
179. Each matter records what the team wants to come of it, in the team's own words, and shows a plain state: documented, fix offered, acting, fixed, stopped, ended.
180. A closed plan keeps its reason, a closing summary and an optional note. The closing summary is a frozen copy of the "where it stands" view at the moment of closing: never machine prose, never published, never rated.
181. Notes and comments inside a plan are never published.

**Recognition**

182. Recognition is an action. It may rest on a compliant determination or a success record. Where the fix is only promised, that is shown.
183. Its text may name staff acting in their official roles and needs no individual's consent. A one-time reminder says that public thanks names them publicly.

**Carrying on, and watches**

184. When a member leaves a team or a project, the owners are told once which dated items routed their to-dos to that member.
185. Any member who can see an item may take it up by one act, which routes its to-dos to them.
186. Status reports may be drafted from the record. They are never required and never published.
187. At close, and when every duty adopted from a matter's promises reads met, members are asked once, for each watch the plan set running, whether to keep it until a date they choose or stop it now. Every watch then shows its end date.
188. A watch another plan or project relies on is shown but not offered for stopping.

**Joint action**

189. A joint text is approved in each team's own copy, by that team's own sending act; no team approves another's. Its fingerprint matches in each. Each signatory is added by its own organisation's act.

**Abuse of Civicsmith itself**

190. Anyone may report abuse of Civicsmith itself to Civicsmith's stewards, on closed grounds only: fabricated evidence, harassment or impersonation. Their reach is Civicsmith's own shared services: shared profiles, the shared template library and the public listing of teams on civicsmith.org. They may withdraw a contribution to those services; nothing a team holds in its own copy is touched, and a withdrawn template stays in its author's copy. They never edit a team's record. Work products in the directory are flagged and left visible, never withdrawn. The reason for each withdrawal is published in the register, and a request for reconsideration is decided by a steward who did not make the withdrawal. (Bob, 17 December 2026 (harvest map §6, item 51).)
191. Teams are given a plain guide to what they hold and who could compel it.

**Things kept distinct**

192. Three vocabularies are different things, and each is kept:

| What | Values |
|---|---|
| An action's resolution | complied, denied, escalated, withdrawn, completed |
| A correspondence entry's outcome | granted, denied, partial, reversed, affirmed, none stated (with the office's own wording quoted) |
| An escalation's evaluation of a response | complied, partial, denied, none |

193. An action uses five kinds of link, from a closed list:

| Link | From, to |
|---|---|
| Basis | An action, to the inquiry, determination or information it rests on or advances |
| Responds to | A reply, to the action |
| References | A finding of non-response, to the action |
| Arose from | A matter or project, to the response it arose from. Read both ways |
| Cures | A later act, to the determination it cures |

## How it works

### How the parts connect

An inquiry opens a plan, its matters suspected. A determination makes a matter determined. Consequences measure a breach, and a success record measures a success. A chosen option starts an action. A filing or communication prepares what the action sends. A breach action joins its determination's escalation. Responses return as correspondence and set off a re-examination of the plan. An action resolves with its own resolution. The plan closes by a member's act, with its closing summary. Monitoring watches the clocks, duties, triggers and watches, and tells members. The members' queue carries the to-dos.

### The shapes an action takes

Asking a body for records or for comment; enforcing the team's own requests; complaining to an oversight office; speaking or testifying at a meeting; taking part as a formal party; working with the press; meeting officials; recognising success; acting jointly with other teams; briefing counsel; defending the team. A plan may be developed and acted on before any case is published, so a published case may carry a record of the actions the team has taken.

### Reaching a determination

The Functional Architecture describes the comparison: given a government act and the norms that apply, produce "what the law requires, what the city did, where they match, where they don't, and what questions remain unanswered." The machine may prepare that structured comparison. A member makes the determination, per norm, with one of three outcomes:

| Outcome | What follows |
|---|---|
| Compliant | Documented with the same care. It starts no escalation. It may start a plan, and recognition may rest on it |
| Noncompliant | Its consequences may be assessed. It may be pursued by an escalation "if the group chooses to pursue it" |
| Unclear | Names its open questions and sends each back to an inquiry. This may lead to records requests or further research |

"Not every discrepancy is a violation." Whether a noncompliant act warrants action is the member's judgement, made with the consequences in front of them. The same source warns that this is where policy preferences most tempt a compliance judgement.

### The seven stages

| # | Stage |
|---|---|
| 1 | Discovery and Documentation |
| 2 | Notification |
| 3 | Clock Starts |
| 4 | Response Evaluation |
| 5 | Escalation to Legal Tools |
| 6 | Sustained Attention |
| 7 | Political Accountability |

Political Accountability was added by Bob on 26 September 2026. It is entered from Response Evaluation or from Escalation to Legal Tools, and is aimed, like the others, at compliance restored and consequences addressed.

At any stage, the protocol shows the current stage, the available actions by risk tier, and the coming deadlines. Design Requirement 7 says the protocol "is designed to be mechanical: when trigger conditions are met, the next stage is proposed, and a member advances it. This removes the human hesitation that the protection system exploits." Bob's amendment of 30 September 2026 adds that the protocol never advances itself.

### Each stage: entry, acts, trigger

From the old `escalation` requirement (lines 24-33), approved by Bob on 26 September 2026. The stage table itself, with its edges back to stage 4, was decided by a session under Bob's delegation, not by Bob; stages 6 and 7 rest on Bob's own ruling. Each trigger is a fact about the record; a met trigger proposes, and a member moves (rules 149a, 151).

| # | Entered | Its acts | Trigger to the next |
|---|---|---|---|
| 1 Documentation | By a member opening the escalation, with a reason | The findings the determination rests on (rule 13) and the determination | To 2: the determination is live and the act's actor is an office, so a notice has an addressee. An actor whose office is not held still triggers, and the read says it is unresolved |
| 2 Notification | From 1 | A breach action to the actor's office, attached by a member | To 3: that action is recorded as sent |
| 3 Clock | From 2 | A clock entry with its basis on the notification, stated by a member (the system may propose it) | To 4: after the sending, a reply or a recorded non-response, or the earliest pending clock date is past. With no clock entry, or on an action stating that no reply is owed, it never triggers by time, and the read says so |
| 4 Response Evaluation | From 3, 6 or 7 | A member's evaluation of the response (rule 151a) | To 5 and to 7: the evaluation in force reads denied, partial or none. "Complied" proposes no stage |
| 5 Legal Tools | From 4 | Breach actions attached with their filings or counsel packets; what is available is listed by tier from the profile | To 6: an attached action is sent. To 7: as from stage 4 |
| 6 Sustained Attention | From 5 | None of its own; monitoring watches the attached actions' clocks and the office's responses | To 4: a reply on an attached action later than the latest evaluation |
| 7 Political Accountability | From 4 or 5 | Breach actions attached with one of five purposes (rule 160b) | To 4: as from stage 6 |

The requirement states no timeline for any stage but stage 3, whose clock a member states; no waiting time between a met trigger and its proposal; and no exit from stage 6 except a new response. Partial compliance is recorded and does not stop the clock or end the escalation. The design session offered the stages, for the screens, as questions: "Is it documented? Did we tell them? How long do we give them? What did they say? What can we file? Are we still watching? Who answers for it?"

### The three risk tiers

| Tier | Name | What it covers | What Civicsmith prepares |
|---|---|---|---|
| 1 | File Freely | Actions where an incorrect filing creates no lasting legal harm. Any individual can initiate them | A filing from an approved template, included in the evidence package |
| 2 | File with Caution | Actions where a procedural error could result in dismissal, typically without prejudice | A filing from an approved template, with an advisory note recommending legal review before filing. The counsel packet is offered |
| 3 | Do Not File Without Competent Legal Counsel | Actions where a loss on the merits could create adverse precedent binding on future litigants | No filing template. The evidence package identifies that the legal theories are available, explains the factual basis and why they require competent counsel, and gives contacts for legal organisations. A counsel packet is prepared for counsel the team names. Counsel drafts and files |

Design Requirement 8 gives the reason for the tiers: "to prevent well-meaning but legally unsophisticated actors from creating adverse precedent that could foreclose future, properly constructed legal challenges". It lists California examples under each tier. By rule 94 those examples are profile data, not product rules.

The same requirement holds that evidence packages, including "identification of which laws or policies appear to have been violated and the factual basis for that determination", are fully public, and that "The system minimizes financial barriers to escalation but does not provide or manage funding."

### Preparing and sending

A member chooses the act. Only then are a starting template and the procedure guide offered. A tier 1 or 2 filing is pre-filled from the record into an approved template version the preparer chooses, or into the member's own words, and every filled blank names its source. The text is checked against the record, and sentences that read as assertions are pointed out. A member approves. The member sends by the venue's own means and then records the sending, with the bytes sent.

### Documenting an infraction

The account may be written for a particular audience (the violating party, the team's members, an oversight office, the public) or broadly for all. Where enabled, the assistant drafts it, and members review, revise and approve each version. Without AI the same account is assembled from the record. Sent to the violating party, it invites their review and response within a stated time. When the team publishes stays its own choice. Reasons for taking another step first include a confidential complaint the office must not learn of, and a deadline that comes first.

### When a response arrives

The re-examination is deterministic. Dates are recomputed. Phases whose start now holds are opened and their options offered. Options whose premise or date changed are marked with why. The profile's next routes for that reply are offered. Where enabled, the assistant adds labelled proposals, run on the paying account for the act that recorded the response (the project's own where it holds one, otherwise that member's), within that account's limits and the project's and team's AI settings.

### Endings

Harm is addressed by a member's statement for each part. A member's act puts a dated outcome entry on the published case's docket at once, and the determination goes with the case's next edition. Members may draw on a closed plan's summary for the case's next edition. At close, the plan asks what the team would do differently, and the planning run reads the answer when the team plans again.

### Managing the work as it goes

The plan shows one timeline of everything the team has done and every coming date across its actions (the other side's deadlines, the team's own, phase starts, escalation stages), with a short "what's next" by date. It keeps a decision log of every choice, decline and change of course, with reason and date. The team may set its own rhythm for reviewing the plan; a review opens with what changed since the last one, and members record what they decided. Members may list the preparation an option needs, and any member may take up an item, with their own target date; the team sees who took up what. A "where it stands" view shows each plan's waits with their basis, next dates, holds, overrides, declined options and set-aside scenarios with their reasons, escalations and watches.

### What the action plan draft adds

The draft design of 29 September 2026 holds detail that Action v0.2 neither restates nor withdraws. It is a draft, and is given here as such:

- Option categories: mitigation, legal, awareness, journalistic, grassroots, other. (These are one of Bob's own rulings of 29 September 2026, carried in the draft, not the draft's own design.)
- An option's dispositions: open, chosen, declined, done, blocked.
- For one project as focus, a matter is in at most one active plan. A plan with another focus may plan the same matter its own way.
- Two kinds of time never mix: a plan's checkpoints are the team's own intentions, and a regulated date names its basis.
- A scenario may branch on another matter's outcome.
- The machine flags an option whose regulated date is past or unreachable, an outward option bound only to unestablished matters, a branch with no next step, an option bound to a matter no longer live, and a lobbying option that names no existing requirement.

### How far the capability reaches

The Capability Ladders set six rungs, with their state on 11 October 2026:

| Rung | A member can | State then |
|---|---|---|
| Recorded | Record an action to an office, its correspondence and its resolution | Usable, thin |
| Reached | Use everything built through screens, answer to-dos where they appear, manage the plan as it goes | Built, no screen |
| Guided | Get computed dates with their law, approved starting texts and guides, next routes, the team's own deadlines, any state's profile | Not built |
| Checked | Have asking kept apart from asserting, the record check on what is sent, the override grounds, the quick route, held and accepted findings, the advocacy check, the guards against misuse | Not built |
| Responsive | Record responses wherever found, have the plan re-examined, open new matters from responses, record pressure, place holds, adopt promises as duties, brief counsel at any stage | Partly built, not reachable |
| Complete and together | Record cures, harm statements, stopping, closing summaries, success records, recognition, watch end dates; take up items; act with partners | Not built |

The measure named for the first rungs is how many of the twenty use cases a member completes end to end on the new screens.

## Who does what

| | Does |
|---|---|
| A member | Declares a norm; determines; assesses consequences and success; chooses and declines options; judges checkpoints; states clock entries; asks for reminders; resolves each sentence pointed out; approves; sends and records the sending; opens an escalation or declines to escalate; attaches a breach action; evaluates a response; advances, declines, suspends, resumes, stops, reopens or ends an escalation; links a cure; places and releases a hold; resolves an action; closes a plan |
| The assistant, where enabled | Prepares the comparison; proposes options, clock entries, governing laws, a risk tier, template wording and a reply's layout; drafts filings, communications and the account of an infraction. Every one is a labelled proposal |
| The system | Computes dates and consequences from the record; points out assertion and policy sentences; checks every sentence against the record; proposes the next stage when a trigger is met; marks overdue entries and changed options; re-examines the plan on a response; assembles "where it stands" and the closing summary; refuses an override without a ground; holds back a statement of fact the record contradicts (rule 44) |

## Settled and open

**Settled:** the rules under "Rules" that restate Action v0.2, by Bob's approval of it as a whole on 11 October 2026, and by Design Requirements 7 and 8 as amended, except where a later entry governs (below). Not every rule comes from there:

- Rules 5, 6, 8, 9, 20, 22a, 58, 60, 61 and 65 come from the Capability Ladders §10, which binds every construct.
- Rules 11, 57, 59, 69, 102-104, 125, 135 and 152, in whole or part, come from the old modules' "Purpose" paragraphs, which are build requirements, not canon.
- Rules 123 and 124 come from the `action-holds` requirement's purpose as a session under Bob's delegation wrote it (11 October 2026) and amended it (26 October 2026). Being later, it governs Action v0.2's narrower words ("an action or case"; "nothing named in it is purged").
- Rule 155 takes the later `escalation` and `conformance` requirements over Action v0.2's "a fix counts as the cure".
- Rule 156 comes from the Functional Architecture, a working document.
- Parts of rules 161, 168 and 175 come from the action plan draft.
- Rules 149a, 151a, 153, 153a, 154a, 157a, 157b, 159a, 160, 160a, 160b, 161a and 161b come from the old `escalation` requirement, whose standing is given part by part under "Standing" and in the rules themselves. Suspending and stopping are both kept by Bob's later ruling of 11 October 2026. The stage table with its edges 6 to 4 and 7 to 4, and one open escalation per determination, were decided by a session under Bob's delegation; no entry contradicts them, so they stand, recorded as delegated.
- Rules 3, 35, 40, 55 (its fifth kind), 98, 134, 136, 182 and 187 were first settled by the design session under Bob's delegation (`DESIGN.md` §10), not in Bob's words. They bound through his approval of v0.2 as a whole. Rule 98 is now withdrawn.
- Rules 12a, 32a, 50, 53, 97, 98, 102, 103, 153, 166, 168 and 189 were changed on 17 December 2026 to follow Bob's decisions of 16 and 17 December, which are later than every other source here.
- Rules 37, 44, 92a, 98, 153 and 190 were changed again on 17 December 2026 to follow Bob's rulings after the spec verification (harvest map §6, items 48, 49, 51, 55).
- Rules 151b and 157c were added, and rule 153 changed, on 17 December 2026 to follow Bob's rulings on the open questions (harvest map §6, items 65, 68).

**Decided on 16 and 17 December 2026:**

- **"Norm" is the word for the wide sense.** The canon says "standard" for anything a government act is measured against. Bob's word for that is "norm"; "standard" now means a technical code such as a building or fire code. This spec uses "norm" throughout, except in quotations.
- **Norms leave this construct.** Action v0.2 lists the Standard among the action layer's constructs. The decision moves it to the substrate, as a shared norms package with four thin kinds over it: laws, standards, policies and judgments. Action reads norms and never owns them. (That duties move to the law dimension, `substrate/law`, is the harvest map's target placement, not one of Bob's decisions.)
- **A departure from a norm that does not bind is not a violation.** The canon already holds this (rule 9).
- **Action is in the beta,** and so is every dimension.
- **Actions are based on cases** (Bob's chain, 16 December). Read with the canon it does not contradict: an action rests on the record, a breach action rests on a case, and evidence-seeking actions may be taken before any case exists. Applied as rule 12a.
- **Only conclusions and findings supported by evidence through sound reasoning go into a work product.** As `PRINCIPLES.md` (§5, item 1) records Bob's view: narrative cannot be inserted except as bias, and bias is factored out of the published case and the action options. "That's a gate." Applied as rule 32a.
- **A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning.**
- **A project is a focus on the record, not a container for part of it.** Plans, determinations and escalations are the team's records, which may name a project as their focus (rules 136, 138, 168).
- **Confidential sources and projects are supported until publication, and existing decisions on them stand.** A counsel matter stays a project of its own, seen only by its members (rule 129).
- **Every outward act is a member's.** The assistant looks and proposes. A determination is never routed to the assistant.
- **Design Requirement 12 has a new wording,** approved by Bob on 17 December 2026 and narrowed by his ruling of the same day (harvest map §6, item 48): "All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work. No one outside a group decides who may form a group or who belongs to one; within a group, membership and project membership are the group's own acts, recorded and attributed. The one gate is the record's own: a work product carries only what its evidence supports through reasoning the record can show, and that check is mechanical, the same for everyone, and open to inspection." It withdraws a second member's approval (rule 53), a jurisdiction rule's required confirmation (rules 97, 98) and approval of a member's template by someone other than its author (rule 102). The joining condition for opening an escalation, withdrawn earlier the same day, stands again under the narrowed wording (rule 153). The system's mechanical refusals stand: an override without a ground (rule 38), a move whose trigger is not met (rule 151), and the stage 7 refusals (rule 160b).
- **The override stays; "send anyway" is withdrawn** (Bob, 17 December 2026 (harvest map §6, item 49)). The override for a missing determination stays on its two grounds (rule 37). A statement of fact the record contradicts is never sent: the evidence check is final in any medium. A member's own words as opinion or question are never flagged (rule 44).
- **Escalation refusals** (Bob, 17 December 2026 (harvest map §6, item 65)): advancing or declining and stopping have their own refusal sentences, and a suspended escalation can be stopped directly (rules 151b, 157c).
- **The opener has joined the determination's project, for now** (Bob, 17 December 2026 (harvest map §6, item 68)); revisited with the storage design for project-focused records (rule 153).
- **The stewards** (Bob, 17 December 2026 (harvest map §6, item 51)): their reach is Civicsmith's own shared services; work products in the directory are flagged and left visible; grounds are closed; each withdrawal's reason is published; reconsideration is by a different steward (rule 190).

**Still open.** Each is kept because recency cannot settle it.

1. **An unestablished premise and the action options.** Bob's decision of 17 December factors bias out of the action options (rule 32a); Action v0.2 (11 October) lets a plan rest on premises not yet established, shown as hunch debt. The later entry governs bias and hunches. Whether a premise merely not yet established, such as a suspected matter, counts as bias is a gap: the decision does not say.
2. **Closed 17 December 2026.** The override and sending a contradicted sentence (rules 37, 44): settled by Bob's ruling (harvest map §6, item 49).
3. **Closed 17 December 2026.** Evidence-seeking acts before any case: the canon settles it (Investigation §3, Action v0.2 rule 2, D22). They are actions, taken at any point and never held back; the reading that they become investigation steps is withdrawn (rule 12a; `verification/CANON-READINGS.md` §1).
4. **Timelines.** Design Requirement 7 says each stage has "defined timelines"; the `escalation` requirement gives one only at stage 3. A gap, not a contradiction. The inferred reading is that each stage's timeline is a clock entry with a basis (rule 55).
5. **Closed 17 December 2026.** The refusal for an escalation that is not open: settled by Bob's ruling (harvest map §6, item 65). Advancing or declining and stopping each have their own sentence, and a suspended escalation can be stopped directly (rules 151b, 157c).
6. **Where these records live and who sees them.** With a project a focus, where plans, determinations, escalations, actions, correspondence, clocks, holds, filings and the template library are stored, and what replaces project membership in sight (rule 161b), is design. The joining condition for opening an escalation (rule 153) stands for now and is revisited with that design (Bob, 17 December 2026 (harvest map §6, item 68)). Only `SPLIT-DESIGN.md`, a proposal, speaks to it.
7. **Closed 17 December 2026.** Stewards and shared templates (rule 190): settled by Bob's ruling (harvest map §6, item 51). A withdrawal reaches only Civicsmith's shared services, and a withdrawn template stays in its author's copy, so it does not reject a member's work.

**Closed on 17 December 2026 as not contradictions.** Candidate legal theories in a counsel packet and "never says 'you have a claim'" both hold: the theories are labelled as candidates (rule 110). "Activates" in the Functional Architecture, a working document with no approval, is not an entry that overrides Design Requirement 7 as amended and Action v0.2: a met trigger proposes and a member advances. A cure-and-correct demand at tier 2 differs from a violation report at tier 1. Joint approval across teams is each team's own act (rule 189). Every other item formerly listed here was settled by the later entry; the Corrections table says how.

**Not yet, as the canon records it:**

- Certification of an output by a licensed professional, and with it court-petition templates.
- Compensation claims for formal parties.
- The question "if this finding holds, what could we do, and what else would have to be true?"
- Joint approval across teams is designed and not built. How one team's strength composes with another's is unanswered.

**Open, from this reading:**

- The words members see for the three risk tiers, and the full fixed vocabularies, are not in the sources read.
- Regulator and agency judgments are not held in the old code. A determination against one waits on new work in the judgments dimension.

**Questions for Bob:**

1. **Answered 17 December 2026** (harvest map §6, item 49): the override stays; sending a contradicted sentence is withdrawn (rules 37, 44).
2. **Closed 17 December 2026** by the canon (`verification/CANON-READINGS.md` §1): records requests and requests for comment are actions, taken at any point, before any case exists (rule 12a).
3. Does a premise not yet established count as bias, so that an option resting on it is not listed (rule 32a)?
4. Should stages have defined timelines beyond stage 3's clock, as Design Requirement 7 says?
5. **Answered 17 December 2026** (harvest map §6, item 65): advancing or declining and stopping have their own refusal sentences; a suspended escalation can be stopped directly (rules 151b, 157c).

**For Bob to see: later delegated entries applied over his earlier words.** The `action-holds` requirement (a session under delegation, 11 and 26 October) widens a hold beyond Action v0.2's "an action or case" and adds stopping a scheduled publication and a doorbell clearance (rules 123, 124). The stage table's edges and one open escalation per determination are a delegated session's decisions (rule 149a). Rule 97 now follows the canon's pattern for local facts (approved 1 October 2026), in place of Action v0.2's required confirmation.

## In the new architecture

- **Package and tier:** one slice, `slice/action`. The harvest map places thirteen old modules in it: `conformance`, `consequences`, `action-grammar`, `action-records`, `actions`, `action-holds`, `action-clocks`, `action-replies`, `filing-templates`, `filings`, `escalation`, `action-plans`, `plan-work`.
- **Wave:** the action wave, after the first spine and before the beta.
- **Modes:** every one of these modules is marked DEFER, only because none has been examined. Each gets a real mode when its turn comes. `action-grammar` is noted as a pure grammar that lifts.
- **Norms:** read from the substrate. `substrate/norms` answers what was in force on a date and whether a norm binds a body (binds, benchmark or undetermined), with `substrate/law`, `substrate/standards`, `substrate/policies` and `substrate/judgments` as thin kinds over it. Duties are in `substrate/law`. These are wave S2.
- **`kernel/work`:** preparing a comparison, proposing options and drafting are looking, and may be routed to a member or to the assistant. A determination, an authored reason, an approval and the sending are never routed.
- **`kernel/ops`:** the assistant's caller class reaches only the ops of this slice that look or propose.
- **Feed items:** the old `action-producers` module is dropped. The slice registers its own feed items.
- **Screens:** the old `screens-action` module travels with the slice, in the action wave.
- **Storage scope:** the map proposes plans, determinations and escalations in the project scope. Under Bob's decision that a project is a focus, they are the team's records that may name a project as their focus; where they are stored is design. The map does not say where actions, correspondence, clocks, holds, filings or the template library live. A counsel matter is a confidential project of its own.
- **What the slice needs from others:** findings, the publication checks, the docket and the sentence check from `slice/publication`; accepted findings from `slice/import`; offices by role from `substrate/organisations`; dates from `substrate/time` and the civil-time foundation; the jurisdiction profiles; and the scheduler for clocks. The map does not place the jurisdiction profile's templates and guides.
- **Before the beta:** the map placed `monitoring` (map line 692), `docket` (line 655) and `case-check` (line 668) in its "later" wave, after the beta. Those placements are proposals; Bob's decisions put action in the beta, so what it relies on for its clocks and triggers, outcome entries and replies on the docket, and the check of what is sent must move before the beta.

## In the old code

- **Modules:** the thirteen named above, all in the old build's layer 9, about 29,000 source lines together by the harvest map's counts. `standards` and `duties` are in the old layer 5. `action-producers` and `screens-action` are in layer 11.
- **Built, by the canon's own account (11 October 2026):** recording an action, its correspondence and its resolution; plans; determinations; preparing and sending; clocks and reminders; escalation; the counsel packet; holds. Most of it had no screen. The refusal to call a departure from a non-binding norm a violation is built.
- **Not built then:** computed dates with their law; templates and guides in a real profile; most profile facts; the asking-or-asserting check; the record check on outward text; the override grounds; the re-examination on a response; cures, harm statements, stopping, closing summaries, success records, and joint approval.
- The requirement files' status lines show work on these modules after 11 October 2026. Only their purpose paragraphs were read, so this spec does not say what was built after that date.

No module's source code was read for this spec.

## Sources

- `docs/architecture/BIO_Action_v0_2.md`, whole.
- `docs/architecture/BIO_Action_v0_1.md`, whole, as history.
- `docs/architecture/BIO_Capability_Ladders_v0_1.md` §9A and §10.
- `docs/architecture/BIO_Design_Requirements_v2.md`, requirements 7 and 8 with their amendments.
- `docs/architecture/BIO_Functional_Architecture_v3.md`, "Layer 2: Analysis" and "Layer 3: Action".
- `docs/development/action-design/ACTION-PLAN.md`, whole.
- `build/requirements/`, the "Purpose" paragraph of: `conformance`, `consequences`, `action-grammar`, `action-records`, `actions`, `action-holds`, `action-clocks`, `action-replies`, `filing-templates`, `filings`, `escalation`, `action-plans`, `plan-work`, `standards`, `duties`.
- `build/requirements/escalation.md` on `main`, whole; `build/requirements/action-holds.md`, "Purpose".
- Branch `design/actions` at `9185526c`: `docs/development/actions-design/DECISIONS.md`, whole; `DESIGN.md` §2.8, §8-§10; `research/S1-synthesis.md` §D item 11; the rest through `docs/specs/verification/BRANCH-design-actions.md` in this repository.
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` (sections 2, 4 and 6), `docs/harvest/SPLIT-DESIGN.md` (the scopes table) and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | Rows added for the `escalation` requirement on `main` (read whole) and for the design of record on branch `design/actions`, each with its standing part by part; the "not read" note on the design of record and the stage details withdrawn | `build/requirements/escalation.md` status line, lines 140-147; branch `DECISIONS.md` lines 3-37; `DESIGN.md` §8, §10 |
| Standing, Ladders row | §10 binds "every rung of every construct" (was "every dimension") | Capability Ladders §10, opening line |
| What it is / Why it matters | The sentence about a sentence sent damaging the product marked as the writer's gloss ("impacting" kept: the product brief's word) | No source; `PRODUCT-BRIEF.md` line 13 |
| Terms: Basis, Hold | Notes that spec 08 uses "basis", and spec 02 "hold", in other senses | Cross-cutting matter 11; reading notes, 16 |
| Rules 22a, 27a, 92a | New: undetermined is first-class; a success record's figures; people searched, sorted and ranked by held facts | Ladders §10 ("Basis and grade; undetermined"); Action v0.2 §2 Terms (success record), rule 10 |
| Rules 123, 124 | Hold placed on "an action or a case"; the entry, project, release and stopping a scheduled publication marked as the build requirement's, the last as open | Action v0.2 rule 12; `DECISIONS.md` row 10; `action-holds` Purpose; `S1-synthesis.md` §D 11; `DESIGN.md` §9 |
| Rule 149a | New: the stage table's edges, marked as a decision by a session under delegation | `escalation.md` Provides (line 15), "Decided by BOB" (line 143) |
| Rule 151 | Advancing also takes a reason, only along an edge whose trigger is met; a declined proposal stays | `escalation.md` R13 |
| Rule 151a | New: the evaluation at stage 4 | `escalation.md` R7, R10 |
| Rule 153 | Kept Design Requirement 7's words; added the requirement's opening conditions and one open escalation per determination, attributed | `escalation.md` R1, line 144 |
| Rule 153a | New: the opening reason and the labelled pre-assembled draft | `escalation.md` R1, R29 |
| Rule 154a | New: ending is a member's act, refused while compliance is not restored or consequences are not addressed or undetermined; never reopened | `escalation.md` R14 |
| Rule 155 | "A fix made in answer to the group's notice counts as a cure" replaced by v0.2's own words, with the tension stated | Action v0.2 rules 17, 19 |
| Rule 156 | Attributed to the Functional Architecture, a working document | Functional Architecture, Layer 3, Function 5 |
| Rules 157a, 157b | New: decline to escalate; suspend and resume | `escalation.md` R27, R28, R15, line 147 |
| Rule 159a | New: what of an escalation is public; evidence-seeking actions as context | `escalation.md` R30, R32 |
| Rules 160, 160a, 160b | A breach action is attached by a member's act with a reason, at stages 2, 5, 7 only (was "joins"); an overridden action attaches once it rests on the determination; stage 7 purposes and counterparty checks | `escalation.md` R9, R23, R12 |
| Rule 161 | "The plan never moves an escalation" (v0.2's words); the draft's wording noted | Action v0.2 §7 line 87; action plan draft A12 |
| Rules 161a, 161b | New: the machine moves nothing, history never edited, no purpose outside a pursued norm; reads honour sight | `escalation.md` R17-R20, R26 |
| How it works: the seven stages | Bob's 30 September amendment added; new subsection with each stage's entry, acts and trigger, the stage table marked as decided under delegation; what the requirement leaves silent | Design Requirement 7, amendment line 180; `escalation.md` R4-R12; `DESIGN.md` §2.8 |
| What the action plan draft adds | Option categories attributed to Bob's ruling of 29 September; the draft's checkpoint reminder noted | `ACTION-PLAN.md` ruling 9, A9 |
| Who does what | The member's escalation acts listed | `escalation.md` R1, R9, R10, R13-R15, R27, R31 |
| Settled | "Everything under Rules" replaced by a list of which rules come from v0.2 and which from the Ladders, module purposes, the Functional Architecture, the draft, the `escalation` requirement and the design session's settlements; rules 123 and 124 no longer called settled by v0.2 | Verifier digest 16; `DESIGN.md` §10; `DECISIONS.md` row 26 |
| Decided on 16 and 17 December | "Duties move to the law dimension" marked as the map's placement, not Bob's decision; the bias bullet given in the words `PRINCIPLES.md` records | `HARVEST-MAP.md` §4 line 597, §6 item 41; `PRINCIPLES.md` §5 item 1 |
| Where the sources differ, items 7, 10 | "Activate" reading awaiting Bob added; docket and case check added to the beta conflict | `DECISIONS.md` line 37; `HARVEST-MAP.md` lines 655, 668, 692 |
| Where the sources differ, items 11-21 | New: fix as cure; checkpoint reminders; holds; stage 1's findings; suspend and stop; timelines; the stage table's authority; Design Requirement 12; the global record; strength's axes; clock basis kinds | Action v0.2 rules 17, 19, 20; `escalation.md` R4, R15, R35; `PRINCIPLES.md` §5; `HARVEST-MAP.md` §6 items 22, 29, 36; cross-cutting matters 3, 6, 7, 9; reading notes, 16 |
| Open, from this reading | The unread-stages item withdrawn; nine questions for Bob added from the design of record | `BRANCH-design-actions.md` §6, checked against the sources above |
| In the new architecture | Gap added: monitoring, docket and case check after the beta | `HARVEST-MAP.md` lines 655, 668, 692 |
| Sources | The `escalation` requirement, `action-holds` purpose and the branch documents added | As above |
| Not changed: omitted "binding sketches" and "date-times carry precision and zone" | Confirmed in the source but left out to keep the additions to fifteen; the sketches bind screens, and the date-time rule belongs to the time dimension | Action v0.2 line 93; Ladders §10 |
| Not changed: omitted "a concluded question is a suspected matter concluded there" | Not checked in the `action-plans` requirement beyond its Purpose | — |
| Not changed: action states planned, active, awaiting, resolved (reading note on spec 03) | Not in any source read for this spec; they would be in the State Rules §4.4, not read | — |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

"Differ item" and "old question" refer to the numbered lists "Where the sources differ" and "Questions for Bob, from the design of record" as they stood before this pass; both are replaced by "Still open" and "Questions for Bob". Verdicts are from `docs/specs/verification/RECENCY-VERDICTS.md`.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| What it is; rule 12a (new) | The contract reads "an action rests on a case": published, checked and held, or accepted; a plan may still be acted on before publication. The consequence for evidence-seeking acts before any case (they become investigation steps, spec 08a) is inferred and left for Bob to confirm. Differ item 2 closed | Action v0.2 §2 "an action rests on the record" (Bob-approved, 11 Oct); D22 (Bob, 9 Oct), which still holds | Bob's chain, "Actions are based on cases" (16 Dec; HARVEST-MAP §2, quoted as his statement, not in §6) |
| Rule 13; stage 1 row; differ items 9, 14; old question 9 | Three kinds of findings stand; stage 1's acts read "the findings the determination rests on (rule 13)"; items and question struck | Ladders (5 Oct); `conformance` Purpose sentence 1 (T41, 9 Oct); `escalation` R4 (on or before 8 Oct) "published findings" | D24 (Bob, 9 Oct), D16 (Bob, 11 Oct), Action v0.2 §2 (11 Oct), `conformance` Purpose sentence 2 (T45), R40 (T48) |
| Rules 32, 32a (new); differ item 1 | Bias and hunches factored out of the action options; whether an unestablished premise counts as bias stays open (gap) | Action v0.2 hunch debt (11 Oct) | Bob, 17 Dec, map §6 item 23; `PRINCIPLES.md` §5 item 1 |
| Rules 50, 53 | Approval is by the sending member; rule 53 withdrawn | Action v0.2 §20 (Bob, 11 Oct) | Design Requirement 12, new wording (Bob, 17 Dec; map §6 item 36) |
| Rules 97, 98 | A member's rule applies with its citation, checked against the captured source; others' confirmations are disclosure only; rule 98 withdrawn. Rule 97's wording is inferred | Action v0.2 §11 (Bob, 11 Oct) | Design Requirement 12 (17 Dec) |
| Rules 100, 102, 103 | "Approved by a member who is not its sole author" deleted; reviews and attribution recorded and shown; the shipped starter set read as Civicsmith's, not a member's work | Action v0.2 §11 (11 Oct); `filing-templates` (Bob, 1 Oct) | Design Requirement 12 (17 Dec) |
| Rule 153 | Joining the determination's project dropped as a condition for opening an escalation; other refusal conditions stand | `escalation` R1 (Bob-approved, 26 Sep) | Design Requirement 12 (17 Dec) |
| Rule 166 | "The system drafts nothing that asks ..." (a member's own text is not refused) | Action v0.2 §21 (11 Oct) | Design Requirement 12 (17 Dec) |
| Rule 189 | Each team approves by its own sending act; not a contradiction | Action v0.2 §14 (11 Oct) | Design Requirement 12 (17 Dec) |
| Rules 38, 151, 160b | Stand: mechanical preconditions, not a person's approval | `escalation` (Bob, 26 Sep); DR7 amended (Bob, 30 Sep); Action v0.2 (11 Oct) | Design Requirement 12 (17 Dec) |
| Rules 37, 44 | Stays open (gap): they conflict only if a filing is a "work product", which no entry says | Action v0.2 §2-3 (11 Oct) | Design Requirement 12 (17 Dec) |
| Rules 168, 136, 138; Terms, Action plan; the draft's one active plan; Storage scope; differ item 19; old questions 3, 4 | Plans, determinations and escalations restated as the team's records that may name a project as their focus; the counsel matter stands as a confidential project; where they are stored and what replaces membership in sight stays open (design; only a proposal speaks) | Action design and requirements (Sep-Oct) | Bob, 17 Dec, map §6 items 22, 29, 32 |
| Rules 110, 111; differ items 4, 6 | Any tier, any stage; named counsel at tier 3, optional below; candidate theories labelled as candidates; never asserts a claim (theories: not a contradiction) | DR8 amendment (Bob, 26 Sep): tier 3, named counsel | D9 (Bob, 11 Oct); Action v0.2 rule 12 (11 Oct) |
| Differ item 5 | Struck: no court-petition templates until a licensed professional certifies an output; a cure-and-correct demand at tier 2 differs from a report | DR8 base text | Action v0.2 §8, D8 (Bob, 11 Oct); `DESIGN.md` (session, 11 Oct) |
| Rule 155; differ item 11; today's earlier row on rule 155 amended | A fix restores compliance once determined compliant and linked by a member as the cure; ending still needs consequences addressed | Action v0.2 rule 19 (11 Oct) | Same-date v0.2 rule 17, tie broken by `escalation` R14, `conformance` R36-37 (T45, 11 Oct, builder) |
| Differ item 12; What the action plan draft adds | The draft's checkpoint reminder struck; reminders only when asked (rules 66-67) | ACTION-PLAN A9, draft (29 Sep) | Action v0.2 rule 20 (Bob, 11 Oct) |
| Rules 123, 124; differ item 13; old question 6; today's earlier row on rules 123-124 reversed | A hold may be placed on an action, entry, case or project and released by a member; it stops purge, scheduled publication and doorbell clearance; no longer open. A delegated entry over the words Bob approved in v0.2 | `S1-synthesis.md` §D 11 and `DESIGN.md` §9 (research and design, not entries); Action v0.2 rule 12 (11 Oct) | `action-holds` Purpose (T45, K2781 delegated, 11 Oct; amended T51, K5232, 26 Oct) |
| Rule 55; Terms, Basis; differ item 21 | Five kinds for an action's clock; a duty takes four; the fifth never on a duty, never presented as legal | K1431 (Bob, 5 Oct) four | Action v0.2 rule 6 (11 Oct) five; `duties` R23 (T45) |
| Differ item 15; old question 7 | Suspending and stopping both kept; the refusal sentence stays open (the later requirement R35 was not adopted, returned to Bob) | `escalation` R15 (on or before 8 Oct) | D6a (Bob, 11 Oct); R31 (T45), R33 (T46); R35 (T46, not adopted) |
| Differ item 16; old question 5 | Stays open (gap); inferred reading: each stage's timeline is a clock entry with a basis | DR7 "defined timelines" | `escalation` (26 Sep), only stage 3 |
| Differ item 17; old question 8 | Closed: the delegated stage table and one open escalation per determination stand, no later contrary entry; listed under "For Bob to see" | `escalation` "Decided by BOB" (session under delegation, on or before 8 Oct) | None |
| Differ item 7 | Closed: the Functional Architecture's "activates" is a working document's word, not an entry; DR7 as amended and v0.2 govern | Functional Architecture v3 (working document, undated) | DR7 amendment (Bob, 30 Sep); Action v0.2 (11 Oct) |
| Differ item 8 | Closed: any number of scenarios | ACTION-PLAN draft (29 Sep); `action-plans` Purpose | Action v0.2 (Bob-approved, 11 Oct) |
| Differ item 10; In the new architecture | Closed as a contradiction: the map's placements after the beta are proposals; monitoring, docket and case check must move before the beta | HARVEST-MAP §3-§4 placements (proposals) | Bob, 17 Dec, map §6 items 15, 24 |
| Differ item 18; old question 1 | Replaced by the rows above; the new wording of Design Requirement 12 quoted under "Decided" | — | Design Requirement 12 (17 Dec) |
| Differ item 20 | Removed: strength has three axes (capture, connection, testimony) | Case Making R2, two axes (DEC-21, 2 Aug) | `strength` R1, R10; DEC-82 (Bob, 29 Sep) |
| Differ item 3; old question 2 | Restated as still open item 2 and question 1 | As rules 37, 44 | As rules 37, 44 |
| Stays open | Stewards withdrawing a shared template (rule 190) under Design Requirement 12: two readings, held in spec 15 | K2819 (Bob, 11 Oct) | Design Requirement 12 (17 Dec) |
| Settled; Decided; Questions for Bob | Rewritten to the above: Bob's decisions of 16-17 December listed (chain, project as focus, confidential projects, item 20, DR12's wording); five questions remain | As the rows above | As the rows above |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 37 | The override for a missing determination kept on its two grounds, with the ruling and its reason (an outward act, not a work product) | Item 49 |
| Rule 44 | "Held back by default and sent only by a member's open act with a reason" replaced: a statement of fact the record contradicts is not sent, in any medium; a member's own words as opinion or question are never flagged | Item 49 |
| Rule 98 | Stays withdrawn; its reason no longer cites "gate who takes part", which the narrowed wording removes | Item 48 |
| Rule 153 | The joining condition for opening an escalation stands again where the determination names a project as its focus; its ground for dropping ("gating who takes part") is gone | Item 48 |
| Rule 92a | A combined measure is a computed fact shown with its formula, and never orders people | Item 55 |
| Rule 190 | Stewards' reach limited to Civicsmith's own shared services; directory work products flagged, never withdrawn; grounds closed; reason published; reconsideration by a different steward | Item 51 |
| Who does what, the system | Holds back a statement of fact the record contradicts | Item 49 |
| Settled; Decided | Design Requirement 12 quoted in its narrowed wording; the override, "send anyway" and the stewards' rulings added; rules changed listed | Items 48, 49, 51, 55 |
| Still open, items 2, 7 | Closed | Items 49, 51 |
| Still open, item 5 | Points to its explanation for Bob | Item 61 |
| Questions for Bob, 1 | Answered | Item 49 |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 151b | New: advancing or declining an escalation that is not open is refused with its own sentence | Item 65 |
| Rule 157c | New: a suspended escalation is stopped directly; stopping one that has ended or been stopped is refused with its own sentence | Item 65 |
| Rule 153 | The joining condition for the opener stands for now, revisited with the storage design for project-focused records; the history condensed | Item 68 |
| Settled; Decided | Rules changed listed; the two rulings added | Items 65, 68 |
| Still open, item 5 | Closed | Item 65 |
| Still open, item 6 | Notes that rule 153's joining condition is revisited with this design | Item 68 |
| Questions for Bob, 5 | Answered | Item 65 |

### 17 December 2026, readings checked against the canon

| Where | Change | Why (source) |
|---|---|---|
| What it is; rule 12a; Decided, "Actions are based on cases" | Narrowed: an action rests on the record; a breach action rests on a case of three kinds; evidence-seeking actions may be taken at any point, before any case exists, and are never held back; a plan may be acted on before publication. The inferred consequence that evidence-seeking acts become investigation steps removed | `verification/CANON-READINGS.md` §1 (Investigation §3; Action v0.2 §2, rule 2; D22; Escalation R32) |
| Still open, item 3; Questions for Bob, 2 | Closed: settled by the canon, not inferred | `verification/CANON-READINGS.md` §1 |
| Rule 97; rule 98's note; For Bob to see | Narrowed to the canon's pattern for local facts: a sourced draft governs at once, shown with citation, drafter and date, withdrawable with a reason; confirmations, corrections and disputes shown, never a condition; "checked against the captured source" removed, since nothing compares a rule with its source text; no longer called inferred | `verification/CANON-READINGS.md` §8 (`local-facts` R1-R3, R5, R10; Action v0.2 rule 11; Design Requirement 12) |
