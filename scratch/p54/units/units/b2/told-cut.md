# What an AI is told: each old and new text (B2, for Arch before it lands)
Made from the code, of claude/br-b2-joint before and after the cut. Only texts changed; no argument, kind or bound did. Looks told at every call, in hundredths of a usual call's room (told.mjs): **ask 77.6 > 74.7, check 78.0 > 75.6**; the bound is 75.

Commit a52879a48c. Only read, type checked; nobody but its writer has read it.

**Look first at four places, where a text isn't shorter but points to another look.** As `gaps_of` and `what_if` did before. Each warning stands whole in the look pointed to, and "is told as there" keeps the order to say it. No part and no kind of work (`only` of `WORK_TAKEN`, app/plane src/assisting.ts) has the one without the other; I went through them.
- `money_of`: membersOnly, `inText`, `beneath` > `read_money_fact`.
- `norms_in`: `targetInText` > `read_norm`.
- `clocks`: `removed` > `read_action`.
- `read_project_stance`: `removed` > `strength_of`.
`read_norm_answers` was NOT pointed to `determinations`: the work on a plan has the first and not the second.

**`check` is still 0.6 over 75, and neither part reaches 74 by much or at all.** Further by wording would cost a fact, or some eight more packages, each with its suite, for about 40 bytes each. Two ways, for Arch to choose; neither is done, since neither is wording:
1. Recommended: `search` no longer tells of two places that an AI can never use, a selection ("the assistant holds none") and what is watched ("nothing, for the assistant"); the op takes them as before. Measured together: ask 73.5, check 74.6. In slice/find src/model-uses.ts, which is changed here already, so no suite more.
2. Leave it; the room is a rule of the code's own comment, and nothing refuses.

claude/br-b2-headings and claude/br-b2-acts change no text of a look of these two parts, so they take none of the room.

Suites that this cut alone makes due: intake/gathering, slice/find, slice/question-reading, slice/project-stances, slice/determinations, slice/action-dates. The other seven are due by B2 anyway. No test holds any of these texts.

Cut and then put back, since the shorter one said less: `inText` of `read_calculation`; of `read_norm`, what it is that couldn't be told.

## The same text in several tools

In `search`, `find_in_this`, `browse`:
- OLD: One project's selection, which is where work in a project starts.
- NEW: One project's selection, where work in a project starts.

In `search`, `find_in_this`, `browse`:
- OLD: Which it is.
- NEW: Fixed.

In `search`, `browse`:
- OLD: The id of the project whose selection was stepped out of; null for none.
- NEW: The id of the project whose selection was left; null for none.

In `search`, `find_in_this`, `browse`:
- OLD: The position the page before answered as `next`; null for the first page.
- NEW: `next` of the page before; null for the first page.

In `search`, `read_project_stance`, `money_of`, `norms_in`, `obligations_of`, `noticed_findings`, `clocks`, `project_stances`, `project_bar`, `actions`, `hypotheses`, `find_in_this`, `money_facts_from_passage`, `browse`, `calculations_of`:
- OLD: How many to answer at most.
- NEW: The most to answer.

In `questions`, `resting_on`:
- OLD: The position the last page gave; null for the first page.
- NEW: `next` of the page before; null for the first page.

In `read_project_stance`, `money_of`, `norms_in`, `obligations_of`, `noticed_findings`, `clocks`, `project_stances`, `project_bar`, `actions`, `hypotheses`, `calculations_of`:
- OLD: The position the page before answered as `next`, or null for the first page.
- NEW: `next` of the page before; null for the first page.

In `money_of`, `trial_evaluation`, `propose_to_money`, `propose_to_obligations`, `propose_to_analysis`:
- OLD: The date-time: YYYY-MM-DD, YYYY-MM-DDTHH:MM, YYYY-MM-DDTHH:MM:SS, or an EDTF level 1 string.
- NEW: YYYY-MM-DD, YYYY-MM-DDTHH:MM, YYYY-MM-DDTHH:MM:SS, or an EDTF level 1 string.

