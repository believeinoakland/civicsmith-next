# Intent and inquiry: from goal to case

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Case_Making_v0_1.md` | The reasoning record of the case-making design. Its own header says it is no longer the design authority: the rulings it produced are. Complete as reasoning; several body sentences are stale, and its header lists them. Its contradiction section is the home of that construct and is ruled (Bob, 17 and 29 September 2026) | Whole. The long status paragraph and the paragraphs on records requests, fee quotes and risk tiers were skimmed: they belong to Action |
| `BIO_Content_Framework_v0_10.md` §2, §10, §12, §12.1, §12.2 | Part I: architecture approved by Bob, 30 July 2026, unchanged since | Those sections, whole |
| `CONTRADICTION-IDENTIFY-DESIGN.md` | Level-2 draft design, 19 September 2026. Its three build items are recorded as built | Whole |
| `CONTRADICTION-PRESENT-RESOLVE-DESIGN.md` | Level-2 draft, 29 September 2026. All eighteen of its open points are ruled: thirteen by Bob the same day, five by the architect under delegation | Whole |
| `build/requirements/` for `inquiry-grammar`, `inquiry`, `leg-earning`, `basis-version-grammar`, `basis-versions`, `strength`, `citation`, `contradiction`, `hypotheses`, `intent`, `reevaluation` | In force; most approved by Bob, 26 September 2026 | The "Purpose" of each, whole. Beyond that, only the status line, the invariants of four, and the opening requirements of four, to fix terms. Statements below that rest on those partial readings are marked "(requirements, read in part)" |
| `docs/development/DECISIONS.md` | The log of Bob's rulings | Seven entries only, to settle what the Case Making document leaves stale: parallel grounds (3 to 4 August), the case as a production (10 August), contradiction (three entries of 29 September), and a conflict across projects that cannot see each other (29 September). The parallel-grounds entry's elicitation design was decided by a design session under Bob's delegation, not by Bob |
| `build/rulings.md` | The old log of Bob's later rulings | One entry, read at correction: hunches and hypotheses (5 October 2026) |
| `08a-investigation.md` in this repository | Approved pilot spec | Whole |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md` §6 and `PRINCIPLES.md`. `SPLIT-DESIGN.md` is a design proposal, not a decision; what is taken from it is labelled so |

