# Membership and authority

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Membership_Architecture_v2.md` | In force. Version 2.0 of 26 July 2026, "specified by Bob Krause in session", with each section confirmed by date and amended in place through 9 October 2026. It is the specification the old build works from. Its §9 is declared debt, its §10 a sketch, and two items of its §11 are not enacted | Whole. The status header and the lists of what was built were skimmed for standing only |
| `docs/development/AUTHORITY-AND-TRUST.md` | Bob's rulings of 30 and 31 July 2026, recorded as settled. A level-2 design that serves this construct and, equally, intake and provenance. Its section on rendered capture was closed by design on 21 September 2026 by a design session under Bob's delegation, not by Bob | Whole |
| `build/requirements/` for `member-roster`, `membership`, `project-roster`, `credentials` | Module requirements | The "Purpose" section of each only |
| `build/requirements/sources.md` | In force; approved by Bob, 30 September 2026. Its requirements R16 to R22 were added later, without a new approval; R21 and R22 are marked not yet met. Two of its readings are named to Bob and not ruled: the "one rank below" grade cap, and that the marks and stored details are never exported | Whole, apart from its status paragraph |
| Bob's decisions of 16 and 17 December 2026 | Decided, as `HARVEST-MAP.md` section 6 records them. `SPLIT-DESIGN.md` is a proposal on paper, not a decision | Through `HARVEST-MAP.md` sections 2 and 6, `PRINCIPLES.md` and `SPLIT-DESIGN.md` |

Many rules below were made not by Bob himself but by design sessions working under his delegation, or by builders closing a gap. "Settled and open" says which.

Not read: the canon's own rulings on confidential sources and on an anonymous member's testimony, which sit in the Intake Doctrine, the Publication document and the Content Framework. Where this spec states them it says so, and it rests there on `PRINCIPLES.md` section 3.6a, not on the sources themselves. Those rules belong to the specs for intake and for publication.

The home document speaks of "Information", "Focus" and "Project". It notes that the live name for a Focus is an inquiry. This spec writes "captured material" and "question". Bob's decision of 17 December 2026 gives "focus" a new sense: a project is a focus on the record, not a container for part of it. The legacy record type is therefore called a question here, and "focus" is used only in Bob's sense.

Words a member reads say "team"; identifiers, codes, operations and tables keep "group". This spec writes "team" for the construct too, and "group" only in identifiers and quotations (Bob, 17 December 2026, harvest map §6, item 60).

## What it is

Membership is how one team's copy of Civicsmith knows its participants: a stable name for each, which may be anonymous; who administers; what each member may do; and who works on which project and may see it. Authority is the set of rules that say who may perform which act, and what an act is worth when it arrives by a machine credential instead of a person's own session.

The construct adds accountability and access control. It does not add integrity: "Membership adds accountability and access control. It does not add integrity, and must never be described as though it does."

## Why it matters

- "An organization whose product is provenance must be able to account for its own." Every consequential act must be attributable to a participant.
- Every other package asks it two questions on every call: who is asking, and what may they see.
- It is where a team under pressure is protected from capture by one person, and where the limits of that protection are stated plainly.
- It scopes a project's thinking before publication, which is "the material with strategic and tactical value".
- Exit depends on it: "a group that cannot leave is a group that can be held."

## Terms

| Term | Meaning |
|---|---|
| Member | A participant in one team's copy. Membership never crosses a team boundary |
| Cover | The label an administrator gives a participant to tell them apart on the roster. Not a claim about who they are in the world. The same label is one of the attributions a member may choose for published work: it is published only at the member's choice |
| Handle | The name a member chooses at enrolment. It is what the record shows |
| Pairing | A member's cover and handle seen together |
| Founder | The person who claimed the copy. The founder's session sees what an administrator sees. Founder and operator are roles, which one person may hold |
| Administrator | A member with the custodial powers over membership, and no powers over projects |
| Root of trust | Whoever can set the hosting credential (the canon's `ADMIN_TOKEN`). Today this means "whoever controls the hosting account" |
| Operator | The holder of the root of trust, acting by the founder's session or by a bearer credential |
| Capability | A working power an administrator grants a member: contribute, publish, create projects, administer |
| Expertise | What a member declares they hold (a licence, a profession). An administrator may confirm it. It gates nothing |
| Session | A person signed in as themselves |
| Machine credential | A credential with no member behind it: an operator's bearer token, a probe, or an AI credential |
| Principal | The member an AI credential was minted for and acts for |
| Owner | A joined participant of a project who holds authority over it. Ownership is a set |
| Position | A member's relation to a project: uninvited, invited, joined, owner |
| Sight | What a caller may see of a project: nothing, its existence, or its contents |
| Discoverable | A project whose existence and name every member may see |
| Hidden | A project the uninvited cannot see at all |
| Skeleton | What an invited member who has not joined sees of a project: the questions it stands above, the captured material it cites, and the actions it initiates |
| Source | The person behind a capture that was given to the team, not fetched |
| Disclosure | One dated entry in a source's history: what was revealed, how, to whom it is known, with its evidence |
| Provenance authority | Who served the bytes at each hop of a capture's route |
| Content authority | Who issued a document |

## Rules

**What membership is and is not**

1. Membership is scoped to one team's copy. Nothing in it crosses a team boundary, and an administrator administers that copy and nothing else.
2. Membership is not integrity. The record's integrity rests on the store's own rules, not on identifying callers. "A hostile authenticated member can corrupt the record no more than an anonymous one can."
3. Membership is not a security boundary. The load-bearing fence is between the working record and the published record. Any credential, if compromised, exposes what its holder could see.
4. No interface may describe the administrator model as though it bounds the root of trust, or imply that governance decides who runs the machine. No interface may imply that hiding a project protects it from the root of trust or from a compromised credential (rule 3).
5. In a team of one, the solo participant is the administrator and none of the membership apparatus is visible until a second person exists.
5a. No one outside a team decides who may form a team or who belongs to one. Within a team, membership and project membership are the team's own acts, recorded and attributed: administrators invite members and set their capabilities (rules 26, 38, 39, 49 to 54), and a project's owners decide who joins the project (rules 68, 118). Neither is a judgement of a member's work, which no tool and no person may approve or reject. This is Design Requirement 12 as narrowed by Bob, 17 December 2026 (harvest map §6, item 48): "All tools are advisory, transparent, and optional. No tool, and no person, has authority to approve or reject a member's work. No one outside a group decides who may form a group or who belongs to one; within a group, membership and project membership are the group's own acts, recorded and attributed. The one gate is the record's own: …"

**Cover and handle**

6. A cover is required. An administrator assigns it when the invitation is made.
7. A cover is a distinguishing label, never a legal name. Wherever the field appears it is labelled and documented that way.
8. A handle is chosen by the member at enrolment and is unique across the team's copy.
9. The record shows handles: the author of a write, the attestor of a ratification, the capturing member of hand-carried material, a project's participants. Members and the public see handles.
10. The record never stores a cover alongside content, except where the member chooses attribution by cover. The handle is the join key everywhere.
11. Only administrators see cover and handle together, except where the member chooses attribution by cover.
12. Whether a member's pairing is published is decided per member, by the member or by an administrator; where the two differ, the member's choice governs. Known and anonymous members coexist without structural difference.
13. The id `admin` is reserved for the founder and is refused to any member.

**Administrators**

14. One administrator is enough. A team may run with one and invite ordinary members from the start.
15. Setup recommends a second administrator once, says why, and never again. It says once that a team with one administrator depends on that person and on the hosting account.
16. Setup asks who holds the hosting account and records the answer.
17. The first administrator may add a second alone. Every later addition needs the endorsement of every existing administrator, each from their own session, and no invitation issues before that.
18. An administrator's proposal, made from their own session, is their endorsement and counts once.
19. No single administrator may strip another. Removal takes a majority of all administrators, counting the target in the total and not letting the target vote. Ties do not remove.
20. With two administrators, removal is impossible.
21. Only the last administrator is stopped from stepping down.
22. Deactivating an administrator's membership needs the removal vote. Restoring a former administrator's status needs the addition process; reactivating them as an ordinary member is one administrator's call.
23. A removal is recorded with the deciding administrators and a reason.
24. The voter in an endorsement or a removal is named by the system from the signed-in session, never by the caller.
25. Removing an administrator is a two-part act. The interface says at that moment that the hosting credential must also be replaced and the hosting account's membership reviewed.

**What an administrator may do**

26. An administrator holds these powers, and only these. Over membership: add a member; deactivate and reactivate a member; set a member's capabilities; confirm, and withdraw confirmation of, declared expertise, another administrator's included; approve signing keys. Beyond membership, as later entries give them: adopt a bias set for the team (spec 07, rule 38); declare, revise or retire the team's aspiration (spec 08, rule 2a); enable a file safety tool (spec 02, rule 156); choose whether members are told about court orders (spec 12, rule 153a); grant translation of a language to named members (spec 12, rule 145); pause and resume unattended fetching (spec 10, rule 8a); resolve a To-do, or decide a task, whose subject they may see, and receive a task no owner can (spec 12, rule 15; spec 14, rules 59a, 60a); set the team's display name and logo, and list the team in the public directory (spec 13, rules 90, 92, 160); choose the release an update installs (spec 15, rule 54a); clear an AI account stopped for a credits charge, and switch off re-testing they pay for (spec 11, rules 42c, 48a); record a pattern's false-alarm rate (spec 17f, rule 76). Nothing else is an administrator's.
27. A member is never deleted. Deactivation ends access and leaves the history intact. Reactivation restores the same person, handle and history.
28. Administrators do not touch project participation. They do not invite to projects, remove from them, or deactivate or reactivate them. The one exception is rule 87.
29. Sight and authority are separate. The custodial role may audit what it is allowed to see and "direct nothing".
30. Administrators do not run the copy. Setting how hard the copy fetches from a given host (its appetite) is the operator's, reached by the founder's session and the operator's bearer credential, and by no administrator. An administrator may see that state.
31. Every change to a member's status records the actor whose act caused that change. Who invited a member is recorded as its own fact. A row written before either rule reads "not recorded" and is never back-filled.

**The root of trust**

32. The holders of the hosting credential are the root of trust for the team. Membership does not and cannot constrain them.
33. Holding it must be a deliberate, named arrangement, shared among at least two individuals and transferable.
34. Hosting access and administrator status are separate things, held by different people wherever a team can manage it. The hosting account is never one person's personal login.
35. The claim page and the last setup screen tell the team plainly who controls the copy: whoever can sign in to the hosting account can replace the one-time password, claim the copy again, read everything in it and lock everyone else out, and no vote of the administrators can stop them.
35a. That block is written as practical steps: use an account that belongs to the team, not a personal login; add at least one other trusted person to it; where possible let someone other than the administrators hold it; and the same account is the way back in if the password is lost. The standing card of rule 36 also shows the date the copy was last claimed or re-claimed, where the copy can show it. No acknowledgement act is recorded.
36. Administrator settings carry a standing card, "Who controls this copy", with who the team recorded as holding hosting access and when.
37. Authority does not carry from one part of the record's namespace to another.

**Capabilities and expertise**

38. Four capabilities: **contribute** (create and revise working material); **publish** (ratify, which also needs a registered signing key); **create projects**; **administer** (the roster, capabilities, key approval and member lifecycle, never project participation).
39. An administrator sets capabilities at invitation and may change them afterwards.
40. A capability a member does not hold is absent from their interface, not shown and refused. The operation refuses anyway, because "an interface is not a boundary".
41. For publishing, "the capability governs the surface; the key governs the authority."
42. An administrator holds every working capability. Nobody can grant, deny or edit an administrator's capabilities, the administrator included.
43. Capabilities gate a session, not a credential. "A machine credential has no member behind it and therefore holds no capabilities." No interface reports a credential class as holding one.
44. Expertise is declared by the member and confirmed by an administrator. The two are different claims by different people, and the roster shows which it is showing.
45. Confirmation gates nothing. An unconfirmed entry costs no capability, sight or access.
46. Withdrawing a confirmation adds an entry naming who withdrew and when. The original stays readable.
47. A member writes the label and never the confirmation; an administrator writes the confirmation and never the label.
48. A project owner may ask for a check by naming an expertise. The request reaches every member who declared it and can see what is to be checked; the first to take it owns it. The request gates nothing, and one nobody takes is shown to the owner as untaken.

**Invitations and enrolment**

49. An invitation is a one-time link. The administrator sends it by whatever channel they choose, and the system keeps no record of the channel.
50. A used link resolves to nothing and carries no record of what it addressed. A leaked link reveals neither the team nor the invitee.
51. At enrolment the member chooses a handle and a password. The cover and capabilities are already attached and are not the member's to edit.
52. An administrator may create a website key, with which the team's own website asks for a one-time invitation for one person.
52a. The website key lives on the website's server, never in a public page.
53. An administrator may enable one reusable join link. It is off unless enabled, and can be replaced or switched off at once.
54. The website key and the join link invite only ordinary members, never an administrator, with the capabilities the administrator chose (contribute by default), under a daily cap the administrator sets.
54a. The website key and the join link are credentials an administrator issued; using one is a member-side act, not a call by someone outside the team (Bob, 17 December 2026, harvest map §6, item 70).
55. Every invitation or join made that way is listed for the administrators, as "through the website" or "through the join link".
56. A website invitation expires after seven days unless the administrator chooses otherwise. An unused one can be withdrawn.
57. Civicsmith sends no email. The website or the approver sends the link.
58. Creating a key or enabling the link shows once that anyone let through can join and see the team's shared work, including people the team is looking into, "so sensitive work belongs in hidden projects".
59. A signing key is registered only to a member who has enrolled and is active. Nothing attests in a membership's name before enrolment.
60. The roster of keys says, for each key, whether a signature under it would be accepted now, and why not where it would not.

**Projects: creation and names**

61. Authority over a project belongs to its owners. Administrators hold none.
62. A member with create-projects creates a project and is its sole first owner.
63. A project created by a machine credential has no owner, "because there is no member behind a credential and inventing one would put a name on the record that nobody holds."
64. A project's name is unique across the team's copy, in every lifecycle state, deactivated projects included.
65. Names are compared without regard to case, with runs of spaces collapsed, and after Unicode normalisation (NFC), so that "two titles a member cannot tell apart on screen must not be two names". Existing titles stay as written; a pair found colliding after normalising is stated, never renamed. Normalisation is not built.
66. Name uniqueness is enforced where the record is written and in the checks, not in the interface.
67. The system assigns a project's id. A caller who supplies one is refused, with the same answer whether or not that id exists.

**Projects: participation**

68. Only owners invite, and they invite by handle.
69. An invited member joins by their own act. A grant of a request to join is an invitation, never a join.
70. An invited member who has not joined has view rights only, over the skeleton. A joined member has the working rights their capabilities allow.
71. The skeleton excludes the project's own content, its analysis, its work product, its evaluations, its session log and its participant list.
72. A joined member may ask to leave, with a short comment. Asking does not remove them.
73. Only an owner removes a participant. The owner may attach a comment. An owner is not removed this way.
74. Every participant sees the handles of the other participants and which are owners.
75. Every act that changes a project, its participation, what it produces or who may see that, checks the actor's own position in the project. Being able to see a project never authorises acting in it.
76. Revising a project's document, its citations, its stance, its conclusion and its feed's judgements needs a joined participant. Adopting a bias set into the project needs an owner.

**Projects: ownership and lifecycle**

77. Ownership is a set. An owner is a joined participant with the owner flag.
78. A project always has an owner. One owner is the floor, and a project run by one person is a normal and permanent condition.
79. The sole owner may add a second alone. Every later addition needs the agreement of every existing owner.
80. Removing an owner takes a majority of all owners, counting the target and not letting the target vote, except with exactly two owners, where both must agree. Ties do not remove.
81. Removing ownership leaves the person a participant.
82. The last owner may not leave and is told to transfer ownership first. An owner who is not the last may leave.
83. Ownership changes are recorded with the deciding owners and a reason.
84. Only owners deactivate and reactivate a project. Deactivation is the project's own closed state with the reason "abandoned", not a second switch.
85. Any joined participant who holds create-projects may fork a project. The forker is the clone's sole owner; the clone carries no other participants; its name must be new; it records where it came from; and it does not inherit the original's sight setting.
86. A fork does not disclose the original to anyone who could not already see it.
87. An administrator may add one owner to a project when every existing owner of it is inactive. This adds and never replaces. It is recorded with the administrator, the new owner and a reason, and every participant can see it. It does not change the sight setting.
87a. The condition is every owner, not any owner, so an administrator cannot reach a live project by deactivating one person. Reaching a project with an administrator among its owners also needs the vote to remove an administrator. The inactive owners keep their rows; one later reactivated is an owner again, beside the added one.

**Projects: sight**

88. A project is discoverable or hidden, and nothing else.
89. Only an owner sets it. The setting is an owner's recorded act, with the owner, the date and an optional reason, kept as a history. It is not a field of the project's document.
90. A creation or fork that carries no setting is hidden. Every project that existed before the setting did is hidden until an owner changes it.
91. The create and fork screens ask the creator to choose, with neither option preselected, and send nothing until one is chosen.
92. A machine credential never sets a project discoverable. A project with no owner is hidden.
92a. Sight at the level of existence is given only to a member's session outside the project's participants. The operator's bearer classes are unchanged by the setting: they already see every project (see "Two kinds of machine credential" below).
93. To an uninvited member, a hidden project is not visible at all: "Not its existence, not its name, not its references, not its participants."
94. Every act and every read that names a hidden project answers a caller who cannot see it exactly as it answers an id that names nothing.
95. Sight is asked before position, so a refusal about position is only ever given to someone who can already see the project.
96. A refusal never names or describes a project the caller cannot see.
97. Name uniqueness is the one thing sight yields to: refusing a taken name tells the caller that a project with that name exists, and nothing more.
98. A discoverable project shows every member its existence and name, and accepts a request to join. Its contents stay private to its participants exactly as a hidden project's do: its references, participants, owners and lifecycle state are not shown.
99. One exception, for questions: a question shows the name of every discoverable project that draws on it; a step, a wait, a shared-cost notice and a conflict between conclusions name the other project when it is discoverable. A hidden project is never shown, named or counted in any of these.
100. Asked about a discoverable project they do not take part in, a member is told they are not a participant, with the project's id and name and nothing else. They are never told it does not exist.
101. Record reads do not widen for a discoverable project. Its existence reaches outsiders through one new read, the directory, and through the positional refusal of rule 100, besides the question exception of rule 99. The directory lists the discoverable projects the caller is not in, each with its id, its name and the state of the caller's own request.
102. The directory is paged, and says what limit it applied and whether more exists.
103. Administrators and the founder see every discoverable project in full, with its participant lists.
104. Of a hidden project they were not added to, an administrator sees only its existence, its name and its owners, "so that the custodial role can place a legal hold or act on a complaint". They see its contents and other participants only if its owners add them.
105. An administrator's roster lists, for each member, only the projects the administrator can see in full.
106. Administrators and the founder see a project's sight setting and its history and cannot change it.
107. A count is a disclosure. Every count, ranking, page limit and tally served to a member is taken through that member's own sight, so creating or changing a hidden project leaves an outsider's answers unchanged.
108. An id for anything some caller may be refused sight of (a project, a case, a draft, a review copy, a task) carries no count. It is drawn at random, and once drawn is never issued again, whatever is later purged.
109. A lead is readable by its author and by those it was shared with, never by administrators as such.

**The shared record**

110. The evidence stays shared. Captured material and questions are visible to the team's members generally. The exceptions: testimony, identity claims, interest checks and hypotheses held in a hidden project stay fenced and uncounted, and policy text captured from a hidden project's confidential material answers as absent.
111. What participation scopes is "the group's thinking: where an argument has got to, what has been ruled out, what is being prepared."
111a. Publishing a case opens what the case carries: all its supporting evidence and reasoning, a source's identity still withheld (rules 132, 133). Whether publishing also opens the rest of a hidden project's thinking (lines ruled out, hunches cleared, notes) is an option the publisher chooses; the publisher is the owner whose signature commits the case (rule 140; Bob, 17 December 2026, harvest map §6, item 67). The publisher chooses one of three: keep closed, open to the team, or open to the public; the default is closed (Bob, 17 December 2026, harvest map §6, items 57 and 66). Whichever is chosen, nothing about a source opens that rule 133 withholds.
112. A project does not own a line of inquiry. "Anybody can ask a question related to anything - even something also being explored in a project they're not a member of." (Bob, 18 September 2026)
113. Whether a member may start a run over a question never depends on a project the member cannot see.
114. A hidden project's run output "is the PROJECT'S THINKING until something outside uses it; the bytes stay shared, only the run's attribution is withheld." (Decided 24 September 2026 by a design session under Bob's delegation, not by Bob himself.)
115. A project's interest in a piece of captured material is a property of the project. The material carries no record of who cites it.
116. Every derived reverse link into a project is filtered by the viewer's position. An unfiltered index "would leak the interest graph to every member and would be a defect."

**Requests to join**

117. A member who can see a discoverable project and is not in it may ask to join, with a short comment. One open request per member per project.
118. An owner grants or declines. Administrators see requests and answer none.
118a. A grant is refused, and the request left open, when the requester is no longer active or is already a participant (for example, invited directly meanwhile).
119. A request is seen by the requester, the project's owners and administrators, and not by other participants.
120. A requester may withdraw, and may ask again after a decline or a withdrawal.
121. Setting a project hidden lapses every open request. The requester keeps sight of their own request record only.
122. A project whose owners are all inactive still records requests. The requester is told the request is open, never why it is unanswered.
123. Requests, comments, answers, the answering owner and the dates are recorded and never edited.

**Sources and anonymity**

124. The capturing member is never recorded as the source of what someone else gave them.
125. A source may be named or unnamed. A capture's stated source never changes.
126. A source is held as a dated, attributed history of disclosures, never as one overwritten field. A later entry supersedes an earlier one on reading; none is edited.
127. A disclosure says what was revealed (a link between pseudonyms, an attribute, a name), how (by the source, in a filing, by a third party, by a hostile party), and to whom it is known (a member, the team, the public). Evidence is required.
128. A hostile disclosure is kept as the exposer's claim and reads as not confirmed by the team. Confirming it is a separate entry and needs the source's consent.
129. The team may record that a detail is known without storing its value. No read then answers one.
130. A stored detail names the members who may read it, at least one. Every other viewer sees that it is withheld. Each such read is logged, and the log is read by those members and by administrators.
131. A claim that two sources are one person is recorded with its evidence and does not merge their histories.
132. A consent covers one entry for one audience and is permanent for anything published under it. A withdrawal binds only later publications.
133. A detail about a source may be shown to an audience only under a standing consent, or because it is already public elsewhere with a citation. "The group is never the first to make a detail more public."
134. A source with no account may consent or withdraw by presenting the secret they knocked with. Every failure there gets the same answer.
134a. A source with no account is a caller who is not an authenticated member, so what they send is material held in an inbox, never record state, until a member acts on it (Bob, 17 December 2026, harvest map §6, item 53). Their consent or withdrawal enters the source's history only when a member records it, as the source's, with the presented secret as its evidence.
134b. A withdrawal waiting in the inbox holds any publication that names the source until a member records it (Bob, 17 December 2026, harvest map §6, item 69).
135. The tables holding a source's disclosures, stored details, read log and paid-service marks are exempt from purge. A detail's value is never written to a log, an error or a notice to another part of the system. The link from a source to a person is never exported; that the disclosures, stored details, read log and marks are never exported is a reading named to Bob, not his ruling.
136. A result from a paid or account-gated service is marked only by the member who captured it, on their own account. No machine may mark one, nothing is taken in bulk, and what the member searched for is not recorded. Such a result is cited at a lower grade than a public capture of the same page.

**Who delivers an act, and what a machine's act is worth**

137. "The credential that delivers an act decides when the record changes, and the record names the actor."
138. No operator bearer token delivers an authored act. It is refused, by name, at the three votes (endorsing an administrator, removing one, and setting a member's capabilities) and at ratification.
139. An AI credential, and a bearer token carried in a member's name, are refused every custodial act.
140. A case is committed only under the signature of an owner of the publishing project.
141. A case is delivered only by a joined participant of that project, or by the founder as the interim publishing route. An enrolled administrator with no role in the project may not deliver it. "Delivering is carriage, not direction."
142. A project's own document is never published by ratification.
143. An act delivered by a machine credential is recorded as the credential's class, never as a person. It endorses for nobody.
144. The operator's bearer token may still invite a member, propose an administrator, deactivate a member and register or revoke a key. Each is recorded as the operator's act. Refusing it "would only pretend to bound" the root of trust.
145. Deciding that the evidence supports a capture's provenance route is a named member's judgement: "a standing statement in the record with nobody's name on it is not a statement." The canon states this for provenance-route judgements. Closing the bearer route that still writes them is ruled and not built.
146. An AI credential sees no more than its principal. What its principal cannot see answers it as absent.
147. A run is driven and closed only by its principal. No member ends another's run, administrators included. A run nobody drives ends by its own limits.
148. A run names its context, a question or a project, from a closed list. A run over a project needs a joined participant. A run over a question consults no project.
148a. The context kind a run names must equal the type of the item it names; a mismatch is refused, and an id the caller cannot see answers as absent. Runs already stored under a wrong kind are never rewritten.
149. A measurement may be recorded by a person or a machine on the same terms, and may never move a grade.
150. Acts addressed to the operator's credential, such as a deployment's own test battery and maintenance pass, are no member's act and are recorded as unattended by decision.

**The authority of a captured document**

151. Authority follows the data, not the code that rendered it. "Which tool executed the rendering does not matter."
151a. A rendered capture's content authority is determined as the host only when the host alone supplied the render's data and ran its code. Otherwise it is undetermined, with a dated basis naming each other origin.
152. Content authority is determined or undetermined, and its basis is recorded and dated in both cases.
152a. Where authority can be determined mechanically, it is assigned during capture; where it cannot, it is marked as needing a human or an AI, and every capture so marked is kept on a visible record to be followed up (Bob, 30 July 2026). Mechanical determination is not built.
153. An undetermined authority raises a task. The task is a team-scoped record that may name a project as its focus. Where it names one, the task goes to that project's owners (the source's "project manager" is the owner role; there is no third role); where it names none, or the project has no owner, to a team administrator. Who may see the task follows the rule for a hidden project's thinking. The assignee may forward it to the member best placed to attest.
154. A task's field limits are enforced when it is written, and the task record assumes no particular surface.
155. A capture may be published only if its route is recorded, every hop names who attests it, and an undetermined content authority is stated with a dated basis. "Publishing 'we do not know who issued this, and here is when we recorded that' is honest."
155a. A capture's route is an ordered chain of hops from the team back to the origin. Each hop names who, what they assert, the evidence, and whether the assertion is cryptographically bound or merely stated; confidence is recorded per hop. The grade is a function of the chain, not of the method: an archive-sourced capture is two hops, the weaker unsigned, and grades below a direct capture of the same document. "Grade tracks directness, never technique."
156. Trust passed through an intermediary such as an archive is accepted when it is disclosed in the route and the grade is adjusted. "What is inherited is the FACT OF PUBLICATION, never the CREDIBILITY OF THE CONTENT."

**Export**

157. A full export of the working record requires the root of trust, not administrator status.
158. Every such export is recorded and never edited, and every administrator is notified, and nobody else.
158a. The notice is in the app's queue only. No act yet clears it, so it is bounded to the export log's newest 200 entries and says so.
159. Rebuilding and verifying the published record requires nothing: no account, no permission, and no surviving copy of the team that published it.
160. An export carries its own manifest and is checked on both sides. "The receiving instance trusts nothing the sending instance asserts."

## How it works

### Names and the roster

An administrator makes an invitation, attaching a cover and capabilities. The invitee opens the one-time link, chooses a handle and a password, and is a member. From then on the record shows the handle. The administrators' roster is the only place the cover and the handle appear together.

The canon states the residual risk plainly: the table that pairs covers with handles "lives in infrastructure subject to legal process", and the protection works only if teams use covers that are labels and not legal names.

### Capture of a team, and its limits

The rules on adding and removing administrators are built against one threat: a captured administrator who recruits confederates and votes the honest ones out. Agreement of all on addition closes that. Removal by majority, with the target counted, makes removal impossible at two, unanimous among the others at three and four, and looser as the team grows. "The rule fails only to a colluding majority, and nothing survives a colluding majority."

None of this reaches whoever controls the hosting account. Replacing the hosting credential returns the copy to an unclaimed state, to be claimed afresh. That is the escape from a captured administrator, and it is equally the way a hosting-account holder takes the team over. The canon records this as debt, not as a defect: the root of trust is a single credential with no shared custody, no audit trail in the record and no rotation short of re-claiming. What it should be for a team is undecided.

### A member's position in a project

| Position | Sees | May do |
|---|---|---|
| Uninvited, hidden project | Nothing. Every answer is as for a project that does not exist | Nothing |
| Uninvited, discoverable project | Existence and name, in the directory | Ask to join |
| Invited, not joined | The skeleton | View; join |
| Joined | Everything, subject to capabilities | Work; fork; ask to leave |
| Owner | Everything | Invite, remove, set sight, deactivate, vote on owners, answer requests, publish |
| Administrator, not added | A discoverable project in full; of a hidden one, its existence, name and owners | Nothing, except adding one owner when every owner is inactive |

### Why the evidence is shared and the thinking is not

"Compartmenting the evidence would fracture the thing the record exists to be, and would mean a member working on one project could not see material another project had already gathered." So a capture, a passage or a reading produced inside a hidden project stays in the shared record and in every count of it. What is withheld from outsiders is the fact that the project looked: the attribution, the project's references and anything that would let a member infer the project from a number or a gap.

### A source's history

A source's identity is not a setting. It is a ladder, read from the history of disclosures: unknown; the same knocker as before, proved by the secret; partly known; known to the team; publicly known. Each rung comes with who knows and how. What may be published about a source is answered per audience, from consents and from what is already public elsewhere, and nothing is said about the rest.

### Leaving

There are two exits. A team that controls its hosting account takes a full, verified export of the working record. Anyone at all, a member or a stranger, can rebuild the published record from what was published. "If the root of trust itself is captured, the remaining members leave with everything published and lose the unpublished thinking." The canon calls that a real loss and the correct trade, since the unpublished material is what must not be extractable by whoever acquired a credential.

## Who does what

| | Does |
|---|---|
| A member | Chooses a handle; declares expertise; joins and leaves projects; asks to join; forks; captures hand-carried material; marks their own paid-service results |
| A project owner | Invites and removes participants; sets discoverable or hidden; answers requests to join; votes on owners; deactivates and reactivates; signs the project's case, and as its publisher chooses whether the rest of a hidden project's thinking stays closed (the default), opens to the team, or opens to the public; ratifies a sweep (spec 10); asks for a check by expertise |
| An administrator | Invites, deactivates and reactivates members; sets capabilities; confirms expertise; approves signing keys; votes on administrators; rescues a project whose owners are all inactive; adopts a team bias set; grants translation; records a pattern's false-alarm rate; sees, and directs nothing else |
| The operator | Holds the hosting account; claims the copy; takes the full export; sets what belongs to whoever runs the machine |
| A source | Consents to, or withdraws consent from, what is shown about them, with or without an account |
| A machine credential | Looks and proposes within what its principal may see. Holds no capability, owns nothing, endorses for nobody, attests nothing |
| The system | Names the actor from the session, never from the caller; answers sight before position; assigns ids that carry no count; records every vote, setting, request and export |

## Settled and open

**Settled, and by whom.** The rules rest on three kinds of authority, and they are not the same:

- **Bob's own decisions:** the home document's sections as he confirmed them on 24 and 26 July 2026; his ruling of 10 August 2026 that a project's "manager" is its owner, with no third role (rule 153); his rulings of 18 September 2026 (each project chooses discoverable or hidden; a project owns no line of inquiry; names stay unique); of 1 and 5 October 2026 (rules 14 to 16, 21, 35 and 35a, 52 to 58; the 5 October ruling also reaffirmed that removing an administrator needs a vote of the others, rules 19 to 23, and fenced a hidden project's testimony, identity claims, interest checks and hypotheses, rule 110); of 1 October 2026 (attribution by cover resolves in favour of the member's choice, rules 10 to 12); of 9 October 2026 (administrators' sight of a hidden project, rule 104; the question exception, rule 99); for the authority of a captured document, his rulings of 30 and 31 July 2026 (rules 151, 152, 152a, 154 to 156); and his decisions of 17 December 2026 that the record is global, that a project is a focus on it, and that confidential sources and projects are supported until publication with existing decisions on them standing; and his rulings of 17 December 2026 after the spec verification: Design Requirement 12 narrowed so that a team's roster and a project's participation are the team's own acts (rules 5a, 26, 38, 39, 49 to 54, 68, 118; harvest map §6, item 48), what publication opens (rule 111a; item 57), and the constrained-endpoint rule (rule 134a; item 53); and his rulings of 17 December 2026 on the questions those raised: the publisher's three options (rule 111a; item 66), who the publisher is (rule 111a; item 67), a withdrawal waiting in the inbox (rule 134b; item 69), and the website key and join link (rule 54a; item 70).
- **Decisions by design sessions under Bob's delegation, not by Bob himself:** the mechanism of discoverable and hidden and the request to join (rules 88 to 98, 100, 101, 117 to 123), designed from his ruling of 18 September; the proposal that counts as endorsement (rule 18); the operator's governor setting (rule 30); authority not crossing namespaces (rule 37); the delivery rule for a case (rules 140, 141); refusing publication of a project's own document (rule 142); what a refusal may say (rules 94 to 96); ids that carry no count and are never reissued (rule 108); hidden run output (rule 114); who drives a run and what a run's context is (rules 146 to 148a); the provenance and calibration acts (rules 145, 149, 150); leaving and the last owner (rule 82); Unicode-equivalent names (rule 65); rendered capture (rule 151a); the administrator's recording of a pattern's false-alarm rate (rule 26), which widened the "only those" of the home document. The canon records each as "ruled" by a numbered session.
- **Builders' choices** while closing a gap: the directory's page limit (rule 102); the grant refused to an inactive requester (rule 118a). The grant refused to a requester already invited is recorded as a design gap the builder decided.

The forced choice at creation (rule 91) replaced a design session's earlier recommendation of discoverable as the default. Bob's decision of 17 December 2026 that existing decisions on confidential projects stand confirms it.

**Open.** Each stays open for the reason given; none is a contradiction that the later entry settles.

- **What the root of trust is for a team:** named key holders, a threshold, an instrument kept outside the software. "A doctrine question of the same weight as the membership model itself." A gap: no entry decides it. More pressing now that corpus export is in the first spine.
- **Where a task, or another record that names a project as its focus, is stored, and what replaces project membership in deciding who sees it** (rule 153). Design: the only entry on placement is `SPLIT-DESIGN.md`, a proposal.
- **Whether founder and operator must be one person.** A gap: the entries treat them as roles.
- **An invitation made to a member while their request to join is open.** A gap: the design names no rule. A grant is refused and the request stays open.
- **Whether the earliest-look date in the observation log may be moved by a hidden project's run.** Routed to Bob and not ruled.
- **The capability a session needs for the provenance and calibration acts** is provisionally contribute. No entry settles it.
- **Transport of notices beyond the app** (email or another surface) is Bob's and undecided, so an administrator who never opens the app is not reached by an export notice.
- **The grade cap of "one rank below" for a paid-service result** is a reading named to Bob, not his ruling, and is not yet applied by the modules that grade. Rule 136's "a lower grade" stands.

**Ruled and not built.** Closing the bearer write route for provenance judgements; mechanical determination of a document's authority, so that every capture nobody asserted an authority for is undetermined by construction; the publishing ceremony for a member, until which the founder is the interim delivery route.

**How the canon fits Bob's decisions of 17 December 2026.** Bob decided that the record is as global as it can be and a project is a focus on it, not a container for part of it; that confidential sources and projects are supported until publication, with existing decisions on them standing; and that a published case stands by itself, carrying all its supporting evidence and reasoning.

| Point | The canon | Fit |
|---|---|---|
| The record is global | Rules 110 to 116: the evidence stays shared; a project scopes only its thinking; a project owns no line of inquiry | Fits. The canon states the same thing and gives the reason |
| A project may be confidential | Rules 88 to 108: an owner may set a project hidden, and hiding reaches acts, reads, counts and ids | Fits |
| The default | Rule 90: with no setting, a project is hidden. Rule 91: the screens force a choice with neither preselected | Fits. The record is global; a project's thinking is hidden by default. The evidence it adds stays global (rule 110), so a hidden default does not narrow the record |
| What is confidential | In both settings a project's contents are private to its participants. "Discoverable" opens only existence and name | Fits. Confidentiality covers a project's thinking, not the shared evidence |
| The evidence a hidden project gathers | Rules 110 and 114: it stays shared, only the attribution is withheld, except testimony, identity claims, interest checks, hypotheses and policy text from confidential material, which stay fenced | Fits. `SPLIT-DESIGN.md`'s "may keep what it files out of others' sight until publication" is a proposal, not an entry |
| "Until publication" | The setting is the owner's and stands until an owner changes it | Publication opens what the case carries, which is all its supporting evidence and reasoning; a source's identity persists. The rest of a hidden project's thinking stays closed unless the publisher, the owner who signs the case, opens it to the team or to the public (rule 111a; Bob, 17 December 2026, harvest map §6, items 57, 66 and 67) |
| A confidential source | Rules 124 to 135: a source's details open only by consent or because they are already public elsewhere | Fits. A source's confidentiality persists into the published case |
| A confidential source's grade | Not stated in the sources read whole for this spec | Bob, 17 December 2026: a confidential source's grade in a published case cannot equal a named source's. How it is computed belongs to the specs for strength and publication |
| What administrators see | Rule 104: of a hidden project, its existence, name and owners | Consistent with confidentiality as a choice, with a stated custodial exception |

**Closed by the later entry.**

- *Administrator status irrevocable, or removable by majority.* The home document's §4.4, §4.6 and §5 call it irrevocable; its §4.7, confirmed on 24 July 2026 and reaffirmed by Bob on 5 October 2026, provides removal by a majority of all administrators. The later governs: rules 19 to 23 stand. Rule 42 stands, though the reason the text gave for it, irrevocability, has lapsed.
- *A project's own document.* The status list's "UNDECIDED" is earlier than the closing ruling of 18 September 2026, which refuses its publication. Rule 142 stands.
- *"Project visibility is organization, not secrecy."* Bob's later rulings built hidden projects and supported confidential projects. Rule 4 now says only that hiding a project does not protect it from the root of trust or a compromised credential, which rule 3 already states.
- *Stale text in the home document.* Its §4.2, §4.3, §4.5 and §7.10 describe a floor of two administrators, and §4.8 ties recording the hosting holder to adding the second administrator. The ruling of 5 October 2026 is later; rules 14 to 16 apply it.
- *Administrators' powers elsewhere.* Later entries gave administrators acts beyond membership; rule 26 now lists them. Widening a wizard script and the back-translation reading fall under Design Requirement 12 and are not administrators' powers.
- *Two senses of "cover"* and *"a document's project"*: settled in the Terms and rule 153.
- *Administrators choose who is invited and with which capabilities; owners choose who joins a project.* Design Requirement 12's wording approved earlier on 17 December 2026 ("or to gate who takes part") reached both on its face. Bob ruled later that day to narrow it (harvest map §6, item 48): rules 26, 38, 39, 49 to 54, 68 and 118 stand, under rule 5a.
- *Whether publication opens a hidden project's thinking beyond what the case carries.* Closed by Bob, 17 December 2026 (harvest map §6, items 57 and 66): the publisher keeps it closed, opens it to the team, or opens it to the public; closed by default (rule 111a).
- *Who "the publisher" is.* Closed by Bob, 17 December 2026 (harvest map §6, item 67): the owner whose signature commits the case (rules 111a, 140).
- *Whether the website key and the join link fall under the constrained-endpoint rule.* Closed by Bob, 17 December 2026 (harvest map §6, item 70): they are credentials an administrator issued, and using one is a member-side act (rule 54a). Rules 52 to 56 stand. Enrolment by a one-time invitation (rules 49 to 51) is read the same way, the invitation being an administrator's own act; the ruling names only the key and the join link.
- *A source's withdrawal awaiting a member.* Closed by Bob, 17 December 2026 (harvest map §6, item 69): rule 134a stands, and a withdrawal waiting in the inbox holds any publication that names the source (rule 134b).

**Not contradictions.** The home document says "a machine credential sees no more than its principal member" and that machine credentials "already see every bundle". The first is said of an AI credential minted for a member, the second of the operator's bearer classes; the rules keep them apart. Naming the classes in the new architecture is this spec's writer's recommendation, not a source's rule.

## In the new architecture

- **`kernel/authority`:** members, capabilities, projects as working teams, position and sight, and the fence. One package, by Bob's decision of 16 December, drawn from `member-roster`, `membership` and `project-roster`. `SPLIT-DESIGN.md` proposes that it produce the caller's sight as a value that travels with the call; that is a proposal, not a decision.
- **`kernel/credentials`:** sessions, passwords and signer keys first; AI credentials and the security tally later.
- **`kernel/ops`:** an op declares which classes of caller may reach it, with admission and dispatch. That the rules on who delivers an act, and on what a machine credential may reach, belong there as admission rules is this spec's reading of the map, not the map's statement.
- **Tier and wave:** kernel, wave 1. The map's note on `project-roster` is "minimal first, votes and rescue later".
- **Storage scope:** head, as proposed. `SPLIT-DESIGN.md`, a proposal on paper, places members, participation and sight there because "every call needs it first".
- **Sources:** the old `sources` module, which holds a source's disclosure history and answers what of a source may be published, with a source's consent and withdrawal (rules 134a, 134b), is in `intake/capture`, wave 6, with publication, before the beta (Bob, 17 December 2026 (harvest map §6, item 82)).
- **Export:** the map places `corpus-export` in `slice/publication`, wave 6, in the first spine by Bob's decision of 17 December. It does not place the rule that a full export requires the root of trust.
- **Authority of a captured document:** the map does not place it. Its subject matter belongs equally to intake and provenance, and the tasks it raises to the members' feed.
- **Not placed by the map:** the root of trust; the website key and the join link; the request for a check by expertise.

## In the old code

- **Modules:** `member-roster`, `membership`, `project-roster` and `credentials` carry the construct. `sources` holds a source's history. `admission` and the op tables carry who may reach which act. `corpus-export` carries export.
- **Built, by the home document's own account:** covers and handles; the administrators' votes with the voter named from the session; the custodial acts and their screen; capabilities; one-time invitations; signing keys bound to enrolment; participation, ownership votes and the rescue; fork; name uniqueness at the write path and in the checks; the positional check at every act that changes a project; sight at acts, reads, counts, rankings and tallies; ids that carry no count and are never reissued; discoverable or hidden, the directory and the request to join at the operations; the create and fork screens' forced choice; the export record and the administrators' notice; the owner's signature and the delivery rule for a case.
- **Built, by the level-2 document's account:** the determined-or-undetermined authority record, the route of hops, the task queue and its forwarding, and the publication check.
- **Designed or ruled, not built:** the screens for the directory, the request to join and the owner's request queue; the screens for the administrators' votes, capabilities and expertise confirmation; look-alike Unicode names treated as one; closing the bearer write route for provenance judgements; any notice transport beyond the app.
- **Not stated by the sources read:** whether the one-administrator ruling, the website key and join link, and the request for a check by expertise are built.
- **Absent:** any model of the root of trust; mechanical determination of a document's authority; an intake route for hand-carried material.

None of these modules' code was read for this spec.

## Sources

- `docs/architecture/BIO_Membership_Architecture_v2.md`, whole: §1 to §11.
- `docs/development/AUTHORITY-AND-TRUST.md`, whole.
- `build/requirements/sources.md`, whole; `build/requirements/member-roster.md`, `membership.md`, `project-roster.md` and `credentials.md`, "Purpose" only.
- `build/modules.json`, for which modules exist.
- `docs/harvest/HARVEST-MAP.md` sections 2, 4 and 6, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026 and for the restated rules on a confidential source's grade.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | `AUTHORITY-AND-TRUST.md`'s rendered-capture section marked as closed by a design session; `sources.md`'s later requirements, the two not yet met and its two readings named to Bob stated; `SPLIT-DESIGN.md` marked a proposal | `AUTHORITY-AND-TRUST.md` status and lines 229-233; `build/requirements/sources.md` status, R17, R19, R21, R22 and "T33" note; `SPLIT-DESIGN.md` opening |
| Rule 4 | Now: no interface may describe the administrator model as bounding the root of trust, imply governance decides who runs the machine, or imply project visibility is secrecy (dropped "against a compromised credential") | Membership §2 lines 158-162; §4.6 lines 259-261; §4.8 lines 316-319 |
| Rule 30 | Narrowed to the one operator's setting the source names, a host's fetch appetite; administrators keep sight | Membership §4.9, lines 516-530 |
| Rule 65 | Normalisation is NFC, not built; titles stated, never renamed (was "look-alike forms treated as one") | Membership §7.1, lines 703-706 |
| Rule 101 | Existence also reaches outsiders by the positional refusal and the question exception; record reads do not widen | Membership §7.14, lines 1218-1221, 1245-1247 |
| Rule 114 | Attributed to a design session under Bob's delegation (was "Bob") | Membership §7.9, lines 872-874 |
| Rule 135 | Purge exemption and no value in a log ruled; never-exported ruled only for the source-person link, a reading named to Bob for the rest; marks table added | `sources.md` R13, R19 and "T33" note |
| Rule 138 | Bearer refused at the three votes, named | Membership §4.7 line 284; §4.9 lines 404-410 |
| Rule 145 | Stated for provenance-route judgements; closing the bearer route ruled, not built | Membership §4.10, lines 553-563 |
| Rule 153 | "Project manager" quoted and marked undefined; "a document's project" meets Bob's decision (under Settled and open) | `AUTHORITY-AND-TRUST.md` lines 158-163; `HARVEST-MAP.md` §6 items 22, 29 |
| Rules 35a, 52a, 87a, 92a, 118a, 148a, 151a, 152a, 155a, 158a | Added: claim page's practical steps and last-claimed date; website key never in a public page; the rescue's "every owner" condition and its effects; existence sight only to member sessions; grant refused to an inactive or existing participant; run context kind must match; rendered capture authority; mechanical determination at capture; a route's hops and grade by chain; export notice bounded to 200 entries | Membership §4.8 lines 340-347; §6 line 651; §7.13 lines 1192-1204; §7.14 lines 1238-1240, 1347 and status line 19; §7.9 lines 1017-1025; §8.1 lines 1395-1403; `AUTHORITY-AND-TRUST.md` lines 81-85, 133-146, 229-233 |
| Settled and open: "Settled" | Split into Bob's own decisions, design sessions' decisions under delegation, and builders' choices; the forced-choice note kept with "Bob may overrule it" | Membership status header and §7.14 lines 1211, 1230-1233; §7.14 paging paragraph |
| Settled and open: added | Canon contradictions (project document "UNDECIDED" vs "CLOSED"; administrator "irrevocable" vs removal by majority); Design Requirement 12; administrators' powers in other specs; two senses of "cover"; "a document's project"; axes of strength | Membership status line 13, §7.9 line 849, §4.4 line 236, §4.6 line 244, §5 line 608, §4.7; `PRODUCT-BRIEF.md` Requirement 12; Membership §3 lines 177-179; corrector brief, cross-cutting 3, 5, 6, 7 |
| Two kinds of machine credential; In the new architecture | Naming the classes marked as the writer's recommendation; `kernel/ops` admission placement marked as this spec's reading; "sight as a value" and "head" marked as `SPLIT-DESIGN.md` proposals | `HARVEST-MAP.md` lines 181-184; `SPLIT-DESIGN.md` lines 1-4, 41, 123 |
| Rule 136 | Not changed. "A lower grade" is quoted from the ruling the source cites; only the "one rank below" cap is a reading, already stated as such under Settled and open | `sources.md` R17 and "T33" note |
| Omitted rules | Not added: founder's session refused custodial acts on an unclaimed store; the legacy-id limitation (counted at 0); the requester's own list never naming the answering owner. Limit of ten; least material | Membership §4.9 lines 351-354; §7.9 lines 929-934; §7.14 line 1352 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs. Verdicts from `verification/RECENCY-VERDICTS.md`.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 26 | "Only those" becomes a closed list: membership custody, team bias-set adoption (07 r38), translation grant (12 r145), false-alarm record (17f r76). Script widening and back-translation reading not listed (under DR12). The false-alarm record is a design session's later entry widening Bob's earlier text: flagged to Bob | Membership §4.9 (Bob, 26 Jul) | `bias` R11 (Bob, 26 Sep); translation grant (Bob, 6 Oct); `calculations` R23 (session under delegation, 5 Oct) |
| Rules 26, 38, 39, 49-54 | Stays open: DR12 governs by recency, but applying it ends a team's control of its roster; Bob to confirm scope (the infiltration reason first given here had no source and was removed) | Membership §4.9, §5, §6 (26 Jul); website key, join link (Bob, 1, 5 Oct) | DR12 new wording (Bob, 17 Dec) |
| Rules 68, 118 | Stays open: same date | Membership §7.2 (26 Jul); request to join (session, Sep) | HARVEST-MAP §6 item 32 "existing decisions on them stand" and item 36, DR12 (both Bob, 17 Dec) |
| Rules 19-23, 42; Settled and open | Contradiction closed: removal by majority governs; r42 stands though its stated reason lapsed | §4.4, §4.6, §5 "irrevocable" (26 Jul) | §4.7 (24 Jul), reaffirmed DEC-134 (Bob, 5 Oct) |
| Terms "Cover"; rules 10, 11 | One sense: the same label, published at the member's choice; r10, r11 "except where the member chooses attribution by cover"; two-senses item removed | Membership §3 (≤26 Jul) | Bob 14 Sep; Publication §3 r7, amended by Bob 1 Oct |
| Rule 12 | Added: where member and administrator differ, the member's choice governs (dated by this spec) | Membership §3 (≤26 Jul) | Publication §3 r7 (Bob, 1 Oct) |
| Rule 153 | "Project manager" reads "owner" (no third role); the task is a team-scoped record that may name a project as its focus; sight by the hidden-thinking rule. Reverses today's earlier "undefined" correction. Placement stays open (design; only `SPLIT-DESIGN.md`, a proposal) | `AUTHORITY-AND-TRUST.md` (Bob, 30-31 Jul) | DEC-72 (Bob, 10 Aug); HARVEST-MAP §6 items 22, 29 (Bob, 17 Dec) |
| Rule 4 | Last clause now: hiding a project does not protect it from the root of trust or a compromised credential; tension item closed. Amends today's earlier correction | Membership §2 (≤26 Jul) | Bob 18 Sep, 9 Oct; HARVEST-MAP §6 items 29, 32 (17 Dec) |
| Rule 110 | Exceptions added: testimony, identity claims, interest checks, hypotheses in a hidden project; policy text from confidential material | r110, r114 (session, 24 Sep) | K1489 (Bob, 5 Oct); K1740 / `standards` R37 (≤8 Oct); kept by item 32 (17 Dec) |
| Rule 142; Settled and open | Open point dropped; r142 stands (inferred) | Status line "UNDECIDED" (≤18 Sep) | "CLOSED 2026-09-18" (session under delegation) |
| Fit table: default, what is confidential, evidence | "Differs" becomes "Fits"; a project's thinking hidden by default, evidence global | 01 r90-91 (session from Bob's 18 Sep ruling) | HARVEST-MAP §6 items 22, 29, 32 (Bob, 17 Dec); PRINCIPLES §5.2 "global by default" is the writer's inference |
| Fit table: "until publication" | Publication opens what the case carries; source identity persists. Whether the rest opens stays open (gap) | Canon silent | Items 30, 32 (Bob, 17 Dec); DEC-112, DEC-119 (Bob, 1-2 Oct) |
| Fit table: confidential source's grade | Rests on Bob's item 32 (cannot equal a named source's), not on PRINCIPLES' restatement | PRINCIPLES §3.6a (writer) | Item 32 (Bob, 17 Dec) |
| Settled and open | "Axes of strength" item removed: three axes (capture, connection, testimony) | Case Making R2 two (DEC-21, 2 Aug) | `strength` R1, R10; DEC-82 (Bob, 29 Sep) |
| Settled and open | Stale two-administrator floor text closed: the later ruling applies | Membership §4.2, §4.3, §4.5, §4.8, §7.10 (≤26 Jul) | Bob, 5 Oct |
| Terms "Founder"; Settled and open | Founder and operator are roles one person may hold; whether they must be stays open (gap). Not a contradiction | Distribution §5 (unreviewed draft, 14 Sep) | — |
| Settled and open | Two kinds of machine credential: not a contradiction; naming only | — | — |
| Settled and open | Root of trust stays open (gap); more pressing with export in the first spine | — | HARVEST-MAP §6 item 18 (17 Dec) |
| Settled and open | Stay open, no verdict, dating cannot settle (gaps or unruled): invitation during an open request; earliest-look date; capability for provenance acts; notice transport; "one rank below" cap. Not-built items moved to "Ruled and not built" | — | — |
| Opening; rules 35a, 58 | "Focus" used only in Bob's sense (a project is a focus); member-facing text says "team", identifiers "group" | Legacy record type "Focus"; brand-and-voice "group" (≤8 Oct) | Item 29 (Bob, 17 Dec); K3472 (Bob, 15 Oct) |
| Settled and open: forced choice | "Bob may overrule it" replaced: confirmed by item 32 | Session recommendation (Sep) | Item 32 (Bob, 17 Dec) |
| Rule 26 | The closed list completed with every administrator act that later entries give: team aspiration, file safety tools, court-order notice, pausing unattended fetching, To-dos and tasks, display name, logo and directory listing, the release an update installs, AI account and re-testing switches. Added by the session after the appliers for specs 02, 08 and 12 found omissions | Membership §4.9 "and only those" (26 July 2026) | The entries cited in each named rule, 26 September to 27 October 2026 |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 5a | Added: no one outside a team decides who forms or belongs to one; roster and project membership are the team's own acts; Requirement 12 in its narrowed wording quoted | Bob, 17 December 2026 (harvest map §6, item 48) |
| Settled and open: Open, Closed by the later entry | "Administrators choose who is invited and with which capabilities" (rules 26, 38, 39, 49 to 54) and "Owners choose who joins a project" (rules 68, 118) closed; the rules stand unchanged | Item 48 |
| Who does what | Owner row: ratifies a sweep (spec 10) | Item 48 |
| Rule 111a | Added: publishing opens what the case carries; the rest of a hidden project's thinking opens only at the publisher's option, default no; a source stays withheld | Item 57 |
| Settled and open; fit table "until publication"; Who does what | The publication gap closed; fit row and owner row state the option; "the publisher" read as the signing owner, listed as open | Item 57 |
| Rule 134a | Added: a source with no account sends material held in an inbox; a consent or withdrawal enters the history only when a member records it | Item 53 |
| Settled and open: Open | Added: whether the website key, join link and enrolment fall under item 53 (read as administrator-issued credentials, rules unchanged); a withdrawal awaiting a member | Item 53 |
| Settled and open: Bob's own decisions | The three rulings listed | Items 48, 53, 57 |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 111a | Publisher's options changed from yes or no to keep closed, open to the team, or open to the public; default closed; a source stays withheld whichever is chosen | Bob, 17 December 2026 (harvest map §6, item 66) |
| Rule 111a; fit table "until publication"; Who does what | The publisher stated as the owner whose signature commits the case; owner row lists the three options | Items 66, 67 |
| Rule 134b | Added: a withdrawal waiting in the inbox holds any publication that names the source; rule 134a stands | Item 69 |
| Rule 54a | Added: the website key and the join link are administrator-issued credentials; using one is a member-side act | Item 70 |
| Settled and open: Open, Closed by the later entry | Closed the open items on the publisher, the website key and join link, and a withdrawal awaiting a member | Items 66, 67, 69, 70 |
| Settled and open: Bob's own decisions | The four rulings listed | Items 66, 67, 69, 70 |
| Standing (naming paragraph) | "This spec writes group for the construct" replaced: "team" throughout, "group" only in identifiers and quotations | Item 60 |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| In the new architecture, Sources | `sources` in `intake/capture`, wave 6, before the beta, carrying what of a source may be published (was the map's "later", with that rule unplaced) | Bob, 17 December 2026 (harvest map §6, item 82) |