In `money_of`, `propose_to_money`:
- OLD: The entity id of the body whose fiscal year it is; null where the label names none.
- NEW: The entity id of the body it is of; null where the label names none.

In `clocks`, `actions`:
- OLD: The id of the project they were made in, or null for any.
- NEW: The id of their project; null for any.

## By tool

### search (slice-find; ask, check), 242 bytes fewer
- purpose
  - OLD: Searches the record. It answers in lanes, each in its own order: documents, passages of their text, the team's own notes, passages already marked, people and bodies, and each kind of fact. A hit is an address and no evidence that what it says is so; words marked machineRead may be wrong, and those that say envelope are not the document's own text. Each lane says how far it was looked in: finding nothing in one that was cut, or at one level, says nothing of the rest. Where the tally gives membersOnly, passages of that many documents were left out, since only members may read them; such a document is marked undetermined in about unless the rest of its text names the entity. Whatever would be found only by a text that only members may read is left out, whether or not there is any: a standard whose own text it is, a connection through an entity named at an end only there, and a money fact or a marked passage that only its words would find.
  - NEW: Searches the record, in lanes, each in its own order: documents, passages of their text, the team's own notes, marked passages, people and bodies, and each kind of fact. A hit is an address, no evidence that what it says is so; words marked machineRead may be wrong, and those marked envelope aren't the document's own text. Each lane says how far it was looked in: nothing found in one that was cut, or at one level, says nothing of the rest. Where the tally gives membersOnly, passages of that many documents were left out, since only members may read them; such a document is undetermined in about unless the rest of its text names the entity. What only a text for members alone would find is left out, whether or not there is any: a standard whose own text it is, a connection through an entity named at an end only there, a money fact or a marked passage that only its words would find.
- (arguments)
  - OLD: What to search for, and which page.
  - NEW: The search.
- ask
  - OLD: What is searched for, and where.
  - NEW: The search.
- ask.query
  - OLD: At most 2000 characters. Words side by side are all wanted; AND, OR, NOT in capitals; "a phrase"; prefix*; NEAR(a b, 5); -excluded; field:value, field:>value, field:a..b as the vocabulary lists them; text:word asks the team's own notes alone; sort:field.
  - NEW: At most 2000 characters. Words side by side are all wanted; AND, OR, NOT in capitals; "a phrase"; prefix*; NEAR(a b, 5); -excluded; field:value, field:>value, field:a..b by the vocabulary; text:word for the team's own notes alone; sort:field.
- ask.lanes
  - OLD: The lanes to look in, by name.
  - NEW: The lanes to look in.
- ask.lanes.anyOf.0.items
  - OLD: A lane's name, as the vocabulary gives it.
  - NEW: A lane's name, by the vocabulary.
- ask.on.anyOf.0.to
  - OLD: The last day, as 2026-12-31.
  - NEW: The last day, likewise.
- ask.join
  - OLD: How parts side by side are joined: null for all, and any of them where that finds nothing.
  - NEW: How parts side by side are joined: null for all, then any where that finds nothing.

### questions (slice-question-reading; ask, check), 37 bytes fewer
- (arguments)
  - OLD: Which questions, and which page.
  - NEW: Which ones.
- limit
  - OLD: The most questions to answer, up to 200.
  - NEW: The most to answer, up to 200.

### strength_of (slice-question-reading; ask, check), 43 bytes fewer
- purpose
  - OLD: Says what a question's evidence is worth, one answer for how well the documents are established, one for how well they connect, and one for people's own accounts, never joined into one. `removed` names a document from which something was removed that this evidence is read by, and the day: say so, and that the answer is what is left.
  - NEW: Says what a question's evidence is worth, one answer for how well the documents are established, one for how well they connect, one for people's own accounts, never joined. `removed` names a document from which something was removed that this evidence is read by, and the day: say so, and that the answer is what is left.
