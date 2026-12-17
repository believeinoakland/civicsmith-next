# Action

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Action_v0_2.md` | In force. Approved by Bob as a whole, 11 October 2026 ("Approve the canon draft as a whole"). The home document of this construct | Whole |
| `BIO_Action_v0_1.md` | Superseded by v0.2 and kept as history. Approved by Bob, 30 September 2026 | Whole, to understand v0.2. No rule that v0.2 replaced is distilled here |
| `BIO_Capability_Ladders_v0_1.md` §9A (ACTIONS) and §10 (doctrine every rung keeps) | §9A was added on 11 October 2026 and approved together with Action v0.2. §10 binds every rung of every dimension | Both whole. The rest of the document was not read |
| `BIO_Design_Requirements_v2.md`, requirements 7 and 8 | Finalised; govern on conflict. Requirement 7 was amended by Bob on 26 and 30 September 2026, requirement 8 on 26 September 2026 | Both whole, with the document's status paragraph |
| `BIO_Functional_Architecture_v3.md`, "Layer 2: Analysis" and "Layer 3: Action" | A working document; no approval is stated. Action v0.2 governs where they differ | Both layers whole. The rest was not read |
| `docs/development/action-design/ACTION-PLAN.md` | A draft design of 29 September 2026 for the action plan, with Bob's ten rulings of that day. Its content was carried into Action v0.1 and then v0.2, which changed parts of it | Whole |
| `build/requirements/`: `conformance`, `consequences`, `action-grammar`, `action-records`, `actions`, `action-holds`, `action-clocks`, `action-replies`, `filing-templates`, `filings`, `escalation`, `action-plans`, `plan-work`, `standards`, `duties` | Module requirements of the old build | The "Purpose" paragraph of each only |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read:

- **The design of record that v0.2 was written from.** v0.2 names it as `docs/development/actions-design/` (`DESIGN.md`, `DECISIONS.md`, twenty use cases and a synthesis) on a branch `design/actions`. That folder is not in this copy of the old repository. The folder that is present, `docs/development/action-design/`, belongs to the earlier design round behind v0.1.
- In `action-design/`: `INVENTORY.md` and `MATRIX.md` beyond their opening paragraphs, and the four files under `sources/`.
- Every requirement of the fifteen modules beyond its "Purpose" paragraph.
- `BIO_State_Rules_Consistency_v1_5.md` §4.4 and §5.1, which hold the action's stored shape and the closed list of links.

Two consequences. The entry condition, defined acts, timeline and trigger of each of the seven stages are not stated in any source read; they are in the `escalation` requirements. And the fixed vocabularies are given here only as far as Action v0.2 gives them. Both must be read whole before a contract for this construct is written.

This spec follows the home document. Matters it cites and does not restate (questions, findings, the publication checks, the docket, import and acceptance, the jurisdiction profile, the assistant's rules) belong to their own specs.

## What it is

Action is where a group turns what it has learned into what it does: from the first suspicion that something is wrong or working, through planning, preparing, checking, deciding and sending, to tracking the response and recording how it ended.

Its contract, from the home document: an action rests on the record. An action that asserts a breach rests on a member's determination, against a norm held in the group's own record, made on findings. The group plans and decides every act; the assistant proposes and prepares, and never files or sends. Compliance is recorded as carefully as noncompliance. Every deadline names its basis.

It is the last step of the chain Bob stated on 16 December 2026:

> Actions are based on cases. Cases are based on investigations. Investigations are based on understanding. Understanding comes from meaning. Meaning comes from content. Content comes from documents.

## Why it matters

- It is the "impacting" end of the member's path, and what Operational Principle 6 asks for: "We pursue accountability to completion. Compliance restored. Consequences addressed."
- It is where the record first speaks outward in the group's name to a public body. A sentence sent that the record cannot support damages the one thing the product is.
- Groups act differently on the same record: "a reporter reports, an activist works to fix, a lawyer supports or changes a claim, an oversight body refers, an administrator responds." A group may take many actions on one matter, or none, and may act on a success as well as on a breach.
- Bob, 9 October 2026: "we need to dive every bit as deeply into the requirements, current capabilities, additional capabilities needed, design, and use cases of Actions" as for investigations, so that Civicsmith supports members "throughout the action plan to the greatest and most appropriate extents possible".

## Terms

| Term | Meaning |
|---|---|
| Norm | What a government act is measured against: a law, a standard, a policy or a judgment, held as captured text with its citation and the period it was in force. The canon's word for this wide sense is "standard" |
| Matter | What a plan addresses: something suspected (an open inquiry) or determined (one outcome of a determination). The member-facing word, ruled by Bob on 1 October 2026 |
| Determination | A member's statement that a named government act is compliant, noncompliant or unclear against named norms, one outcome per norm, resting on findings |
| Consequence | What a breach did and to whom, with whether each part has been addressed. Belongs to breaches only |
| Success record | For one matter, a member's statement of what changed and when, resting on evidence |
| Action plan | A project's working material for deciding what to do about one or more matters. Never published |
| Option | Something the group could do about a matter, proposed by the system or written by the group |
| Scenario | One layout of the chosen options in phases, with checkpoints a member judges |
| Action | One outward engagement: its kind, addressee, partners, risk tier, clock, what it rests on, whether it is confidential, its lifecycle, correspondence and resolution |
| Filing | What the group files with a venue, prepared from the record into a template or the member's own words |
| Communication | Anything else the group sends, prepared from the record as a draft |
| Counsel packet | A briefing prepared for counsel's review. Never published and never in a form that can be filed as it stands |
| Filing template | Approved starting wording, with named blanks, for one kind of filing |
| Procedure guide | A sourced guide to one kind of action, labelled legal information, not legal advice |
| Clock | An action's deadlines, each with its basis |
| Basis | Why a date is due: one of five kinds (rule 55) |
| Reminder | A member's own request to be told about a date |
| Hold | A litigation hold: a member's act that stops anything it names from being purged |
| Pressure | Stonewalling, retaliation, discrediting or legal harassment aimed at the group or its supporters. Recorded as evidence |
| Response | What came back, wherever it is found: a direct reply, a press quote, a report, a decision |
| Escalation | The seven-stage protocol that pursues one noncompliant determination |
| Trigger | The condition that, once met, causes the next stage to be proposed |
| Risk tier | How much lasting legal harm a wrong filing can do: 1, 2, 3 or undetermined |
| Cure | A later act of the same office, determined compliant against the same norm, that a member links to the breach it corrects |
| Jurisdiction profile | The data a place's kinds, venues, templates, offices, deadlines, holidays and legal stages come from |
| Watch | Something a plan set running: following a body, watching a page, a promise watched as a duty, a standing question |

## Rules

**Who decides**

1. A member takes every act that commits the group: declaring a norm, determining, assessing a consequence or a success, choosing an option, approving, sending, advancing or stopping a stage, resolving, closing.
2. The machine may find, compare, compute, propose and draft, always labelled as machine work. It never does any act in rule 1, and it never files or sends.
3. The machine's own writes are mechanical marks that decide nothing. There are three: a pending clock entry is marked overdue when its date passes; dates are recomputed, phases opened and options marked when a response changes their premise; and actions are marked while the findings they rest on are voided or under re-evaluation.
4. Everything in this construct works without AI. The assistant, where the account's owner has enabled it, adds labelled proposals.
5. A machine comparison of an act against a norm never yields "breach", "within powers", a verdict or a determination. A proposal cannot determine.
6. No rule and no fact comes from a model's own knowledge. System rules come from the system, the group's rules from its record, jurisdiction rules from the profile, and a norm's text from the record.

**Norms and what binds**

7. A determination is made only against a norm held in the group's own record.
8. A provision's force is taken from its own words and cited. The machine never raises it. A finding names the force it rests on.
9. A norm that does not bind a body is a labelled benchmark. A departure from it is compared ("slower than", "below"), never called a violation or nonconforming.
10. An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly. Until then members keep it "as heard" in their own accounts. The body's silence after the group's confirming letter is recorded as a dated fact.
11. Civicsmith judges nothing about the merit of a norm.

**Determinations**

12. A determination names one government act and one or more norms, and states an outcome for each norm: compliant, noncompliant or unclear.
13. It rests on findings of one of three kinds: published; checked for publication and held (the case passed every publication check and is held unsigned); or another group's findings that the group has accepted.
14. Accepted findings are read-only, marked as another group's, and never stronger than the edition they came from.
15. A determination is always made by a member of the group itself. Another group's determination is never adopted as such.
16. A compliant determination is recorded with the same care as a noncompliant one, and may start a plan.
17. An unclear determination names its open questions and sends each back to an inquiry.
18. A determination resting on held findings moves to the edition when the case is published.
19. A determination reads "undetermined" until a member re-evaluates it when the check behind its held findings is voided by a change to the evidence, or when the source group withdraws or revises the accepted edition. Every action resting on it is marked meanwhile.
20. The determination judges the office's duty. The people who decided, signed or carried out the act are recorded as its actors, beside the office.

**Consequences and success**

21. A consequence states who or what was affected (a class, a fund, a programme, a service, a body, or a person a document names), the measure, and the period.
22. A consequence is computed from the record where the record holds the figures, each with its basis and grade. Otherwise it is undetermined, and a member assesses it. Each part is recorded as what it is.
23. That the harm follows from the act is a finding of its own and needs evidence. Cause is stated by a source or established by evidence, never inferred from sequence.
24. Published text names a harmed person only with their consent or where Design Requirement 6 allows. A whistleblower who is a source stays protected.
25. Whether each part of a consequence is addressed is a member's reasoned statement with evidence for that part. Plain words are offered (remedied, mitigated, compensated, acknowledged, cannot be undone). No percentage is ever given.
26. Consequences belong to breaches only. A success record is never a consequence.
27. A success record may state the sequence of events. It says the group's action caused the change only on evidence other than the group's own act.
28. A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome.

**No significance, no score**

29. Whether a matter warrants action, and how urgently, is a member's judgement, recorded only in acts and their reasons. No field holds significance, severity, priority or a score.
30. No ending is rated. A matter's progress is a plain state, never a percentage.
31. Responses across a group's actions to one body are shown as facts, with counts and dates. A pattern is never a verdict, and a chain of responses is shown, never counted.

**The gate at the outward act**

32. The gate is at the outward act, not at the reasoning. A plan may rest on premises not yet established, and these are shown as hunch debt.
33. Outward acts are classed by what their text does. Asking an office to examine something, seeking evidence (a records request, a request for comment), and enforcing the group's own request on its own dated record are never held back.
34. A sentence that asserts a breach as the group's finding needs a live noncompliant determination.
35. Sentences that read as assertions are pointed out before approval, for every member, from a list of phrasings held for each language, which a profile may extend. The assistant also points them out where enabled.
36. The member resolves each sentence pointed out: they rewrite it, confirm in their own recorded words that the act only asks, or treat the act as a breach claim. Nothing is refused for wording alone.
37. Without a determination, an act asserting a breach may proceed only on one of two grounds, together with the member's reason: a legal deadline that falls before a determination could be made (cited, with its date), or an imminent irreversible act (what, and when).
38. An override without one of the two grounds is refused, and the refusal names the two grounds.
39. The ground and the reason are disclosed on the action and on everything prepared from it.
40. Where the law's window is short, the window is shown beside the refusal with a quick route: a case of one finding, run through every publication check, on which a member may determine.
41. An action sent on these grounds may join its escalation once a determination is made. The override stays in its history.
42. A departure from the group's standard is visible to every reader.

**The check against the record**

43. Every filing and communication gets the same sentence-by-sentence check that a case's account gets.
44. A sentence the record does not support is pointed out. A sentence the record contradicts is held back by default, and is sent only by a member's open act with a reason. A question is never flagged.
45. Claims about a body rest on findings of the three kinds in rule 13, or on the group's own dated correspondence. Statements about what the group itself is doing need neither.
46. Everything prepared from an action resting on held findings says so: "rests on findings checked for publication on 3 Nov, not yet published".
47. Everything resting on accepted findings names them: "rests on findings of Hayward Parents for Accountability, edition of 3 Sep 2026, accepted by us on 20 Sep". It also shows that group's identity and declared stake.

**Sending**

48. Nothing leaves by a system path. The instance transmits nothing.
49. A member sends by the venue's own means, and records the sending with the bytes sent.
50. Each filing and communication is approved by a member before it is sent. Approving is kept separate from recording the sending.
51. Anything addressed carries the in-band stamp.
52. Everything the group sends or publishes carries its public identity and its declared stake.
53. One member approves, unless a project's owners have required a second member's approval for the acts they name (for example anything public, or anything at tier 2 or 3).
54. A plan is never published. A counsel packet is never published and is never fileable as it stands.

**Clocks, deadlines and business days**

55. Every deadline names its basis. The basis is one of five kinds: a rule (cited); the body's own commitment; a dependency; the group's own window; or the other side's stated deadline, which is never presented as a legal one.
56. Dates are computed in the office's local day, including a time of day where one applies and counts that run from service.
57. A deadline from a profile is counted in calendar days, or in business days on the profile's holiday calendar. The entry says whether a member has confirmed that calendar.
58. Computed dates are derived, never stored. No deadline is invented.
59. A clock entry computed from a profile's deadline is a proposal, kept apart. A member states every entry.
60. A missed date is shown as a question ("Noticed: no reply recorded by 25 Oct") with its derivation, until a member determines noncompliance on the record. A due threshold raises a question, never a violation.
61. A date that was met is shown with the same care as one that was missed.
62. Receipt is recorded as a fact (how, when) where the law counts from it.
63. An action to a body that owes the group no reply never records silence as non-response.
64. What the group itself owes a venue (service, filings, contact reports, a requester's own deadlines) is held as the group's own deadlines, distinct from a body's duties.
65. The group's own checkpoint is never a finding about government. A dependency date is a fact about sequence, never a legal deadline.

**Reminders**

66. A deadline reminder is the member's own request, set when the option is chosen, from defaults the member sees. It fires as asked. Its response offers another reminder or none.
67. An overdue date notifies once. A nearing date changes display only. No outside channel is used. Nothing repeats unless the member asks.
68. One date gives one reminder. A step's "by when" and the action's clock entry for the same date are one item. An adopted duty's "Noticed" item replaces the clock's overdue item.
69. A reminder is a record of a member's request. It is never part of the action's document.

**Addressees and names**

70. An action is addressed to a role, never to a private individual: a government office by role and body; a reporter by role and outlet; an organisation or another civic group by role; or a described audience.
71. An action asserting a breach is addressed to an office. An action about a person's statutory duty is addressed to the office that enforces it.
72. One action is made per office addressed. Others are copied on it. A venue's delivery point is held on the venue, never as the addressee.
73. The page may show who holds the office on the date, from the record. The addressee comes from the record's register of offices, never from a typed name.
74. A reporter's name is kept inside the group as the role's holder and is never published by the system.
75. Partners on a joint action are organisations by role.
76. A write-up or letter names the office and the official responsible in that role. Staff below that level are named only where the evidence turns on their own act, and each such name is pointed out for the member to confirm.

**Who speaks**

77. At a meeting a member speaks for the group, approved, stamped and held to every rule here, or as themselves, in their own notes and not as the group's act.
78. Press terms (on the record, embargo, release time) are noted on each press action.
79. A request for comment states that the reply may be quoted unless it says otherwise.
80. At signing, each request for comment still open on the case is shown once as one line of fact: whom the group asked, when, when the window closes, and what any reply received answers. No reason is asked, and it is never a gate.
81. No member is named spokesperson.

**The doctrine's limits**

82. Civicsmith takes no position on what policy should be, and does not rule on policy even when members or groups do.
83. Its outputs (published cases, suggested options, templates, guides, the assistant's drafts) never take or propose a policy position or a position on a vote. The planning run never suggests advocacy.
84. Policy advocacy and candidate support are not actions.
85. Political accountability means: asking officials to act on a breach; requesting oversight and audits; testifying to facts; asking a body to examine or apply an existing requirement; and supporting legislation that restores or enforces an existing requirement. Lobbying is an option only for the last.
86. In testimony prepared as the group's act, a sentence stating a policy position is pointed out for the member to remove.
87. Civicsmith must not be weaponised by members or groups with a policy agenda. Its only involvement in material that supports a policy position is assessing whether the positions taken are supported by the evidence in the record, and pointing out where they are not.
88. For that check, a member brings text they wrote. Each claim and position is shown as supported, not supported or contradicted. The text and its check are kept in the member's own hidden project: never in the group's record, never prepared, sent, recorded as the group's act or certified. The check carries no mark outside.
89. When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once as legal information. This includes thanks to an elected office whose holder is a candidate.
90. Any group may use Civicsmith. A group with a stake in a matter discloses it.

**The work varies, not the person**

91. A project may declare the kind of work it does (reporting, fixing, legal, oversight, other). This shapes what the assistant suggests and nothing else.
92. No attribute of a member gates, filters or orders anything. Nobody's reading of a notice is tracked.
93. Nobody assigns anybody. Nothing counts hours or measures members.

**Jurisdiction lives in data**

94. Kinds, venues, templates, offices, legal organisations, deadlines, holidays and the stages each law has come from a jurisdiction profile. A missing fact reads "undetermined", never a default.
95. The product's own kinds are only those whose rules it enforces: records request, request for comment, other. Every other kind comes from the profile.
96. Legal facts are shown with their citations at the moment they matter.
97. A member may draft a jurisdiction rule from its primary source, and a second member confirms it. The drafter cannot confirm their own rule. The rule applies in that group at once and may be offered to the shared profile.
98. For a tier 2 or 3 matter the confirming member is a professional, who states their qualification on that confirmation. The statement is recorded on the rule as an attestation of that one act. It is never held as an attribute of the member, and nothing else reads it.
99. A state is supported when a group there asks.

**Templates and guides**

100. Each profile carries an approved set of starting templates, written by a named person from public sources, reviewed by a professional, approved and attributed.
101. A template is offered only after a member has chosen the act.
102. A template version is never edited. A change is a new version. Each version carries its notes, its whole attribution, its reviews and its approval, and is approved by a member who is not its sole author.
103. Every approved version is offered for a filing, the latest by default. A retired template offers none.
104. A machine proposes template wording and nothing else.
105. Each profile carries a sourced procedure guide for each kind of action, labelled legal information, not legal advice. It lists the replies to expect and the routes in the profile's order, unranked. Groups may add their own guides.

**Risk tiers and the counsel packet**

106. Evidence is separated from legal strategy. Available actions are classified by risk, in three tiers (see "The three risk tiers").
107. A kind's tier comes from the profile, and an action's tier is set by a member. A filing is governed by the stricter. An undetermined tier is never read as tier 1.
108. A tier 2 filing carries its advisory note recommending legal review before filing.
109. At tier 3, counsel drafts and files. Tier 3 filing templates are excluded from evidence packages.
110. A counsel packet holds the facts with their citations, a chronology, exhibits with provenance, the norms' text, candidate legal theories and remedies, and any deadline that binds a claim. It is marked as prepared for counsel's review.
111. Counsel may be briefed at any stage, for a claim or for the group's defence, without a determination. The packet shows each matter's support as it stands.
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
121. Pressure against the group or its supporters is recorded as evidence wherever it arrives, on a received entry or outside any action, and can open an inquiry of its own.
122. Lawful demands are complied with openly.
123. Any member who can see an action, an entry, a case or a project may place a litigation hold there with a reason, and release it.
124. Nothing named in a hold is purged. A hold also stops a scheduled publication.
125. A plain notice telling members what to keep outside Civicsmith is prepared and sent by a member's own hand. Nothing records whether any member received, read or complied with it.
126. What counsel or another group needs to carry a matter on survives the group's disruption.

**What stays inside**

127. Three scopes of confidentiality exist. Each is set by a member's act with a reason, is removable the same way, and is never applied retroactively to anything already published.
128. A confidential act is seen inside the group and never in anything published.
129. A counsel matter is a project of its own. Only its members see counsel's correspondence and dates. It is never published or used as evidence. Its packets are marked privileged, with a warning on sharing outside.
130. A member's own role as a source is kept in their hidden project. The group's act rests on the documents they choose to share.
131. Promises the group made to people (an embargo, a source's anonymity) are notes on the action that every participant sees.
132. A published case's record of actions holds the group's outward acts only: never the plan's deliberation, never a confidential act, never a counsel matter.

**Responses**

133. A response is recorded wherever it is found.
134. Its outcome is recorded in the fixed outcome vocabulary, with the office's own status wording quoted beside it.
135. A reply to a request for comment is laid out claim by claim: new evidence, disputed without evidence, not addressed. A member lays it out. The assistant's layout is a proposal kept apart. Nothing rates a reply.
136. Each recorded response sets off a re-examination of every action taken or planned in the project and in projects linked to it by a response.
137. What the group chose changes only by a member's act.
138. A response that may itself be an infraction becomes a new matter, suspected until a member determines it against the norm that governs it. The member keeps it in the same project or a linked one, and the link is kept both ways.
139. The body's response is evidence. The group's own act never is.
140. A reply that is slow or unwelcome is not by itself an infraction. A missed date that a rule sets may be determined noncompliant.
141. The case changes only through evidence. A member's act puts a relevant reply on the published case's docket at once.
142. A body's promise in a response, or a report's required responses, may be adopted by a member as duties with their dates.

**Records requests**

143. A records request and its reply are one round trip.
144. Its due date cites a governing law, and every law that governs the body and the request is named.
145. A fee quote is held as evidence. It stays the group's correspondence, and the fact that a fee was paid cites it.
146. Reconsideration is a stage on the request. Mediation, an ethics complaint and a court petition are new actions linked to it, each with its own addressee, tier and clock.
147. A records request's next-stage due date lives on its correspondence entry.

**Escalation**

148. An escalation pursues one noncompliant determination. Each determined breach keeps its own.
149. There are seven stages: Discovery and Documentation; Notification; Clock Starts; Response Evaluation; Escalation to Legal Tools; Sustained Attention; Political Accountability.
150. Each stage has defined entry conditions, defined actions, defined timelines and documented trigger conditions for the next stage.
151. A met trigger proposes the next stage, with its age. A member advances it, or declines with a reason. The protocol never advances itself.
152. The proposal is computed from the record at the time of reading.
153. Any group or individual can start the protocol independently.
154. An escalation ends only when compliance is restored and the consequences are addressed.
155. Compliance is restored by a cure: a later act of the same office, determined compliant against the same norm and linked by a member as the cure. A fix made in answer to the group's notice counts as a cure.
156. Partial compliance is documented and does not stop the clock.
157. A member may stop pursuing an escalation, with a reason. Stopping is never shown as success or as ended, and proposes no next stage.
158. A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped.
159. A published record of actions shows "stopped pursuing" with its date. The reason stays inside unless a member writes it into the case.
160. A breach action joins its determination's escalation.
161. The plan never opens, advances or ends an escalation.

**Infractions: document first, and always offer the chance to fix**

162. For a matter that may be an infraction, the first option the plan offers is to describe and document it: what was done and by which office, the norm it is measured against, the evidence for each point with its grade, and what is still uncertain.
163. Documenting is first and the default, never a gate. A member who takes another step first records why.
164. Every plan for an infraction offers the violating party the chance to fix and remediate: a notice saying what correcting the act and remedying its harm would look like, with the law's period or a time the group sets.
165. The chance to fix is offered before any other step and again after each later step. The plan never withdraws it.
166. A notice offering the chance to fix, or a demand, asks only for what the rule requires, for remedy of the harm, and for the routes the law provides. Nothing is prepared that asks anything for the benefit of the group or its members.
167. When an action is prepared, the group's open items with the same office are shown as facts, never as a block.

**Plans**

168. A plan belongs to a project, never to a person.
169. A plan may open as soon as an inquiry does, before anything is published or determined, and may also rest on a compliant or unclear determination.
170. Suggested options come from reasoning over the matter, the routes the profile's guides list, and the group's own earlier plans. There is no fixed catalogue.
171. The planning run lists every option it proposes, with no cut-off, each collapsed to its summary.
172. A suggestion is kept apart and labelled as the machine's. It becomes an option only when a member adopts it.
173. An option left unticked is undecided. Declining one is an act with a reason.
174. A plan holds any number of scenarios. A scenario no longer in use is set aside by a member with a reason, kept, and may be restored.
175. A checkpoint's condition is written in words and judged by a member. The system never judges a condition.
176. The plan holds no costs, assignees or hours. It is not a project-management system.
177. A plan is open, paused or closed. A member closes it with a reason; a plan never closes itself.
178. A paused plan carries a reason and an optional date to look again. What it set running continues, and the plan says so.
179. Each matter records what the group wants to come of it, in the group's own words, and shows a plain state: documented, fix offered, acting, fixed, stopped, ended.
180. A closed plan keeps its reason, a closing summary and an optional note. The closing summary is a frozen copy of the "where it stands" view at the moment of closing: never machine prose, never published, never rated.
181. Notes and comments inside a plan are never published.

**Recognition**

182. Recognition is an action. It may rest on a compliant determination or a success record. Where the fix is only promised, that is shown.
183. Its text may name staff acting in their official roles and needs no individual's consent. A one-time reminder says that public thanks names them publicly.

**Carrying on, and watches**

184. When a member leaves a group or a project, the owners are told once which dated items routed their to-dos to that member.
185. Any member who can see an item may take it up by one act, which routes its to-dos to them.
186. Status reports may be drafted from the record. They are never required and never published.
187. At close, and when every duty adopted from a matter's promises reads met, members are asked once, for each watch the plan set running, whether to keep it until a date they choose or stop it now. Every watch then shows its end date.
188. A watch another plan or project relies on is shown but not offered for stopping.

**Joint action**

189. A joint text is approved in each group's own copy. Its fingerprint matches in each. Each signatory is added by its own organisation's act.

**Abuse of Civicsmith itself**

190. Anyone may report abuse of Civicsmith itself (fabricated evidence, harassment, impersonation) to Civicsmith's stewards. They may withdraw shared services (shared profiles, the template library, a public listing). They never edit a group's record.
191. Groups are given a plain guide to what they hold and who could compel it.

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

Asking a body for records or for comment; enforcing the group's own requests; complaining to an oversight office; speaking or testifying at a meeting; taking part as a formal party; working with the press; meeting officials; recognising success; acting jointly with other groups; briefing counsel; defending the group. A plan may be developed and acted on before any case is published, so a published case may carry a record of the actions the group has taken.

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

At any stage, the protocol shows the current stage, the available actions by risk tier, and the coming deadlines. Design Requirement 7 says the protocol "is designed to be mechanical: when trigger conditions are met, the next stage is proposed, and a member advances it. This removes the human hesitation that the protection system exploits."

The sources read for this spec do not state each stage's entry condition, acts, timeline or trigger. See "Standing".

### The three risk tiers

| Tier | Name | What it covers | What Civicsmith prepares |
|---|---|---|---|
| 1 | File Freely | Actions where an incorrect filing creates no lasting legal harm. Any individual can initiate them | A filing from an approved template, included in the evidence package |
| 2 | File with Caution | Actions where a procedural error could result in dismissal, typically without prejudice | A filing from an approved template, with an advisory note recommending legal review before filing. The counsel packet is offered |
| 3 | Do Not File Without Competent Legal Counsel | Actions where a loss on the merits could create adverse precedent binding on future litigants | No filing template. The evidence package identifies that the legal theories are available, explains the factual basis and why they require competent counsel, and gives contacts for legal organisations. A counsel packet is prepared for counsel the group names. Counsel drafts and files |

Design Requirement 8 gives the reason for the tiers: "to prevent well-meaning but legally unsophisticated actors from creating adverse precedent that could foreclose future, properly constructed legal challenges". It lists California examples under each tier. By rule 94 those examples are profile data, not product rules.

The same requirement holds that evidence packages, including "identification of which laws or policies appear to have been violated and the factual basis for that determination", are fully public, and that "The system minimizes financial barriers to escalation but does not provide or manage funding."

### Preparing and sending

A member chooses the act. Only then are a starting template and the procedure guide offered. A tier 1 or 2 filing is pre-filled from the record into an approved template version the preparer chooses, or into the member's own words, and every filled blank names its source. The text is checked against the record, and sentences that read as assertions are pointed out. A member approves. The member sends by the venue's own means and then records the sending, with the bytes sent.

### Documenting an infraction

The account may be written for a particular audience (the violating party, the group's members, an oversight office, the public) or broadly for all. Where enabled, the assistant drafts it, and members review, revise and approve each version. Without AI the same account is assembled from the record. Sent to the violating party, it invites their review and response within a stated time. When the group publishes stays its own choice. Reasons for taking another step first include a confidential complaint the office must not learn of, and a deadline that comes first.

### When a response arrives

The re-examination is deterministic. Dates are recomputed. Phases whose start now holds are opened and their options offered. Options whose premise or date changed are marked with why. The profile's next routes for that reply are offered. Where enabled, the assistant adds labelled proposals, run on the paying account for the act that recorded the response (the project's own where it holds one, otherwise that member's), within that account's limits and the project's and group's AI settings.

### Endings

Harm is addressed by a member's statement for each part. A member's act puts a dated outcome entry on the published case's docket at once, and the determination goes with the case's next edition. Members may draw on a closed plan's summary for the case's next edition. At close, the plan asks what the group would do differently, and the planning run reads the answer when the group plans again.

### Managing the work as it goes

The plan shows one timeline of everything the group has done and every coming date across its actions (the other side's deadlines, the group's own, phase starts, escalation stages), with a short "what's next" by date. It keeps a decision log of every choice, decline and change of course, with reason and date. The group may set its own rhythm for reviewing the plan; a review opens with what changed since the last one, and members record what they decided. Members may list the preparation an option needs, and any member may take up an item, with their own target date; the group sees who took up what. A "where it stands" view shows each plan's waits with their basis, next dates, holds, overrides, declined options and set-aside scenarios with their reasons, escalations and watches.

### What the action plan draft adds

The draft design of 29 September 2026 holds detail that Action v0.2 neither restates nor withdraws. It is a draft, and is given here as such:

- Option categories: mitigation, legal, awareness, journalistic, grassroots, other.
- An option's dispositions: open, chosen, declined, done, blocked.
- Within a project, a matter is in at most one active plan. Another project may plan the same matter its own way.
- Two kinds of time never mix: a plan's checkpoints are the group's own intentions, and a regulated date names its basis.
- A scenario may branch on another matter's outcome.
- The machine flags an option whose regulated date is past or unreachable, an outward option bound only to unestablished matters, a branch with no next step, an option bound to a matter no longer live, and a lobbying option that names no existing requirement.

### How far the capability reaches

The Capability Ladders set six rungs, with their state on 11 October 2026:

| Rung | A member can | State then |
|---|---|---|
| Recorded | Record an action to an office, its correspondence and its resolution | Usable, thin |
| Reached | Use everything built through screens, answer to-dos where they appear, manage the plan as it goes | Built, no screen |
| Guided | Get computed dates with their law, approved starting texts and guides, next routes, the group's own deadlines, any state's profile | Not built |
| Checked | Have asking kept apart from asserting, the record check on what is sent, the override grounds, the quick route, held and accepted findings, the advocacy check, the guards against misuse | Not built |
| Responsive | Record responses wherever found, have the plan re-examined, open new matters from responses, record pressure, place holds, adopt promises as duties, brief counsel at any stage | Partly built, not reachable |
| Complete and together | Record cures, harm statements, stopping, closing summaries, success records, recognition, watch end dates; take up items; act with partners | Not built |

The measure named for the first rungs is how many of the twenty use cases a member completes end to end on the new screens.

## Who does what

| | Does |
|---|---|
| A member | Declares a norm; determines; assesses consequences and success; chooses and declines options; judges checkpoints; states clock entries; asks for reminders; resolves each sentence pointed out; approves; sends and records the sending; advances, declines or stops a stage; links a cure; places and releases a hold; resolves an action; closes a plan |
| The assistant, where enabled | Prepares the comparison; proposes options, clock entries, governing laws, a risk tier, template wording and a reply's layout; drafts filings, communications and the account of an infraction. Every one is a labelled proposal |
| The system | Computes dates and consequences from the record; points out assertion and policy sentences; checks every sentence against the record; proposes the next stage when a trigger is met; marks overdue entries and changed options; re-examines the plan on a response; assembles "where it stands" and the closing summary; refuses an override without a ground |

## Settled and open

**Settled:** everything under "Rules", by Bob's approval of Action v0.2 on 11 October 2026 and by Design Requirements 7 and 8 as amended.

**Decided on 16 and 17 December 2026:**

- **"Norm" is the word for the wide sense.** The canon says "standard" for anything a government act is measured against. Bob's word for that is "norm"; "standard" now means a technical code such as a building or fire code. This spec uses "norm" throughout, except in quotations.
- **Norms leave this construct.** Action v0.2 lists the Standard among the action layer's constructs. The decision moves it to the substrate, as a shared norms package with four thin kinds over it: laws, standards, policies and judgments. Action reads norms and never owns them. Duties move to the law dimension.
- **A departure from a norm that does not bind is not a violation.** The canon already holds this (rule 9).
- **Action is in the beta.**
- **Only conclusions and findings supported by evidence through sound reasoning go into a work product.** Narrative enters only as declared bias, and bias is kept out of what a published case and its action options rest on.
- **Every outward act is a member's.** The assistant looks and proposes. A determination is never routed to the assistant.
- **Design Requirement 12 has a new wording,** approved by Bob on 17 December 2026: the one gate is the record's own evidence check.

**Where the sources differ.** These are stated, not resolved.

1. **Bias and the action options.** The decision of 17 December keeps bias out of the action options. Action v0.2 holds that "A plan may rest on premises not yet established, shown as hunch debt", with the gate at the outward act. Whether an option resting on an unestablished premise may still be listed in a plan, labelled, or may not be listed at all, is not settled by the sources.
2. **"Actions are based on cases."** Bob's chain says so. Action v0.2 holds that an action rests on the record: a plan may open with an inquiry, evidence-seeking actions are never held back, a determination may rest on findings checked and held without publication, and "a plan may be developed and acted on before any case is published".
3. **The override.** The decisions make evidence and reasoning a gate. Action v0.2 lets a member send an act asserting a breach without a determination, on one of two stated grounds with disclosure, and lets a member send a sentence the record contradicts by an open act with a reason.
4. **Who gets a counsel packet.** Design Requirement 8 as amended prepares it "for Tier 3" and "for counsel the group names". Action v0.2 and the `filings` purpose offer it at any tier and any stage, with named counsel required at tier 3 and optional below it, or for the group's own use.
5. **Tier 2 templates.** Design Requirement 8 lists court petitions under tier 2 with templates included. Action v0.2 says court-petition templates wait until a licensed professional can certify an output.
6. **Legal theories in a packet.** Design Requirement 8 lists "candidate legal theories and remedies" among a packet's contents. Action v0.2 says a packet "never says 'you have a claim'". Both stand in the canon; a contract must say how.
7. **"Activates".** The Functional Architecture says the protocol "activates" when findings reveal noncompliance. Design Requirement 7 as amended, and Action v0.2, have a met trigger propose and a member advance. The latter govern.
8. **Scenarios.** The action plan draft and the `action-plans` purpose paragraph say "up to three scenarios". Action v0.2 says "any number". v0.2 is the later and governing text.
9. **Published findings only.** The first sentence of the `conformance` purpose says a determination rests on published findings. The same paragraph, and Action v0.2, give three kinds.
10. **Monitoring.** Action v0.2 relies on monitoring to watch clocks, duties, triggers and watches and to tell members. The harvest map places action before the beta and monitoring after it.

**Not yet, as the canon records it:**

- Certification of an output by a licensed professional, and with it court-petition templates.
- Compensation claims for formal parties.
- The question "if this finding holds, what could we do, and what else would have to be true?"
- Joint approval across groups is designed and not built. How one group's strength composes with another's is unanswered.

**Open, from this reading:**

- The seven stages' entry conditions, acts, timelines and triggers were not read.
- The words members see for the three risk tiers, and the full fixed vocabularies, are not in the sources read.
- Regulator and agency judgments are not held in the old code. A determination against one waits on new work in the judgments dimension.

## In the new architecture

- **Package and tier:** one slice, `slice/action`. The harvest map places thirteen old modules in it: `conformance`, `consequences`, `action-grammar`, `action-records`, `actions`, `action-holds`, `action-clocks`, `action-replies`, `filing-templates`, `filings`, `escalation`, `action-plans`, `plan-work`.
- **Wave:** the action wave, after the first spine and before the beta.
- **Modes:** every one of these modules is marked DEFER, only because none has been examined. Each gets a real mode when its turn comes. `action-grammar` is noted as a pure grammar that lifts.
- **Norms:** read from the substrate. `substrate/norms` answers what was in force on a date and whether a norm binds a body (binds, benchmark or undetermined), with `substrate/law`, `substrate/standards`, `substrate/policies` and `substrate/judgments` as thin kinds over it. Duties are in `substrate/law`. These are wave S2.
- **`kernel/work`:** preparing a comparison, proposing options and drafting are looking, and may be routed to a member or to the assistant. A determination, an authored reason, an approval and the sending are never routed.
- **`kernel/ops`:** the assistant's caller class reaches only the ops of this slice that look or propose.
- **Feed items:** the old `action-producers` module is dropped. The slice registers its own feed items.
- **Screens:** the old `screens-action` module travels with the slice, in the action wave.
- **Storage scope:** plans, determinations and escalations are in the project scope. The map does not say where actions, correspondence, clocks, holds, filings or the template library live. A counsel matter is a project of its own.
- **What the slice needs from others:** findings, the publication checks, the docket and the sentence check from `slice/publication`; accepted findings from `slice/import`; offices by role from `substrate/organisations`; dates from `substrate/time` and the civil-time foundation; the jurisdiction profiles; and the scheduler for clocks. The map does not place the jurisdiction profile's templates and guides.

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
- `build/modules.json`, for each module's layer.
- `docs/harvest/HARVEST-MAP.md` (sections 2, 4 and 6), `docs/harvest/SPLIT-DESIGN.md` (the scopes table) and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.
