# Member surfaces and the interaction constructs

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Interaction_Constructs_v0_1.md` | The home document of construct 12. Its two-construct shape (revision 0.2, 31 July 2026) was the writing session's answer to Bob's challenge, "not a ruling", and its own test of that shape has no recorded outcome. The dated rulings folded into it since are in force: some are Bob's own, some were made by the design session under Bob's delegation. As of 16 October 2026 | Whole. The status paragraph was skimmed |
| `docs/development/NOTIFICATIONS.md` | Level 2. Doctrine settled and built; most of the catalogue's generators designed and not built. Current to 1 October 2026 | Whole. The status paragraph was skimmed |
| `docs/development/QUEUE.md` | In this copy the file is one line pointing to a branch that the copy does not hold | Not read: the content is not present |
| `docs/development/ux-substrate/README.md` | The design folder's index | Whole |
| `docs/development/ux-substrate/brand-and-voice.html` | Approved by Bob, 4 October 2026, with later amendments noted on the page | Whole, as extracted text |
| `build/requirements/` for `queue`, `tasks`, `affordances`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `screens-entry` | Each module's stated purpose | The "Purpose" section only, plus one rule of `interface-shell` on acts not drawn |
| `BIO_System_Design.md` §3, row 12; `BIO_Publication_v0_1.md` §1, one sentence | The construct's one-line definition and the path to publication | Those passages only, found by search |
| `docs/development/DECISIONS.md`, Bob's ruling of 10 August 2026 on nagging | Bob's ruling | Its first 37 lines only, found by search |
| Bob's decisions of 16–17 December 2026 | Decided | First hand, from `HARVEST-MAP.md` and `PRINCIPLES.md` |

Not read in `ux-substrate/`: `design-principles.html`, `journeys.html`, `layouts.html`, `visual-language.html` and its folder, `measures-map.html`, `dashboards.html`, `new-name.html`, the two inventories (`ux-substrate-v2.json`, `ux-experience.json`), `screens/` (the screen registry, the wizard library, the word list), `views/`, `HANDOFF.md` and the rest. This spec states the construct's rules. The design of any one screen, journey or wizard needs those read whole. The canon names "the iterative case journey" as part of this construct; its canvas was not found among the sources and is not covered here.

## What it is

Member surfaces are how a member reaches what the record holds and walks the path from question to impact. The canon reduces them to two things a member learns: the **queue**, "things that want me", and the **act**, "doing something to a record or a set". Around those two sit one ladder that says how much an act weighs, one display primitive for what is not known, and one voice.

The reduction was Bob's challenge to an earlier draft that had seven constructs:

> Are you suggesting that each of these are different constructs? Maybe they are. But have you considered the tradeoffs between fewer constructs for users to understand and interact with versus more where each better suits their desired/expected experience for that action? (Bob, 31 July 2026)

The answer the canon gives: collapse where the member's experience is genuinely the same motion; keep separate where the member's existing model, or the weight of the act, would be violated by sameness.

## Why it matters

- The audience is not technical. Forty screens are forty things to learn. Two constructs are two, and each new capability arrives already familiar.
- The interface is where the record could claim more than it supports without anyone writing a false row: a pre-flight that is a good guess, a prefilled reason, an "undetermined" dressed as an error. The canon calls each of these the product's central failure appearing in the interface.
- Weight must be felt. "If dismissing a focus and publishing a document are the same shape with different labels, the member's hand learns one motion and the difference stops being felt."
- Every other construct is reached through this one.

## Terms

| Term | Meaning |
|---|---|
| Queue | The member's one feed: things that want this member, grouped by the case they belong to |
| Case, as a grouping key | The question or project an item is connected to. An item with no case sits ungrouped |
| To do | A queue item a named person must act on for the record to proceed. Internally an obligation |
| Noticed | A queue item for something the record noticed that nobody has judged. Internally a finding. Not the same thing as a finding in inquiry, which is a concluded question |
| Status | A queue item about how things stand, raised only when a member's action can change it. Internally a condition |
| Act | An authored change to a record or a set, in four beats |
| Beat | One of an act's four parts: choose, pre-flight, authored reason, receipt |
| Pre-flight | What an act will refuse, and why, shown before it runs |
| Rung | The weight of an act: reversible, reasoned, terminal, attested or irreversible. "Rung" names a weight, never a step of the path |
| Application mode | How an act applies to a set: all or nothing; proceed and report; or item by item |
| Path to publication | The sequence of authored acts that carries material to a published case |
| Ceremony | The only way an irreversible act is reached |
| Undetermined | The record's statement that something is not known, always with its reason |
| Wizard | A guided walk through a multi-step journey on the real screens |
| Wizard script | The authored step list a wizard runs from |
| Labelled draft | Words placed in a field for a member to edit and adopt, marked as a draft and whose it is |
| Frame | The distinct surround that tells a member which space they are in |
| Protected word | A fixed term or warning whose translation needs a second check |
| Hint | The machine's judgement of a find, as members see it. Beside a member's "hunch" and a "hypothesis"; never evidence |

## Rules

**Two constructs**

1. A member learns two constructs, the queue and the act. Types the system must keep apart (a ballot, a proposal, a task, a signed act) are types inside the two, not further constructs.
2. The accountability rules attach to the type and survive the collapse: nothing prefilled, the denominator shown on a ballot, a proposal that looks derived, "undetermined" rendered the same everywhere.
3. A new capability takes a place in an existing construct. Needing a new one is a finding about the domain, to be stated.

**The queue**

4. There is one queue. Anything can reach a member through it. A member does not learn three inboxes.
5. The queue is the attention layer. An item says "this needs you" and points at the act; resolving happens on the act's own surface, where the context is.
6. Every item belongs to one of three classes, shown to members as "To do", "Noticed" and "Status". The classes are not a severity ladder.
7. In everything members and readers see, "obligation" is kept for a public body's own duty.
8. Each class has its own home beyond the queue: findings compose into a case, obligations into a model of how the public body is supposed to work, status into a status history. The queue reaches into all three.
9. Items are grouped by case. All events on one question or project form a single standing entry per member and case, handled at group level and item by item.
10. The entry is standing and accumulating, not a stream. There is no digest and no repeat on a timer. It notifies again only on a snooze increment, or when something new lands after the member last looked.
11. The unit of state is the event, not the notification. An event has one state and may appear under several cases.
12. Where questions nest, an event reaches every ancestor question, and one member's resolution settles it for all of them.
13. Resolution is attributed and visible, never a deletion. A member who did not resolve an item sees who did and when.
14. An act that changes the record is itself an event, and is raised the same way.
15. Any member who can see the case and may contribute may resolve. A machine credential may not.
16. If the walk to ancestors cannot be completed, the set of ancestors is stated as undetermined. A silently shortened set is never notified.
17. An ancestor a member may not see is stated only as an incompleteness: the member learns their item takes part in something not visible to them, and nothing else. No id, title, state or count.
18. A status fact is one of three things: recorded only, and never surfaced; shown in place, on the thing it concerns; or actionable, which alone earns a queue item.
19. A notice about the system's own machinery never dilutes what the record noticed about the world. The two classes are never merged.
20. One check across many instances is one item with many instances, never many items.

**What a queue item carries**

21. Every item carries a kind with a stable identity, its class, its subject, its case or none, a one-line summary, a fuller detail, its basis, its options, when it was raised and any deadline.
22. The options come from the item's producer, never from the surface. The surface holds no table of which actions fit which kind.
23. The summary is in the record's voice and invents nothing.
24. The detail carries the basis. An item that asserts something about a public body shows its derivation or states that it cannot.
25. A To-do's resolving act is a property of its kind, and the item names it. A surface never infers the act from the class.
26. A To-do is addressed to somebody or is honestly unassigned, never to a phantom. Its refusal reads: this is not yours to resolve, and here is who it is with.
27. A task may be addressed by expertise: one request goes to every member who declared that expertise and can see the thing to be checked; the first to take it owns it, and the others' item closes saying who took it.

**Handled, never deleted**

28. An item is marked as handled. Nothing is removed from the record, and the scope of handling differs by class.
29. A To-do resolved is record state: it leaves everyone's list.
30. A Noticed item leaves the group's list only by an authored act with its author and reason: adopt, defer or dismiss. Those three and no others. Nothing is adopted automatically.
31. A Status item is acknowledged or muted personally. The condition persists and other members still see it.
32. Muting is personal; dismissing is a record act. A member may mute a Noticed or Status item for themself, per item or per case. A To-do cannot be muted.
33. A mute per case covers only the kinds present when it was made. A new kind of event on that case surfaces again.
34. A member's own feed states what it suppresses, and a mute can be undone from there.
35. A Status item that has no case is muted per item, never by kind.
36. A task is never silently dropped. Unactioned, it ages with a recorded reason.

**Order and selection in the queue**

37. The default order is by case, then To do, Noticed, Status. A member may re-sort by time added, time due, case or kind, and fold the groups.
38. A handler may be applied to a selection. Each item succeeds independently or stays in the list with its own reason.
39. Where an item needs a choice only the member can make, such as which of several projects it is decided under, the member is asked and nothing is defaulted. Until then the item is held back and counted as held back.

**The act**

40. Every act has four beats: the member chooses; sees what it will refuse and why before it runs; authors the reason where one is required; and gets a receipt.
41. A ballot is an act whose status shows a tally. It shows the denominator ("2 of 3 endorsements"), who must still act, and what happens at the boundary. The arithmetic is computed by the system and never restated in the interface.
42. Bulk is the same act scoped to a selection.
43. A refusal is shown in the system's own words, with the offending items named, and nothing is written.

**The pre-flight**

44. A surface may render a refusal it received from the system. It may never compute one.
45. By default the system publishes what each act needs, and the surface renders it. Where a refusal turns on state the surface cannot see, the act has a dry run that performs the real checks, writes nothing, and returns the named refusals in the real order.
46. The standing test for a new act: can the surface state this refusal without holding a rule the system also holds? If not, the act needs a dry run before its surface is built.
47. The publication is specific to who is asking and to the object as it stands.
48. An act the caller's class would be refused is not offered to that class.
49. "An act whose pre-flight is a good guess is worse than an act with no pre-flight, because the member learns to trust it."

**The rung ladder**

50. Every act that changes the record carries a rung, or states the ground on which it has none.
51. A rung is read off what the system enforces. The system assigns and publishes it; a document alone does not.
52. The rungs, in order:

| Rung | What it means |
|---|---|
| Reversible | The system offers an act that takes the result back |
| Reasoned | A reason is required and never prefilled |
| Terminal | Internal, and cannot be walked back: the target state has no way out |
| Attested | Public, and requires the member's key. Cannot be undone silently |
| Irreversible | Publishing. What was published never stops answering, and correction always moves forward |

53. Publishing is the irreversible act. "Publishing IS an irreversible act! It's (one of?) the only irreversible acts." (Bob, 3 August 2026)
54. An attestation can be reversed, by a further attested act that is dated, attributed and signed, with both standing in the record. "People make mistakes or misinterpret. An attestation must be reversible to correct mistakes. (Though there may be a record of the attestation and reversal in the record.)" (Bob, 2 August 2026)
55. An act corrected forward is not terminal.
56. Attestation is the top of the ladder short of publishing, not a separate construct. It keeps its own ceremony: what becomes permanent, what the act does and does not claim, and an explicit act with the key.
57. The surface of an attested act states what the signature asserts and what it does not. A published fingerprint asserts bytes, address, date and route, not that a document is an authentic municipal record.

**Friction matches weight**

58. Friction is as low as it can be, and rises with the rung:

| Rung | How it is performed |
|---|---|
| Reversible | Inline, in one step, undoable |
| Reasoned | A reason field opens in place; the reason is required |
| Terminal, attested | A full dialog stating what ends, or what cannot be silently undone, and who signs |
| Irreversible | Only through the ceremony |

59. One dialog for every act with the rung merely highlighted is not used.
60. An act whose rung is not yet assigned is treated as reasoned.
61. An act whose effect cannot be taken back outside the record opens the full dialog stating that effect, whatever its rung: a disclosure once read, a person named, a group-wide gate, a step toward something leaving the group. The rung's name stays honest.
62. An act that can never be undone shows the Irreversible weight on its button whatever its rung. Where it is not a publication it opens the full dialog saying it is permanent, not the ceremony.
63. Only an act heavier than reversible shows a weight mark, with the rung's name, on its button. A button without a mark does something the member can undo.
64. The scale is explained once, the first time a member opens a marked button's explanation.
65. Every button answers a press in four states: pressed; working, during which a second press does nothing; answered; refused, with the refusal beside it.
66. Sounds are each member's own choice and are off to start.
67. The ladder's ceremonies are not second-guessing. Nothing below terminal earns ceremony.

**The path to publication**

68. The path to publication is a sequence of authored acts: release, stand behind, ground, conclude, accept, ratify, then publish.
69. The path and the ladder are different things. The path says where material stands; the rung says what an act weighs.
70. Members are taught two spaces, each with its own frame: the group's working record and the public published record.
71. Material between the two is shown as working material, with a band saying what it is and who can see it.
72. Each document and case carries a small marker showing where it stands on the way to publication.
73. Publishing is the only crossing, through the ceremony.
74. The ceremony's last step offers publishing now or at a set local date and time. A signed edition that waits is not public; at the set time the system checks again as at signing, and if anything changed it does not publish and tells the owner once. The owner may cancel or move the time until then.

**Undetermined**

75. "Undetermined" is one component, rendered identically everywhere it appears.
76. It never appears without its reason: a mandatory "because…" line.
77. It is stated, never invented past, and never dressed as an error.
78. Four neighbours are visibly different from it and from each other, each with one fixed treatment and one fixed sentence pattern:

| Term | Meaning |
|---|---|
| Withheld | Something exists that is not yours to see. Stated only as an incompleteness, never what or how many |
| Unrated | Nothing graded yet |
| Nobody looked | No one has searched there. Distinct from looked and found nothing |
| Refused | The system declined an act, naming its reason |

79. All five are written as named terms.
80. The ordinary states share one vocabulary on every screen: "Nothing here", "Still loading", "Could not read this, because…", and "Undetermined, because…".
81. A screen that cannot tell "could not read" from "none" says "could not read".
82. Every wait carries one line naming what is awaited, from whom, and the expected or legal date, or that no date is set.
83. An empty screen offers a next step only on something the member has just created.

**The measures**

84. Letters grade evidence, bars show progress, weights mark acts. No form is borrowed across the three.
85. Every evidence scale shares one A to D scale with one meaning: A is the easiest for someone else to check, D rests on a person's word.
86. Colour marks the scale, never the value, and is never the only signal.
87. A strength is shown as its weakest document copy and its least certain link, side by side, never merged into one score.
88. Every grade, bar step and mark opens its meaning on hover, focus or tap.
89. A newcomer meets two things first: strength against the project's bar, and "Undetermined".

**The guiding voice**

90. The workflow never nags and never second-guesses a member.

> There's a point after which the workflow isn't properly respecting group members. Yeah, it's important that users understand their responsibilities in the investigation process. But to be (really) clear, the workflow must not be nagging or second-guessing users. The workflow needs to respect users and their judgment. Anything short of that is a flaw. (Bob, 10 August 2026)

91. Informing once, at the act, is respect: what the act means, a refusal's honest reason.
92. Repeating, re-confirming and measuring are the flaw: asking a member to affirm what they already decided; "are you sure" on a reversible or reasoned act; reminders detached from any act; grading or counting a member's attention.
93. A member is enabled to act singly or in bulk, and forced into neither. "No, they shouldn't be forced to make decisions in bulk. But they should be enabled to when appropriate." (Bob, 10 August 2026)
94. Nothing is preselected, and nothing is prefilled.
95. An act the member may not perform is absent, never greyed. Before the system has said who the member is, no act is drawn.
96. A term is explained the first time a member meets it and never pushed again. Its explanation stays one hover, focus or tap away, and in one list of every term.
97. Nothing is ever hidden: a member chooses only how soon explanations appear.
98. Every act's button says what the act does and how it fits, first, with its weight after.
99. A technical complication the system can classify is never surfaced to a member as a choice.

**Words in a member's mouth**

100. The system never puts words in a member's mouth. Authored text becomes part of the record and is read later as that member's own act. "No templates, no 'suggested reason', no LLM-drafted default."
101. Assembling what a member already wrote is allowed: their own notes, excerpts and prior reasons gathered in one place to work from. Generating new words for a justification is forbidden: a surface may not "draft, suggest, template, or complete" one.
102. No draft is ever placed in a field that states a member's reason for an act.
103. In descriptive own-words fields (a note, an observation, a request, a scope, what changed) a labelled draft may be offered. It is the member's words only when the member keeps or edits it.
104. A wizard never says or submits anything for a member. The member alone presses an act's button.
105. Transcribed speech is machine-produced text. It is always shown for correction before it becomes anything, and that it was transcribed is recorded.
106. When a member's prose becomes a claim, the member authored it. The machine structures only what was said, and asks when it thinks something further is implied.

**The assistant on the surface**

107. Where it is enabled for a member, the assistant is one way in on every surface: a persistent tag that expands into a dialog, taking free input typed or spoken.
108. The assistant panel docks and never floats.
109. An act the assistant initiates still runs its four beats. The assistant is never a shortcut past the pre-flight, the authored reason or the receipt.
110. The assistant holds no copy of the rules. When it says a step cannot proceed, it relays the system's own refusal. It introduces no new trust boundary.
111. Only the assistant's checks against the member's own objective are advisory, and they say so.
112. Where no account reaches a member, the assistant is absent, not greyed: no button, panel, tray or "suggested" section, and nothing invites them again. Their settings say "not connected" in one line.
113. Every journey and screen is designed both ways. Without the assistant a member walks the same journeys with the assistant's steps left out, and each thing the assistant would do has a member's own way to do the same work.
114. "Help me write this" works only from what the member tells it and what the group holds, never adds a fact, and is never offered on an act the assistant is refused or on an irreversible one.
115. Machine work and another group's work are told apart from the group's own by edge, mark and word, never by colour.
116. In conversation the assistant says "I". In every label and record it is "the assistant", with who asked. It never says "we".

The assistant's own rules are in `11-assistant-and-ai-roles.md`.

**Selections**

117. An action lands on the set the member saw. A selection records intent and is never updated automatically. Visibility may only shrink it.
118. A member can tell, before acting, which application mode an act has.
119. Two shapes: a held selection, with a published expiry and exact detection of drift, for things that can move under a member; and an enumerated set, answered item by item, for things that cannot.
120. A refused item never silently drops out of the answer, and nothing in a set half-runs without saying so.
121. A table's rows are acted on where they are. No row's acts live elsewhere on the screen.
122. Nothing is recorded by finding across a scope. A result becomes a fact only through the act that already makes that kind of fact, by a member, at that act's own weight.

**Wizards**

123. Any multi-step journey can be walked with a wizard. "Let's call guided flows wizards." (Bob, 3 October 2026)
124. A wizard runs from a wizard script for every group, with no AI and no key.
125. The member works on the real screens. The wizard opens the surface that already owns each step, never a copy of it, and says what the step is, why it is needed, and how it serves what was asked.
126. Wizards are on the main roads and are never gates. Nothing is locked behind one, and leaving one at any step is a non-event.
127. A script is refused if it names a screen or act that does not exist, lacks a step's "why", or tells a member what to conclude.
128. A machine never approves a script.
129. A group's script is versioned, approved by a project owner, widened by an administrator, and retired, never deleted.
130. A required wizard that fails blocks the release. A broken optional one is withdrawn until fixed and its owner told.
131. Wherever wizards begin, a standard mark in a standard place shows them, starts one, or records a new one.
132. A shared script is approved by the importing group before use.

**The wide path**

133. Every journey and screen passes eight rules: a front door a newcomer can take alone; wizards on the main roads, never gates; you can always see where you are; explained where it appears and findable again; heavier steps slow you down; any order, and pick up where you left off; many front doors; fast for those who know.
134. Declared expertise gates nothing.
135. The design never assumes the group stands outside government.
136. Where a group has said what kind it is, the welcome offers its focus first. Nothing is locked or hidden by it.

**Access, devices and what ships**

137. Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA. A screen is checked before it is accepted.
138. On a phone a member reads everything and does everyday acts, including capturing a document. Signing, publishing, sending and every act marked irreversible are read on a phone and done on a larger screen, and the phone says where to finish.
139. Member screens come in light and dark. Print and the complete edition are always light.
140. Everything the interface needs ships inside the group's own installation: no outside fonts, analytics or trackers, on member screens or the public case.
141. Every screen opens with its path in the same place.

**Words and translation**

142. The interface's words live in one place, each with a stable key, so a language can be added without rebuilding screens.
143. Each member chooses their language. Screens show in it wherever a translation exists and in English otherwise, word by word, never blank.
144. Each fixed term (the grades, "Undetermined", the queue's kinds, the acts' names) carries a note on what it means, so every language says the same thing. Renaming words within a language is not offered.
145. A group may add a language or improve a translation in its own installation. An administrator grants translation per language to named members.
146. A protected word changed from the assistant's draft waits for a second speaker, or an administrator reading the back-translation. Members see the English meanwhile. Protected words are the fixed terms, the weights, the warnings before outward, signed or irreversible acts, the court notice, and "who can see this" notices.
147. Every translation change is recorded and can be undone. Any member can mark a word as wrong.
148. The group's own writing can be read in a member's language on request, as a labelled machine translation with the original one tap away. It never replaces the original.
149. Signed and published records stay in the language they were signed in. A translation of a published case is marked unofficial and names the signed original.
150. Official local names stay as they are, with an explanation beside them. What goes to an office goes in the office's language.
151. Civicsmith's own words never name a city, county or state.
152. Civicsmith never says "we" on the group's behalf, and never rewrites the group's words.
153. Civicsmith never claims more protection than there is. What is not public is called "not public", never "secret", "confidential" or "safe".

**The public surface**

154. Everything public is the group's. Its name heads every public page. Civicsmith appears only as a small credit, "Made with Civicsmith", never as the publisher.
155. The public page of an edition shows when it was signed and when it was published.
156. The public reader is spoken to from zero, layer by layer, never sold to.

## How it works

### The queue's three classes

| Members see | Internally | What it is | Who acts | Leaves the list when |
|---|---|---|---|---|
| To do | Obligation | Something a named person must do for the record to proceed | Its assignee, or whoever it is forwarded to | Resolved: for everyone |
| Noticed | Finding | Something true about the world or the record that may become evidence | Anyone who can judge it | Adopted, deferred or dismissed, with author and reason |
| Status | Condition | A signal of how things stand, the system's own machinery included | Usually nobody | Acknowledged or muted, personally |

Bob's first hypothesis was four severities. The canon declined a severity ladder because it encodes how loud a thing is, not what it means, and "everything becomes a warning". Severity is mostly derivable: an unhandled To-do past its deadline is what "warning" means here.

Bob's reframing of 1 August 2026 made the classes three domains of the work, of which notification is one entry point. A finding "is the substrate of case-making". An obligation is first the civic system's own declared flow, and a member's task usually arises because one was observed unmet: "differentiating between how things are supposed to flow and how they really flow (and the implications of those differences)." A condition is a signal: "Sometimes these happenings are just a part of the record, sometimes they just need to be noticed though not acted on, and some need to be acted on."

The catalogue lists about thirty generators: clock-driven (an overdue successor, an expectation come due, a re-run owed after a lens change); data-flow driven (authority undetermined at capture, a source modified or removed, a duplicate, a partial capture); governance and membership (an endorsement owed, a membership request, an export performed); analysis (a missing predecessor, a gap list, a lead that bears on another question); and integrity and operations. A re-run owed after a lens change is disclosed and blocks nothing.

### The types inside the act

| Type | Carries | Its accountability rule |
|---|---|---|
| Justified transition | A state change with authored text that becomes evidence: releasing, deferring or dismissing, severing and reinstating a citation, retiring | Never put words in a member's mouth |
| Ballot | Adding and removing administrators and project owners; rescue when every owner is inactive | Show the denominator |
| Proposal | An assistant-surfaced question, an inferred connection, a missing predecessor, a gap list | It must be visibly one: "nobody has yet judged it worth asking" |
| Attestation | Ratification, co-attestation, signing a release | State what becomes permanent and what the act does and does not claim |

### Tone by moment

| Moment | Tone |
|---|---|
| Everyday work | Brief, almost invisible |
| A weighty act | Slower; states the consequence and who signs |
| A refusal | Teaches: what, why, and the way forward |
| Waiting and empty | Factual, with the date and who |
| Something failed | Owns it, says what to do |
| Pressure and legal threats | Steady, procedural, never alarming |
| The assistant | Helpful, modest, always labelled as machine work |
| A wizard | Step, what, why; nothing more |
| The public reader | Explains from zero, never selling |

Civicsmith's voice has seven traits: plain; exact; calm, especially under pressure; honest about limits; respectful; neutral on policy; disciplined output while members may be human. Among the words it avoids: "user", "Submit", "Are you sure?", "Something went wrong", "AI" as a label, characterising words such as "illegal", and exclamation marks.

### Bob's statement of the aim

The work must be "efficient, productive, sustainable", and the tool should "fade into the distance so that users' focus is where it belongs — on the work"; yet members should "appreciate the weight of the work they're doing" and "the implications/finality of some steps". (Bob, 29 September 2026)

### Wizards and guided starts

There are two libraries: Civicsmith's, shipped with releases and approved by Bob, and each group's own. Three wizards are required: set up and claim, welcome a new member, and the publication ceremony. Bob approved a first library of seventeen scripts on 6 October 2026, the welcome wizard as a first version.

A member authors a script by recording a walk-through (screens and acts, never values) or by asking the assistant; building by hand is an advanced editor an administrator grants. Where an account allows it, the assistant may plan a wizard on the fly.

Long tasks such as setup are drawn in numbered parts that open and close, each saying what it is for and whether it is needed first, done or optional. A choice says in one line what choosing it does, and opens only what it needs. A save is acknowledged beside the field. Bob's description of the aim (15 October 2026): "best practices, minimum visible complexity, welcoming, powerful, exciting".

### Audiences

Three rings. Inside the group: newsroom staff, the newcomer (the centre of gravity: a volunteer with no civic-records experience), the experienced investigator, the professional member, the project owner, the administrator. Invited in: an outside reviewer and the group's lawyer. Outside: someone handing over material, the public reader, outside journalists, partner groups, government offices and oversight bodies. Across every ring: members who read in another language, screen-reader and keyboard users, and people on a phone. The assistant is an actor, not an audience.

### The visual language

One look for every screen and the published case. Colour always means something; three voices in type (a serif for words people wrote, a sans for Civicsmith's own words, a monospaced face for identifiers a machine checks); lines before shadows; still until the member is needed; never colour alone.

## Who does what

| | Does |
|---|---|
| A member | Chooses; authors every reason; adopts, defers or dismisses what was noticed; resolves or forwards what is theirs; mutes for themself; signs; publishes; chooses their language, explanation pace and sounds; authors and approves wizard scripts; checks and adopts translations |
| The system | Publishes what each act needs and what it will refuse; assigns the rung; computes tallies; raises, groups and ages queue items; states what a feed suppresses; renders "Undetermined" with its reason; checks wizard scripts |
| The assistant, where enabled | Conducts a wizard the member performs; initiates an act the member completes; offers labelled drafts where drafting is allowed; drafts translations; relays the system's refusals |
| A surface | Renders. It computes no refusal and holds no copy of a rule or of an item's options |

## Settled and open

**Settled, by Bob's rulings or under his delegation:** the queue's three classes and their member names; grouping by case; events reaching every ancestor; an unseen ancestor stated as incompleteness only; handled, never deleted, with scope by class; personal mutes; the pre-flight rule; the ladder with irreversible at its top and attestation reversible but never silently; friction by rung; the weight mark only on heavier acts; the four button states; the treatment of "Undetermined" and its neighbours; the measures; the no-nag rule; the prefill rule and its boundary; the assistant on the surface and the product without it; wizards and their governance; the wide path; access, devices and themes; brand and voice; translation.

**Not ruled:** the two-construct shape itself. The home document says it was the session's answer to Bob's challenge and "not a ruling", and sets a test: build the queue and one act, then re-read. No re-reading is recorded.

**Open or unclear, as the sources record it:**

- The home document names the path to publication's steps but does not define them. `BIO_Publication_v0_1.md` and the construct 13 spec are where they must be stated.
- "The public and verify surface" is named as part of this construct by the System Design. The sources read here state only rules 154 to 156, the frames, and that `screens-entry` draws the public pages. How a stranger verifies is Publication's.
- The member-facing names of the rungs. The ladder says "attested"; the later ruling on weight marks lists "Reasoned, Terminal, Signed and Irreversible"; the ruling on button states lists "Terminal, Signed or Outward". "Outward" is not a rung on the ladder, and no source read here defines it.
- "Team" and "group". Bob ruled on 15 October 2026 that members read "team" wherever the canon says "group", with identifiers keeping "group". The approved brand-and-voice page still lists "group" among the words to use.
- Whether the assistant may capture. The home document's assistant section says it may "capture a document". Later rulings, restated in `11-assistant-and-ai-roles.md`, hold that it requests a capture and never performs one. The later rule is taken as standing; the home document's sentence is not corrected in place.
- A member no account reaches. The home document says the assistant is absent, with one line in settings. `11-assistant-and-ai-roles.md` rule 47 says such a member "has an assistant that says so". Both are restated from the canon.
- Transport. The queue is in the application only. Email "is a separate decision when somebody wants it".
- Which status facts earn a queue item is decided generator by generator, and is answered for few.
- Whether an item's kind is named by its slug or its catalogue number.
- The flow model and the status history, two of the three homes, do not exist.
- Whether and how a group issues translations of a published case.
- A member's handle is fixed at joining and never reused, "for the time being" (Bob, 12 October 2026).
- Exact marks, sentence patterns, frames and colours are left to the design.

**Added by the re-architecture, 16–17 December 2026:**

- Every capability is fully reachable through the interface without AI, and an enabled assistant, from any provider, is a click away on every surface. This restates rules 107, 112 and 113.
- The interface and the assistant are callers of one set of operations. The assistant is a narrower class that only looks and proposes. Rule 48 becomes an admission rule in the kernel.
- Packages return codes, and words are bound at the edge. The canon's rule is that a refusal is shown in "the plane's own words" and that a queue item's summary comes from its producer "in the record's voice". The two must be reconciled when the contracts are written: either the edge's binding of code to words is the one authority for wording, or a package supplies words. The decision of 17 December points to the first; the canon's text reads as the second. This spec does not resolve it.
- Each slice registers its own feed items and declares its own acts. The canon's catalogue of kinds and its single publication of acts become lists assembled from registrations. Rules 21 to 25 and 44 to 51 are the contract those registrations must meet.
- A project is a focus on the global record. The interface shows work inside the focus first and makes the step outside deliberate and visible. How wide the default focus is will be tuned on real investigations. The canon read here says nothing about focus; the queue's grouping by case is the nearest existing rule.

## In the new architecture

- **`ui/feed`:** the queue. The old `queue` is reshaped in wave 7 as a feed core with a producer registry. The four old producer modules are dropped: each slice registers its own feed items. The old `tasks` is placed in `ui/feed` and deferred to after the beta.
- **`kernel/ops`:** how a package declares an act, its caller classes, its grade, its answer shape and its refusal codes. The old act pre-flight (`affordances`) is redesigned here in wave 7, each slice declaring its own acts; each act's grade sits beside the act that declares it.
- **`edge/words`:** the word list, redesigned in wave 1 so that packages return codes and words are bound at the edge. Group translations sit on it and are deferred to after the beta.
- **`ui/shell`, `ui/screens`, `ui/assets`:** the page, frame, session and routing; the screens, each carried with its slice; the frozen design data. Wave 7, growing beside each slice.
- **`ui/wizards`:** the wizard scripts and their screens, deferred to after the beta.
- **`e2e/journeys`:** the end-to-end walk, one journey per slice.
- **`slice/public-read` and `tool/case-checker`:** the public pages and the stranger's check, wave 6, with Publication.
- **`slice/assistant`:** presented by the interface; it registers its route with `kernel/work` only where a group enables it.
- **Storage scope:** the map says only that the members' feed spans projects and so "needs a home that is not a project's object, or a read model that gathers from several". It does not place a member's personal state (mutes, snoozes, language, explanation pace, sounds, own notes) in any of the five scopes.

Two points where the map and this construct's rules meet awkwardly, stated and not resolved here: the three required wizards include setup and the publication ceremony, and the beta holds distribution and publication, while wizards are deferred to after the beta; and "To do" items come from `tasks`, which is deferred, while the feed is in wave 7.

## In the old code

- **Modules:** `queue`, `queue-producers`, `machinery-producers`, `action-producers`, `notice-producers`, `tasks`, `affordances`, `op-grades`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `interface-assets`, the `screens-*` modules and `journey-check`.
- **Built, by the sources' own account:** the queue surface and its three classes, with the mute fence enforced by class; the catalogue as a registry of 37 kinds; the item contract; personal mutes and their undoing; item-by-item handling of a selection, and bulk forward; the published pre-flight, by caller and position, withholding from a machine what it would be refused; the published ladder; the "Undetermined" primitive; the marker on an assistant-surfaced question.
- **Designed, not built:** most of the catalogue's generators (about a dozen of 37 kinds had a producer at the last count the source gives); the flow model; the first dry run, for publication.
- **Absent, at the System Design's last statement:** a member could not publish or ratify from the interface, nor start a check run from it. The status history has no surface.
- The interface was later rebuilt as a fresh shell with screen modules; the sources read here do not say how much of the redesign's screens are built.

No module's code was read. The list is from the harvest map's section 4 and the requirements' stated purposes.

## Sources

- `docs/architecture/BIO_Interaction_Constructs_v0_1.md`, whole: revision 0.2 and the pre-flight ruling; the retained derivation (task, ballot, proposal, justified transition, attestation, selection-scoped action, the assistant); §U, §F, §M, §L, §W, §R, §V.
- `docs/development/NOTIFICATIONS.md`, whole.
- `docs/development/ux-substrate/README.md` and `brand-and-voice.html`, whole.
- `build/requirements/`: the "Purpose" of `queue`, `tasks`, `affordances`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `screens-entry`; `interface-shell` R12.
- `docs/architecture/BIO_System_Design.md` §3, row 12; `docs/architecture/BIO_Publication_v0_1.md` §1, the sentence naming the path to publication.
- `docs/development/DECISIONS.md`, the ruling of 10 August 2026 on nagging, in part.
- `docs/harvest/HARVEST-MAP.md` §2, §4 and §6, and `docs/harvest/PRINCIPLES.md`, in this repository, for the decisions of 16–17 December 2026.
