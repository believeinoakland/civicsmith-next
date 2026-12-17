# Open questions from the distillation

Written 17 December 2026, when the twenty-three specs were complete. Each spec's writer read its sources whole and was told to report contradictions without resolving them. This file gathers what they reported that needs Bob's word.

It has two parts. The first holds the eleven questions that cut across specs and shape the kernel contracts. The second lists the rest by spec. Each spec states the same points in full under its own "Settled and open" section, with the canon's words.

Nothing here has been decided. Where I give a view, it is marked as mine.

## Part 1. Eleven questions that shape the contracts

### 1. Does a member ever write a grade?

Bob decided on 17 December that nobody, member or machine, sets a grade: grades and strength are computed. The canon has members writing a letter in several places, each bounded by a ceiling the record computes:

- on a leg: "its authored grade bounded by the capture ceiling";
- on a hunch: "the only authored grade permitted above D", though a later ruling of Bob's says the letter is "stated confidence… not counted";
- on an identity claim linking two person records: "the member decides: identity claims and their grade";
- on a received capture (an upload, a doorbell submission): "the member's authored letter under the ceiling";
- on a calibration of a reading engine, recorded with a cap letter beside its scores.

**The question:** is a member's letter removed everywhere, so every grade is computed from stated facts? Or does a member still state a letter that can only lower what the record computed, never raise it?

*My view:* the second reading fits the canon and the principle. The record computes the ceiling; a member may say "I trust this less than that", which is caution and cannot inflate a case. The contract would then say no caller can raise a grade.

### 2. What does a confidential project hide?

Bob decided that the record is global by default and that a project's or a source's confidentiality is a choice lasting until publication. The canon differs in four ways:

- **The default.** With no setting a project is hidden, and the screens force a choice with neither option preselected. The canon notes "Bob may overrule it."
- **What is private.** Even a discoverable project's contents are private to its participants. Discoverable opens only its existence and name.
- **Evidence.** The canon refuses to compartment evidence: a hidden project's captures stay shared, "the bytes stay shared, only the run's attribution is withheld." `harvest/SPLIT-DESIGN.md` says a confidential project "may keep what it files out of others' sight", which goes further than the canon.
- **"Until publication."** No rule in the canon ends a hidden setting at publication. A source's details open only by consent or because they are already public, never by publication.

**The questions:** should a new project default to discoverable, hidden, or stay a forced choice? Does a hidden project hide the evidence it gathers, or only its thinking? Does publishing a case open the project's thinking to the group?

*My view:* the canon's line is the better one and fits "as global as we can": evidence is always shared; a project hides only its thinking and the fact that it is the one asking. I would correct the split design to match.

### 3. What may a bias statement do to a published finding?

Bob decided that the declared bias is shown in a published case as a disclosure, and that nothing in the case rests on it. The canon gives the lens more effect than a disclosure:

- conclusions are graded "under the declared bias set in force";
- an inference statement may *license* an inference, not only block one;
- regrade reports which statements "made the difference", with "bias removed" as one lens;
- Investigation §11 lets framing that follows a printed bias statement stay in the case's text, marked.

**The questions:** may a published finding rest on an inference that a bias statement licenses, or may statements only tighten (more scrutiny, an inference blocked)? Is marked framing under a printed bias statement allowed in a case's text, given that a case carries no narrative?

### 4. What counts as a file safety verdict, and who releases a held file?

The capture gate holds a document out of use until it has a verdict. The old requirements have lasting states that are never "clean": encrypted, unscannable, too large. Under the gate as worded such files would stay out of use for good. The old release of a hold needs two different members, which a group of one lacks, and lets a second scanning engine release a hold with no member involved.

**The questions:** is "scanned, nothing found" the only verdict that releases, or may a member release an encrypted or unscannable file with a recorded reason? Who releases in a group of one? May a safe view be shown before a verdict? Does the gate cover profiling and digests, or only text and readings?

### 5. Several things the beta needs are placed after it

The harvest map puts these after the beta, and the specs show that things inside the beta depend on them:

| Placed after the beta | Needed by |
|---|---|
| Monitoring, following, link sweep | "Choose to watch" and change tracking in an investigation; clocks and triggers in action |
| Tasks | A capture with undetermined authority is ruled to create a task; the feed's "to do" items |
| Wizards | Three are required (setup, welcome, the publication ceremony), and a failing one blocks a release |
| The docket, withdrawal, review, the case account check | Import re-evaluates on withdrawal; the sentence-by-sentence evidence check is the evidence gate itself |
| Source disclosure history | Confidential sources in a published case |
| Calibration of reading engines | Without it every scanned-text grade is undetermined at the beta |
| Confirmation of local calendars | Deadlines in time and in action |
| The stewards' service | No public release is cut without the stewards' contact address |