- (arguments)
  - OLD: Which question, and for whom.
  - NEW: Which question.
- version
  - OLD: The name of a version of it, or the id of a suggested one; null for its evidence as it stands.
  - NEW: A version's name, or a suggested one's id; null for its evidence as it stands.

### read_project_stance (slice-project-stances; ask, check), 121 bytes fewer
- purpose
  - OLD: Reads where a project stands on one question: its conclusion, how strong the evidence reads under its lens, what is to be looked at again, and every act on it. `removed` of the reading names a document from which something was removed that the evidence is read by, and the day: say so, and that the answer is what is left.
  - NEW: Reads where a project stands on one question: its conclusion, how strong the evidence reads under its lens, what is to be looked at again, and every act on it. `removed` of the reading is as `strength_of` has it, and is told as there.

### read_action (slice-action-dates; ask, check), 14 bytes fewer
- purpose
  - OLD: Reads one action whole: whom it speaks to, what it asks, its laws, what it rests on and what that has to disclose, the statements of Civicsmith's that it carries, how it stands, the date that comes next and whether a litigation hold reaches it. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left. In `rests`, `removed` names one that a determination was worked out from, of when the act was, of whether a norm applied or of what was done: say so too. `holderRemoved` names one that said who held the office it speaks to: say so too.
  - NEW: Reads one action whole: whom it speaks to, what it asks, its laws, what it rests on and what that has to disclose, the statements of Civicsmith's that it carries, how it stands, the date that comes next and whether a litigation hold reaches it. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left. In `rests`, `removed` names one that a determination was worked out from, of when the act was, of whether a norm applied or of what was done, and `holderRemoved` one that said who held the office it speaks to: say so too.

### determinations (slice-determinations; ask, check), 158 bytes fewer
- purpose
  - OLD: Lists the determinations the caller may see, newest first: which act each is of, what the evidence shows of each norm, and how it stands now. An outcome speaks of the `part` of the norm that is named beside it, or of all of it where that is null: never tell one without its part and what wasn't looked at. Each filter may be null for any.
  - NEW: Lists the determinations the caller may see, newest first: which act each is of, what the evidence shows of each norm, and how it stands now. An outcome speaks of the `part` of the norm named beside it, null for all of it: never tell one without its part and what wasn't looked at. Each filter may be null for any.
- (arguments)
  - OLD: What to list by, and which page.
  - NEW: Which ones.
- project
  - OLD: A project's id, or null.
  - NEW: A project's id.
- event
  - OLD: The id of the event that was judged, or null.
  - NEW: The id of the event judged.
- office
  - OLD: The id of the office that was judged, or null.
  - NEW: The id of the office judged.
- norm
  - OLD: The id of a norm it was judged against, or null.
  - NEW: The id of a norm it was judged against.
- finding
  - OLD: The id of the question whose finding it rests on, or null.
  - NEW: The id of the question whose finding it rests on.
- reads
  - OLD: How a norm reads now, not_stated where Civicsmith states no outcome; or null for any.
  - NEW: How a norm reads now, not_stated where Civicsmith states no outcome.
- superseded
  - OLD: Whether those another one took the place of are listed too.
  - NEW: Whether superseded ones are listed too.
- after
  - OLD: The position a page before this one gave, or null for the first.
  - NEW: `next` of the page before; null for the first page.

