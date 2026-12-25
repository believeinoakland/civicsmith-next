# Member surfaces and the interaction constructs

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Interaction_Constructs_v0_1.md` | The home document of construct 12. Its two-construct shape (revision 0.2, 31 July 2026) was the writing session's answer to Bob's challenge, "not a ruling", and its own test of that shape has no recorded outcome. The dated rulings folded into it since are in force: some are Bob's own, some were made by the design session under Bob's delegation. As of 16 October 2026 | Whole. The status paragraph was skimmed |
| `docs/development/NOTIFICATIONS.md` | Level 2. Doctrine settled and built; most of the catalogue's generators designed and not built. Current to 1 October 2026 | Whole. The status paragraph was skimmed |
| `docs/development/QUEUE.md` (branch `coord`) | The old build process's work ledger: Bob's inbox and job rows. Not product design. Its few queue rows are build tasks recording work as integrated | Preamble read by a read-only worker, 17 December 2026; the rest searched for the member's queue; nothing taken from it |
| `build/requirements/queue.md` | The queue's binding contract. In force: approved by Bob, 26 September 2026, with every requirement then met. Later amendments (the producer's door, the muted list, item titles, the update to-do's section, the server's clock, what a member answered, the feeds' honesty, the set-aside list) are marked not yet met; later fix-round additions (the count for the frame) carry no met status in the file | Whole, at correction, 17 December 2026 |
| `docs/development/DECISIONS.md`: "To do" as the members' name (Bob); the default order, re-sort and fold (Bob); "Status" as the third name (the design session under Bob's delegation); the muted list and the receipts (the design session, not Bob) | As stated for each | Named from the queue's requirements and a worker's report; the muted-list and receipts entries read in part at correction |
| `docs/development/ux-substrate/README.md` | The design folder's index | Whole |
| `docs/development/ux-substrate/brand-and-voice.html` | Approved by Bob, 4 October 2026, with later amendments noted on the page | Whole, as extracted text |
| `build/requirements/` for `tasks`, `affordances`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `screens-entry` | Each module's stated purpose | The "Purpose" section only, plus one rule of `interface-shell` on acts not drawn |
| `build/requirements/` for `queue-producers`, `notice-producers`, `action-producers`; `docs/development/INBOX-GRAMMAR.md` (the task inbox's field grammar and routing); the design's mock queue screens | The queue's producers and the task inbox | Not read. Owed before the feed's contract is written |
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
| Noticed | A queue item for something the record noticed that nobody has judged. This spec calls it "a Noticed item". "Finding" means a concluded inquiry; the old code's internal class name for a Noticed item was FINDING, and the internal name to use is open |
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
| Protected word | A fixed term or warning whose translation from the assistant's draft is tracked when changed (rule 146) |
| Hint | The machine's judgement of a find, as members see it. Beside a member's "hunch" and a "hypothesis"; never evidence. "Hunch" is used in another sense in specs 04 and 06: a machine proposal the record cannot ground, held as a hunch, ungraded and labelled, until a member confirms it. A hunch, in either sense, carries no grade |

## Rules

**Two constructs**

1. A member learns two constructs, the queue and the act. Types the system must keep apart (a ballot, a proposal, a task, a signed act) are types inside the two, not further constructs.
2. The accountability rules attach to the type and survive the collapse: nothing prefilled, the denominator shown on a ballot, a proposal that looks derived, "undetermined" rendered the same everywhere.
3. The home document's own test of its decomposition: when the next capability lands, it should need a place in an existing construct rather than a new screen. If it needs a new construct, that is a real finding about the domain, not a failure.

**The queue**

4. There is one queue. Anything can reach a member through it. A member does not learn three inboxes.
5. The queue is the attention layer. An item says "this needs you" and points at the act; resolving happens on the act's own surface, where the context is.
6. Every item belongs to one of three classes, shown to members as "To do", "Noticed" and "Status". The classes are not a severity ladder.
7. In everything members and readers see, "obligation" is kept for a public body's own duty.
8. Each class has its own home beyond the queue: Noticed items compose into a case, obligations into a model of how the public body is supposed to work, status into a status history. The queue reaches into all three.
9. Items are grouped by case. All events on one question or project form a single standing entry per member and case, handled at team level and item by item.
9a. An item about the team's own installation that belongs to no case, such as a release ready to install, is filed under its own section, "Your team's Civicsmith", never under "no case". (Not yet met.)
10. The entry is standing and accumulating, not a stream. There is no digest and no repeat on a timer. It notifies again only on a snooze increment, or when something new lands after the member last looked.
11. The unit of state is the event, not the notification. An event has one state and may appear under several cases.
12. Where questions nest, an event reaches every ancestor question, and one member's resolution settles it for all of them.
13. Resolution is attributed and visible, never a deletion. A member who did not resolve an item sees who did and when.
13a. The feed carries a bounded list of to-dos recently resolved on subjects the member may see, each naming who resolved it and when; a to-do put aside before anyone decided it counts as resolved by the member who put it aside. A member can also ask what they answered: to-dos resolved, to-dos they forwarded (the recipient named only where it is known, never guessed), cases they snoozed, Noticed items they set aside, and join requests they answered. Only resolutions name other members' acts; a member's forwards, snoozes and set-asides are listed to them alone. The list of set-aside Noticed items pages through every row, uncut. (The resolved list is met; what a member answered and the set-aside list are not yet met.)
14. An act that changes the record is itself an event, and is raised the same way.
15. A Noticed item is decided by any member who can see the case and may contribute. A To-do is resolved by its assignee, by anyone when it is unassigned, or by an administrator. A machine credential may not resolve.
16. If the walk to ancestors cannot be completed, the set of ancestors is stated as undetermined. A silently shortened set is never notified.
16a. The ancestors are every question and project reached upward from an item's subjects by basis legs and by citations. A citation withdrawn in the citing document is not a step. The walk stops at a depth of six. An ancestor the member may not see, or a stop at the bound with an unvisited ancestor beyond it, makes the set undetermined. Whether an ancestor's state is final is stated as unknown when its state machine does not name the state.
17. An ancestor a member may not see is stated only as an incompleteness: the member learns their item takes part in something not visible to them, and nothing else. No id, title, state or count.
18. A status fact is one of three things: recorded only, and never surfaced; shown in place, on the thing it concerns; or actionable, which alone earns a queue item.
19. A notice about the system's own machinery never dilutes what the record noticed about the world. The two classes are never merged.
19a. When the team's security level becomes high, administrators are told once in their queue, as Noticed, and not again while it lasts; never as a routine count.
20. One check across many instances is one item with many instances, never many items.
20a. Before anything is muted, every item must carry one of the three classes and a catalogued kind of its own class. One item that fails refuses the whole feed, naming the item. (Built. Nine kinds producers minted and the catalogue lacked were found refusing members' whole queues; with each slice registering its own kinds, whether a failure stays with its producer is a contract question.)
20b. The feed says which of its sources answered: a row for each source, whether it answered and which producers failed, and for each class whether every source that can raise it answered. A failed source never reads as "none". A screen says "looked and found none" for a class only when every source of that class answered and no item of it is held; a muted item does not make a class "not clear". Asking again is the retry. (Not yet met.)
20c. No answer names material the member may not see, and no count reveals it. An item names its subject's title, or states it has none; a title is never taken from material the member may not see. The frame's bell reads a count of the member's open items, equal to the length of their full list. (The title is not yet met.)
20d. The feed is judged at the server's own time. A time sent with a request is ignored, because an item's presence and its options can gate an act. (Not yet met.)

**What a queue item carries**

21. Every item carries a kind with a stable identity, its class, its subject, its case or none, a one-line summary, a fuller detail, its basis, its options, when it was raised and any deadline.
22. The options come from the item's producer, never from the surface. The surface holds no table of which actions fit which kind.
22a. An item's door belongs to its producer. A producer may declare the act a screen leads with, or a list of them. A To-do's resolving act is the producer's declared door, else the act the catalogue names for its kind, else a general "resolve". What an item offers and how it may be decided are carried separately. (Not yet met.)
23. The summary is in the record's voice and invents nothing.
24. The detail carries the basis. An item that asserts something about a public body shows its derivation or states that it cannot.
25. A To-do's resolving act is a property of its kind, and the item names it. A surface never infers the act from the class.
26. A To-do is addressed to somebody or is honestly unassigned, never to a phantom. Its refusal reads: this is not yours to resolve, and here is who it is with.
27. A task may be addressed by expertise: one request goes to every member who declared that expertise and can see the thing to be checked; the first to take it owns it, and the others' item closes saying who took it.

**Handled, never deleted**

28. An item is marked as handled. Nothing is removed from the record, and the scope of handling differs by class.
29. A To-do resolved is record state: it leaves everyone's list.
30. A Noticed item leaves the list only by an authored act with its author and reason. It is set aside, recorded as deferred or dismissed, or taken up through its own acts (for example holding a hypothesis or accepting a find); "adopt" names those acts, not a recorded state. Nothing is taken up automatically. Setting a Noticed item aside is one project's decision, kept for that project alone: the item leaves that project's list and stays under its other project homes, and leaves the feed when every project home has decided. Setting a question aside never moves the question's own state.
30a. Not every Noticed item can be set aside. One with no project home cannot, and says so; no item offers an act that would be refused for that reason. One told to a single member alone (an answer to their standing question, a change to something they watch) is quieted by their mute, not set aside. One about a member who left offers only a mute beside the take-ups it leads with.
30b. A Noticed item that marks a stage of a declared flow is decided instance by instance, and each decision keeps the version of the flow it judged.
31. A Status item is acknowledged or muted personally. The condition persists and other members still see it.
32. Muting is personal; dismissing is a record act. A member may mute a Noticed or Status item for themself, per item or per kind within a case. There is no wildcard, and a mute naming no kind is refused. A To-do cannot be muted.
33. A mute per case covers only the kinds named when it was made. A new kind of event on that case surfaces again.
34. A member's own feed states what it suppresses, and a mute can be undone from there.
35. A Status item that has no case is muted per item, never by kind.
35a. A member may snooze a case until a local date or an instant, never one in the past. A date means the start of that local day. A snooze changes no item, task or decision: the items are marked snoozed and the surface holds them back. A case can be snoozed, an item with no case cannot.
36. A task is never silently dropped. Unactioned, it ages with a recorded reason. A proposal likewise ages rather than vanishes.

**Order and selection in the queue**

37. The default order is by case, then To do, Noticed, Status. A member may re-sort by time added, time due, case or kind, and fold the teams.
38. A handler may be applied to a selection. Each item succeeds independently or stays in the list with its own reason.
39. Where a selected Noticed item is filed under several projects, the member is asked which project decides it, and nothing is defaulted. Until then the item stays selected, is counted as held back, and is not sent.

**The act**

40. Every act has four beats: the member chooses; sees what it will refuse and why before it runs; authors the reason where one is required; and gets a receipt.
41. A ballot is an act whose status shows a tally. It shows the denominator ("2 of 3 endorsements"), who must still act, and what happens at the boundary. The arithmetic is computed by the system and never restated in the interface.
41a. Where a ballot's outcome differs at two owners, the difference is displayed, not hidden.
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
| Attested | Public, and requires the member's key. Cannot be undone silently. Members read it as "Signed" |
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
61. An act whose effect cannot be taken back outside the record opens the full dialog stating that effect, whatever its rung: a disclosure once read, a person named, a team-wide gate, a step toward something leaving the team. The rung's name stays honest.
62. An act that can never be undone shows the Irreversible weight on its button whatever its rung. Where it is not a publication it opens the full dialog saying it is permanent, not the ceremony.
63. Only an act heavier than reversible shows a weight mark, with the rung's name as members read it (Reasoned, Terminal, Signed, Irreversible), on its button. A button without a mark does something the member can undo.
64. The scale is explained once, the first time a member opens a marked button's explanation.
65. Every button answers a press in four states: pressed; working, during which a second press does nothing; answered; refused, with the refusal beside it.
66. Sounds are each member's own choice and are off to start.
67. The ladder's ceremonies are not second-guessing. Nothing below terminal earns ceremony.

**The path to publication**

68. The path to publication is a sequence of authored acts: release, stand behind, ground, conclude, accept, ratify, then publish.
69. The path and the ladder are different things. The path says where material stands; the rung says what an act weighs.
70. Members are taught two spaces, each with its own frame: the team's working record and the public published record.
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
85. Every evidence scale shares one A to D scale with one meaning: A is the easiest for someone else to check; D rests on a person's word alone, with no captured document to check it against.
86. Colour marks the scale, never the value, and is never the only signal.
87. A strength has three axes: capture, connection and testimony. It is shown as its weakest document copy and its least certain link, side by side, with testimony's grade beside them when an account is part of the answer, never merged into one score.
88. Every grade, bar step and mark opens its meaning on hover, focus or tap.
89. A newcomer meets two things first: strength against the project's bar, and "Undetermined".

**The guiding voice**

90. The workflow never nags and never second-guesses a member.

> There's a point after which the workflow isn't properly respecting group members. Yeah, it's important that users understand their responsibilities in the investigation process. But to be (really) clear, the workflow must not be nagging or second-guessing users. The workflow needs to respect users and their judgment. Anything short of that is a flaw. (Bob, 10 August 2026)

91. Informing once, at the act, is respect: what the act means, a refusal's honest reason.
92. Repeating, re-confirming and measuring are the flaw: asking a member to affirm what they already decided; "are you sure" on a reversible or reasoned act; reminders detached from any act; grading or counting a member's attention.
93. A member is enabled to act singly or in bulk, and forced into neither. "No, they shouldn't be forced to make decisions in bulk. But they should be enabled to when appropriate." (Bob, 10 August 2026)
94. Nothing is preselected. No reason or justification is ever prefilled. Labelled drafts are allowed only as rule 103 states.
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
106a. From a team's self-identification the machine may propose project defaults, never set them silently: a project's required evidentiary strength is a declaration, and an inferred declaration is not one.

**The assistant on the surface**

107. Where it is enabled for a member, the assistant is one way in on every surface: a persistent tag that expands into a dialog, taking free input typed or spoken.
108. The assistant panel docks and never floats.
109. An act the assistant initiates still runs its four beats. The assistant is never a shortcut past the pre-flight, the authored reason or the receipt.
109a. A request to the assistant is one of three kinds, each with its own ceremony: to find is a read and needs none; to create proposes objects and needs the member's confirmation; to act changes the record and runs the act's four beats.
110. The assistant holds no copy of the rules. When it says a step cannot proceed, it relays the system's own refusal. It introduces no new trust boundary.
111. Only the assistant's checks against the member's own objective are advisory, and they say so.
112. Where no account reaches a member, the assistant is absent, not greyed: no button, panel, tray or "suggested" section, and nothing invites them again. Their settings say "not connected" in one line.
113. Every journey and screen is designed both ways. Without the assistant a member walks the same journeys with the assistant's steps left out, and each thing the assistant would do has a member's own way to do the same work.
113a. Without the assistant: "Ask" becomes "Find and count", a search with counts that show their method; drafts come from the team's own templates, labelled the same way, in the same field; a standing question still runs, its search re-running on schedule and new matches reaching the member's queue once, as a list, read by no machine.
114. "Help me write this" works only from what the member tells it and what the team holds, never adds a fact, and is never offered on an act the assistant is refused or on an irreversible one.
115. Machine work and another team's work are told apart from the team's own by edge, mark and word, never by colour.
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
124. A wizard runs from a wizard script for every team, with no AI and no key.
125. The member works on the real screens. The wizard opens the surface that already owns each step, never a copy of it, and says what the step is, why it is needed, and how it serves what was asked.
126. Wizards are on the main roads and are never gates. Nothing is locked behind one, and leaving one at any step is a non-event.
127. A script is refused if it names a screen or act that does not exist, lacks a step's "why", or tells a member what to conclude.
128. A machine never approves a script.
129. A team's script is versioned and retired, never deleted. No person approves or widens it; every change to it is recorded.
130. A required wizard that fails blocks the release. A broken optional one is withdrawn until fixed and its owner told.
131. Wherever wizards begin, a standard mark in a standard place shows them, starts one, or records a new one.
132. A shared script is approved by the importing team before use.

**The wide path**

133. Every journey and screen passes eight rules: a front door a newcomer can take alone; wizards on the main roads, never gates; you can always see where you are; explained where it appears and findable again; heavier steps slow you down; any order, and pick up where you left off; many front doors; fast for those who know.
134. Declared expertise gates nothing.
135. The design never assumes the team stands outside government.
136. Where a team has said what kind it is, the welcome offers its focus first. Nothing is locked or hidden by it.

**Access, devices and what ships**

137. Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA. A screen is checked before it is accepted.
138. On a phone a member reads everything and does everyday acts, including capturing a document. Signing, publishing and sending are done on a larger screen "for now", and every act marked irreversible is read on a phone and done on a larger screen; the phone says where to finish.
139. Member screens come in light and dark. Print and the complete edition are always light.
140. Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers, on member screens or the public case.
141. Every screen opens with its path in the same place.

**Words and translation**

142. The interface's words live in one place, each with a stable key, so a language can be added without rebuilding screens.
143. Each member chooses their language. Screens show in it wherever a translation exists and in English otherwise, word by word, never blank.
144. Each fixed term (the grades, "Undetermined", the queue's kinds, the acts' names) carries a note on what it means, so every language says the same thing. Renaming words within a language is not offered.
145. A team may add a language or improve a translation in its own installation. An administrator grants translation per language to named members.
146. A protected word changed from the assistant's draft is recorded as changed, like every translation change (rule 147), and waits on no second speaker or administrator. Protected words are the fixed terms, the weights, the warnings before outward, signed or irreversible acts, the court notice, and "who can see this" notices.
147. Every translation change is recorded and can be undone. Any member can mark a word as wrong.
148. The team's own writing can be read in a member's language on request, as a labelled machine translation with the original one tap away. It never replaces the original.
149. Signed and published records stay in the language they were signed in. A translation of a published case is marked unofficial and names the signed original.
150. Official local names stay as they are, with an explanation beside them. What goes to an office goes in the office's language.
151. Civicsmith's own words never name a city, county or state.
152. Civicsmith never says "we" on the team's behalf, and never rewrites the team's words.
153. Civicsmith never claims more protection than there is. What is not public is called "not public", never "secret", "confidential" or "safe".
153a. Each team's administrator chooses whether members are also told, once at joining and once at the first non-public act of each kind, that a court order the team cannot defeat can still require the material to be shown.
153b. A member may keep their own notes, seen only by them, never cited or published. A note becomes an observation, hunch or question only by the member's own act, which does not delete it. A member may revise a note in place, with no history kept, and delete it for good, leaving no marker.

**The public surface**

154. Everything public is the team's. Its name heads every public page. Civicsmith appears only as a small credit, "Made with Civicsmith", never as the publisher.
155. The public page of an edition shows when it was signed and when it was published.
156. The public reader is spoken to from zero, layer by layer, never sold to.

## How it works

### The queue's three classes

| Members see | Internally | What it is | Who acts | Leaves the list when |
|---|---|---|---|---|
| To do | Obligation | Something a named person must do for the record to proceed | Its assignee, or whoever it is forwarded to | Resolved: for everyone |
| Noticed | FINDING in the old code (internal name open) | Something true about the world or the record that may become evidence | Anyone who can judge it | Set aside (deferred or dismissed), or taken up through its own acts, with author and reason |
| Status | Condition | A signal of how things stand, the system's own machinery included | Usually nobody | Acknowledged or muted, personally |

Bob's first hypothesis was four severities. The canon declined a severity ladder because it encodes how loud a thing is, not what it means, and "everything becomes a warning". Severity is mostly derivable: an unhandled To-do past its deadline is what "warning" means here.

Bob's reframing of 1 August 2026 made the classes three domains of the work, of which notification is one entry point. A noticed thing "is the substrate of case-making" (Bob's word then was "finding"). An obligation is first the civic system's own declared flow, and a member's task usually arises because one was observed unmet: "differentiating between how things are supposed to flow and how they really flow (and the implications of those differences)." A condition is a signal: "Sometimes these happenings are just a part of the record, sometimes they just need to be noticed though not acted on, and some need to be acted on."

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

There are two libraries: Civicsmith's, shipped with releases and approved by Bob, and each team's own. Three wizards are required: set up and claim, welcome a new member, and the publication ceremony. Bob approved a first library of seventeen scripts on 6 October 2026, the welcome wizard as a first version.

A member authors a script by recording a walk-through (screens and acts, never values) or by asking the assistant; building by hand is an advanced editor an administrator grants. Where an account allows it, the assistant may plan a wizard on the fly.

Long tasks such as setup are drawn in numbered parts that open and close, each saying what it is for and whether it is needed first, done or optional. A choice says in one line what choosing it does, and opens only what it needs. A save is acknowledged beside the field. Bob's description of the aim (15 October 2026): "best practices, minimum visible complexity, welcoming, powerful, exciting".

### Audiences

Three rings. Inside the team: newsroom staff, the newcomer (the centre of gravity: a volunteer with no civic-records experience), the experienced investigator, the professional member, the project owner, the administrator. Invited in: an outside reviewer and the team's lawyer. Outside: someone handing over material, the public reader, outside journalists, partner teams, government offices and oversight bodies. Across every ring: members who read in another language, screen-reader and keyboard users, and people on a phone. The assistant is an actor, not an audience.

### The visual language

One look for every screen and the published case. Colour always means something; three voices in type (a serif for words people wrote, a sans for Civicsmith's own words, a monospaced face for identifiers a machine checks); lines before shadows; still until the member is needed; never colour alone.

## Who does what

| | Does |
|---|---|
| A member | Chooses; authors every reason; sets aside (defers or dismisses) what was noticed, or takes it up through its own acts; resolves or forwards what is theirs; mutes for themself; signs; publishes; chooses their language, explanation pace and sounds; authors wizard scripts; translates where an administrator has granted them a language |
| An administrator | Grants translation per language to named members; may resolve another member's To-do (rule 15); grants the hand-built script editor; chooses whether members are told of the court notice (see "Settled and open" on how the last two sit with spec 01) |
| The system | Publishes what each act needs and what it will refuse; assigns the rung; computes tallies; raises, teams and ages queue items; states what a feed suppresses; renders "Undetermined" with its reason; checks wizard scripts |
| The assistant, where enabled | Conducts a wizard the member performs; initiates an act the member completes; offers labelled drafts where drafting is allowed; drafts translations; relays the system's refusals |
| A surface | Renders. It computes no refusal and holds no copy of a rule or of an item's options |

## Settled and open

**Settled, by Bob's rulings or under his delegation:** the queue's three classes and their member names; grouping by case; events reaching every ancestor; an unseen ancestor stated as incompleteness only; handled, never deleted, with scope by class; personal mutes; the pre-flight rule; the ladder with irreversible at its top and attestation reversible but never silently; friction by rung; the weight mark only on heavier acts; the four button states; the treatment of "Undetermined" and its neighbours; the measures; the no-nag rule; the prefill rule and its boundary; the assistant on the surface and the product without it; wizards and their governance; the wide path; access, devices and themes; brand and voice; translation.

**Not ruled:** the two-construct shape itself. The home document says it was the session's answer to Bob's challenge and "not a ruling", and sets a test: build the queue and one act, then re-read. No re-reading is recorded.

**Settled by the most recent entry (17 December 2026, by recency):** the member-facing rung names (Reasoned, Terminal, Signed, Irreversible; "Outward" is not one of them); the brand page's translation part, decided by Bob's later translation ruling; administrators resolving another's To-do, which stands; whole-case mutes, which there are none of; "adopt" as the name for taking a Noticed item up through its own acts; what D means; three axes of strength; the assistant requests a capture and never performs one; a member no account reaches sees the assistant absent, with "not connected" in settings; an item's kind is its slug, with its catalogue number beside it; no person approves or widens a team's wizard script, and a protected word waits on nobody.

**Open or unclear:**

- The home document names the path to publication's steps but does not define them. `BIO_Publication_v0_1.md` and the construct 13 spec are where they must be stated. A gap.
- "The public and verify surface" is named as part of this construct by the System Design. The sources read here state only rules 154 to 156, the frames, and that `screens-entry` draws the public pages. How a stranger verifies is Publication's. A gap.
- What "Outward" meant in the ruling on button states, which said an act done for good ("Terminal, Signed or Outward") stays disabled with a check. The later ruling on weight marks names no such rung, and no source read here defines it. A gap.
- Members read "team" wherever the canon says "group"; identifiers keep "group". The approved brand-and-voice page still lists "group" among the words to use and is stale on this point. These design documents say "team" too (Bob, 17 December 2026, harvest map §6 item 60).
- The brand page's mark. The home document says it is "still with Bob"; no later entry on it was found. A gap.
- Administrators' powers against spec 01 rule 26 ("and only those"). Later entries give an administrator the translation grant (rule 145), resolving another's To-do (rule 15) and the court-notice choice (rule 153a), all later than rule 26's source; the widening of scripts and the back-translation reading are withdrawn (rules 129, 146). Whether the hand-built script editor, granted by an administrator, is a gate on who takes part that Design Requirement 12 withdraws is a reading no entry makes.
- Snoozing is per case. The requirements record a doubt for the design: snoozing a chosen item hides the case's other items too. No entry settles it.
- Whether a team importing a shared script adopting it before use (rule 132) is an approval Design Requirement 12 withdraws or the team's own act. No entry says; read here as the team's own act.
- Transport. The queue is in the application only. Email "is a separate decision when somebody wants it". A gap.
- Which status facts earn a queue item is decided generator by generator, and is answered for few. A gap.
- The flow model and the status history, two of the three homes, do not exist.
- Whether and how a team issues translations of a published case. A gap.
- A member's handle is fixed at joining and never reused: ruled by Bob, and provisional, "for the time being" (Bob, 12 October 2026).
- The queue's producers (`queue-producers`, `notice-producers`, `action-producers`) and the task inbox's grammar were not read; the kinds they raise and their doors are owed before the feed's contract is written.
- Exact marks, sentence patterns, frames and colours are left to the design.

**Added by the re-architecture, 16–17 December 2026:**

The first point below is Bob's decision of 16 December; the second rests on that decision (an AI is a class of caller) and on `PRINCIPLES.md`. The next two ("packages return codes, words bound at the edge" and "registrations") are in the harvest map's list of "Rules I would hold from the first commit", the map writer's proposals, not Bob's decisions; so is the reading of rule 48 as a kernel admission rule.

- Every capability is fully reachable through the interface without AI, and an enabled assistant, from any provider, is a click away on every surface. This restates rules 107, 112 and 113.
- The interface and the assistant are callers of one set of operations. The assistant is a narrower class that only looks and proposes. Read here as making rule 48 an admission rule in the kernel (the writer's mapping).
- Packages return codes, and words are bound at the edge. The queue's requirements point the same way: the system publishes codes and class labels, each kind carries one sentence of the code's own, and "the words members see are the design stream's", drawn by keys. The canon's rule is that a refusal is shown in "the plane's own words" and that a queue item's summary comes from its producer "in the record's voice". The two must be reconciled when the contracts are written: either the edge's binding of code to words is the one authority for wording, or a package supplies words. No decision of 16–17 December states either; codes at the edge is the map writer's proposal, which cannot supersede the canon, so the canon's wording stands until Bob decides. Open: the later side is only a proposal.
- Each slice registers its own feed items and declares its own acts. The canon's catalogue of kinds and its single publication of acts become lists assembled from registrations. Rules 21 to 25 and 44 to 51 are the contract those registrations must meet.
- A project is a focus on the global record. The interface shows work inside the focus first and makes the step outside deliberate and visible. How wide the default focus is will be tuned on real investigations. The canon read here says nothing about focus; the queue's grouping by case is the nearest existing rule.

## In the new architecture

- **`ui/feed`:** the queue. The old `queue` is reshaped in wave 7 as a feed core with a producer registry. The four old producer modules are dropped: each slice registers its own feed items. The old `tasks` is placed in `ui/feed` and deferred to after the beta.
- **`kernel/ops`:** how a package declares an act, its caller classes, its grade, its answer shape and its refusal codes. The old act pre-flight (`affordances`) is redesigned here in wave 7, each slice declaring its own acts; each act's grade sits beside the act that declares it.
- **`edge/words`:** the word list, redesigned in wave 1 so that packages return codes and words are bound at the edge. Team translations sit on it and stay after the beta (Bob, 17 December 2026 (harvest map §6, item 82)). That placement presumes the word list keeps stable keys (rule 142) and the fixed-term notes (rule 144) from wave 1, so translations can be added later without changing a package.
- **`ui/shell`, `ui/screens`, `ui/assets`:** the page, frame, session and routing; the screens, each carried with its slice; the frozen design data. Wave 7, growing beside each slice.
- **`ui/wizards`:** the wizard scripts and their screens, deferred to after the beta.
- **`e2e/journeys`:** the end-to-end walk, one journey per slice.
- **`slice/public-read` and `tool/case-checker`:** the public pages and the stranger's check, wave 6, with Publication.
- **`slice/assistant`:** presented by the interface; it registers its route with `kernel/work` only where a team enables it.
- **Storage scope:** the map says only that the members' feed spans projects and so "needs a home that is not a project's object, or a read model that gathers from several". It does not place a member's personal state (mutes, snoozes, language, explanation pace, sounds, own notes) in any of the five scopes. A proposal in `SPLIT-DESIGN.md` (§4, the scope table and §4.5) puts the members' feed, as a read model fed by the change feed, and settings in the head scope; a proposal, not a decision.

Two points where the map and this construct's rules meet awkwardly. The three required wizards (setup and claim, welcoming a new member, the publication ceremony) are Bob's ruling, and Bob's decisions of 17 December put distribution and publication in the beta; the map's deferral of `ui/wizards` is a proposal, so the required wizards come before the beta and the map must move them (inferred). "To do" items come from `tasks`, which the map defers, while the feed is in wave 7; whether the beta has a task inbox stays open, the deferral being a proposal and no entry placing it.

## In the old code

- **Modules:** `queue`, `queue-producers`, `machinery-producers`, `action-producers`, `notice-producers`, `tasks`, `affordances`, `op-grades`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `interface-assets`, the `screens-*` modules and `journey-check`.
- **Built, by the sources' own account:** the queue surface and its three classes, with the mute fence enforced by class; the catalogue as a registry of 37 kinds; the item contract; personal mutes and their undoing; item-by-item handling of a selection, and bulk forward; the published pre-flight, by caller and position, withholding from a machine what it would be refused; the published ladder; the "Undetermined" primitive; the marker on an assistant-surfaced question.
- **Required, not yet met, by the queue's requirements:** the producer's door, the muted list with its instants and titles, item titles, the update to-do's section, the server's clock, what a member answered, the feeds' honesty and the per-class all-clear, and the paged set-aside list (rules 9a, 13a, 20b to 20d, 22a).
- **Designed, not built:** most of the catalogue's generators (about a dozen of 37 kinds had a producer at the last count the source gives); the flow model; the first dry run, for publication.
- **Absent, at the System Design's last statement:** a member could not publish or ratify from the interface, nor start a check run from it. The status history has no surface.
- The interface was later rebuilt as a fresh shell with screen modules; the sources read here do not say how much of the redesign's screens are built.

No module's code was read. The list is from the harvest map's section 4 and the requirements' stated purposes.

## Sources

- `docs/architecture/BIO_Interaction_Constructs_v0_1.md`, whole: revision 0.2 and the pre-flight ruling; the retained derivation (task, ballot, proposal, justified transition, attestation, selection-scoped action, the assistant); §U, §F, §M, §L, §W, §R, §V.
- `docs/development/NOTIFICATIONS.md`, whole.
- `docs/development/ux-substrate/README.md` and `brand-and-voice.html`, whole.
- `build/requirements/queue.md`, whole: R1, R4, R7, R11, R12 (with its later amendment on the producer's door), R13, R18, R19, R21, R27, R33, R39, R40, R50, R53–R61, R91, R93–R95, and "Satisfies" on who resolves.
- `docs/architecture/BIO_Interaction_Constructs_v0_1.md`, at correction: the ballot section (the divergence at two owners), the assistant section (three request kinds; project defaults), the rulings on devices, translation, wizard governance, members' notes and the court notice, the rules without the assistant, the security level, and the closing test.
- `docs/development/DECISIONS.md`, the design session's entries on the muted list (14 October 2026) and on rebuilding the old interface's features (18 October 2026), in part.
- `docs/harvest/SPLIT-DESIGN.md` §4 and §4.5, for the storage proposal.
- `build/requirements/`: the "Purpose" of `tasks`, `affordances`, `wizard-scripts`, `translations`, `setup-words`, `interface-shell`, `screens-entry`; `interface-shell` R12.
- `docs/architecture/BIO_System_Design.md` §3, row 12; `docs/architecture/BIO_Publication_v0_1.md` §1, the sentence naming the path to publication.
- `docs/development/DECISIONS.md`, the ruling of 10 August 2026 on nagging, in part.
- `docs/harvest/HARVEST-MAP.md` §2, §4 and §6, and `docs/harvest/PRINCIPLES.md`, in this repository, for the decisions of 16–17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | `QUEUE.md` row restated as the old build ledger, not design; rows added for `build/requirements/queue.md` (read whole, binding contract, approved by Bob 26 September 2026, later amendments not yet met), the queue's decisions with their authority, and the producers and inbox grammar as owed | Branch `coord` worker's report §1, §2, §4; `queue.md` Status line |
| Terms, Hint | Note that "hunch" has a second sense in 04 and 06 | Cross-cutting matter 11 |
| Rule 3 | Stated as the home document's own test, not an invariant | Interaction Constructs, closing test, lines 1062-1066 |
| Rule 15 | Findings by any contributing member who sees the case; a To-do by its assignee, anyone if unassigned, or an administrator | `queue.md` Satisfies, last line on who resolves (approved by Bob) |
| Rule 30 | Set-aside kept for the deciding project only; leaves the feed when every home has decided; a question's state never moved. "Those three and no others" removed; tension stated under open | `queue.md` R13, R27, R59, R61 |
| Rules 32, 33 | Mute per kind within a case; no wildcard; a mute naming no kind refused; "present" to "named" | `queue.md` R4, R19, R55 |
| Rule 36 | A proposal ages rather than vanishes | Interaction Constructs lines 81-84 |
| Rule 39 | Limited to a finding filed under several projects; held back and not sent | `NOTIFICATIONS.md` status line, the selection build note |
| Rule 94 | Reworded: nothing preselected; no reason prefilled; drafts only as rule 103 | Interaction Constructs lines 230, 598-600 |
| Rule 138 | "For now" kept for signing, publishing and sending; irreversible acts per the later design ruling | Interaction Constructs lines 809-811, 1010-1011 |
| Rules 9a, 13a, 16a, 19a, 20a-20d, 22a, 30a, 30b, 35a | Added from the queue's contract: section for installation items; resolved list and receipts; the homes walk; security level told once; one bad item refuses the feed; sources answered and all-clear; no hidden material, titles, the bell's count; server's clock; the producer's door; findings that cannot be set aside; instance decisions with version; snooze. Not-yet-met marked | `queue.md` R54; R39, R59, R61, R95; R7; R11; R60, R91; R33, R56, R93; R53; R12 and its later amendment; R12, R18, R50, R57; R21, R40. Rule 19a: Interaction Constructs lines 928-929 |
| Rules 41a, 106a, 109a, 113a, 153a, 153b | Added: ballot divergence at two owners; project defaults proposed never set; three request kinds; rules without the assistant; court notice; members' own notes | Interaction Constructs lines 382-383; 572-574; 560-561; 910-915; 889-894 |
| Who does what | Member row corrected (approves scripts as project owner; translates where granted); administrator row added | Interaction Constructs lines 602-606, 827-830 |
| Settled and open | Added: team/team settled, brand page stale; canon contradiction on the brand page's translation part; administrators' powers against spec 01 rule 26; who resolves against Design Requirement 12; whole-case mute open; set-aside states; snooze doubt; grade's meaning; axes of strength; producers owed; handle as ruled and provisional | Interaction Constructs lines 797, 822, 838; `queue.md` R55, A58 note; `DECISIONS.md` design session entry of 14 October 2026; reading notes on 12; cross-cutting matter 3 |
| Added by the re-architecture | "Codes, words at the edge", "registrations" and rule 48 as an admission rule labelled the map writer's proposals; the queue requirements' support for words at the edge noted | `HARVEST-MAP.md` §2 "Rules I would hold", §6 decision 1; `queue.md` R1, R48, R55 |
| In the new architecture | `SPLIT-DESIGN.md` proposal placing the feed and settings in the head noted as a proposal | `SPLIT-DESIGN.md` scope table and §4.5 |
| In the old code | Not-yet-met requirements listed | `queue.md` Status line |
| Not changed | Digest's other omitted rules: "Keep finding this", one element one explanation, due dates and "Overdue" said once. Left within the limit of eighteen additions; the first two are design detail, the third a mark | Digest, Interaction Constructs lines 533, 971, 990 |
| Not changed | Rule 68 (path to publication undefined) stays flagged under open, as before | Reading notes on 12 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Terms (Noticed), rules 8, 13a, 30b, 39, How it works | The queue class is "a Noticed item"; "finding" kept for a concluded inquiry; the internal code name stays open (gap). Amends today's earlier rule 39 row | Queue class FINDING (Bob, 1 August 2026, NOTIFICATIONS) | Members' word "Noticed" (Bob, DEC-110, 1 October 2026); "finding" a concluded inquiry (Case Making, DEC-72, 10 August) |
| Rule 30, How it works, Who does what | Set-aside recorded as deferred or dismissed; "adopt" names taking an item up through its own acts, not a state. Open item on the set-aside's states removed; today's earlier "tension stated under open" closed | NOTIFICATIONS (Bob, 1 August 2026): adopted, deferred, dismissed | `queue` requirements (Bob-approved 26 September 2026 and later amendments) |
| Rules 32, 33; open list | Rules stand; open item on muting a whole case or project removed | Design drawing of the muted list (design session, 14 October 2026), "or a whole project" | `queue` R55 (K3317, same day); DEC-328 (17 October), DEC-366 (19 October), both the design session under delegation, retire it |
| Open list | Kind named by slug or number: removed. The kind is the slug, `catalogue_id` beside it | NOTIFICATIONS sketch (1 August 2026) | D-52 (design session under delegation, 23 September 2026) |
| Rule 15; open list; Who does what | Administrator resolving another's To-do stands: a To-do is an obligation item, not a member's work product (the verdict's reading, contestable). Today's earlier row on rule 15 stands; its open item closed | `queue` Satisfies (Bob-approved, 26 September 2026) | Design Requirement 12, new wording (Bob, 17 December 2026): not in conflict |
| Rule 129; Who does what (member and administrator rows) | Approval by a project owner and widening by an administrator dropped; changes recorded. Reverses today's earlier Who does what row ("approves scripts as project owner") | DEC-121 (Bob, 3 October 2026) | Design Requirement 12, new wording (Bob, 17 December 2026). Overrides an earlier ruling of Bob's by his own later one |
| Rule 146; Terms (Protected word); Who does what | The wait for a second speaker or an administrator's back-translation reading dropped, and members no longer see English meanwhile; the record of changes kept | DEC-157 (Bob, 6 October 2026) | Design Requirement 12, new wording (Bob, 17 December 2026) |
| Open list (administrators' powers) | Narrowed: translation grant, To-do resolution and court-notice choice are later than spec 01 rule 26 and stand; script widening and back-translation reading withdrawn; the hand-built editor grant stays open (whether it gates who takes part is a reading no entry makes). Spec 01 rule 26's closed list, per the verdicts, omits the court-notice choice; dated here, it is Bob's DEC-136 of 6 October 2026, so spec 01 should add it (not edited here) | Membership §4.9 (26 July 2026) | DEC-157 (Bob, 6 October); DEC-136 (Bob, 6 October, dated from the home document); `queue` (Bob-approved 26 September); Design Requirement 12 (Bob, 17 December) |
| Rule 85; open list | D "rests on a person's word alone, with no captured document to check it against"; the grade's-meaning item removed: an attested extent can be checked against the page, so attestation to B fits | Content Framework §14.2 attestation to B (~14-18 September; `content` R21, 26 September) | DEC-82 (Bob, 29 September 2026); Content Framework §8.1 |
| Rule 87; open list | Three axes (capture, connection, testimony), testimony shown beside when an account is part of the answer; the axes item removed | Case Making R2, two axes (Bob, DEC-21, 2 August 2026) | `strength` R1, R10 (Bob-approved 26 September); DEC-82 (Bob, 29 September 2026) |
| Terms (Hint) | Today's earlier note on hunch's second sense amended: held as a hunch, ungraded and labelled; no hunch carries a grade | Content Framework §14.4 "held at the hunch's grade" | K1467, K1487 (Bob, 5 October 2026); `connection-grammar` R1 |
| Rule 9a | Section title quoted in members' words: "Your team's Civicsmith" | DEC-149 (Bob, 6 October 2026), "your group's ..."; brand-and-voice "group" (on or before 8 October) | K3472 (Bob, 15 October 2026): "team" in every text a member reads |
| Open list (team and team) | Settled for members' words; the word these design documents use stays open (gap) | — | — |
| Rule 63, rung table; open list | Member-facing rung names are Reasoned, Terminal, Signed, Irreversible; "attested" kept as the rung's internal name. Dated from the home document's own headings | Ladder "attested" (DEC-19, 3 August; published 8 August 2026); button states "Terminal, Signed or Outward" (DEC-280, Bob, 15 October 2026) | DEC-295 (Bob, 16 October 2026) |
| Open list (Outward) | Stays open: a gap. No entry defines "Outward"; the later ruling simply omits it | — | — |
| Open list (brand page translation) | Removed: the translation part is decided | DEC-125 (Bob, 4 October 2026): V1 and V4 "still with Bob" | DEC-157 (Bob, 6 October 2026), amending DEC-127 (4 October) |
| Open list (brand page mark) | Stays open: a gap; no later entry on the mark found | — | — |
| Open list (assistant captures) | Removed: the assistant requests a capture of an address the record holds and never performs one | Home document, the assistant may "capture a document" (DEC-27, by 14 September 2026) | K1880, K1899 (Bob, early October 2026; dated by K-number in `build/rulings.md`, not checked line by line) |
| Open list (member no account reaches) | Removed: not a contradiction once dated. The assistant is absent, and settings say "not connected"; that line is the "says so" of spec 11 rule 47 | AI Roles §6 (draft of 14 September 2026, restating FL-6): unavailable "and says so" | DEC-139 (design session under Bob's delegation, 6 October 2026; K1547 left the path to design) |
| Standing (DECISIONS row) | "Status" stands. A delegated entry overrode Bob's word, shown here for Bob | Bob, 1 October 2026: "Signal" | DEC-131 (design session under delegation, 5 October 2026), on K1473 (Bob, 5 October) reserving "signal" for scores |
| Added by the re-architecture (words at the edge) | "The decision of 17 December points to the first" removed: no decision states it. Stays open: the later side is only the map writer's proposal; the canon's wording stands meanwhile | Canon: refusals in "the plane's own words"; summaries "in the record's voice" | HARVEST-MAP §2 "Rules I would hold" (proposal, 16-17 December) |
| In the new architecture (wizards, tasks) | Required wizards come before the beta; the map's deferral is a proposal and must move (inferred). The task inbox in the beta stays open, as the verdicts hold | DEC-121 (Bob, 3 October 2026), three required wizards | HARVEST-MAP §3-§4 placements (proposals); Bob's decisions of 17 December, items 24, 35 |
| Rule 132; open list | Stays open, noted: a team adopting a shared script before use is read as the team's own act, not an approval of a member's work; no verdict covers it | DEC-121 (Bob, 3 October 2026) | Design Requirement 12 (Bob, 17 December 2026) |
| Open list (snooze) | Stays open: no entry settles the design doubt | `queue` (DEC-10 (a), per case) | `queue` "Doubt for UX-DESIGN" (a doubt, not an entry) |
| Open list, other items | Path to publication, public and verify surface, transport, status facts, flow model and status history, translations of a published case, the handle, the producers, marks and colours: stay open as gaps, not contradictions | — | — |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| In the new architecture, `edge/words` | Team translations stay after the beta, now by Bob's placement (was the map's deferral, a proposal); the word list keeps stable keys and the fixed-term notes from wave 1 | Bob, 17 December 2026 (harvest map §6, item 82) |
