# Membership and authority

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Membership_Architecture_v2.md` | In force. Version 2.0 of 26 July 2026, "specified by Bob Krause in session", with each section confirmed by date and amended in place through 9 October 2026. It is the specification the old build works from. Its §9 is declared debt, its §10 a sketch, and two items of its §11 are not enacted | Whole. The status header and the lists of what was built were skimmed for standing only |
| `docs/development/AUTHORITY-AND-TRUST.md` | Bob's rulings of 30 and 31 July 2026, recorded as settled. A level-2 design that serves this construct and, equally, intake and provenance | Whole |
| `build/requirements/` for `member-roster`, `membership`, `project-roster`, `credentials` | Module requirements | The "Purpose" section of each only |
| `build/requirements/sources.md` | In force; approved by Bob, 30 September 2026 | Whole, apart from its status paragraph |
| Bob's decisions of 16 and 17 December 2026 | Decided | Through `HARVEST-MAP.md` sections 2 and 6, `PRINCIPLES.md` and `SPLIT-DESIGN.md` |

Not read: the canon's own rulings on confidential sources and on an anonymous member's testimony, which sit in the Intake Doctrine, the Publication document and the Content Framework. Where this spec states them it says so, and it rests there on `PRINCIPLES.md` section 3.6a, not on the sources themselves. Those rules belong to the specs for intake and for publication.

The home document speaks of "Information", "Focus" and "Project". It notes that the live name for a Focus is an inquiry. This spec writes "captured material" and "question".

## What it is

Membership is how one group's copy of Civicsmith knows its participants: a stable name for each, which may be anonymous; who administers; what each member may do; and who works on which project and may see it. Authority is the set of rules that say who may perform which act, and what an act is worth when it arrives by a machine credential instead of a person's own session.

The construct adds accountability and access control. It does not add integrity: "Membership adds accountability and access control. It does not add integrity, and must never be described as though it does."

## Why it matters

- "An organization whose product is provenance must be able to account for its own." Every consequential act must be attributable to a participant.
- Every other package asks it two questions on every call: who is asking, and what may they see.
- It is where a group under pressure is protected from capture by one person, and where the limits of that protection are stated plainly.
- It scopes a project's thinking before publication, which is "the material with strategic and tactical value".
- Exit depends on it: "a group that cannot leave is a group that can be held."

## Terms

| Term | Meaning |
|---|---|
| Member | A participant in one group's copy. Membership never crosses a group boundary |
| Cover | The label an administrator gives a participant to tell them apart on the roster. Not a claim about who they are in the world |
| Handle | The name a member chooses at enrolment. It is what the record shows |
| Pairing | A member's cover and handle seen together |
| Founder | The person who claimed the copy. The founder's session sees what an administrator sees |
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
| Source | The person behind a capture that was given to the group, not fetched |
| Disclosure | One dated entry in a source's history: what was revealed, how, to whom it is known, with its evidence |
| Provenance authority | Who served the bytes at each hop of a capture's route |
| Content authority | Who issued a document |

## Rules

**What membership is and is not**

1. Membership is scoped to one group's copy. Nothing in it crosses a group boundary, and an administrator administers that copy and nothing else.
2. Membership is not integrity. The record's integrity rests on the store's own rules, not on identifying callers. "A hostile authenticated member can corrupt the record no more than an anonymous one can."
3. Membership is not a security boundary. The load-bearing fence is between the working record and the published record. Any credential, if compromised, exposes what its holder could see.
4. No interface may imply that membership bounds the root of trust, or that a project's sight is secrecy against a compromised credential.
5. In a group of one, the solo participant is the administrator and none of the membership apparatus is visible until a second person exists.

**Cover and handle**

6. A cover is required. An administrator assigns it when the invitation is made.
7. A cover is a distinguishing label, never a legal name. Wherever the field appears it is labelled and documented that way.
8. A handle is chosen by the member at enrolment and is unique across the group's copy.
9. The record shows handles: the author of a write, the attestor of a ratification, the capturing member of hand-carried material, a project's participants. Members and the public see handles.
10. The record never stores a cover alongside content. The handle is the join key everywhere.
11. Only administrators see cover and handle together.
12. Whether a member's pairing is published is decided per member, by the member or by an administrator. Known and anonymous members coexist without structural difference.
13. The id `admin` is reserved for the founder and is refused to any member.

**Administrators**

14. One administrator is enough. A group may run with one and invite ordinary members from the start.
15. Setup recommends a second administrator once, says why, and never again. It says once that a group with one administrator depends on that person and on the hosting account.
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

26. An administrator holds the custodial powers over membership, and only those: add a member; deactivate and reactivate a member; set a member's capabilities; confirm, and withdraw confirmation of, declared expertise, another administrator's included; approve signing keys.
27. A member is never deleted. Deactivation ends access and leaves the history intact. Reactivation restores the same person, handle and history.
28. Administrators do not touch project participation. They do not invite to projects, remove from them, or deactivate or reactivate them. The one exception is rule 87.
29. Sight and authority are separate. The custodial role may audit what it is allowed to see and "direct nothing".
30. Administrators do not run the copy. Settings that belong to whoever runs the machine are the operator's. An administrator may see them.
31. Every change to a member's status records the actor whose act caused that change. Who invited a member is recorded as its own fact. A row written before either rule reads "not recorded" and is never back-filled.

**The root of trust**

32. The holders of the hosting credential are the root of trust for the group. Membership does not and cannot constrain them.
33. Holding it must be a deliberate, named arrangement, shared among at least two individuals and transferable.
34. Hosting access and administrator status are separate things, held by different people wherever a group can manage it. The hosting account is never one person's personal login.
35. The claim page and the last setup screen tell the group plainly who controls the copy: whoever can sign in to the hosting account can replace the one-time password, claim the copy again, read everything in it and lock everyone else out, and no vote of the administrators can stop them.
36. Administrator settings carry a standing card, "Who controls this copy", with who the group recorded as holding hosting access and when.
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
50. A used link resolves to nothing and carries no record of what it addressed. A leaked link reveals neither the group nor the invitee.
51. At enrolment the member chooses a handle and a password. The cover and capabilities are already attached and are not the member's to edit.
52. An administrator may create a website key, with which the group's own website asks for a one-time invitation for one person.
53. An administrator may enable one reusable join link. It is off unless enabled, and can be replaced or switched off at once.
54. The website key and the join link invite only ordinary members, never an administrator, with the capabilities the administrator chose (contribute by default), under a daily cap the administrator sets.
55. Every invitation or join made that way is listed for the administrators, as "through the website" or "through the join link".
56. A website invitation expires after seven days unless the administrator chooses otherwise. An unused one can be withdrawn.
57. Civicsmith sends no email. The website or the approver sends the link.
58. Creating a key or enabling the link shows once that anyone let through can join and see the group's shared work, including people the group is looking into, "so sensitive work belongs in hidden projects".
59. A signing key is registered only to a member who has enrolled and is active. Nothing attests in a membership's name before enrolment.
60. The roster of keys says, for each key, whether a signature under it would be accepted now, and why not where it would not.

**Projects: creation and names**

61. Authority over a project belongs to its owners. Administrators hold none.
62. A member with create-projects creates a project and is its sole first owner.
63. A project created by a machine credential has no owner, "because there is no member behind a credential and inventing one would put a name on the record that nobody holds."
64. A project's name is unique across the group's copy, in every lifecycle state, deactivated projects included.
65. Names are compared without regard to case, with runs of spaces collapsed, and with look-alike Unicode forms treated as one name.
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

**Projects: sight**

88. A project is discoverable or hidden, and nothing else.
89. Only an owner sets it. The setting is an owner's recorded act, with the owner, the date and an optional reason, kept as a history. It is not a field of the project's document.
90. A creation or fork that carries no setting is hidden. Every project that existed before the setting did is hidden until an owner changes it.
91. The create and fork screens ask the creator to choose, with neither option preselected, and send nothing until one is chosen.
92. A machine credential never sets a project discoverable. A project with no owner is hidden.
93. To an uninvited member, a hidden project is not visible at all: "Not its existence, not its name, not its references, not its participants."
94. Every act and every read that names a hidden project answers a caller who cannot see it exactly as it answers an id that names nothing.
95. Sight is asked before position, so a refusal about position is only ever given to someone who can already see the project.
96. A refusal never names or describes a project the caller cannot see.
97. Name uniqueness is the one thing sight yields to: refusing a taken name tells the caller that a project with that name exists, and nothing more.
98. A discoverable project shows every member its existence and name, and accepts a request to join. Its contents stay private to its participants exactly as a hidden project's do: its references, participants, owners and lifecycle state are not shown.
99. One exception, for questions: a question shows the name of every discoverable project that draws on it; a step, a wait, a shared-cost notice and a conflict between conclusions name the other project when it is discoverable. A hidden project is never shown, named or counted in any of these.
100. Asked about a discoverable project they do not take part in, a member is told they are not a participant, with the project's id and name and nothing else. They are never told it does not exist.
101. A discoverable project's existence reaches outsiders by one read only, the directory: the discoverable projects the caller is not in, each with its id, its name and the state of the caller's own request.
102. The directory is paged, and says what limit it applied and whether more exists.
103. Administrators and the founder see every discoverable project in full, with its participant lists.
104. Of a hidden project they were not added to, an administrator sees only its existence, its name and its owners, "so that the custodial role can place a legal hold or act on a complaint". They see its contents and other participants only if its owners add them.
105. An administrator's roster lists, for each member, only the projects the administrator can see in full.
106. Administrators and the founder see a project's sight setting and its history and cannot change it.
107. A count is a disclosure. Every count, ranking, page limit and tally served to a member is taken through that member's own sight, so creating or changing a hidden project leaves an outsider's answers unchanged.
108. An id for anything some caller may be refused sight of (a project, a case, a draft, a review copy, a task) carries no count. It is drawn at random, and once drawn is never issued again, whatever is later purged.
109. A lead is readable by its author and by those it was shared with, never by administrators as such.

**The shared record**

110. The evidence stays shared. Captured material and questions are visible to the group's members generally.
111. What participation scopes is "the group's thinking: where an argument has got to, what has been ruled out, what is being prepared."
112. A project does not own a line of inquiry. "Anybody can ask a question related to anything - even something also being explored in a project they're not a member of." (Bob, 18 September 2026)
113. Whether a member may start a run over a question never depends on a project the member cannot see.
114. A hidden project's run output "is the PROJECT'S THINKING until something outside uses it; the bytes stay shared, only the run's attribution is withheld." (Bob, 24 September 2026)
115. A project's interest in a piece of captured material is a property of the project. The material carries no record of who cites it.
116. Every derived reverse link into a project is filtered by the viewer's position. An unfiltered index "would leak the interest graph to every member and would be a defect."

**Requests to join**

117. A member who can see a discoverable project and is not in it may ask to join, with a short comment. One open request per member per project.
118. An owner grants or declines. Administrators see requests and answer none.
119. A request is seen by the requester, the project's owners and administrators, and not by other participants.
120. A requester may withdraw, and may ask again after a decline or a withdrawal.
121. Setting a project hidden lapses every open request. The requester keeps sight of their own request record only.
122. A project whose owners are all inactive still records requests. The requester is told the request is open, never why it is unanswered.
123. Requests, comments, answers, the answering owner and the dates are recorded and never edited.

**Sources and anonymity**

124. The capturing member is never recorded as the source of what someone else gave them.
125. A source may be named or unnamed. A capture's stated source never changes.
126. A source is held as a dated, attributed history of disclosures, never as one overwritten field. A later entry supersedes an earlier one on reading; none is edited.
127. A disclosure says what was revealed (a link between pseudonyms, an attribute, a name), how (by the source, in a filing, by a third party, by a hostile party), and to whom it is known (a member, the group, the public). Evidence is required.
128. A hostile disclosure is kept as the exposer's claim and reads as not confirmed by the group. Confirming it is a separate entry and needs the source's consent.
129. The group may record that a detail is known without storing its value. No read then answers one.
130. A stored detail names the members who may read it, at least one. Every other viewer sees that it is withheld. Each such read is logged, and the log is read by those members and by administrators.
131. A claim that two sources are one person is recorded with its evidence and does not merge their histories.
132. A consent covers one entry for one audience and is permanent for anything published under it. A withdrawal binds only later publications.
133. A detail about a source may be shown to an audience only under a standing consent, or because it is already public elsewhere with a citation. "The group is never the first to make a detail more public."
134. A source with no account may consent or withdraw by presenting the secret they knocked with. Every failure there gets the same answer.
135. The tables holding a source's disclosures, stored details and read log are never exported and are exempt from purge. A detail's value is never written to a log or an error.
136. A result from a paid or account-gated service is marked only by the member who captured it, on their own account. No machine may mark one, nothing is taken in bulk, and what the member searched for is not recorded. Such a result is cited at a lower grade than a public capture of the same page.

**Who delivers an act, and what a machine's act is worth**

137. "The credential that delivers an act decides when the record changes, and the record names the actor."
138. No operator bearer token delivers an authored act. It is refused, by name, at an administrator's vote and at ratification.
139. An AI credential, and a bearer token carried in a member's name, are refused every custodial act.
140. A case is committed only under the signature of an owner of the publishing project.
141. A case is delivered only by a joined participant of that project, or by the founder as the interim publishing route. An enrolled administrator with no role in the project may not deliver it. "Delivering is carriage, not direction."
142. A project's own document is never published by ratification.
143. An act delivered by a machine credential is recorded as the credential's class, never as a person. It endorses for nobody.
144. The operator's bearer token may still invite a member, propose an administrator, deactivate a member and register or revoke a key. Each is recorded as the operator's act. Refusing it "would only pretend to bound" the root of trust.
145. A standing judgement in the record carries a person's name. "A standing statement in the record with nobody's name on it is not a statement."
146. An AI credential sees no more than its principal. What its principal cannot see answers it as absent.
147. A run is driven and closed only by its principal. No member ends another's run, administrators included. A run nobody drives ends by its own limits.
148. A run names its context, a question or a project, from a closed list. A run over a project needs a joined participant. A run over a question consults no project.
149. A measurement may be recorded by a person or a machine on the same terms, and may never move a grade.
150. Acts addressed to the operator's credential, such as a deployment's own test battery and maintenance pass, are no member's act and are recorded as unattended by decision.

**The authority of a captured document**

151. Authority follows the data, not the code that rendered it. "Which tool executed the rendering does not matter."
152. Content authority is determined or undetermined, and its basis is recorded and dated in both cases.
153. An undetermined authority raises a task for the project's manager, or for a group administrator where the project has none. The assignee may forward it to the member best placed to attest.
154. A task's field limits are enforced when it is written, and the task record assumes no particular surface.
155. A capture may be published only if its route is recorded, every hop names who attests it, and an undetermined content authority is stated with a dated basis. "Publishing 'we do not know who issued this, and here is when we recorded that' is honest."
156. Trust passed through an intermediary such as an archive is accepted when it is disclosed in the route and the grade is adjusted. "What is inherited is the FACT OF PUBLICATION, never the CREDIBILITY OF THE CONTENT."

**Export**

157. A full export of the working record requires the root of trust, not administrator status.
158. Every such export is recorded and never edited, and every administrator is notified, and nobody else.
159. Rebuilding and verifying the published record requires nothing: no account, no permission, and no surviving copy of the group that published it.
160. An export carries its own manifest and is checked on both sides. "The receiving instance trusts nothing the sending instance asserts."

## How it works

### Names and the roster

An administrator makes an invitation, attaching a cover and capabilities. The invitee opens the one-time link, chooses a handle and a password, and is a member. From then on the record shows the handle. The administrators' roster is the only place the cover and the handle appear together.

The canon states the residual risk plainly: the table that pairs covers with handles "lives in infrastructure subject to legal process", and the protection works only if groups use covers that are labels and not legal names.

### Capture of a group, and its limits

The rules on adding and removing administrators are built against one threat: a captured administrator who recruits confederates and votes the honest ones out. Agreement of all on addition closes that. Removal by majority, with the target counted, makes removal impossible at two, unanimous among the others at three and four, and looser as the group grows. "The rule fails only to a colluding majority, and nothing survives a colluding majority."

None of this reaches whoever controls the hosting account. Replacing the hosting credential returns the copy to an unclaimed state, to be claimed afresh. That is the escape from a captured administrator, and it is equally the way a hosting-account holder takes the group over. The canon records this as debt, not as a defect: the root of trust is a single credential with no shared custody, no audit trail in the record and no rotation short of re-claiming. What it should be for a group is undecided.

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

A source's identity is not a setting. It is a ladder, read from the history of disclosures: unknown; the same knocker as before, proved by the secret; partly known; known to the group; publicly known. Each rung comes with who knows and how. What may be published about a source is answered per audience, from consents and from what is already public elsewhere, and nothing is said about the rest.

### Leaving

There are two exits. A group that controls its hosting account takes a full, verified export of the working record. Anyone at all, a member or a stranger, can rebuild the published record from what was published. "If the root of trust itself is captured, the remaining members leave with everything published and lose the unpublished thinking." The canon calls that a real loss and the correct trade, since the unpublished material is what must not be extractable by whoever acquired a credential.

## Who does what

| | Does |
|---|---|
| A member | Chooses a handle; declares expertise; joins and leaves projects; asks to join; forks; captures hand-carried material; marks their own paid-service results |
| A project owner | Invites and removes participants; sets discoverable or hidden; answers requests to join; votes on owners; deactivates and reactivates; signs the project's case; asks for a check by expertise |
| An administrator | Invites, deactivates and reactivates members; sets capabilities; confirms expertise; approves signing keys; votes on administrators; rescues a project whose owners are all inactive; sees, and directs nothing |
| The operator | Holds the hosting account; claims the copy; takes the full export; sets what belongs to whoever runs the machine |
| A source | Consents to, or withdraws consent from, what is shown about them, with or without an account |
| A machine credential | Looks and proposes within what its principal may see. Holds no capability, owns nothing, endorses for nobody, attests nothing |
| The system | Names the actor from the session, never from the caller; answers sight before position; assigns ids that carry no count; records every vote, setting, request and export |

## Settled and open

**Settled:** everything in the rules above, by Bob's confirmations of 24 and 26 July 2026 and his later rulings through 9 October 2026, and for the authority of a captured document by his rulings of 30 and 31 July 2026.

**Open, as the canon records it:**

- What the root of trust is for a group: named key holders, a threshold, an instrument kept outside the software. "A doctrine question of the same weight as the membership model itself." Deferred.
- Whether a project's own document may ever be published, and under whose signature. Today it is refused outright.
- An invitation made to a member while their request to join is open: the design names no rule. A grant is refused and the request stays open.
- Whether the earliest-look date in the observation log may be moved by a hidden project's run. Routed to Bob and not ruled.
- The capability a session needs for the provenance and calibration acts is provisionally contribute.
- Closing the bearer write route for provenance judgements is ruled and not built.
- Transport of notices beyond the app (email or another surface) is Bob's and undecided, so an administrator who never opens the app is not reached by an export notice.
- Mechanical determination of a document's authority does not exist. Every capture nobody asserted an authority for is undetermined by construction.
- The publishing ceremony for a member. Until it exists the founder is the interim delivery route.
- The grade cap of "one rank below" for a paid-service result is a reading named to Bob, not his ruling, and is not yet applied by the modules that grade.

**How the canon fits Bob's decision of 17 December 2026.** Bob decided that the record is global to the group by default, and that confidentiality of a project or a source is a choice that lasts until publication.

| Point | The canon | Fit |
|---|---|---|
| The record is global | Rules 110 to 116: the evidence stays shared; a project scopes only its thinking; a project owns no line of inquiry | Fits. The canon states the same thing and gives the reason |
| A project may be confidential | Rules 88 to 108: an owner may set a project hidden, and hiding reaches acts, reads, counts and ids | Fits |
| The default | Rule 90: with no setting, a project is hidden. Rule 91: the screens force a choice with neither preselected. An earlier recommendation of discoverable as the default was replaced by the forced choice, and the canon adds that "Bob may overrule it" | Differs. Under the canon no project is open by default, and every project made before the setting existed is hidden |
| What is confidential | In both settings a project's contents are private to its participants. "Discoverable" opens only existence and name | Differs in degree. The canon has no setting under which a project's thinking is open to the whole group |
| The evidence a hidden project gathers | Rule 114: it stays shared; only the attribution is withheld. The canon refuses to compartment evidence | Differs from `SPLIT-DESIGN.md`, which says a confidential project "may keep what it files out of others' sight until publication". The canon hides the project's own material, not the captures and readings its work adds to the record |
| "Until publication" | The sources read here state no rule that a project's hidden setting ends, or its thinking opens, when its case is published. The setting is the owner's and stands until an owner changes it | Silent |
| A confidential source | Rules 124 to 135: a source's details open only by consent or because they are already public elsewhere. Publication does not open them; a consent is what permits a detail in a publication | Differs from a literal reading. A source's confidentiality is not ended by publication. It persists into the published case, which is why the case grades it as an unnamed source |
| A confidential source's grade | Not stated in the sources read whole for this spec. `PRINCIPLES.md` section 3.6a restates it from the canon: the grade "reflects an unnamed source", and a finding resting on an anonymous member's testimony needs an independent corroborating leg | Fits, on that restatement. To be confirmed when publication's spec is written |
| What administrators see | Rule 104: of a hidden project, its existence, name and owners | Consistent with confidentiality as a choice, with a stated custodial exception |

**A tension inside the canon.** The home document's §2 says: "Project visibility is organization, not secrecy… a member who believes projects are private will put things in the working record that should not be there." Its later sections build hidden projects to disclose nothing, down to counts and ids, and the join-link notice tells administrators that "sensitive work belongs in hidden projects". Both stand in the text. They are reconcilable if §2 is read as a statement about compromised credentials and the hosting account, and the later sections as a statement about other members. The canon does not say so itself, and Bob's word "confidential" on 17 December makes the reading worth his confirming.

**Stale text in the home document.** Its §4.2, §4.3 and §4.5 still describe a floor of two administrators, and §7.10 still refers to it. The ruling of 5 October 2026 made the floor a recommendation; the rules above apply that ruling. Its §4.8 still says recording who holds hosting access is triggered by adding the second administrator; the same ruling moved that to setup.

**Two kinds of machine credential.** The home document says "a machine credential sees no more than its principal member" and also that machine credentials "already see every bundle". The first is said of an AI credential minted for a member; the second of the operator's bearer classes. The rules above keep them apart. The new architecture should name the classes so the two statements cannot be confused.

## In the new architecture

- **`kernel/authority`:** members, capabilities, projects as working groups, position and sight, and the fence. One package, by Bob's decision of 16 December, drawn from `member-roster`, `membership` and `project-roster`. It produces the caller's sight as a value that travels with the call.
- **`kernel/credentials`:** sessions, passwords and signer keys first; AI credentials and the security tally later.
- **`kernel/ops`:** an op declares which classes of caller may reach it. The rules on who delivers an act, and on what a machine credential may reach, are admission rules stated once there and enforced by refusal.
- **Tier and wave:** kernel, wave 1. The map's note on `project-roster` is "minimal first, votes and rescue later".
- **Storage scope:** head. `SPLIT-DESIGN.md` places members, participation and sight there because "every call needs it first".
- **Sources:** the map places the old `sources` module in `intake/capture`, deferred to "later". It does not say where the rule on what of a source may be published belongs.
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