**The question:** which of these join the beta? *My view:* all but link sweep and the stewards' service are needed for what the beta already promises. That would leave little outside the beta, and the honest statement may be that the beta is nearly the whole product.

### 6. Is an action based on a case, or on the record?

Bob's chain says actions are based on cases. The Action document, in force, says an action rests on the record, and "a plan may be developed and acted on before any case is published." It also allows a plan to "rest on premises not yet established, shown as hunch debt", and gives a member two stated grounds on which to send a breach assertion that the evidence gate would otherwise hold.

**The questions:** does "actions are based on cases" narrow the Action document, or is it shorthand for "rests on the record"? May a plan list an option that rests on an unestablished premise, labelled as such? Do the member's override grounds stand beside the evidence gate?

### 7. Where do contracts, budgets, regulators and obligations belong among the norms?

- The canon's law dimension claims "contracts and commitments held as binding" and budgets as law. Bob's definition puts promises and commitments with policies. Contracts, charters, resolutions and budgets are not placed.
- The canon treats a regulator as a body that sets a standard and as a forum of a proceeding, never as the source of a judgment. Its only decision kind is "court decision or order".
- The harvest map puts obligations under law. The canon holds the obligation as the thread that joins every dimension, with sources beyond law.
- The canon's policies cover companies, utilities and nonprofits, and discretionary provisions; Bob's definition speaks of principles "administrations must follow".

**The questions:** are contracts and budgets law or policy? Is a regulator's or agency's decision a judgment, with links, later treatment and standing as a court's has? Are obligations a package of their own? Does "policy" reach organisations outside government?

### 8. Which writes must stay atomic once the record is split?

The split design has no transaction spanning two storage scopes. The record's spec lists the canon rules that assume one:

- retiring a record is refused while anything cites it;
- "retired is not citable";
- a cascade flag is set on every dependent;
- an id minted inside a refused commit is rolled back;
- purge and expunging run as one transaction.

**The questions:** must any of these stay atomic? Retirement against live citations is the sharpest case. Is an id that was minted and then left unused acceptable? Does expunging reach history, or only current tables? The canon contradicts itself on that last point.

### 9. "Group" or "team"?

A ruling of 15 October has members read "team", not "group". The approved voice standard still says "group". These documents say "group" throughout.

**The question:** which word do members see, and which should the new repository's documents use?

### 10. Is one hosting provider acceptable?

Design Requirement 9 says no single platform is essential, and Requirement 14 says no single point of failure. A copy installs only on Cloudflare, and levels 2 and 3 may now depend on a further Cloudflare product.

**The question:** is that acceptable under those requirements, on the argument that each group's copy is independent and a group can leave with its record? Or is a second host intended?

### 11. Whose rulings are whose?

Many rules in the canon are marked "ruled" under the name of a session acting on Bob's delegation, and not quoted in his words. The specs state them as ruled and keep his quotations where the canon has them.

**The question:** does Bob regard rulings made under delegation as his own? If some need his review, the specs can mark them.

## Part 2. By spec

### 01 Membership and authority
- What is the root of trust for a group? The canon defers it. Full export depends on it: without it, members who leave keep what is published and lose the unpublished thinking.
- Is "one rank below" the right grade cap for a result from a paid service?
- The canon says both "project visibility is organization, not secrecy" and builds hidden projects to disclose nothing. Is the first about compromised credentials only?
- Two classes of machine credential are spoken of as one: an AI credential sees no more than its member; the operator's bearer classes "already see every bundle". The new design should name them apart.

### 02 Intake, capture and provenance
- How is a received capture graded if no member writes a letter? (Part 1, question 1.)
- Is a capture made through an archive graded C, and can it carry a load-bearing published claim? The canon says both no and yes.
- The canon says the store "has no restricted tier"; confidential projects and sources now exist.
- Which spec carries batch release, the held-captures list, and setting a capture aside while a question waits?

### 03 The record
- When is purge allowed, and by whom? The canon is silent.
- Is the relationship vocabulary still closed by specification, or is it now whatever kinds the dimensions register?
- Does the limit of about 12,000 citations on a project survive "a project is a focus"?
- Ids collide between copies. Is addressing across copies needed before case import?
- The canon's firewall permits passages "labeled commentary or narrative" in a work product; a case now carries no narrative.

### 04 Content and 09 Retrieval
- Is a member's deliberate step outside a project's focus recorded as a look? The canon's provisional rule is that a member's ad hoc search is never logged.
- What may be pared from a record without breaking "nothing is evicted"? Bob's October factors include a team's willingness to pare.
- What does a document awaiting a verdict read as on the content axis and in a search tally? The canon has no such state.
- "Held whole and searchable": the canon's index marks large documents "partial", and workbooks and web pages have no unit.
- Search across storage scopes, and an answer that returns later, are undesigned.
- How is a firsthand observation graded?