### read_determination (slice-determinations; ask, check), 12 bytes fewer
- purpose
  - OLD: Reads one determination: a government act set beside the norms that a member named, and what the evidence shows of each. `says` is Civicsmith's own statement of it, by the norm's published list of questions: give it as it is, as Civicsmith's, with the part of the norm it names and what wasn't looked at, and never say more; while the determination reads undetermined it is only what the documents show, and nothing is stated by it. No member and no assistant decides an outcome. In `curedBy` and `cures`, `by` says what put a breach right: `followed`, a later act that followed the norm, or `undone`, the act itself undone by the office; never tell the one as the other. It says on what findings it rests, how it stands now, and what moved since. `removed` names a document from which something that bore on the act's day, or on whether a norm was in force or binds the office, was removed, and the day: say so, and that the answer is what is left.
  - NEW: Reads one determination: a government act set beside the norms a member named, and what the evidence shows of each. `says` is Civicsmith's own statement of it, by the norm's published list of questions: give it as it is, as Civicsmith's, with the part of the norm it names and what wasn't looked at, and never say more; while the determination reads undetermined it is only what the documents show, and nothing is stated by it. No member and no assistant decides an outcome. In `curedBy` and `cures`, `by` says what put a breach right: `followed`, a later act that followed the norm; `undone`, the act itself undone by the office: never tell one as the other. It says on what findings it rests, how it stands now, and what moved since. `removed` names a document from which something that bore on the act's day, or on whether a norm was in force or binds the office, was removed, and the day: say so, and that the answer is what is left.

### read_norm (substrate-norm-binding; ask, check), 53 bytes fewer
- purpose
  - OLD: Read a norm, such as a law, policy, standard or judgment: its portions, their force, whom it binds, and the days it was recorded as still in force. In `whom`, `reliances` are the offices that relied on it for a decision, and `outside` those recorded as outside it: neither says by itself that it binds the office, or that it doesn't. In an adoption and an imposition, `takes` says how much of the norm it takes in: the whole, one part, or, with a null path, a part that isn't recorded. `overrides` are what another policy displaces of it, each a portion, and until when. `adoptionsRemoved`, `impositionsRemoved`, `reliancesRemoved` and `outsideRemoved` name a document from which one of those was removed, and the day: say so. Where `targetInText` is false, the figure of the norm's target wasn't found in the passage cited for it: say that it is the declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.
  - NEW: Read a norm, such as a law, policy, standard or judgment: its portions, their force, whom it binds, and the days it was recorded as still in force. In `whom`, `reliances` are offices that relied on it for a decision, and `outside` those recorded as outside it: neither says by itself that it binds the office, or doesn't. `takes`, of an adoption or an imposition, says how much of the norm it takes in: the whole, one part, or, with a null path, a part that isn't recorded. `overrides` are the portions of it that another policy displaces, and until when. `adoptionsRemoved`, `impositionsRemoved`, `reliancesRemoved` and `outsideRemoved` name a document from which one of those was removed, and the day: say so. Where `targetInText` is false, its target's figure wasn't found in the passage cited for it: say that it is its declarer's word; where null, that it couldn't be told whether it is there.

### norm_binds_at (substrate-norm-binding; ask, check), 6 bytes fewer
- purpose
  - OLD: Find whether a norm, the whole of it, bound a body on a date. Where only a part of it was taken in, or how much isn't recorded, the answer is undetermined: never say then that the body has to follow it, or didn't. `removed` names a document from which something that bore on the answer was removed, and the day: say so, and that the answer is what is left. `undone` names later events that had reversed or amended what an adoption, a norm or a law rests on, and when they were withdrawn as recorded by mistake: say that they count no more.
  - NEW: Find whether a norm, the whole of it, bound a body on a date. Where only a part was taken in, or how much isn't recorded, the answer is undetermined: never say then that the body has to follow it, or didn't. `removed` names a document from which something that bore on the answer was removed, and the day: say so, and that the answer is what is left. `undone` names later events that had reversed or amended what an adoption, a norm or a law rests on, and when they were withdrawn as recorded by mistake: say that they count no more.

