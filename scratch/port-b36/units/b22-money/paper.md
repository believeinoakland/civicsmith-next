# Paper: the money mends of the first internal walk (claude/sm-b22-money, read at c33cef519)

No code changed, no test run. One thing was tried outside the suites: `validAt` of found/civil-time called once by hand, for n5mvxefq5. Paths are under `packages/`; `m-s` = substrate/money-sums, `ui` = ui/subjects/src, `words` = edge/words/src/words. "Old case" = a case that the mend makes untrue. **Each notice ends with what was not checked:** the next worker reads that first. Lines are reckoned, not counted.

| Notice | Kind | Contract | Shows or hides | Lines (code + tests) |
|---|---|---|---|---|
| nyx6y9cwn one price, two payments | **blind** | m-s `ReadingsRelated` | says less | 70 |
| n6djvgkq5 September's total | **blind** (part 1); parts 2, 3 plain | none | leaves rows out, says so | 190 |
| n66rw123c committed against paid | **blind** | m-s `AmountCheck` | shows more | 150 |
| n5mvxefq5 flows missing | **blind** | money: behavior and comment, no type | shows more | 60 |
| nzwzerbs6 the year as printed | **blind** (takes what it refused) | none | - | 75 |
| nvrp32m5c "money spent" | **plain** | none | - | 4 |
| nsexq9g6s money trail | **blind** (part 1); parts 2 to 4 plain | none | shows more | 170 |
| nzd3yqekz two bounds as a list | **plain** | none | - | 30 |
| ngr6pbg2n a source beside its tie | **blind** | kernel/dimension, traverse | joins two steps | 90 |
| nbarsswsf who holds it | **blind** | organisation-forms `HolderAt` | shows more | 60 |

About 900 lines. No migration, and no stored row changes, in any of them.

## 1. nyx6y9cwn: "They state two payments."

- **Cause, as the notice has it.** `m-s/src/questions.ts`, `relatedOf`: where nobody said anything and the pair is in no `unsaid` group, the answer is `{ figure: "two" }`. The branch over `others`, and the last one over `said`, are a member's word: those stay. The contract itself allows it ("or as what they state or their one document tells", above `ReadingsRelated`), so the contract is what is wrong.
- **Contract:**
```ts
export type ReadingsRelated =
  | { readonly figure: "one"; readonly earlier: MoneyFactId | "undetermined" }
  /** As a member said, and never by what the two state. */
  | { readonly figure: "two" }
  | { readonly figure: "undetermined"; readonly why: "one_or_two_unsaid" | "told_apart" };
```
  `told_apart`: what is said of the two tells them apart, or one document states both, and nobody has said what they are. `one_or_two_unsaid`: as now, and of a withdrawn one of which nobody had said anything.
- **Callers.** ui `money-figures.ts`, `relatedOn`, draws the `why`. On `told_apart` "the same" isn't offered, since `sayWhetherSame` refuses it for two that aren't alike (`substrate/money/src/figures.ts`, `not_one_figure`); "not the same" is.
- **The other words there.** "Payment" is used of commitments and plans too: a member who presses "They state two payments" of a contract price is made to say something untrue. "Payment" becomes "the same money" in the words of one or two: `codes/substrate-money-sums.ts:81,82,97,98`, `screens.ts:9454,9460,9471,9514,9515,9542,9599-9602,9657,9687,9689`, `acts.ts:1327`, `refusals.ts:3351`. Not "amount": two payments of £36,000 are the same amount.
- **The rows of differences** (`compared` in `money-figures.ts`): " – " between two values becomes "; against ", and a stage of none (`""`) is drawn as `screen.money.no-money-moved`, which exists. A period that is one day is drawn by `dateShown`.
- **"Grade on:"** (`words/outside/refusals.ts:354`): `axis` is told by substrate/money and by slice/question-reading (`src/judge.ts:300`), there of a grade. The label becomes "In", true of both.
- **Before and after, the walk's pair:**
  - before: "They state two payments. / How far the money has gone: Committed – / Actual – Adopted / 2026-09-01 – 2026-09-14"
  - after: "Undetermined, because what is said of the two tells them apart, and nobody has said whether they are about the same money. / They differ in this. Both stay as they are. / How far the money has gone: Committed; against no money moved: this is a plan / Actual; against Adopted / September 1, 2026; against September 14, 2026"
  - a member said two: "They are about different money." One: "They are about the same money."
  - refusal: "These figures can't be about the same money: what their sources say of them differs. In: Proposed, adopted, adjusted or actual. In: Period."