### 05 Document profile and extraction, and 06 Meaning
- Must a calibration's cap letter be computed from its scores?
- Does "lowest grade" for a declared relation mean D, or a mark below D? The canon says both "outside the scale" and "lowest grade".
- Is a theme's placement (D for a member, C for a machine hunch) a computed grade?
- A recogniser carries a label members read, but foundations hold no words. Which gives way?
- The canon has one registry for entities and for bias subjects, built once. The map brings the bias subject registry later.
- The map lists identifier spaces under two different targets.

### 07 Declared bias
- Is a hunch's letter a grade or only a stated confidence? (Part 1, question 1.)
- One project, one lens: when several projects share a question, which lens is a finding made under, and who carries its bias debt?
- The ruling against a single credence score says "Bob may overrule this"; no answer is recorded. Does it stand?
- Where do the leg-level hunch and the refusal to publish over one live: with inquiry, in the first spine, or with understanding, after it? The first spine needs both.
- Which storage scope holds bias sets, adoptions and debts?

### 08 Intent and inquiry
- "Findings are group-wide": does that mean the question with its legs and versions is group-wide, and each project's conclusion is the project's? The canon writes a conclusion "on the project, never on the shared question."
- Which storage scope holds aspirations and goals?
- What is "check" as a part of this construct, beyond the assistant's fourth role?
- Strength is "a pair, never a scalar": capture and connection, side by side.
- The weakest leg governs across "and"; across "or" it does not.

### 10 Standing intent and monitoring, and 14 Scheduler and operations
- One alarm per storage object at level 2: how do "no starvation" and arming read across objects? The canon has exactly one alarm.
- The canon lets a sweep fetch what it "deems relevant nearby"; the later requirement admits only matches, one hop. Which stands?
- May an assistant's run plant gathering requests under a blanket direction? The assistant's spec says it requests only what the record already points to.
- Task routing was built with an extra hop that was not ruled.
- Where does audit live? No source designs it.
- The third class of notification: Bob ruled "Signal"; a session under delegation changed it to "Status".

### 12 Member surfaces and interaction
- Is the two-part shape, the feed and the act, ruled? Its own document calls it "not a ruling".
- What is the rung "Outward", and is "Signed" the member-facing name for "attested"?
- Who owns wording? "Words bound at the edge" meets the canon's refusal shown in "the plane's own words" and a feed summary supplied by its producer.
- Where does a member's personal state live: mutes, language, own notes?
- A member with no AI account: is the assistant absent, with one line in settings, or present and saying it cannot help? The canon says both.

### 13 Publication and import
- By what rule is an off-the-record source's grade computed? Is it always strictly below a named source's, even when a named member vouches?
- Does a member known only by a cover name count as named, for grading?
- What may a project manager who is not an owner do: publish, withdraw?
- "Whole and unredacted" meets photos published only with areas covered and member documents published only as cleaned copies. Which governs?
- How do the directory at believeincities.org and the list at civicsmith.org relate?
- Where is imported material stored, given that a project is a focus and not a container?
- Scheduled publishing is cited as Publication's and appears in no Publication text.

### 15 Distribution
- Several copies in one account: a set of programs for each, or a shared worker with partition by structure?
- Which package delivers the step from level 1 to level 2?
- At level 2, how is each new store's region chosen? A placement cannot be moved.
- Where do fleet workers with storage of their own sit? The map lists the fleet under foundations, which hold no storage.
- The paid plan is a requirement, not an option: $5 a month and a card.

### 16 Action
- If action ships in the beta, who watches clocks and triggers while monitoring is later? (Part 1, question 5.)
- The counsel packet: for the third tier only, as the requirement says, or at any stage, as the Action document says?
- A counsel packet holds "candidate legal theories" in the requirement, and "never says you have a claim" in the Action document.
- Should the three tiers' California examples stay in the requirement, or move to profile data?
- Each escalation stage's entry condition, acts, timeline and trigger are in the old `escalation` requirements, which the spec's writer did not read. The spec names the seven stages only.
- The design of record behind the Action document is on a branch this copy does not hold.

### 17 The dimensions
- Which package owns a person's ties: organisations, or ties?
- Does the stored "precedes" relation stand, against "sequence is never stored"?
- A private person may be identified where their "documented act, tie or interest" bears on a finding (Requirement 6), or only "their act" (Investigation). Which?
- "The system never explores a person on its own" meets interest checks the machine runs "on its own over everything the record holds."
- Money is built before inquiry, but refers to organisational lines, norms and exact decimals, which come after.
- Is a workbook a calculation? The canon says one object with two engines; the requirements keep them apart.
- Are calculations, tables and draws group-wide or per project?
- What do members see for a norm? The canon shows "standard" for any norm, with the labels "Standard · binds" and "Benchmark · not binding on".
- Does "standard" include accounting and audit standards, accreditation, and a body's own measurable targets?