### read_money_fact (substrate-money; ask, check), 47 bytes fewer
- purpose
  - OLD: Read one money fact: its figure as printed, its kind, phase, basis, period, parties and source, how settled its source says it is, and which other facts state the same figure or may state the same payment. Where membersOnly is given, the source's own words are left out, since only members may read them: they are not missing from the source. `removed` and `standingRemoved` name a document from which something was removed that stood beside the fact or said how settled it is, and the day: say so. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one. `ties` are what members said of the events it belongs to, never what the source says; where dayWithdrawn is given, no event tells its day: say that the day isn't known, and not why.
  - NEW: Read one money fact: its figure as printed, kind, phase, basis, period, parties and source, how settled its source says it is, and which other facts state the same figure or may state the same payment. Where membersOnly is given, the source's own words are left out, since only members may read them: they are not missing from the source. `removed` and `standingRemoved` name a document from which something was removed that stood beside the fact or said how settled it is, and the day: say so. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that a member entered it, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that one alone. `ties` are what members said of its events, never what the source says; where dayWithdrawn is given, no event tells its day: say that it isn't known, and not why.

### money_of (substrate-money; ask), 384 bytes fewer
- purpose
  - OLD: List the money facts of a party, a fund or a thing they concern, oldest period first. It never answers a total. `removed` names a document from which something read there was removed, and the day: say so. Where membersOnly is given on one, the source's own words are left out, since only members may read them. `inText` says whether the words cited have the amount, and its year or day: where one is false, say that it is what a member entered, never that the source states it; where null, that it can't be told. `beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one.
  - NEW: List the money facts of a party, a fund or a thing they concern, oldest period first. It never answers a total. `removed` names a document from which something read there was removed, and the day: say so. On one, membersOnly, `inText` and `beneath` are as `read_money_fact` has them, and are told as there.

### norms_in (substrate-norms; check), 207 bytes fewer
- purpose
  - OLD: List the norms held, by kind, instrument, portion or citation, or only those in force on a date. `removed`, on a norm or a bound of its period, names a document from which something read there was removed, and the day: say so. Where `targetInText` is false, the figure of its target wasn't found in the passage cited for it: say that it is its declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.
  - NEW: List the norms held, by kind, instrument, portion or citation, or only those in force on a date. `removed`, on a norm or a bound of its period, names a document from which something read there was removed, and the day: say so. `targetInText` is as `read_norm` has it, and is told as there.
- kind
  - OLD: The kind of norm, such as statute, policy or court; null for every kind.
  - NEW: Their kind, such as statute, policy or court; null for any.
- instrument
  - OLD: The key of the instrument they are versions of; null for every one.
  - NEW: The key of the instrument they are versions of; null for any.

### resting_on (slice-question-reading; check), 22 bytes fewer
- (arguments)
  - OLD: On what, and which page.
  - NEW: On what.

### occurrences_of (substrate-obligations; check), 10 bytes fewer
- purpose
  - OLD: Read each time an obligation fell due and whether it was met, met late, or not met on what is held. `removed`, and of one time `triggerRemoved` and `matchRemoved`, name a document from which a day, or something of the event that set it running or of what met it, was removed, and when: say so. `kept_untold` marks a prohibition, which says what must not be done: nothing here shows whether it was kept. So say neither that it was, nor that it was not.
  - NEW: Read each time an obligation fell due and whether it was met, met late, or not met on what is held. `removed`, and of one time `triggerRemoved` and `matchRemoved`, name a document from which a day, or something of the event that set it running or of what met it, was removed, and when: say so. `kept_untold` marks a prohibition, of what must not be done: nothing here shows whether it was kept, so say neither that it was nor that it wasn't.

### clocks (slice-action-dates; check), 187 bytes fewer
- purpose
  - OLD: Lists the dates that the team's actions run under, the earliest due first, each with why it is due, how it was counted and how it stands. A date that passed is a question and no finding of a breach. One that reads `source_ended` is owed no more: the law it rests on, or the one provision of it that `ended` names by `portion`, ended before its day, and `ended` gives the last day it was in force, which may have been earlier where `exact` is false. Those of an action that has ended are listed only where that action is named. `removed` names a document from which something was removed that was read of the event a date goes by, and the day: say so, and that the date is what is left.
  - NEW: Lists the dates that the team's actions run under, the earliest due first, each with why it is due, how it was counted and how it stands. A date that passed is a question and no finding of a breach. One that reads `source_ended` is owed no more: the law it rests on, or the provision that `ended` names by `portion`, ended before its day; `ended` gives the last day it was in force, which may have been earlier where `exact` is false. Those of an ended action are listed only where it is named. `removed` is as `read_action` has it of its date, and is told as there.
- action
  - OLD: The id of the action they are of, or null for any.
  - NEW: The id of their action; null for any.
- stands
  - OLD: How the date stands, or null for any.
  - NEW: How the date stands; null for any.

### read_calculation (substrate-analysis; check), 25 bytes fewer
- purpose
  - OLD: Read a calculation with its stored results and trace. Where membersOnly is given, the recipe, the trace, a list of figures with its span, the words of a source or the digests are left out, since only members may read them. `targetRemoved` names a document from which something was removed that said whether the target binds or its norm was in force, and `figuresRemoved` one that said how settled a figure is or whether two are one, or that an edition of a table's dataset was read in, each with the day: say so. Where `targetInText` is given, say that it isn't known whether the target was met, whatever `target` says: false, the words cited for its limit don't have that figure, and it is its declarer's word; null, it can't be told whether they do. `inText` tells of each figure typed in whether the words cited have it: false, they don't; null, it can't be told. Where `countsUnfound` is given, the result rests on a figure that wasn't found as a member entered it: say so, and never tell the result as a fact.
  - NEW: Read a calculation with its stored results and trace. Where membersOnly is given, the recipe, the trace, a list of figures with its span, the words of a source or the digests are left out, since only members may read them. `targetRemoved` names a document from which something was removed that said whether the target binds or its norm was in force, and `figuresRemoved` one that said how settled a figure is or whether two are one, or that an edition of a table's dataset was read in, each with the day: say so. Where `targetInText` is given, say that it isn't known whether the target was met, whatever `target` says: false, the words cited for its limit don't have it, and it is its declarer's word; null, it can't be told. `inText` tells of each figure typed in whether the words cited have it: false, they don't; null, it can't be told. Where `countsUnfound` is given, the result rests on a figure that wasn't found as a member entered it: say so, and never tell the result as a fact.

### request_capture (intake-gathering; web), 19 bytes fewer
- purpose
  - OLD: Asks the system to capture a public address you found word for word in what was fetched in this run or in a document you read, or one made from such an address by changing only a date or a short number. The system fetches it; read what came of it with capture_requests. Where the team already holds the same data in a later or more final state, nothing is asked for and you are told which document has it: tell your member, who may bring the other in with a reason.
  - NEW: Asks the system to capture a public address you found word for word in what this run fetched or a document you read, or one that differs from such an address only in a date or a short number. The system fetches it; read what came of it with capture_requests. Where the team holds the same data in a later or more final state, nothing is asked for and you are told which document has it: tell your member, who may bring the other in with a reason.

## Way 1, done (2 January 2027, on Arch's word; commit ee2d2928b6)
Arch has read and agreed to all other texts of a52879a48c. slice/find src/model-uses.ts alone; no op, argument or parser changed.
- `search`: `within` no longer names "A selection a member holds; the assistant holds none.", nor `only` "What the caller watches: nothing, for the assistant." `count` and the counting of values share the one text of an ask, so they lost the two too: no AI is given either of these two ops.
- `find_in_this` and `browse` keep theirs as they were. Neither can use a selection or what is watched either, but that wasn't decided; `browse` is asked by the program alone.
**Counted again by told.mjs: ask 73.5, check 74.6;** case_account 69.7, extract 69.4, investigate 63.7, draft 58.3, explain_rule 57.5, explore 57.2. The comment in app/plane src/tools.ts and the owed page say so.

## Afterwards: `find_in_this` and `browse` (Arch's yes)
Neither tells of a selection any more ("A selection a member holds; the assistant holds none."), nor `browse` of what is watched ("What the caller watches: nothing, for the assistant."). The ops take both as before.
