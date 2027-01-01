# Like cases, unit 5: the screens. For the builder

Drawn 29 December 2026 on 632709b25 (claude/sm-b14-measures); read blind and cut the same day (read.md; as it was before: unit-5-before-read.md). Read in code, nothing run. Page: docs/engineering/slices/port/owed/like-cases-screens.md. Line numbers move; names hold.

## What decides the order

1. **A power falls due** (`npdj8k7mc`). Five doors, not one: `triggersOf`, `instancesOf` (occurrences.ts; the second finds events by itself, and is the one by which "overdue" is recorded), `ofEvent`, `givenNow`, `amongEvents` (named.ts).
2. **No page enters a power, nor a duty that an event sets off.** `declareObligation` is called on Proceeding alone, for an order or a report with a date. Without it every page below is empty.
3. **No page sends `matchOccurrence` or `withdrawObligation`** (`n6fm377m1`), and **`DueBasis` has no number of days that the rule itself gives** (`nzsa10zvv`). So a duty's table would be nearly all overdue: duties are 5d.
4. **The way out is open** at three places, all needed: `calculationStated` (case-checks; review copies are composed there too), `calculationTexts` (filings), and a figure as it is chosen (determinations; filings' `points.ts` prints a consequence's figure with no other check, and a duty's states would bear on an outcome).
5. **`proposeToOfficeActs` can't be reached by a run**, since only `askForWork` makes a request. Known and owed: 5e. Of the others in `UNASKED`, the nine of money, norms, time, obligations and organisations are the same (`nn913fa1k`); themes and guides are not, whose tools their parts have.
6. `aTable` (calculation-forms.ts) sends `role: null, resolves: null`, so no table read in by hand can class anybody (`class_names`). Mended in 5c.
7. `powersOf` refuses a body, but a commission may hold a power, and grants most variances. `obligationsOf` (obligor, `["power"]`) answers both, with `inForce`, `uses` and `usesRemoved`: it alone is asked.

## 5a. Beneath (no screen package)

| Package | What | Lines |
|---|---|---|
| substrate/obligations | A power gives no occurrence, by each of the five doors. A duty revised into a power: what was recorded of it is no live deadline any more, since `givenNow` gives nothing. Comments at `Trigger` and `PowerRead`. No type changes | 30 |
| substrate/like-cases | `ToldBy.ofActs`: whether it, or a calculation it takes in, has a frozen table of acts among its inputs, a workbook's ties too; a table that can't be read counts as one. A look `what_calculation_tells` (`{ calculation }` → `ToldBy`); of a table whose words are kept from the call `not_a_session` | 60 |
| edge/words, app/plane | Vocabulary `acts-table`: the columns, `covered`, `reason_said`, `decision_said`; the refusal; the op's binding | 60 |

**Cases (3):** a power by an event and one by a date have no occurrence, and after the consumer has run nothing is recorded, overdue or live (write it first: it fails today). The look answers as the reader, tells `ofActs` of a share by harmless columns and of a figure worked out from it, and refuses a kept table to the assistant.

## 5b. The powers (ui/subjects: ask the coordinator that it is free)

**person-powers.ts (new, 230).** `obligations_of` (obligor, power, 25 a page), `labels_of` and the norms by `citations`. Heading "Powers", with "What a law or a policy lets this office decide." A row: the power in its words; the rule, with its provision; in force today, not, or why that can't be told; "Used 12 times that you can see". `usesRemoved`, `removed` by `removedSaid`. Each leads to Power. Empty: "No power is held here yet."
Form "Enter a power": the rule (`chooseLaw`) and its provision, the words of the clause, what it lets the office decide, in the member's words. Sends `declareObligation`: source `norm`, or `court` for a court's or an agency's; trigger `{ kind: "event", eventKind: "discretion", entity: office }` and due `{ basis: "window", date: null }`, which the form of an obligation asks of a power too and by which nothing falls due after 5a; the rest null or empty. Then it opens Power.

**power.ts, power-page.ts, power-said.ts (new, 560), screen `power`, `/app/power/<DUT-…>`,** opens no kind (Due date keeps `obligation`, and leads here). In `SCREENS` of app/plane, `ui/interface/src/screens.ts` (two lines). `power-said.ts` takes an act and its parts, whoever's, since 5d shows a duty's reason by it.
- **Head:** what it lets the office decide; whose; the rule, linked; in force or not today, or why it can't be told. "Withdraw this power", with a reason (`withdrawObligation`); a withdrawn one says who, when and why, and takes no new use.
- **Reads:** `uses_of_power` (25 a page, days open), `named` events (`eventSaid`, which says which act it is, `s4een1`), one `read_office_acts` for the page.
- **A row:** the act by `eventSaid`; the decision; the reason. Each part by its state: `stated`: the words quoted, the passage, and "In the office's own document" or "Reported by another's document"; `none_stated`: "None stated in the documents read", with the documents and who read them; `not_looked_for`: "Nobody has looked yet". `differ`: both, and that they differ. Words not found in the text say so. Withdrawn ones folded.
- **`null` and `unread`:** `null` is one not there or not for this member's eyes, told alike: the row says "This act can't be shown", and never that something is hidden. `unread`: "It couldn't be read now", with a way to try again.
- **Beneath a row, one form at a time:** *State what a document says*: which part (scope, conditions and end only of a waiver), the passage (`chooseSource`), its words copied, whose document it is (asked outright), of a decision which of the six, of an end the day or "no day given". *It states none*: the part and the document, only among those that an attestation of the event cites, else what to do first. *Withdraw*, with a reason. *This didn't use the power* (`linkUse`, `linked: false`), with a reason.
- **"Say that something the office did used this power":** the office's events of kinds discretion, waiver, assessment (`events_for`, 25 a page) and the reason; the way to its Timeline to record one. One linked already is refused in words (`act_standing`).
- **Empty:** "No act that you can see is linked to this power." with the two ways on. The same words for whoever sees none and where none is. Never "the office never used it".

**Edits (110):** person.ts, person-page.ts, due-date.ts (a power: one sentence and the way), parts.ts (`AT.power`, `powerAt`), ops.ts, contract.ts, CLAUDE.md. Words: some 60 keys.
**Cases (4), in subjects.test.ts:** a reason nobody looked for, none stated and a reported one read as three things, and never as none; a power is sent with what beneath needs; none is stated only by a document its event cites; an act that is `null` reads the same whatever the cause, and no empty list says that nothing exists.

## 5c. The comparison (after 5a and 5b; the gate first, in the same pull request or before)

**The gate.** One rule at three places: what is `ofActs` goes nowhere until unit 6. Nothing else is asked, so no place judges by itself.
- slice/case-checks `calculationStated`, before a workbook's way and the recipe's part: `wantedStated(…, "acts_table")`; the code in `slice/case-check-forms`; its words.
- slice/determinations: refused where a figure is chosen (`didJudged`; `figureNow` with `stood` null), `calculation_for_team`; one named already is read as before. The code reaches the contracts of `slice/breach-effects` and `slice/success-records`, which pass `figureNow`'s refusals on: name them in the pull request. Contract 95,833 of 100,000.
- slice/filings `calculationTexts`: `null`, no new code (contract 97,677).
- Each takes the handle `LikeCases`, started before them in app/plane. 80 lines. **Cases (3):** one each: a share over a table of acts is refused, one over another table isn't.
**All five packages are the main chain's (worker.md):** the coordinator settles with Port #34 who writes it, before 5c begins. Without it 5c doesn't merge. Unit 6 replaces it with what may go.

**power-freeze.ts (new, 190), on Power:** "Make a table of these acts".
- This power stands ticked, the office's other powers can be ticked too: one provision may give several, and how many acts were waivers asks for more than one. First and last day, each may stay empty.
- How to class those concerned: none; what kind they are; the sector; where they lived; or a column of a table read in (`chooseTable`, its columns) with "Does this column say people's race, ethnicity, sex, age or the like?", yes or no, never prefilled. A refusal says which of five.
- For a project or for none. "Every act linked to these powers is taken; none can be picked." Then the table's page.

**Calculation, the table's page** (`calculation-tables.ts`, `calculation.ts`; `acts-table.ts` new, 280). Where `table.frozen` is set, in place of the column list and the ordinary form:
- *What it is of*: the powers by name, the office, the days, the class, by whom, when.
- *Left out of it*, before the rows: no known day; canceled; "14 decisions of this office are linked to none of these powers". And: "It holds what members linked, and not all that the office did."
- `frozen_stands`: nothing where the same; "Made again now, it would read otherwise." with the way to make it; "Whether it would read the same now can't be told."
- *The acts*: the kit's `table`, 50 a page; the act by `eventSaid` with the way to its timeline, other ids by name (`cellNamed(column, value)`, one function for cells and groups: split at `; `, entities by `labels_of`, the provision by its rule, codes by `acts-table`). `none held` and `not stated` as they stand. An empty cell is undetermined with its `CellWhy`.
- A table of a duty's acts, which no page makes before 5d, says that it is one and has no more: `sourceOf` calls every such table "a list of uses of powers", and that is mended here.

**calculation-measure.ts (new, 330): "Compare these acts".**
1. *What do you want to know?* Six choices in questions: how often they ended in a way; how often like cases ended alike; before and after a day; how often no reason is stated; how often a reason is repeated; how many are waivers.
2. Only what it needs: the endings, ticked (all can't be); what makes two cases alike, ticked from `measure_columns`, with "Cases are alike when they share all of these."; the day.
3. At once, by `read_measure` of what is asked: *Which acts count*: "Counts: 61 of 300", then each line apart with why, that they add up; those taken back later; what the table itself leaves out. Then the groups with their numbers. No share stands here.
4. The question in the member's words, the one field to fill. Under it, read only, what is recorded with it: whom it counts and how (`like-cases.definition`).
5. *Work it out*: `first` sends `compose_measure`, then `create_calculation` with `evidenceOf: []`, the table's project. Its page opens.

**calculation-behind.ts (new, 260), on a calculation's page,** where its kind is one of the six and `read_measure` doesn't refuse `not_a_measure` (then it is a calculation like any other, still with the team line):
- *Which acts count* stands above the number, whatever state it is in. Then the number, "12 of 20" first and the percentage beside. Before and after: two numbers side by side, each with its own, and "Civicsmith doesn't say that a rule changed on this day, nor whether the two differ."
- *Like cases*: how many groups have no commonest ending and how many acts these hold, before the share; the share is called "ended in the commonest way of the cases like them"; each group by its values, its endings with numbers; "The commonest way isn't said to be the right one."
- *Shown by*: a column (not of the two that show their own groups); values in the order given, each "3 of 11", no percentage, no sorting offered; "Can't be told: 4".
- **"Those that ended otherwise",** beside a group: opens the form with `within` set to that group and shown as a line, asking how often it ended in any way but its commonest and "something else", to be shown by a column. Where a group has no commonest ending it isn't offered; a sentence says why its acts may be more (those decided "something else" count here).
- *Repeated reasons*: each wording quoted with its number; never "boilerplate", no why.
- "Steps" stay; a measure isn't offered `again` with a changed table.

**The team line** (`teamOnly` in calculation-page.ts, by `what_calculation_tells`; on a table by `frozen`). One box, once on the page, above the number or the rows, and in every state of these. The first that holds:
- `states`: "Only for your team: it goes by what members matched to a duty, and no case, letter or filing can give it."
- `people`: "Only for your team: it goes by people's race, sex, age or the like, or by words that may tell of them."
- `ofActs`: "No case, letter or filing can carry this yet."
- couldn't be read: "Whether this may leave your team can't be told now. Keep it here."
Nowhere is it said that a figure may leave. A declared table's columns are marked nowhere, so a member's own count over one says nothing: `wg6dga` and `rh116q` on `slice/case-checks` have open notices for that.

**calculation-forms.ts `aTable`:** beside a column's kind, "Does it say by an identifier who or what each row is of?": none, or one of the spaces (`spaceWord`), sent as `role` `person_key` for the space `person`, else `entity_key`, and `resolves: { space }`. 30 lines.

**Edits, 5c:** 100 besides. Words: some 95 keys.
**Cases (7), in subjects.test.ts:** a frozen table says what it is of and what it leaves out before any row, and a duty's is never called uses; ids read as names in a cell and in a group by one function; each of the six is asked with only its fields; the acts counted and apart stand before the number, and no percentage stands in a list; "Those that ended otherwise" sends `within` and the endings right, and not of a tied group; the four sentences of the team line, on a member's own recipe too, and when it can't be read; a class column of people is asked and never prefilled, and a column that names who a row is of is sent with its space.

## 5d. The duties (after 5c, before unit 9b)

- **substrate/obligation-forms, substrate/obligations** (`nzsa10zvv`): a stated day may be so many days or business days after what sets it off, counted by `substrate/calendar`. Contract first: obligations has 97,122 of 100,000. 120 lines.
- **How this date was worked out,** which lists a duty's times already: *Say what met it* (`matchOccurrence`): an event of the office and the reason; a later one governs, the earlier is kept. An exception isn't offered: no page enters one. *Withdraw this duty.* These two may go before, alone (`n6fm377m1`). *The reason given*, by `power-said.ts`, a reason alone and never beside a decision. *Make a table of these acts*: both days needed, `asOf` now. 220 lines.
- **Person:** "Obligations", and entering one: the rule and provision, the clause, what has to be done; which kind of act sets it off (closed list of `substrate/time`), always one that concerns this office, said in a sentence; and by when: the same day, so many days after, or a rule of the place's list (`chooseRule`); with the passage. No prohibition is entered. 180 lines.
- **The table's page and the measures:** a duty's name, its days, those outside its limits, "What met it is what members of your team matched."; waivers aren't offered. 60 lines, 50 keys.
- **Cases (5):** so many days are counted, over a weekend too; what met it is sent, and a later one governs; a duty is entered by a law and by a policy each by its basis; it is asked for a reason alone and shows no decision; its table is never called uses.

## 5e. The assistant (after 5c; may run beside 5d but for `ui/subjects`)

- **substrate/office-acts:** `askForOfficeActs: Op<{ document, acts: 1 to 20, project: string | null }, { request }, ArgumentsMalformed | NotAMember | ActUnknown | ActUnread | DocumentUnknown | DocumentNotInUse | ProjectUnknown | OutOfReach | ActsOver, "authored">`, `ask_for_office_acts`, reversible. As `askForAnalysisRun` does it: judged by the member's sight, then by a run's, so nobody pays for what it won't see; a document kept inside the team is `out_of_reach`. `OFFICE_ACTS_WORK_KIND: WorkKind<OfficeActsAsked, StatementProposal>`. 170 lines.
- **app/plane:** asked.ts: from `UNASKED` to a row (`says: "office_acts"`, names the document and each act's event or obligation, project). assisting.ts `WORK_TAKEN`: `within("extract", OFFICE_ACTS_WORK_KIND, readText, besideText, heldDocument, readEntity, readEvent, readObligation, readOfficeActs)`; `askForOfficeActs` in `OFFERED`. tools.ts: `readOfficeActs` in `WITH_ITS_WORK`; in `PROPOSALS` `[proposeToOfficeActs, "propose_reading", listed(openOfficeActsProposals), { parts: [], quotes: ["words"] }]`. **ui/feed, edge/words:** `office_acts` in `AskedSays`, its two sentences; the act's words; refusals. 85 lines.
- **On Power (and a duty's page):** "Ask the assistant to read it out of a document": the acts ticked (20 at most), the document, the project; then `askedHere`. What it proposed stands in a tray of machine work under its act: take it up as it is; change words, passage, decision or whose document; or set aside, with a reason if wanted. The act and the part can't be changed. A decided one stays for its receipt. What was set aside is seen on the project's list of item 1229. `power-proposed.ts`, 230 lines, 25 keys.
- **Cases (3):** a request is refused for a hidden act and a kept document, and a proposal made for it is told by its request; a proposal is taken up as it is, changed, or set aside, its act and part fixed.
- It may: propose what a document says of an act that a member named, in its exact words. It may not: say that no reason was given; link an event; match one; freeze a table; enter a power; accept; say why acts differ, or that a rule was followed. No AI model is asked for the building (item 1135).

## Sizes

5a 150 lines, 3 cases. 5b 900 and 60 keys, 4 cases. 5c 1,270 with the gate and 95 keys, 10 cases. **Together 2,320, where 3,385 were drawn.** Then 5d 580, 5 cases; 5e 485, 3 cases. New files under 500 lines each.

## Order, and what waits

5a now, on its own branch from main once 1231 is in (the change to obligations alone can go before). 5b after 5a. 5c after 5b, and its gate after Port #34's word. 5d before 9b. 5e last. Unit 6 lifts the gate. 8b touches determinations: 5c's lines there after it.

## Phone and keyboard

The kit's `table` is cards on a phone with every value labeled, groups are `sheet` rows, before and after stand under one another (`forWidth`). All is chosen by fields and buttons; no dragging, no hover that tells what isn't written, no color alone. One form open at a time, beneath its row, closed by the button that opened it, to which the keyboard goes back. "Those that ended otherwise" names its group for a reader of the screen (`names`). What counts, as the form changes, is told as a status and doesn't take the keyboard away.

## Decisions, as rulings (all technical; none Bob's words)

1. **One new page, Power; all else on pages that stand.** *Why:* a power has no page, and its acts are too many for the office's; a duty's times have theirs. *Cost:* a new screen entry in the canon; an address whose id is an obligation's.
2. **Entering a power belongs to this unit, on the office's page.** *Why:* nothing else lets a member hold one (`jv1xs8`), and without one no act can be compared (954). *Cost:* from a rule's page the member goes to the office first.
3. **Powers first, duties after.** *Why:* a duty's table goes by what members matched and by its due days, and neither can be entered rightly today; and its figures never leave the team. *Cost:* until 5d a policy that asks for something can't be compared, only one that lets an office decide.
4. **No act is picked for a table, and that is said.** *Cost:* a wrong link is undone first.
5. **Powers are picked within one office.** *Why:* a decision of one office is no like case of another's by itself. *Cost:* two offices are two tables.
6. **Of what may be asked `within`, one group of like cases alone.** *Why:* more was asked by nobody. *Cost:* the share of an ending within one class is read as "3 of 11", with no page of its own.
7. **What is counted apart is shown before a measure is made and above it for good.** *Cost:* the number isn't first on the page.
8. **The terms are Civicsmith's words; the question is the member's.** *Why:* a definition written anew each time would drift. *Cost:* they are held in the language of the screen that day; whoever wants others makes a calculation of their own.
9. **Until unit 6 no calculation over a table of acts leaves, harmless ones too.** *Why:* the table itself would travel. *Cost:* a share of denials can't be published until then.
10. **The assistant is asked for named acts in one document,** never for whatever an office may have said. *Why:* `25zm7h`. *Cost:* the member names the act first.
11. **No export, no chart, no list of tables by office, no notice that a table is old.** Nobody asked.

## For Arch to fold

- New screen entry **Power** beside `27322k`: "What an office did under one power: each act, what documents say the office decided and why, and what nobody has looked for." Acts: State what a document says; Say that a document states none; Withdraw a statement, with a reason; Say that this used the power, or didn't; Withdraw this power; Make a table of these acts. Must show: "Nobody has looked yet" apart from "none stated"; whose document it is. Never: that an act was within a power, or a rule followed. With 5e: Ask the assistant to read it out; Take up or set aside what it proposes.
- `27322k` Person: act "Enter a power"; with 5d "Enter an obligation".
- `x6e7zq` Calculation: act "Compare these acts"; must show, of a measure of what an office did: which acts count and which don't, and why, before the result; never: an order by share; that a figure may leave the team.
- `43wr4h`: of a power, only the way to its page; with 5d the acts "Say what met this duty" and "Withdraw this duty".
- With 5a: a line at `0ae5gx`: a power never falls due and is never overdue.
- `f69c8x` (words for "a waiver") stays open: the pages use `edge/words`' "waiver", changed in one place.
