# Like cases, unit 5: the screens. For the builder

Drawn 29 December 2026 on 632709b25 (claude/sm-b14-measures). Read in code, nothing run. Page: docs/engineering/slices/port/owed/like-cases-screens.md. Line numbers move; names hold.

## What was found, and decides the order

1. **A power falls due.** `deriveOccurrence` and `overdue-now.ts` (`SELECT id FROM OBLIGATION WHERE withdrawn_at IS NULL`) never ask the modality; `ObligationFields` demands a trigger and a due basis of a power too. So a power by an event would be "overdue" after each decision, one by a date once. No screen enters a power today, so nobody has met it. By reading alone: confirm with the one case below, written first.
2. **No screen enters a power, nor a duty that an event sets off.** `declareObligation` is called on Proceeding alone, for an order or a report with a date; no screen shows `openObligationsProposals`. Without it every page below is empty, and the limits of 1225 (`due-limits.ts`) have no duty to stand on. So entering one is part of this unit.
3. **`proposeToOfficeActs` can't be reached by a run.** `parts: []` means "with its work alone"; work comes only by a request (`AskedFor` of run-kinds: `request`); only `askForWork` makes one; office-acts never calls it. **The same is so of every kind in `UNASKED`:** money, norms, time, obligations, organisations, themes, guides (app/plane/src/asked.ts says "a run started directly", and there is no such run). Not this unit's: for the coordinator, a flaw notice on `app/plane`.
4. **The way out is open.** `calculationStated` (case-checks) writes any calculation and carries its table where the documents behind it travel; `calculationRead` (determinations) takes any as a figure; `calculationTexts` (filings) lets a sentence rest on any. Nothing freezes a table today, so it opens with 5c.
5. No read answers the powers or duties that rest on a rule, so entering stands on the office's page, not on the rule's.
6. `aTable` (calculation-forms.ts) sends `role: null, resolves: null` for every column, so no table read in by hand can class anybody (`class_names`). Only the assistant's proposal of columns can carry it. Mended in 5c.

## 5a. Beneath (no screen package; can start now)