- **New cases:** the walk's pair is `told_apart`; the same after a member said two is `two`; two rows of one document are `told_apart`; on the screen one act is offered then, and no word of two.
- **Old cases:** `m-s/test/workers/sums.cases.ts`: every use of `TWO` (line 70) at 179 to 386 is untrue; at 557 a member said it, and it stays; 540 gains its `why`. `ui/subjects/test/subjects.test.ts:2075` needs a `why`; 1889 (`two` in made-up data) stays.
- **Sums don't change:** they read money's `statesOf`.
- **Not checked:** whether the uses of `TWO` at 179 to 386 all have nobody's word behind them (seen as a list, read at 179 to 196 alone); whether a word of these stands in a wizard, or in what m-s `model-uses.ts` tells an AI. That telling is held (later.md): don't change it here.

## 2. n6djvgkq5: a sum stated for September that the paper doesn't have

- **True cause, deeper than the notice's.** The engine can hold rows to a period: it finds a column of the role `period` (`substrate/analysis/src/inputs.ts:157-161`), refuses to add rows of different periods (`sum_mixed_period`), and names those outside (`period_outside`, `analysis/src/figures.ts:262`). But **the form that declares a table can't give a column that role**: `ui/calculation-forms.ts:116-119` (`identified`) sends `entity_key`, `person_key` or `null`. So a table read in on the screen has no row with a period (unless its column is called "period"), nothing is refused, and "with no exact days: 3" is what is left of it. From and To are a label besides (`periodFields`, `periodGiven`).
- **Mend, in ui/subjects alone.** substrate/analysis isn't touched, so the case's branch isn't met.
  1. `aTable`: one menu, "Which column says what day or period each row is for?" (the columns, and "None of them"; nothing chosen beforehand), sent as `role: "period"`. It is needed once "each row is of a day/month/..." is chosen. A column that is said to identify something can't be it, and the form says so.
  2. `figureFields` and `figuresGiven`: for a count or a total over a table with such a column, not "worked out again", the first choice of the menu is new and stands: `within`, "The days above, from the first to the last". It becomes `{ by: "asked", over: { unit: "named", start: From, end: To } }`. "Each figure for its own period" stays, to be chosen. With `within` both days are needed, and for a total the way of combining is asked for as with any other period, since a balance isn't added up.
  3. A result always says how its figures lie to its period: a new `heldTo(period, figures)`, drawn under the number (`cameTo` in `calculation.ts`) and on a trial. It reads `span`, `unplaced` and `leftOut` of `InputFigures`, so **old results, proposed ones and any other way in are told on this page too**.
- **Before and after, the walk's table:**
  - before: "Total · September 1, 2026 – September 30, 2026 · 81,500.00 GBP"
  - after, with the column named: "Total · September 1, 2026 – September 30, 2026 · 36,000.00 GBP", and "Left out: 2", each with its day, "because its period lies outside the one asked for".
  - `heldTo`, nothing amiss: nothing is said. One: "The day of 1 figure counted here isn't known, so it wasn't held to these dates." Several: "The days of 3 figures counted here aren't known, so they weren't held to these dates." Beyond: "Some of what is counted here lies outside these dates: its figures are for September 4, 2026 – December 4, 2026."
  - a table read in before, beneath From and To: "It isn't said which column of this table holds the day of each row, so these dates leave no row out. Read the table in again to say it."