Not read: `INVESTIGATIVE-SESSION.md` (the level-2 home of basis versions and of a project's conclusion), `docs/archive/CASE-AS-PRODUCTION.md` (the design of a case as a production), `MEMBER-KNOWLEDGE-DESIGN.md`, and the bodies of the eleven requirement files. Basis versions, a project's stance, and what a case contains are therefore stated here only as far as the sources read state them. A contract for any of them needs those documents read whole.

This spec is the parent of `08a-investigation.md`, which covers the project as an investigation: objectives and conditions as a member works them, steps, milestones, status reports, narrative and evidence, and people. This spec does not repeat it. The action plan, which the Case Making document also maps, belongs to Action.

## What it is

Intent is what a group is trying to achieve: aspirations, goals and objectives. Inquiry is how it gets there: a question that gathers support, may rest on other questions, and may be concluded as a finding. A case is what a project produces from its findings and publishes.

One object carries the middle of this. Bob, 1 August 2026: "I'm wondering if focus, finding, and case are all the same thing… I need to see a reason why they're each different and must remain different. If we can't then they should collapse." Question and finding collapsed into one recursive object, the inquiry. The case did not stay collapsed: by Bob's ruling of 10 August 2026, "a case is a different object, not just a different phase of a finding."

## Why it matters

The canon's own words for this construct: it is "what the whole system is for." Everything below it (documents, content, meaning) exists so that a question can be answered on evidence; everything above it (publication, action) acts on what it concludes.

Its rules defend against the product's own characteristic failure. The threat model is symmetric: someone may damage a publisher, and someone may "make claims that reach far beyond what the evidence can support" (Bob, 1 August 2026). The canon reads the second as the more dangerous half, and as ours.

> The tool should make a supported case easy to build and an unsupported one hard to state.

## Terms

| Term | Meaning |
|---|---|
| Aspiration | A standing commitment. It never closes. It sets priority and shapes judgement |
| Goal | A bounded pursuit. It closes eventually, perhaps in years |
| Objective | A project's aim, with a condition the record can be measured against. See `08a-investigation.md` |
| Pursuit record | What an aspiration accumulates: the objectives opened under it, findings adopted and deferred, requests made, measurements, and dead ends |
| Discovery loop | The path by which a finding nobody asked for arrives as a proposal and a member adopts it, turns it into a question, or sets it aside with a reason |
| Inquiry | The one recursive object: a question, which gathers legs, and may be concluded |
| Question | An inquiry that has no conclusion yet. It has no truth value |
| Claim | A proposition, which can be true or false. A field of an inquiry, never an object of its own |
| Concluding | The act by which a claim is adopted as the answer to a question |
| Finding | An inquiry that has been concluded. Spec 10 uses "finding" in another sense, for a class of notification item |
| Leg | One entry in a basis: a pointer at what the claim rests on, with a role (supports, or cuts against) and, where earned, a grade on one axis |
| Basis | The legs a claim rests on. What a leg may rest on is listed in rule 23 |
| Basis version | One complete, named, described account of the support for a claim. Frozen once written |
| Ground | A set of legs a member asserts is enough by itself to support the conclusion. Members see "a set of reasons" |
| Axis | What a grade measures: capture, connection, or testimony. There are three axes. A dimension fact's "two grades" (spec 17) are parts of one grade, not strength axes |
| Strength | What a claim is worth: one answer per axis, derived from the basis, never one value |
| Load-bearing | A leg that has an earned grade and so counts toward strength |
| Unrated | The strength of an axis on which no leg is load-bearing |
| Falsifier | What would overturn a conclusion |
| Bar | The standard of evidence a project declares. A property of the project, never of a question or a claim |
| Case | A production of a project: a set of findings at pinned versions, plus the project that publishes it |
| Completeness statement | The publisher's authored statement that the case is the material set, naming what was left out and why |
| Hunch, hypothesis | A connection or proposition a member holds ahead of its evidence. Labelled, never a fact, and carrying no grade. A hypothesis is never a leg; a leg whose source is a hunch is inert (rule 90). Specs 04 and 06 also use "hunch" for a machine proposal the record cannot ground, and spec 07 for a member's declared assertion |
| Contradiction | Two assertions that cannot both hold in the same respect |
| Candidate | An apparent contradiction: the two sides are assumed, not shown, to share every respect |
| Coordinate | One respect in which two assertions may differ: subject, time or occasion, scope, meaning of terms, observer or method, accurate capture, and for rules, applicability |
| Lead (contradiction) | A candidate in the world. It carries no duty. Rule 89 uses "lead" for a chain through a hypothesis; specs 01 and 08a use it in other senses |
| Duty | A candidate in the record. It must be identified, presented and resolved |
| Re-evaluation | The obligation raised on a finding when something it rests on changes |

## Rules

**Intent**

1. Aspirations, goals and objectives are three different things and are never conflated. An aspiration written as an objective is never finished; an objective written as an aspiration is never checked.
2. An aspiration is scoped to the group, a project or a member. A project inherits the group's aspirations unless it declares otherwise, and the departure is shown as a statement about the work.
2a. A machine declares no aspiration. A member's aspiration is declared, revised or retired only by that member; a project's by a member joined in the project; the group's only by an active administrator, dated and attributed. A project's departure from a group aspiration needs a reason. An aspiration moves only from held to retired, a goal only from open to closed. (requirements, read in part)
3. There is no arbiter and no precedence among aspirations. A narrower scope never overrides a wider one. Contradicting aspirations are welcomed: "what the system looks for is CONTACT, not contradiction."
4. Contact between aspirations is detected and shown: they direct work at the same entities, touch the same progressions, or order the same queue differently. Whether the contact is a contradiction is a member's judgement.
5. Aspirations set priority and never filter evidence. An aspiration may shape which questions are asked first. It may never shape which answers are recorded or shown.
6. A member's aspiration is not a declared bias. An aspiration says what someone wants to be true; a bias statement says how evidence must be treated.
7. An aspiration keeps a pursuit record. A dead end is kept. The record is not a progress bar. It survives the aspiration being retired, and retiring captures what was learned.
7a. Retiring an aspiration requires a statement of what it taught. Recording a dead end requires the member's note on what was tried and why it went nowhere; the entry is dated, authored and never removed. (requirements, read in part)
8. The breaking of a goal into objectives is a member's claim, authored and dated.
9. An objective states what would satisfy it in the record's own vocabulary, so progress is derived and never reported, and the gaps are the work list. The rules on objectives are in `08a-investigation.md`.

**The discovery loop**

10. A finding nobody asked for is first-class. It arrives as a proposal, never an assertion, with its grade and its basis.
11. Only a member's act adopts it into an objective, defers it or sets it aside, each authored and dated. A machine may open a question from it, at the surfaced state, and is refused every other act: the machine may point; members decide what to pursue.
12. Setting aside is recorded with its reason. A finding that silently disappears is indistinguishable from one never made.
13. A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it. A goal may direct what is sought. It never filters what is recorded, retained or shown.
14. The assistant may propose at any point in the loop and adopts at none.
15. Machine-surfaced questions are aggregated, not multiplied: one check firing across 58 contracts is one question with 58 instances.
16. A machine-surfaced question nobody acts on is deferred with the reason recorded. It never vanishes.
17. A machine-surfaced question looks like one wherever it is shown. This is not a discount: it tells a member that nobody has yet judged it worth asking.

**The inquiry**

18. Question and finding are one object. A finding is an inquiry that has been concluded.
19. A claim is a field of an inquiry. It is not an object and not a phase.
20. Claim and conclusion are never distinguished by how much evidence there is. No threshold of sufficiency sits inside the object: "enough" is a property of what one intends to do with the evidence.
21. A conclusion requires a claim and at least one leg.
22. A leg attaches to the claim.
23. A leg rests on one of: content, another inquiry, a published case at a named edition, an accepted imported finding, a held standard, a calculation, a duty occurrence, or a derived connection. Nothing else. A leg that points at a concluded inquiry points at that inquiry's claim. (requirements, read in part)
24. An action is never a leg. A claim graded by the group's own act would rest on something the group produced.
25. A hypothesis, a lead, a theme and an opinion are never legs. Each is refused by name. (requirements, read in part)
26. Nothing the group has retired may be cited.
27. A leg that cuts against travels every path a supporting leg does. A cutting leg is never part of a ground. (requirements, read in part)
28. The basis is a directed acyclic graph, enforced at every write. An inquiry may not rest on itself through any chain, and the refusal names the cycle found.
29. Derivation through nested inquiries has a depth bound. Reaching it is reported as undetermined, never as a failure.
30. One proposition has one falsifier. Different propositions have different falsifiers and are separate inquiries, joined by one resting on the others.
31. A conclusion never reverts by itself. When its support weakens, that is an event raised to everything that rests on it. Reopening is a member's act with a name and a date.
32. Two members who open the same question are reconciled by a parent question that rests on both. No merge act exists.
33. A machine authors no division, no grouping and no leg role. It may surface a question inside a run. (requirements, read in part)

**Earned grades**

34. A grade is on one of three axes. Capture is a property of a document: how well it is known that these are the bytes the body published. Connection is a property of an edge: how well established a relationship is. Testimony is a member's authored observation.
35. A leg is an edge, so it has a connection grade of its own. If it points at a document, that document has a capture grade. One document leg carries both.
36. No leg counts above what the record earns for it. A grade stated on a leg is bounded by what its target earns. (requirements, read in part)
37. A capture or testimony grade on a leg that points at an inquiry has nothing to refer to. It is refused when written; where one is held, it is named and not counted. (requirements, read in part)
38. Testimony is the lowest grade and no other. (requirements, read in part)
38a. A testimony leg on an observation credited only to the group or the project counts as an anonymous tip: it counts only when an independent corroborating leg, sharing no origin with it, stands beside it in the same basis. Otherwise it is inert and named as uncorroborated anonymous testimony. The same holds for a document leg on a capture attested at those levels. No answer names the observation's author. (requirements, read in part)
38b. In a published case, a confidential source's grade cannot equal a named source's (Bob, 17 December 2026). How that grade is computed is open (see "Settled and open").
39. No surface may display the top capture grade for a direct capture. The top grade means a held chain of custody, which a direct fetch does not reach.
40. A leg with no earned grade is inert. Bob, 2 August 2026: "An ungraded leg doesn't contribute to a conclusion, but if there are other graded legs, then it doesn't suspend the conclusion either."
41. Every ungraded leg is named. Bob, same review: "more than one leg may have no established grade, in which case every such leg will be named." Inert never means invisible.
42. An absent grade never shares a rank with a real one. It is left out of the reckoning, not placed at the bottom of it.

**Strength**

43. Strength is derived and never stated. No member and no machine sets it.
44. Strength is one answer per axis, over two different populations: capture over every document the conclusion reaches, connection over every edge it rests on, with testimony beside them. They are reported side by side and never composed into one value.
45. Bob, 3 August 2026: "sometimes the weakest is the claim's strength, and other times it's not. The difference is really whether the relationship between legs is AND or OR." A basis therefore carries the relationship among its legs, not only the legs.
46. Across legs that are all needed, strength is the weakest. Across independent grounds, strength is the strongest ground; within a ground, the weakest leg.
46a. A supporting leg in no ground is a necessary leg beside the grounds. On each axis the answer is the weaker of the necessary legs and the strongest ground. (requirements, read in part)
46b. A leg that cuts against is in no part of the strength: not among the necessary legs, not in any ground. Its own grade is kept beside the answer, named, and never folded into it. (requirements, read in part)
46c. The default is that every leg is needed. Independent sufficiency must be claimed affirmatively, set by set, so a finding is never strengthened by omission or default. The member is asked for consequences, never for the structure: for each leg, whether their answer would still hold if it were wrong. The structure is authored before the strength is shown; restructuring afterwards is allowed, recorded and attributed, never blocked.
47. That a ground is enough by itself is the member's authored assertion, with their name on it.
48. A ground has no identity of its own, no falsifier of its own, and cannot be cited alone.
49. The system says whether the grounds of a basis share an origin upstream.
50. An axis with no load-bearing leg is unrated, and the answer says which legs are why. A finding may be published with strength stated as unrated.
51. A finding that rests on another finding, or on a published case, inherits that strength as one leg of its own. It is never stronger than what lies beneath it.
52. A "what if" over a basis is exploration. It is never a record value, and the answer says so. (requirements, read in part)
53. No sentence shown to a member uses "AND", "OR", "ground", "branch" or "independently sufficient" for these relationships. Members read "a set of reasons". (requirements, read in part)

**Basis versions and a project's stance**

54. A basis may hold several versions, each a complete alternative account of the support for the claim.
55. A version is frozen once written. Editing makes a new version derived from it.
56. A version is in one of four states: suggested, considering, accepted, rejected. Every act that moves one is a member's. (requirements, read in part)
57. A machine may only add a suggested version. It holds no act that moves, hides or makes current a version, and none that concludes. (requirements, read in part)
58. Concluding is per project: the project adopts the claim of the version it stands on. One project's act never moves another's stance. (requirements, read in part)
59. A project's record of conclusions and withdrawals is append-only, dated and authored. The latest entry is its stance. (requirements, read in part)
60. A project's conclusion is written on the project, never on a shared question the project draws on. A question outside any project carries its own conclusion, as its relationship with no project: concluded without a project, the question itself moves to concluded, with the version and claim adopted and the falsifier accounted for. It reads as adopted only while the named version still states that claim. (requirements, read in part)

**The falsifier**

61. A conclusion's falsifier is accounted for: stated, or its absence stated. Bob, 17 September 2026: "NO_FALSIFIER is a condition that should be surfaced. But I think it should also be something a member can override either temporarily or in the published record."
62. Concluding with no falsifier is refused unless the member explicitly says there is none.
63. "No falsifier stated" is then a first-class value: never blank, never inferred from an empty field. It names who accepted the absence and when, wherever the finding is shown and inside the signed bytes of a published case.
64. An override missing its member or its date is refused. A silent override is the one wrong answer.

**Division and supersession**

65. An inquiry can be divided into two or more. Division is a doctrine requirement: without it the weakest-leg rule forces a member to overclaim or stay silent.
66. Dividing requires an authored reason. Which legs go where is an authored act, never automatic, and the parent records where every leg went, including legs that cut against.
66a. A machine cannot divide. A division needs at least two children, each given at least one leg, and leaves no leg unplaced, counting those that cut against. A question cannot be divided while a live leg of another inquiry rests on it. Divided is a final state: no later revision of the divided question is accepted. (requirements, read in part)
67. A published child names its parent and its siblings. Division costs at least what withdrawing a leg costs.
68. A finding that is a member of a published case cannot be divided, re-grouped or set down. The route is to reopen.
69. A published case is an input, not an end. It can be superseded by new inquiries that cite it, and a later inquiry may rest on it as it rests on a document.

**A case**

70. A case is a production of a project. It is its own object: a set of findings, pinned by version, plus the publishing project.
71. A finding has lasting value and serves many cases. A project may span several cases.
72. Only findings that are part of a project can be published.
73. "The bar — that is, the standard of evidence — is a property of a project, not an inquiry or claim" (Bob, 10 August 2026). Nothing composes across projects: one finding may clear one project's bar and fall short of another's, and both facts stand.
73a. A project that declares no bar has none, stated as absent and never as a bar of zero. An axis the project does not declare is stated in words as having no bar, never given a default. (requirements, read in part)
73b. A project's bar is declared, changed or withdrawn by a member joined to the project, with a reason: an authored, dated act. A machine cannot declare it. (requirements, read in part)
74. Every load-bearing finding of a case meets the project's bar. Findings that do not may be included and are not presented as load-bearing. The publisher authors which is which.
75. A case has at least one load-bearing finding.
76. Each finding's own strength is shown beside the project's bar.
77. The bar is a declaration beside the strength reached. It is never a gate on strength, on drawing a leg or on concluding. At publication, a finding the case relies on that falls below the bar is refused, a mechanical precondition (spec 13). It does the same mechanical work at an outward act: an act's pre-flight refuses when its plan step has not reached the project's declared strength, naming the premise and the shortfall (the action plan, which belongs to Action).
78. The publisher of a project's case must be an owner of the project. Bob's words, 10 August 2026, were "a manager of the project"; by the default ruled with them, a manager is the existing owner role, and no third role is made.
79. Publishing pins versions. A finding changed after publication becomes a new version.
80. A finding asserts no completeness, so that it can be reused. A case asserts it, so that it can be trusted.
81. The completeness statement is an explicit authored act at publication, never the by-product of a change of state. What was left out is named by its author and never prefilled. No gate can verify completeness; the record makes the claim visible, attributable and stated.
82. A case is addressed to someone, for something. A finding is addressed to no one.
83. The canon's leaning, not a ruling: a case is "probably" one object, and different audiences get different renderings of it; a rendering states what it left out and why. The canon's own open question on this was never reconciled (see "Settled and open").
84. A case carries no narrative. The rule and its checking are in `08a-investigation.md`, rules 51 to 58.

**Hypotheses and hunches**

85. Bob, 5 October 2026: "Hunches and hypothesis have a place in the system. But they're not treated as facts nor in any way influence findings."
86. A hypothesis is held inside an inquiry, labelled as a hypothesis and as the member's, with no grade.
87. Only a member holds a hypothesis. The system's own are kept apart, under the rules of `11-assistant-and-ai-roles.md`.
88. A hypothesis is never edited in place. Revising and withdrawing are appended, each with who, when and why.
89. A hypothesis is never a leg. A chain of connections that passes through one is a lead, and a lead is never a leg.
90. A hunch carries no grade. A leg whose source is a hunch is inert on every axis and is always named as a hunch.
91. Nothing that rests on a hunch is published while the hunch stands.
92. Reasoning is free and the gate is at the act. Bob, 3 August 2026: "the process of building up an understanding of what's needed to justify an action isn't the same as claiming that the action is justified." A premise not yet established may be held and reasoned from, labelled; an act that reaches outside the group may not be taken on it.

**Contradiction: the three cases**

93. Bob, 17 September 2026: "contradictions are golden nuggets that shouldn't be 'fixed', but rather drawn attention to." Contradiction is something the system exists to find, not an edge case to tolerate.

| Case | What it is | What it obliges |
|---|---|---|
| In the world | The rule requires X and the department did not-X; the department said X in March and Y in October | A finding. Kept, published, drawn attention to, never "fixed" |
| In the record | One part of the group's own holding asserts a fact and another asserts its opposite | A defect in the holding, with a duty to identify, present and resolve |
| Neither | "Spending was reduced a little" against "spending dropped a lot" | Nothing. Two descriptions of one fact at different precision |

94. The two real cases share a detector. They never share an obligation.
95. A contradiction in the world needs no new structure: it is one inquiry whose conclusion is the discrepancy, with legs on both sides.
96. A contradiction is conditional. Two assertions conflict only if they cannot both hold in the same respect. Bob's example: "The bride wore a red dress" and "The bride wore a white dress" may both be so.
97. A coordinate offered to dissolve a conflict is itself a claim that needs evidence. Until it has it, the conflict is hypothetically dissolved, not resolved.
98. A contradiction between aspirations is a different construct (rule 3). The system does not judge it, and that rule must never be carried over to conflicting claims.

**Contradiction: identify**

99. Pairing and judging are separate. Which two assertions are compared is decided by the system, deterministically; each pair carries the key that brought it together. Whether a pair conflicts is the machine's judgement inside a run, labelled as machine work, and always a proposal.
100. Two kinds of assertion are compared: what the group holds (the claim of an accepted version, a project's adopted conclusion) and what a source says (the content a leg rests on).
101. Never compared: a version that is not held, a conclusion's free text, commentary, a lead, a machine's reading of a document.
102. A date or document kind that the document's reader does not state is undetermined. A pair that needs one is not formed on a guess, and the number not formed is reported.
103. Pairing keys are added, never tuned. A widened key is a design change.
104. The judgement returns one of five labels, both sides quoted verbatim, and one sentence of reason: world, record, precision, unrelated, undetermined. It is never coerced out of undetermined.
105. The judgement never assigns cause, never edits a side, never grades and never closes anything.
106. The judgement sees only the two sides and their immediate context, so a label cannot rest on something the member is not shown beside it.
107. Pairing runs as a member. It pairs only what that member may see and never reveals that a hidden project holds a conflicting claim.
108. Pairing is bounded, and the bound and whether it truncated are stated.
109. "No candidates" is never printed bare. The answer says which it was: nothing to join, pairs formed and none in conflict, pairs not formed for want of a date or kind, the key not run, or no recognised viewer.
110. The acceptance test is over-strictness, not recall: the share of precision and unrelated pairs that the judgement calls a conflict. A detector above the threshold reaches no member. Recall is reported beside the rate every time, because a detector that abstains passes.
111. A candidate is append-only. Running again over unchanged sides writes nothing. A changed side makes a new candidate; the old one stays, with the versions it compared.

**Contradiction: present**

112. A member sees both sides in the record's own words, with source, date, document kind and why they were paired. Never a machine verdict.
113. A candidate is shown only to a member who may see both sides. One with a side the member may not see answers exactly as an absent one.
114. A candidate labelled precision or unrelated is never shown as a tension. It is counted.
115. A world candidate is a lead: taken up, or dismissed in one act with a reason. An undetermined candidate is a lead, never a duty.
116. A record candidate is a duty. It waits for the joined members of every project that draws on either side, cannot be muted, and leaves only by resolution. Each side is marked "in tension" wherever it is shown.
117. A contradiction is met inline by default, where the two points already sit. The dedicated screen is the escalation, never the norm.
118. A fact the record holds is filled in with its source. A judgement is recommended, with its reason, labelled machine work. Nothing is preselected: a value a member never saw does not enter the record under their name.
119. The machine recommends only which coordinates may differ. Never which side is wrong, and never that a conflict is genuine.

**Contradiction: resolve**

120. Resolving is a member's attributed act. It is never silent and never deletes or edits either side.
121. A resolution records its kind, in three families:

| Family | Kinds | Effect |
|---|---|---|
| Dissolved | A coordinate differed (subject, time or occasion, scope, meaning, observer or method, precision); or two attributed opinions | Both sides stay. Each gains a qualifier, marked evidenced or hypothesis |
| Corrected | Misquote; transcription or reading error; superseded version | The wrong side is marked stale with its reason. Never deleted |
| Genuine | Double-speak or reversal; obligation against act; conflict of norms; irreconcilable | See rules 125 to 128 |

122. A difference stated with its evidence resolves the candidate in one act. Stated without evidence, the candidate is "explained, not yet shown": the mark softens, does not clear, and a duty stays.
123. "One of them is wrong" names which side and a written reason. It does not ask the category of error.
124. A candidate a member takes up becomes an inquiry. Its question is how both sides can be held or which is wrong; both sides are its legs; each assumption explored is a sub-inquiry; its conclusion must name a kind. It keeps every obligation of any conclusion.
125. Double-speak or reversal by a subject, resolved and recorded, is a finding about the subject. A record contradiction becomes a contradiction in the world.
126. Obligation against act is routed to the determination, which belongs to Action. Contradiction is a source of determinations and never a second compliance mechanism.
127. A conflict of norms is explored by the canons that reconcile rules: higher over lower, later over earlier, specific over general, and harmonisation. The canon that reconciles it is recorded. One that none reconciles is itself a finding.
128. An irreconcilable pair needs no claim object: an inquiry concludes that both sides are well supported and keeps both without choosing.
129. A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance.
130. Two projects' different conclusions from different arguments are plurality, each attributed. Conclusions that cannot both hold in the same respect carry a tension mark; a named difference recorded on both clears it; none found makes it a duty on both projects. Neither project is made to adopt the other's answer.
131. Where the other side is in a project a member may not see, the member's project is told that a conflict exists and where it lies in its own work, and nothing about the other side. Each project may ask to resolve it. When every project holding a side has asked, the projects are named to each other's members.
131a. If such a conflict remains at publication, the publishing act says so and tells the publishing member that it will be highlighted. The publication states that the finding rests on a side in conflict with a record not shown, never naming the hidden project or its content.
132. A stale mark, a qualifier and a tension are read wherever the side is shown. None is written onto the side.
133. A stale mark moves nothing by itself. Those whose findings rest on that side receive a re-evaluation notice.
134. Accepting a recommendation is an attributed act that names the proposal accepted. The machine's reason stays the machine's; the member's own words are optional and never filled from it.
135. The rate at which recommendations are accepted is reported per kind, with counts. A rate near all is the signal that recommendations have become decisions.

**Contradiction: publication**

136. A finding whose basis holds an unresolved record contradiction may be published. Publication discloses and never blocks: an undisclosed one refuses the case, a disclosed one does not.
137. The disclosure is stated and attributed: the finding, both sides with their sources, its state, who acknowledged it and when.
138. The disclosure reaches one level: the finding's claim and what each leg points at, at the pinned versions. It says so.
139. An irreconcilable conclusion is disclosed too, stated as held irreconcilable.
140. A tension found after publication leaves the signed edition as it is. The owning project is notified, and a later edition discloses or resolves it.

**Re-evaluation**

141. When something a finding rests on changes, the system says which findings are affected and how. It changes nothing itself.
141a. Silence is earned: no answer reads "nothing newer" or "unaffected" unless the record was read; what could not be read is undetermined, by name. Only a member's act re-points a reference, and the old one stays readable. (requirements, read in part)
142. The obligation is derived on read from facts about the target: superseded, set down, reopened, dismissed, published at a later edition, corrected, weakened. (requirements, read in part)
143. A member closes a cause by recording their re-evaluation. It stays closed until the target moves again. (requirements, read in part)
144. A published finding whose strength now reads weaker than its edition's frozen strength carries that as a cause, both values named. Neither is altered. (requirements, read in part)
145. When a newer version of a document affects a passage a member cites, the member is told, and chooses the newer version or keeps the earlier one.
146. A case that is superseded leaves everything that cited it needing re-evaluation.
147. A dependent the viewer may not see is withheld whole and not counted.

**Provenance of judgements**

148. Every classification records which recogniser made it, at which version, with what confidence, on what signals, when, and what it extracted. The record is written onto the capture.
149. A recogniser's version is raised whenever its judgement could change, so that everything it touched at a version can be found and recomputed.

## How it works

### From aspiration to finding

An aspiration sets a standing direction. A goal bounds a pursuit under it. A member breaks the goal into objectives, each carried by a project with a condition. Work on an objective adds to the record. Checks over the record then raise findings nobody asked for, which come back to a member as proposals. The member adopts one into an objective, makes it a question, or sets it aside with a reason. Progress on each objective is computed against its condition, and the gaps become the next work.

### The life of an inquiry

A question is opened. Legs are cited to it: content, and other inquiries. Alternative accounts of the support are kept as versions. A project that draws on the question stands on one version and concludes by adopting that version's claim, with a falsifier accounted for. The finding can then be rested on by other questions, taken into a case, reopened, divided, or superseded. Dead ends stay in the project.

### How strength is read

For each axis, the system takes the legs that have an earned grade on it. Where all are needed, the answer is the weakest. Where the member has grouped legs into sets of reasons, each set is read at its weakest leg and the finding at its strongest set. Legs with no earned grade, and hunches, are listed by name and counted nowhere.

Bob's test case, 3 August 2026: may a municipal utility build distribution lines in another utility's territory? One set of reasons cites utility regulations; a second cites constitutional rights and the court decisions that clarify them. Both answer one proposition with one falsifier, so they are two grounds of one finding, and the finding is read at the stronger.

### Meeting a contradiction

A tension mark sits where two conflicting points already appear together. It opens a short clarifier that asks how the two differ, offering the coordinates, "one of them is wrong", "they really conflict" and "not sure". The first two can close the matter in one act. The last two open the contradiction inquiry.

Six forms present a contradiction, one per purpose: a compare view (seeing it); a timeline (understanding a reversal); an assumptions checklist (clarifying it); a competing-hypotheses matrix (weighing one that will not dissolve, and conflicts of norms); criteria, condition, cause, effect and recommendation (the published form of an obligation-against-act finding); and the in-place tension marker (signalling it).

In the fifth form, criteria and condition are filled as facts from the two sides. Cause is written by a member and published only when evidenced; otherwise the published form reads "cause not established". A recommendation is limited to a proposed action, never a policy position.

### Checking

The construct's summary in the System Design names "check" as one of its parts. The sources read for this spec state it only as the assistant's fourth role: reading the record adversarially and raising what it finds, into a queue, never editing. `11-assistant-and-ai-roles.md` holds those rules. The sentence-by-sentence check of a case before publication is in `08a-investigation.md`.

## Who does what

| | Does |
|---|---|
| A member | Declares aspirations and goals; opens questions; cites and withdraws legs; groups legs into sets of reasons; writes and moves versions; concludes and states the falsifier; divides; holds hypotheses; dismisses a lead; resolves a contradiction; records a re-evaluation; declares the bar of a project they have joined; publishes a case as an owner of its project, and states what it leaves out |
| The system | Computes progress, gaps and strength; bounds a leg's grade by what the record earns; refuses cycles; pairs assertions; fills in facts with their sources; derives re-evaluation obligations and notifies; measures false conflicts and acceptance rates |
| The assistant, where enabled | Surfaces questions, opening them at the surfaced state; proposes a version; judges a pair, as a labelled proposal; recommends which coordinates may differ |

## Settled and open

**Settled:** the three kinds of intent and the discovery loop (Bob, 30 July 2026); the inquiry as one recursive object (1 August); the composition of strength (2 to 4 August); the case as a production of a project, and the bar as the project's (10 August); the falsifier accounted for (17 September); contradiction in three cases (17 September), conditional and resolved by kind (29 September); hunches and hypotheses (5 October); strength's three axes, capture, connection and testimony (Bob, 29 September, and the `strength` requirement in force); a hunch carries no grade (Bob, 5 October, and the requirements after it). The way grounds are elicited (rule 46c: consequences asked, never structure; default all-needed; structure before strength) was decided by a design session under Bob's delegation of 31 July 2026, not by Bob himself. That the publisher is an owner (rule 78) rests on the default ruled with Bob's 10 August ruling: a "manager" of a project is the owner role. That any member joined to a project declares its bar (rule 73b) is a later delegated entry over Bob's earlier ruling that the owner sets it.

**Where the sources disagree with each other.** In each, the later entry governs and is stated in the rules above.

- The Case Making body says a case is the same object as a finding in a later phase, with states open, concluded, published. Bob's ruling of 10 August makes the case its own object, and "published" is no longer a state of an inquiry.
- The Case Making body says in places that the falsifier is required. It is accounted for (rules 61 to 64). The construct's one-line summary still says "the required falsifier".
- The Case Making document's header says identify, present and resolve are "specified as separable mechanisms and NONE is built". The level-2 documents and the `contradiction` requirement record identify as built, and present and resolve as designed and approved.
- The identify design says two projects' conclusions on one question are plurality and are never compared. The later ruling adds a fifth pairing key for the case where they cannot both hold in the same respect (rule 130). That key is to be shown only once the test corpus holds such a case.
- The Content Framework rules that an assistant may open a question unattended. It marks that passage superseded: every AI run starts at a member's act, a member's own standing question excepted.
- The System Design's summary lists goals and aspirations as absent objects, and calls an objective "a zero-leg open inquiry". That summary is a draft that rules nothing; the `intent` requirement, in force, defines all three (rule 9).
- The System Design's summary attaches the standard of proof to the production. Not a contradiction: Bob's later approval of the publication design gives the production a standard "set by the project's bar", so the bar stays the project's (rule 73).
- **Who may open a question from a proposal.** Settled by the later entry: Bob, 5 October 2026, "the machine may point, members decide what to pursue", with the `intent` requirement's act rule. A machine opens a question at the surfaced state; adopting, deferring and dismissing stay a member's (rule 11).
- **A question's own conclusion.** Not a contradiction: the no-project conclusion and the rule that a conclusion is never written on the shared question come from one design, in which a question outside any project keeps its own conclusion (rule 60). Still open, a gap: a question concluded both with no project and by a project that later withdraws.
- **The bar as a gate.** Not a contradiction: the bar never gates strength, drawing a leg or concluding; it is a mechanical refusal at publication and at an outward act (rule 77).

**Where the canon and the decisions of 16 and 17 December 2026 meet.**

- **Who sets a grade.** "No caller, member or machine, sets a grade" is not Bob's wording: it is a proposal in the harvest map and text in `PRINCIPLES.md`. Bob decided on 17 December: "A hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning"; "A confidential source's grade in a published case cannot equal a named source's" (rule 38b); and Design Requirement 12's new wording, that no tool and no person gates a member's work or who takes part, the one gate being the record's own evidence check. None of these removes a member's letter bounded by what the record earns, so rule 36 stands. A hunch's letter goes (rule 90).
- **What a project is.** The Case Making document calls a project "a CONTAINER WITH MEMBERSHIP AND ACCESS CONTROL". Bob's later decision governs: a project is a focus on the record, not a container for part of it. Its governance (owners, joined members, hidden projects) is not withdrawn: existing decisions on confidential projects stand.
- **Where a finding lives.** The question, its legs and its versions are group-wide. A project's stance is a group-scoped record that names the project as its focus. Where it is stored is design; the placement in `SPLIT-DESIGN.md` is a proposal.
- **"No stories".** Bob corrected the word on 17 December: a case carries no narrative. See `08a-investigation.md`.

**Open, as the canon records it:**

- Whether naming every ungraded leg is enough to stop a member leaving an inconvenient leg ungraded. To be read from real use.
- Whether stating every component proposition as a full inquiry costs a volunteer too much. To be measured, not predicted.
- Whether an observed absence of a reply may be a leg. Deferred until a real non-response case needs the absence graded; it would be designed as an observation, never as an action.
- The over-strictness threshold is zero and provisional. It was set on a small synthetic corpus that no longer discriminates. A corpus from real captured documents, several times larger, is the binding gap.
- A standard of proof per audience. A production's standard is set by the project's bar; no entry provides one per audience (a gap).
- An administrator's own copy holds the public body's own material: what the line between working and published material protects there, and from whom.
- The Case Making document's list of eight open questions was never reconciled with its own answers. Among them: "Is a case ONE object with audience renderings, or several?" Its observation 3 argues one ("probably RENDERING") and names the test: when a second audience arrives, does it cost a rendering or a new case model. No later entry settles it.

**Open, gaps no entry addresses:**

- How a confidential source's grade in a published case is computed so that it falls below a named source's (rule 38b).

**Added by the re-architecture, 17 December 2026:**

- Hypotheses, contradiction, re-evaluation and intent are "understanding": part of the combined substrate of data, reasoning and experience on which a member judges. They are due before the beta.
- A proposal in `SPLIT-DESIGN.md`, not a decision: a check that reads across storage scopes records what it relied on (this version of that finding, this state of that capture), and re-evaluation fires when that changes. The canon's re-evaluation is thereby applied to the system's own writes.
- Bob decided that routing work between a member and an AI lives in the kernel, and that an AI's judgment may not stand on its own: the machine may do the looking; the member does the concluding. That only looking is routed, and a judgement never, is the harvest map's proposal, consistent with the canon's rule that concluding and resolving are a member's acts.

## In the new architecture

- **`slice/inquiry`, wave 5:** the inquiry and its grammar, earned grades for a leg, citation, basis versions, strength and the bar. The map marks `inquiry`, `citation` and `basis-versions` to be rebuilt on the new kernel, the others reshaped. Time and money come before it.
- **`slice/understanding`, wave U, before the beta:** hypotheses, contradiction, re-evaluation, and intent with its discovery loop. Their modes are provisional in the map.
- **`slice/publication`, wave 6,** carries the case; `slice/import` carries accepted findings from other groups. Both have their own specs to come.
- **Storage scope,** as proposed in `SPLIT-DESIGN.md`: questions and findings in meaning; a project's stance in that project's scope. The stance is a group-scoped record naming the project as its focus; where it is stored is design. The map does not place aspirations and goals by scope; a group's aspiration is group-wide by nature and a project's is the project's.
- **`kernel/ops`:** no op of any caller class sets a strength. A member's authored letter on a leg is kept and bounded by what the record earns (rule 36); the map's wider "no caller sets a grade" is its proposal. The assistant's class reaches only ops that look or propose: surfacing a question (opening it at the surfaced state), suggesting a version, proposing a judgement or a coordinate.
- **`kernel/work`:** pairing judgement and coordinate recommendation are looking, routed and returned as proposals. Concluding, resolving and dismissing are authored acts and are never routed.
- **`kernel/record`:** re-evaluation is fed by the change feed. Strength reads what the dimensions and `substrate/ties` publish.
- **Sight:** every read that names a question or project the caller may not see answers as an absent one. This holds across scopes, and a hidden project is never named or counted.

## In the old code

- **Recorded as built:** the inquiry lifecycle (cite, dispose, conclude, reopen, divide, group, versions); the falsifier and its override; strength per axis with grounds and the shared-origin check; a project's conclusions; cases; contradiction's pairing, judgement and candidate table; hypotheses; aspirations, goals, conditions, progress and gaps; re-evaluation.
- **Recorded as approved, with parts not yet met:** contradiction's present and resolve, the fifth pairing key, and later amendments to most of the eleven modules.
- **Absent, by the canon's own account:** a standard of proof per production or audience; a real-document corpus for the contradiction gate; a model caller inside the system for the judgement.

The modules are `inquiry-grammar`, `inquiry`, `leg-earning`, `citation`, `basis-version-grammar`, `basis-versions`, `strength`, `hypotheses`, `contradiction`, `intent` and `reevaluation`. None of their code was read. The list above is from each requirement file's status line, the level-2 documents and the System Design's summary, which do not fully agree with one another on what is built.

## Sources

- `docs/architecture/BIO_Case_Making_v0_1.md`: observations 1, 3, 4, 4a and 5; "Are focus / project / action / case the right constructs?"; "Is a case anything other than a published finding?"; "They collapse"; "Naming"; "Division"; "What a claim is"; "Contradiction"; "The action plan" §6a and §8; resolutions R1 to R4; "Open questions".
- `docs/architecture/BIO_Content_Framework_v0_10.md` §2 (invariants 7 to 9), §10, §12, §12.1, §12.2.
- `docs/development/CONTRADICTION-IDENTIFY-DESIGN.md`, whole.
- `docs/development/CONTRADICTION-PRESENT-RESOLVE-DESIGN.md`, whole.
- `docs/development/DECISIONS.md`: the entries on parallel grounds (with its elicitation design, lines 636-672), the case as a production of a project (lines 203-240), the conditional contradiction (lines 1237-1251), its presentation, the eighteen open points, and a conflict across projects that cannot see each other (lines 1381-1388).
- `build/rulings.md`: the entry of 5 October 2026 on hunches (line 1469), the source of rule 85's quotation; the entry of the same day on questions the machine raises (line 1493).
- `BIO_Case_Making_v0_1.md`, read again at correction: observation 3 (lines 268-290), §6a (lines 994-1055), R2 (lines 1216-1275), "Open questions" (lines 1312-1330).
- `BIO_System_Design.md` line 87.
- `build/requirements/`: `inquiry-grammar.md`, `inquiry.md`, `leg-earning.md`, `basis-version-grammar.md`, `basis-versions.md`, `strength.md`, `citation.md`, `contradiction.md`, `hypotheses.md`, `intent.md`, `reevaluation.md`: "Purpose", and the parts named under "Standing".
- `docs/architecture/BIO_System_Design.md` §3, the row for construct 8.
- `docs/specs/verification/RECENCY-VERDICTS.md` (17 December 2026); `build/rulings.md` K1467 and K1491 (5 October 2026); `build/requirements/strength.md` R5, R9 (amended T51, 26 October), R40 (T47); `intent.md` R16; `INVESTIGATIVE-SESSION.md` status and §7.1 gap (f).
- `docs/specs/08a-investigation.md`, `docs/harvest/HARVEST-MAP.md` §2, §4 and §6, `docs/harvest/PRINCIPLES.md` and `docs/harvest/SPLIT-DESIGN.md` in this repository.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 23; Terms "Basis" | What a leg may rest on: eight kinds, listed (was content or another inquiry only) | `build/requirements/inquiry.md` R4, R7; `strength.md` R33, R36-R38 |
| Rule 11; Settled and open | Only a member adopts or sets aside; whether a machine may open a question is stated as open | `intent.md` Purpose against R16; `build/rulings.md` line 1493 |
| Rule 37 | Such a grade is refused when written; where held, named and not counted | `inquiry.md` R4 |
| Rule 39 | Stated as the canon states it: no surface displays the top grade for a direct capture, with why | Case Making R2, lines 1218-1246 |
| Rule 60; Settled and open | Not withdrawn: the no-project conclusion is in the source. Its shape stated; its conflict with the source's own invariant and the product brief's glossary stated as open | `basis-versions.md` R11, R19, R23 against R31; `PRODUCT-BRIEF.md` glossary, line 174 |
| Rule 77; Settled and open | Dropped "never on drawing a leg or concluding"; the bar's work at an outward act's pre-flight stated | Case Making §6a, lines 1052-1054 |
| Rule 78; Settled and open | Publisher must be a manager, by ruled default the owner role (was "an owner"); "manager" stated as undefined in other specs | `DECISIONS.md` lines 230-231 |
| Rule 83; Open | Stated as the canon's leaning; open question 2 added | Case Making lines 268-290, 1316-1317 |
| Rules 56-60, 142-144 | Marked as resting on requirements read in part | `basis-versions.md` R29-R32; `reevaluation.md` R2, R16, R17 |
| Rules 2a, 7a | Added: who declares an aspiration, departure reason, state moves; retiring needs a lesson, a dead end a note | `intent.md` R9-R11, R26 |
| Rule 38a | Added: anonymous testimony needs an independent corroborating leg | `strength.md` R29, R30, R34 |
| Rules 46a, 46b | Added: necessary legs beside grounds; a cutting leg counts in no part of strength | `strength.md` R4, R42; `inquiry.md` R8 |
| Rule 46c; Settled | Added: default all-needed and the elicitation, labelled as a design session's under delegation | `DECISIONS.md` lines 636-672 |
| Rule 66a | Added: limits on division | `inquiry.md` R1, R23, R64 |
| Rule 73a | Added: a project with no bar has it stated absent | `strength.md` R14 |
| Rule 131a | Added: an unresolved conflict with a hidden project at publication | `DECISIONS.md` lines 1381-1388 |
| Rule 141a | Added: silence is earned; only a member re-points a reference | `reevaluation.md` R19, R21 |
| Terms: Finding, Axis, Hunch, Lead | Notes on other senses in other specs; Hunch row no longer says a hunch is never a leg (rule 90) | Corrector brief, cross-cutting 2, 3, 11; `READING-NOTES.md` §08 |
| Settled and open | Added: System Design's "zero-leg open inquiry" and "standard of proof attaching to the PRODUCTION" against the sources; axes of strength and hunch grade as open for Bob | `BIO_System_Design.md` line 87; cross-cutting 2, 3 |
| Standing; Settled; New architecture | `SPLIT-DESIGN.md` labelled a proposal (storage scopes, a check recording what it relied on); `DECISIONS.md` entry on hidden-project conflicts and `build/rulings.md` added | `HARVEST-MAP.md` lines 362-364; `SPLIT-DESIGN.md` lines 89, 142 |
| Not changed | Wrong-subject dissolution reporting a defect in entities not added: tenth-rule limit reached, least material | `DECISIONS.md` line 1249 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 11; Settled and open; Who does what | A machine may open a question at the surfaced state; adopt, defer, dismiss stay a member's. Reverses today's earlier correction that stated it open | `intent` Purpose, Bob-approved (26 Sep) | `intent` R16, same approval (26 Sep); K1491, Bob (5 Oct), "the machine may point, members decide what to pursue" (dated in the K-log) |
| Rule 60; Settled and open | Restated: a project's conclusion never on a shared question it draws on; a question outside any project keeps its own. Closed as not a contradiction. Amends today's earlier correction | `basis-versions` R31; brief glossary | R19, R23; all from INVESTIGATIVE-SESSION §7.1 (session at Bob's direction, 18 Sep; approved 26 Sep). Stays open: §7.1 gap (f), a question concluded both ways (a gap) |
| Rule 77; Settled and open | Restored "never a gate on drawing a leg or on concluding" (reverses today's earlier correction); added the mechanical refusal at publication; "bar as a gate" closed as not a contradiction | `strength` R21 (26 Sep), R40 "gates nothing" (T47, ~12-14 Oct); Case Making §6a | Investigation §2, Bob (9 Oct), "gates publication; never gates drawing a leg or concluding"; DEC-112 (Bob, 1 Oct); DR12 (Bob, 17 Dec) |
| Rule 73b (new); Who does what; Settled | Any member joined to the project declares the bar. A delegated entry over Bob's ruling, for him to see | DEC-105, Bob (1 Oct): the owner | `strength` R40 `projectBarSet`, a session (T47, ~12-14 Oct; dated by tranche) |
| Rule 78; Settled; December list | "Manager" read as the owner role; publisher is an owner; the "manager" open item closed | A&T "project manager", Bob (30-31 Jul), undefined | DEC-72, Bob (10 Aug): the existing owner role, no third role |
| Rule 90; Terms "Hunch"; Across the specs | A hunch carries no grade; "whatever letter it carries" dropped; the hunch-grade item closed. That a hunch-sourced leg may be held, inert and named, comes from a builder's amendment later than Bob's "never legs", applied for him to see | Bob (1 Aug) "a temporary high enough grade"; DEC-104 (1 Oct); K1467, Bob (5 Oct) "never legs, never move a grade" | `connection-grammar` R1, `explore` R6 on Bob's K1487 (5 Oct) "no grade"; `strength` R5, R9 amended T51 (26 Oct, K4213): a hunch-sourced leg inert and named |
| Terms "Axis"; Across the specs | Three axes; the "axes differ across specs" item removed; spec 04's attestation to B fits D's meaning | Case Making R2, DEC-21 (Bob, 2 Aug): two axes | `strength` R1, R10 (Bob-approved 26 Sep, amended to ~20 Oct); DEC-82 (Bob, 29 Sep) |
| Settled and open: "Who sets a grade" | Misattribution removed: "no caller sets a grade" is the harvest map's proposal and `PRINCIPLES.md` text, not Bob's. Bob's 17 Dec items 20, 32, 36 quoted; member's bounded letter stands; closed | `strength` R9 authored letter bounded by ceiling (26 Sep, amended T51) | HARVEST-MAP §6 items 20, 32, 36 (Bob, 17 Dec); none removes the bounded letter |
| Rule 38b (new); Open gaps | A confidential source's grade in a published case cannot equal a named source's; how computed stays open (a gap) | DEC-112, DEC-119 (Bob, 1-2 Oct); `strength` R34 | HARVEST-MAP §6 item 32 (Bob, 17 Dec) |
| Settled and open: System Design lines | "Zero-leg open inquiry" and "standard of proof on the production" closed; reverses today's earlier additions of both as unreconciled | System Design L87 (construct-status draft summary); DEC-72 (Bob, 10 Aug) | `intent` (Bob, 26 Sep); Publication §3 r8 (Bob "Okay", 14 Sep): production's standard "set by the project's bar" |
| Open: standard of proof | Restated: per production answered by the project's bar; per audience stays open (a gap, no entry) | Case Making open question | Publication §3 r8 (Bob, 14 Sep) |
| December list: "What a project is", "Where a finding lives" | A project is a focus; governance stands; a stance is a group-scoped record naming its project; storage is design | Case Making "container" | HARVEST-MAP §6 items 22, 29, 32 (Bob, 17 Dec); SPLIT is a proposal |
| Added by the re-architecture; New architecture `kernel/ops` | "A judgement is never routed" attributed to the map as a proposal; Bob's items 9 and 19 quoted; `kernel/ops` keeps "no op sets a strength", drops "a grade" as a decision | HARVEST-MAP §2 L161, L301, L419 (proposals) | HARVEST-MAP §6 items 6, 9, 19 (Bob, 17 Dec) |
| Open: Case one object or several | Stays open: no later entry; the canon's own open question | Case Making observation 3 | — |
| Rule 2a | Stays as is. A group aspiration declared by an administrator assigns a group act to a role, as lens adoption does (verdict: stands). Spec 01's closed list of administrators' acts does not name it; flagged, not changed here | `intent` R9-R11 (Bob-approved 26 Sep) | — |