| Package | What | Lines |
|---|---|---|
| substrate/obligations | A power has no triggers: `triggersOf` (`src/occurrences.ts`), by which every reader lists them, gives none for `power`. So no occurrence, no overdue, no live deadline, no transition. Contract comment at `Trigger` in obligation-forms ("of a power it sets nothing off") and `PowerRead`. No type changes | 15 |
| substrate/office-acts | `askForOfficeActs: Op<{ document, acts: 1 to 20, project: string \| null }, { request }, ArgumentsMalformed \| NotAMember \| ActUnknown \| ActUnread \| DocumentUnknown \| DocumentNotInUse \| ProjectUnknown \| OutOfReach \| ActsOver, "authored">`, `ask_for_office_acts`, reversible. As `askForAnalysisRun` does it: judged by the member's sight, then by a run's, so nobody pays for what it won't see; a document kept inside the team is `out_of_reach`. `OFFICE_ACTS_WORK_KIND: WorkKind<OfficeActsAsked, StatementProposal>` | 170 |
| substrate/like-cases | A look `what_calculation_tells` (`{ calculation }` → `ToldBy`), the answer of `whatItTells`; of a table whose words are kept from the call `not_a_session` | 40 |
| app/plane | asked.ts: from `UNASKED` to a row (`says: "office_acts"`, names the document and each act's event or obligation, project). assisting.ts `WORK_TAKEN`: `within("extract", OFFICE_ACTS_WORK_KIND, readText, besideText, heldDocument, readEntity, readEvent, readObligation, readOfficeActs)`. `askForOfficeActs` in `OFFERED`. tools.ts: `readOfficeActs` in `WITH_ITS_WORK`; in `PROPOSALS` `[proposeToOfficeActs, "propose_reading", listed(openOfficeActsProposals), { parts: [], quotes: ["words"] }]`. For recipes: `measureColumns`, `composeMeasure`, `readMeasure` in `WITH_ITS_WORK` and in `RECIPE_WORK`'s `within` | 60 |
| ui/feed, edge/words | `office_acts` in `AskedSays`, its two sentences; `ask_for_office_acts` in acts.ts; refusals. Vocabulary `acts-table`: the columns, `covered` (yes, ended, no, not told), `reason_said`, `decision_said` | 90 |

Because the work comes by `within`, `readOfficeActs` is told to no other run and the room of the extract part (67 hundredths) stays. Measure the recipe work's looks after the three are added.

**Cases (6).** obligations: a power by an event and one by a date have no occurrence, and nothing is raised (one case). office-acts: a request is made of what the run may see, and refused for a hidden act, a kept document (one); a proposal made for it is told by its request (in the same). like-cases: the look answers as the reader, and refuses a kept table to the assistant (one line in the case of `whatItTells`). app/plane: the row and the tool are held by its tests' lists, one line each. edge/words: types.

## 5b. The acts (ui/subjects; is it free? Port #33 said so on 29 December, 22:11)

**person-duties.ts (new, 330 lines).** `askDuties(office)`: `powers_of` at today, `obligations_of` (obligor, duty and prohibition, 25 a page), `labels_of` and the norms by `citations`. Rows: the act in its words; the rule, with its provision; "used 12 times, as far as you can see"; the powers whose standing can't be told under a heading of their own. `usesRemoved`, `removed` by `removedSaid`. Each leads to Acts. Of an office alone (`powersOf` refuses a body), duties of a body too.
Form "Enter what a rule lets it decide, or asks of it", one at a time:
- the rule (`chooseLaw`) and its provision (as on Proceeding), the words of the clause, what it may or has to do in the member's words;
- *may decide* or *has to do*, asked outright;
- of a duty: which kind of act sets it off (closed list of `substrate/time`), always one that concerns this office, said in a sentence; and by when: "the same day", or a rule of the place's list (`chooseRule`); with the passage. "Another time that the rule itself gives" is a choice that says it can't be held yet, and sends nothing.
- It sends `declareObligation`: source `norm`, or `court` for a court's or an agency's; a power with trigger `{ kind: "event", eventKind: "discretion", entity: office }` and `{ basis: "window", date: null }`; a duty with `{ basis: "rule", statedBy: "law", norm: null, date: null, cites }` under a law or an order, else `{ basis: "commitment", date: null, cites }`; obligee, delegation and the rest null. Then it opens Acts.

**acts.ts, acts-page.ts, acts-said.ts, acts-proposed.ts (new, 950 lines), screen `acts`, `/app/acts/<DUT-…>`,** opens no kind (Due date keeps `obligation`, and leads here). In `SCREENS` of app/plane, `ui/interface/src/screens.ts` (two lines). Since the address is a `DUT-`, the assistant's panel stands beside it as beside a duty.
- **Head:** what it may decide or has to do; whose; the rule, linked; in force or not today, or why it can't be told; withdrawn.
- **Reads:** a power: `uses_of_power` (25 a page, days open), a duty: `occurrences_of` (this year; the member turns years) through `askTimes`. Then `named` events (`eventSaid`), then one `read_office_acts` for the page.
- **A row:** the act by `eventSaid`; the decision, or how the duty stands (`standing` of due-date.ts, moved to due-working.ts, never beside a decision); the reason. Each part reads by its state: `stated`: the words quoted, the passage, and "In the office's own document" or "Reported by another's document"; `none_stated`: "None stated in the documents read", with the documents and who read them; `not_looked_for`: "Nobody has looked yet". `differ`: both, and that they differ. Words not found in the text say so. Withdrawn ones folded. `unread` and `null` are told apart.
- **Beneath a row, one form at a time:** *State what a document says*: which part (a duty has the reason alone; scope, conditions and end only of a waiver), the passage (`chooseSource`), its words copied, whose document it is (asked outright), of a decision which of the six, of an end the day or "no day given". *It states none*: the part and the document: of a use only among those that an attestation of the event cites, else what to do first. *Withdraw*, with a reason. *This didn't use the power* (`linkUse`, `linked: false`), with a reason.
- **"Say that something the office did used this power":** the office's events of kinds discretion, waiver, assessment (`events_for`, 25 a page) and the reason; the way to its Timeline to record one. One linked already is refused in words (`act_standing`).
- **The assistant:** "Ask the assistant to read it out of a document": the acts ticked (20 at most), the document, the project; then `askedHere`. What it proposed stands in a tray of machine work under its act: take it up as it is; change words, passage, decision or whose document; or set aside, with a reason if wanted. The act and the part can't be changed. A decided one stays for its receipt (rules 7 and 36).
- **Empty:** "Nothing is linked to this power yet." with the two ways on; a duty: "Nothing that sets it off is held for this year." Never "the office never used it".

**Edits, 5b:** person.ts, person-page.ts, due-date.ts (a power: one sentence and the way), parts.ts (`AT.acts`, `actsAt`), ops.ts (12 ops), contract.ts, CLAUDE.md: 170. Words: some 80 keys `screen.acts.*`, 20 `screen.person.*`.

**Cases (6), in subjects.test.ts:** a reason nobody looked for, none stated and a reported one read as three things, and never as none; a duty is asked for a reason alone, and shows no decision; a power is sent with what beneath needs, a duty by a law and by a policy each by its basis, "another time" sends nothing; of a use none is stated only by a document its event cites; a proposal is taken up as it is, changed, or set aside, its act and part fixed; a hidden act and one that couldn't be read are told apart. The ops' names are held by the existing test.

## 5c. The comparison (after 5a and 5b; the gate first, in the same pull request or before)

**The gate.** One rule in three places: a calculation that has a frozen table of acts among its tables (`Table.frozen`), or of which `whatItTells` says `states`, `people` or `measured`, goes nowhere until unit 6.
- slice/case-checks `calculationStated` (both engines): `wantedStated(…, "acts_table")`; the code in `slice/case-check-forms`; its words. Port #33 does case-checks last: agree the moment.
- slice/determinations `calculationRead`, as a figure is chosen: refused, `calculation_for_team` (contract 95,833 of 100,000: some 300 bytes).
- slice/filings `calculationTexts`: `null` with `eyes.withheld`, no new code (contract 97,677).
- Each takes the handle `LikeCases`, started before them in app/plane. 70 lines. **Cases (3):** one each, a measure is refused and a share over another table isn't.
Unit 6 replaces it with what may go.

**acts-freeze.ts (new, 260 lines), on Acts:** "Make a table of these acts".
- Of a power: this one stands ticked, the office's other powers can be ticked too, "Every power of this office" is none of the choices; first and last day, each may stay empty. Of a duty: both days needed; `asOf` is now.
- How to class those concerned: none; what kind they are; the sector; where they lived; or a column of a table read in (`chooseTable`, its columns) with "Does this column say people's race, ethnicity, sex, age or the like?", yes or no, never prefilled. A refusal says which of five.
- For a project or for none.
- What it will hold is said before: every act linked, nobody picks. Then the table's page.

**Calculation, the table's page** (`calculation-tables.ts`, `calculation.ts`; `acts-table.ts` new, 330 lines). Where `table.frozen` is set, in place of the column list and the ordinary form:
- *What it is of*: the power or duty by name, the office, the days, the class, by whom, when. `sourceOf` said "a list of uses of powers" of a duty's table too: mended.
- *Left out of it*, before the rows: no known day; canceled; outside the duty's limits; and of a power "14 decisions of this office are linked to none of these powers". These two sentences also: of a power, "It holds what members linked, and not all that the office did."; of a duty, that a match is the team's.
- `frozen_stands`: nothing where the same; "Made again now, it would read otherwise." with the way to make it; "can't be told".
- *The acts*: the kit's `table`, 50 a page; ids by name (`cellNamed(column, value)`, one function for cells and groups: split at `; `, entities by `labels_of`, the provision by its rule, codes by `acts-table`). `none held` and `not stated` as they stand. An empty cell is undetermined with its `CellWhy`.
- The rows of a table whose class or reason may tell of people have the team line above and in the panel.

**calculation-measure.ts (new, 420 lines): "Compare these acts".**
1. *What do you want to know?* Six choices in questions: how often they ended in a way; how often like cases ended alike; before and after a day; how often no reason is stated; how often a reason is repeated; how many are waivers (of a power's table alone).
2. Only what it needs: the endings, ticked (all can't be); what makes two cases alike, ticked from `measure_columns`, with "Cases are alike when they share all of these."; the day.
3. At once, as `read_measure` of what is asked: *Which acts count*: "Counts: 61 of 300", then each line apart with why, that they add up; those taken back later; what the table itself leaves out. Then the groups with their numbers. No share stands here.
4. The question in the member's words, the one field to fill. Under it what is recorded with it, whom it counts and how (`like-cases.definition`), and "Say it in your own words", which opens both.
5. *Work it out*: `first` sends `compose_measure`, then `create_calculation` with `evidenceOf: []`, the table's project. Its page opens.

**calculation-behind.ts (new, 330 lines), on a calculation's page,** where its kind is one of the six and `read_measure` doesn't refuse `not_a_measure` (then it is a calculation like any other, still with the team line):
- *Which acts count* stands above the number, whatever state it is in. Then the number, "12 of 20" first and the percentage beside. Before and after: two numbers side by side, each with its own, and "Civicsmith doesn't say that a rule changed on this day, nor whether the two differ."
- *Like cases*: how many groups have no commonest ending and how many acts these hold, before the share; the share is called "ended in the commonest way of the cases like them"; each group by its values, its endings with numbers; "The commonest way isn't said to be the right one."
- *Shown by*: a column (not of the two that show their own groups); values in the order given, each "3 of 11", no percentage, no sorting offered; "Can't be told: 4".
- **`within` is picked, never typed:** beside a value "Only these", beside a group "Those that ended otherwise". Each opens the form of 1 to 5 with the condition set and shown as a line that can be taken away. The second asks how often the group ended in any way but its commonest and "something else", to be shown by a column; where a group has no commonest ending it isn't offered, and a sentence says why its acts may be more (those decided "something else" count here).
- *Repeated reasons*: each wording quoted with its number; never "boilerplate", no why.
- The ordinary form "work it out" and "steps" stay; a measure isn't offered `again` with a changed table.

**The team line** (`teamOnly` in calculation-page.ts, by `what_calculation_tells`; on a table by `frozen` and `ofPeople`; on a list by `ofPeople` too). A box with one sentence, above the number and over every list by such a column, so that a line copied has it near:
- states: "Only for your team: it goes by what members matched to a duty, and no case, letter or filing can give it."
- people: "Only for your team as it stands: it says something of people's race, sex, age or the like, or of so few that one could be known."
- any other measure, until unit 6: "No case, letter or filing can carry this yet."
- couldn't be read: "Whether this may leave your team can't be told now. Keep it here."
Nowhere is it said that a figure may leave. A declared table's columns are marked nowhere, so a member's own count over one says nothing (as beneath).

**calculation-forms.ts `aTable`:** beside a column's kind, "Does it say by an identifier who or what each row is of?": none, or one of the spaces (`spaceWord`), sent as `role` `person_key` for the space `person`, else `entity_key`, and `resolves: { space }`. 30 lines.

**Edits, 5c:** 120 besides. Words: some 110 keys.
**Cases (8), in subjects.test.ts:** a frozen table says what it is of and what it leaves out before any row, a duty's table is never called uses; ids read as names in a cell and in a group by one function; each of the six is asked with only its fields, waivers not of a duty; the acts counted and apart stand before the number, and no percentage stands in a list; "Only these" and "Those that ended otherwise" send `within` and the endings right, and not of a tied group; the four sentences of the team line, on a member's own recipe too, and when it can't be read; a class column of people is asked and never prefilled; a column that names who a row is of is sent with its space.

## Sizes

5a 375 lines, 6 cases. 5b 1,450 and 100 keys of words, 6 cases. 5c 1,560 with the gate and 110 keys, 11 cases. New files under 500 lines each.

## Order, and what waits

5a now, on its own branch from main once 1231 is in (it needs `substrate/like-cases`; the change to obligations alone could go before). 5b after 5a, once ui/subjects is ours. 5c after 5b; its gate waits for Port #33's word on slice/case-checks. Unit 6 lifts the gate. 8b touches determinations: 5c's two lines there after it.

## Phone and keyboard

Nothing of its own: the kit's `table` is cards on a phone with every value labeled, groups are `sheet` rows, before and after stand under one another (`forWidth`). All is chosen by fields and buttons; no dragging, no hover that tells what isn't written, no color alone. One form open at a time, beneath its row. "Only these" names its value for a reader of the screen (`names`). After an act the focus stays where the kit leaves it.

## The assistant

May: propose what a document says of an act that a member named, in its exact words; read tables and measures; propose a recipe for a question over a chosen table, taken up on Calculation as any. May not: say that no reason was given; link an event; freeze a table; enter a power; accept; see a table with words kept inside the team; say why acts differ, or that a rule was followed.

## Decisions, as rulings (all technical; none Bob's words)

1. **One new page, Acts; all else on pages that stand.** *Why:* a power has no page, and its acts are too many for the office's. *Cost:* a new screen entry in the canon; an address whose id is an obligation's.
2. **Entering a power or a duty belongs to this unit, on the office's page.** *Why:* nothing else lets a member hold one, and no read lists them by rule. *Cost:* some 200 lines; from a rule's page the member goes to the office first.
3. **A duty entered here is set off by acts that concern that office.** *Why:* counts by a policy ask the same (held-to, 8). *Cost:* others can't be entered here.
4. **No prohibition is entered here.** *Why:* what sets one running and how it "falls due" isn't drawn. One held already is shown. *Cost:* no table of one by hand.
5. **A rule's own number of days is refused, in words.** *Why:* held as the same day, every act a day later would read as late. *Cost:* many posting rules wait for `DueBasis`.
6. **No act is picked for a table, and that is said.** *Cost:* a wrong link is undone first.
7. **Powers are picked within one office.** *Why:* a decision of one office is no like case of another's by itself. *Cost:* two offices are two tables.
8. **`within` is picked from what is shown.** *Why:* its values are ids. *Cost:* a value that no counted act has can't be asked, and it would count nothing.
9. **What is counted apart is shown before a measure is made and above it for good.** *Cost:* the number isn't first on the page.
10. **The terms are Civicsmith's words unless the member writes their own;** they are shown before, and the question is always the member's. *Why:* nothing is prefilled in a field, and a definition written anew each time would drift. *Cost:* they are held in the language of the screen that day.
11. **Every list over people says that it stays in the team, not the page alone.** *Cost:* a repeated sentence.
12. **Until unit 6 no calculation over a table of acts leaves, harmless ones too.** *Why:* the table itself would travel. *Cost:* a share of denials can't be published until then.
13. **The assistant is asked for named acts in one document,** never for whatever an office may have said. *Why:* `25zm7h`. *Cost:* the member names the act first.
14. **No export, no chart, no list of tables by office, no notice that a table is old.** Nobody asked.

## For Arch to fold

- New screen entry **Acts** beside `27322k`: "What an office did under one power or one duty: each act, what documents say the office decided and why, and what nobody has looked for." Acts: State what a document says; Say that a document states none; Withdraw a statement, with a reason; Say that this used a power, or didn't; Ask the assistant to read it out; Take up or set aside what it proposes; Make a table of these acts. Must show: "Nobody has looked yet" apart from "none stated"; whose document it is; how a duty stands never beside a decision. Never: that an act was within a power, or a rule followed.
- `27322k` Person: act "Enter what a rule lets an office decide, or asks of it".
- `x6e7zq` Calculation: act "Compare these acts"; must show, of a measure of what an office did: which acts count and which don't, and why, before the result; never: an order by share; that a figure may leave the team.
- `43wr4h`: of a power, only the way to its acts.
- A package-less key for the new screen isn't needed: `ui/subjects` (`xqy2n0`) holds it.
- With 5a: an entry or a line at `0ae5gx`: a power never falls due and is never overdue.
- `f69c8x` (words for "a waiver") stays open: the pages use `edge/words`' "waiver", changed in one place.

## For the coordinator

- Flaw notices, not raised: (a) `app/plane` `UNASKED`: kinds of work that nobody can ask for (finding 3); (b) `substrate/obligation-forms` `DueBasis`: no number of days that the rule itself gives. (c) `substrate/obligations`, a power falls due, only if 5a doesn't start soon.
- Bob: nothing. That members enter powers is `jv1xs8` and `9bkqg6`; the figures' rules are ruled.