- **A share** can't be taken over a period (`screen.calculation.over-share`), so its rows aren't left out; `heldTo` tells it.
- **Part 2 (F6), plain.** One column alone may identify the rows (`substrate/datasets/src/datasets.ts:196`). The form says so beforehand, and two are told by the form itself: "Only one column can say who or what each row is of. Choose it for one of these: Supplier number, Contract number."
- **Part 3 (F14), plain.** `draw_too_large` has no word: `words/codes/found-calc.ts` gains "because the sample is larger than what it is drawn from". "0.620000000000": draw a ratio's or a share's value with `percent`, beside its two counts, as `resultSaid` does (`calculation-page.ts:390`).
- **New cases:** the role is sent; it is asked for when a unit is chosen; `within` becomes the named period; a natural choice stays; `heldTo` for none, one, several, beyond, and `figures: null` (silent: the page says it already).
- **Old cases:** 2972-2984 of `subjects.test.ts` stay true (`recipeOf` doesn't change).
- **Not checked:** that the total really comes to 36,000.00 with both others named (read from contracts and `figures.ts`, never run); the cases of `subjects.test.ts` near 3012, 3066 and 3213, which have a `period` column and may open the menu; where in the method "0.62" is drawn; how `daysOf` reads every form of a period (where it can't, `heldTo` states the span and judges nothing); the walker's own declaration, of which only the findings were read.

## 3. n66rw123c: "no amount committed is recorded", where one is

- **Causes, as told.** `m-s/src/contract-money.ts` (`awardEvents`, `contractFacts`) counts by award events alone (g2kmmr, which stays). `words/codes/substrate-money-sums.ts:68` says of that "no amount committed is recorded". `ui/money-forms.ts:103-104` (`eventsOf`) looks for events of one party alone. `m-s/src/checks.ts:232` and `checkOn` in `ui/money-checks.ts` draw the notation, twice.
- **Contract:**
```ts
/** The two sums that a check set side by side, `against` being the share where it is measured by one. */
export type SumsCompared = {
  readonly first: AsJson<Figure>; readonly against: AsJson<Figure>;
  readonly relation: "lower" | "equal" | "higher";
};
// AmountCheck, beside what it has:
/** Of `committed_against_paid`, there only where there are any: the facts committed on the contract that concern neither
 *  its award nor a change to it, as the call sees them, and that no side counts by another state of the figure. */
readonly untied?: readonly MoneyFactId[];
// and its arm: | { readonly noticed: Noticed; readonly compared: SumsCompared }
```
  `derivation` stays: detectors and stored results share its form.
- **Sight.** An untied fact that the call may not see is left out in silence and doesn't withhold the check: it is no input of it (gkb9v6). `untied` adds nothing to either sum.
- **Words of the sides,** true with and without untied amounts: `no_committed_held` "because no amount is recorded as committed at this contract's award, or by a change to it"; `no_signed_held` "because no signed amount is tied to its award or signing"; `no_award_held` "because no awarded amount is tied to its award"; `no_change_order_held` "because no amount is tied to a change to it". The flow checks use them too.
- **After.** None: "Undetermined, because no amount is recorded as committed at this contract's award, or by a change to it." One: the same, then "Committed on this contract, but not tied to its award, so not counted here: £72,000 · Payment · Committed · September 1, 2026. To count it, record the award on the contract's timeline. Then read the figure in again, choose the award as the event it comes from, and withdraw the first." Several: a list under the same sentence, also where others were counted. Noticed: "Paid: £81,500.00. Committed: £72,000. By what your team has recorded, more was paid than was committed." Before: "paid=GBP +81500.00;committed=GBP +72000;relation=higher committed". Three more sentences: signed higher, signed lower, changes above the share.
- **Events offered:** those of what the figure is about, of who paid and of who was paid, each once, up to three asks (`money.ts`), in one menu. One ask that failed is said, and the others are offered.
- **New cases:** untied alone; beside a counted one; one hidden from the call (absent, the check unchanged); one said to be the same as a counted one (absent); `compared` of a share; each sentence; an award that concerns the contract alone is offered.
- **Old cases:** `checks.cases.ts:462-473` (`noticed` compared whole) gains `compared`; `subjects.test.ts:1922` needs it. The derivation strings stay true.
- **Not checked:** the other whole comparisons in `checks.cases.ts`; that no act changes what a fact concerns (none was found by searching money's contract); that `Reading` gives the other states of a counted figure as `untied` needs them.

## 4. n5mvxefq5: "The record joins nothing to this"

- **The cause that wasn't found: milliseconds.** ui/find asks for `...T12:00:00.000Z` (`ui/find/src/explore-seen.ts:249`). `validAt` answers `{ refused: "date_invalid" }` for an instant with a fraction (tried by hand; `20:00:00Z` on the day gives "in"). `substrate/money/src/flows.ts:52-53` takes any refusal for "outside". So the page has never walked a flow of a stated period, on any day. people, organisations, obligations and kernel/dimension cut the fraction; money doesn't, and its tests ask with whole seconds (`flows.cases.ts:28`).
- **The second cause, as told:** a payment holds on its own day alone, and the page asks as of today.
- **Mend in `flowOf`:** cut the fraction. On "out": a period that begins after the moment leaves the flow out; else it is answered with its start alone (`to: null`) and marked undetermined. A period that can't be read is answered with no bound, marked undetermined. kernel/dimension's check (`validityConforms`) takes that form. No type changes; two comments of money's contract do (`startMoney`, `followFlow`).
- **With it, or not at all:** the step's word is "Paid" for every money flow (`words/screens.ts:1827`; used in `ui/find/src/explore-kinds.ts:142` and `ui/person-graph.ts:197`). Mended alone, the first cause would show a price that was only committed or adopted as "City of Port Ellery → Paid → Dray and Sons": **untrue of a government, weight 1**. The word becomes "A figure of money", in the same pull request.
- **After,** as of December 31, one: "Dray and Sons ← A figure of money ← City of Port Ellery", graded, cited, with "Undetermined, because the dates of a step don't settle whether it held on that day". Several: one row each. As of September 5: those of September 1 and 4, not the later ones. None by that day: the sentence of before, now true.
- **New cases:** an instant with milliseconds on the day itself; a day after; a day before; a label with no known year. **Old cases:** `flows.cases.ts:59-60` (`later.items` is no longer empty) and `:107-108` (`reached` in 2027 is now true).
- **Cost:** a body with more than 1,000 flows up to a day is "too common to walk" (n3kccs), and is told as that.
- **Not checked:** the mended walk was never run; whether a test of ui/find or ui/subjects names the word "Paid"; the walker's "with no day" is taken to be today's, as `explore-seen.ts` reads.

## 5. nzwzerbs6: the fiscal year as printed

- **Cause, as told:** `substrate/money/src/period.ts`, `placeLabel`, compares the label letter for letter.
- **Mend there:** a label fits a year where (a) the years written in it are that year's, and (b) the rest of it is nothing, or the rest of the profile's own label, or the whole label is one of the place's `fiscal_year_forms`.
  - Two years ("2026/27", "2026-27", "2026-2027"): the second must follow the first, and the year begin in the one and end in the other. No guess.
  - One year ("FY 2026"): only where the profile's own label writes one year, and the same. "FY2027" where years are written "FY2026-27" stays refused: it could be either of two.
  - Anything else ("Q1 FY2026", "First half 2026/27", "FY1066x") stays refused. The label is kept as printed.
- **The refusal** gains a fact `{ name: "years_there", value: "FY2026-27, FY2027-28" }`. `label_outside_year`: "because no fiscal year there goes by that name". `period_malformed` (`refusals.ts:988`): "The period can't be read, or doesn't begin before it ends." / "Check its dates, or the name of its year." The help: "As the paper prints it, such as FY2026-27 or 2026/27."
- **Before:** "Refused. ... because the year's name does not fit its dates. Check both dates." **After,** "Year 2026/27": taken, and shown so. "FY2027": "... because no fiscal year there goes by that name. Years there are written: FY2026-27, FY2027-28."
- **New cases:** the four printed forms with one span; "FY2027", "2026/28" and "Q1 FY2026" refused with the names. **Old:** `facts.cases.ts:208` ("FY1066x") must stay refused, and does by (b).
- **Not checked:** how a profile's pattern is compiled outside found/readers-civic (`compile` there is its own); whether kernel/credentials and slice/following can live with the shared sentence of `period_malformed`; cases that compare this refusal's detail whole.

## 6. nvrp32m5c: "money committed with money spent" (plain)

- **Cause, as told**, but no second code is needed: money-sums' word for the same code, "at different stages", is right for both axes. Two texts: `words/codes/found-calc.ts:94` "The sum would mix money at different stages, such as planned, committed or paid."; `words/programs.ts:197` "it adds money at different stages, such as planned, committed or paid". found/calc isn't touched. A search found the old text nowhere else in the code. All checked.

## 7. nsexq9g6s: the money trail

1. **A figure that names nobody is lost (blind).** Cause, as told: the page asks `moneyOf` alone, which needs a party or a thing. **No new op is needed:** `factsFromPassage`, asked with the whole document (`{ kind: "document", ref: "-" }`), answers the standing facts read in it that the call may see (`substrate/money/src/reads.ts`); `ui/ops.ts:294` holds it. "Bring in a figure you hold" gains "Or the document it was read from" (`chooseSource`); the figures come by `factLabelsOf`, 50 at a time, each a link to its own page, where it can be withdrawn, with "include" and "leave out". None: "Nobody has read a figure in this document." More than 500: "There are more than can be listed here." The help says that figures of a table's rows aren't among them.
2. **Acts not on the screen.** "Get the city's own copy", "Ask a member who knows budgets" and "Keep my reading as a hunch" go by name on this unit's page under `owed/`. "Why B" is built for the reading (`gradeOf` with a `because`; `facts.ts:148-158`): "One member read this figure from its document. When another vouches for it, it is B." Of a typed one alone.
3. **The picture** (`money-graph.ts`): one line for each pair and direction. One figure: as now. Several: "6 figures to Dray and Sons", with each amount, stage and day on the line's card, the weakest grade (none where one has none), and **never a sum**.
4. **Alike rows** (`bringIn`): `periodOf(fact, names)` is added, so September 4 and November 27 are told apart.
- **New cases:** the document way with none, several and `more`; one line for six; two directions stay two lines.
- **Not checked:** the most that `factLabelsOf` takes in one ask; whether those three acts have an op anywhere (only the words were searched); a case that counts the picture's lines.

## 8. nzd3yqekz: from and until (plain)

- **Causes, as told:** `standard.ts:556-560` and `:1477-1483` put two bounds in a row. One function: "from April 1, 2026 until November 9, 2026"; no end: "from April 1, 2026, its end not stated"; no start: "until November 9, 2026, its start not stated"; neither: both said. A bound set by an event keeps its link. The head: "in force: from ... until ..."; the answer: "In force from ... until ...", in place of "It began April 1, 2026 · November 9, 2026".
- "Check this date" with no day (`onADay`): "Choose a day first." beneath the field.
- **Old case:** `subjects.test.ts:2350-2352` asks for `screen.standard.began`, which goes. **Not checked:** nothing else.

## 9. ngr6pbg2n: a source beside the tie it is a source for

- **True cause.** ties' contract (`attachStepSource`) promises that a walk takes the source "in the declared hop's place"; nothing does it. entities answers the relation, ties the source, and only ties knows that they belong together (`CONNECTION.relation`, stored already). `tehk02` wants the source to be a connection of its own at C, so the joining belongs in the one walk.
- **Contract,** each there only where it applies:
```ts
// kernel/dimension Relationship: on a source attached to a declared relationship, that relationship.
readonly states?: { readonly id: RelationshipId; readonly owner: PackageName };
// substrate/traverse Hop: the declared relationship in whose place this hop stands.
readonly states?: { readonly id: RelationshipId; readonly owner: PackageName; readonly kind: RelationshipKindName };
```
- **What each does.** ties answers `states` on a `step_source`, `timeless` as the relation is. kernel/dimension checks the shape. traverse `readNode` drops a declared item that an item read beside it `states`, and gives that one its kind. **Where the declared one isn't there** (withdrawn, or its kind not followed) the source stays "Stated in a source", so a tie that was taken back is never told as standing. Who may not see the passage sees the declared step, as today.
- **After** (with ui/find's part): "Tobias Fenn → Member of, by a passage that a member says states it → Dray and Sons · C". Several sources: one step each. None: as today. Before ui/find's part: one chain, "Stated in a source".
- **New cases:** joined; the declared one absent; the source not seen; two sources; `timeless`.
- **Not checked:** the old cases of ties, traverse and kernel/dimension that compare such a relationship whole (`evidenced.cases.ts:338` onward); whether the kernel lets an evidenced kind be timeless with a grade (its check read as if it does).

## 10. nbarsswsf: "no certain dates"

- **Cause, as told:** `substrate/organisations/src/structure.ts:105`; the reason of each line is known there and dropped.
- **Contract** (`substrate/organisation-forms/contract.ts`), one arm more:
```ts
| ({ readonly holder: null; readonly undetermined: "end_unstated";
     /** Each line that began by the day and states no end. */
     readonly begun: readonly Line[]; readonly lines: readonly LineId[] } & Removed)
```
  Answered where no line covers the day and every undetermined one has the reason `end_unstated`: its start is then known and past, since `validAt` gives a missing start first. Else `line_undetermined`, whose words become "because the dates recorded of it don't settle that day".
- **`holder` stays null:** "Tobias Fenn holds it" would be firmer than the record.
- **After** (`whoSaid` in `people-rows.ts`, and the office's own page). One: "Tobias Fenn, from April 1, 2024. Undetermined, because no end of it is stated, so it isn't known whether they still hold it." Several: "Ann Roe, from March 1, 2020; Tobias Fenn, from April 1, 2024. Undetermined, because ...". None: as today. ui/settings, ui/entry and ui/action give the new reason by `codeWord`, without the name (notices below).
- **Old cases:** `structure.cases.ts:51` becomes `end_unstated`. `:288` (a bound put off) should stay.
- **Not checked:** `sortAt` itself; the head of the office's own page; that ui/settings, ui/entry and ui/action compile as they are; other cases in organisations with an open end.

## Order to build in

1. **At once, plain:** 6, 8, and the plain parts of 2 and 7. ui/subjects and edge/words alone.
2. **1** and **3** together (money-sums, then ui/subjects). 3. **2**, first part.
4. **4** and **5** together (substrate/money), with "A figure of money" in the same commit as `flowOf`.
5. **10**, then **7**, first part. 6. **9** last: it touches kernel/dimension and traverse, and parts cleanly from the rest.

Suites at the end: money, money-sums, organisations, ties, traverse, kernel/dimension, ui/subjects, edge/words. found/calc isn't changed.

## For other packages, ready to raise

- **ui/find `explore`:** (a) a hop may carry `states`: say that kind, with "by a passage that a member says states it"; and ask for `step_source` with "Positions" too, or a tie with its source still reads "declared, not evidenced" there. (b) A money step before the day asked: tell its days, not "the dates of a step don't settle whether it held".
- **ui/shell `graph`:** lines leave the frame and show no direction (F9): an arrowhead on `money`, and a frame that takes in its curves (cause not proved).
- **ui/document `document`:** figures read in a document stand nowhere on its page. `factsFromPassage` over the whole of it lists them.
- **ui/settings and ui/entry (offices), ui/action:** `HolderAt` has `end_unstated` with `begun`: name whom it is of, as not certain, with the day it began. slice/plans' `heldBy` is `null` for such an office: the same.
- **substrate/datasets `declareTable`:** `schema_refused` with `column_role` says "The columns named do not match the cells", where two columns were given one role. A reason of its own, with the column's name.
- **Whoever draws a calculation's period elsewhere (questions, the case's documents; not looked up):** it is a label there too. Say beside it what `heldTo` says.

## Decided here, no ruling says it

1. *That two figures can't be one is told as undetermined, with the reason, and "two" only where a member said so.* Tradeoff: two payments that are plainly two read "undetermined" until somebody says it.
2. *A total or a count of a table with days is held to the days it is stated for, unless the member chooses otherwise.* Tradeoff: one more choice for a total. Without days in the table the result is still given, and says so.
3. *A result that reaches beyond its period is told and not refused.* Tradeoff: another way in can still store one. A refusal could stop the working out again of what is kept.
4. *A payment is followed from its day on, marked as undetermined after it.* Tradeoff: the mark says less than is known; a word for "past" would change kernel/dimension and every owner. "As of a period" (qyacpe) now gives earlier flows too, told apart by the mark.
5. *A year named by two years is read by them; one named by a single year only where the place names its years so.* Tradeoff: "FY2027" is refused, with the names that fit.
6. *Amounts committed on a contract but not at its award are named and not counted.* Tradeoff: the member reads the figure in again. Counting them would go against g2kmmr.
7. *Several figures between the same two are one line that says how many, and no sum.* Tradeoff: the amounts are a press away.
8. *"The same money" in place of "one payment".* Tradeoff: less usual words, true of a plan, a commitment and a payment alike.
