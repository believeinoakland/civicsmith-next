# paper.md read blind (claude/sm-b22-money, code at 9ae6ffd58c, origin/main taken in)

This governs over paper.md. What isn't named here stands as the paper has it. Nothing was run and no code changed: all below is from reading the code. Paths are under `packages/`; `m-s` = substrate/money-sums, `ui` = ui/subjects/src, `words` = edge/words/src/words. **The paper's line numbers in `words/screens.ts` are 3 too low** (main has moved): go by the key, never by the line.

**READY TO BUILD, with W1 to W10 below. ngr6pbg2n leaves this unit.**

## Findings that weigh

**W1. "The same money" is not true where it is needed most (nyx6y9cwn).** An amount that a board adopted and the contract price that came of it are, in ordinary words, "the same money". The paper's refusal "These figures can't be about the same money" would then be false of a government, and a member would press "They are about the same money" of a budget and the payment out of it. What Civicsmith means is narrower: one amount, told by more than one source. Use the words of the table in "Words" below. The refusal says what can't be recorded, and nothing about the world.

**W2. `told_apart` must not take away "the same" (nyx6y9cwn).** The paper hides that act there, "since `sayWhetherSame` refuses it". Not so: the act refuses only what `unlike` finds (`substrate/money/src/figures.ts:338, 743`). `mayBeOne` (`:389-398`) also leaves a pair out for coming from one document, for the words of a side, or for what they concern, and of these a member may say that they are one. So offer both acts, as `relatedOn` does today; where the act refuses, its refusal names the axes. The reason's words must be true of all these causes (table below). The paper's "what is said of the two tells them apart" isn't true of two like rows of one document.

**W3. A total worked out again for other dates keeps the old dates (n6djvgkq5).** `figuresGiven` gives back `held` as it is where nothing is chosen anew (`ui/calculation-figures.ts:294`), and From and To are typed anew every time. A total held to September and worked out again for September to October would still count September alone, under the wider dates. All that is counted lies inside, so the paper's `heldTo` would say nothing: a sum that looks whole and isn't. Must change:
- where the held (or proposed) resolution is over a `named` period that is the standing calculation's own period, `within` is what stands in the menu, and it follows the From and To given now; with neither given it stays as it was;
- `heldTo` also compares: where `terms.figures.resolution.over` is `named` and isn't the calculation's period, it says "Only what is for {from} – {to} was counted."

**W4. Rows that have no figures are silent in `heldTo` (n6djvgkq5).** Sets, draws and lists of uses are given `as: "things"`: `span` is null and `unplaced` is 0 whatever `count` is (`substrate/analysis/src/figures.ts`, `figuresTold`). The rule of `heldTo`, for each input with `count` > 0 and only where the result is a value:
  1. `span` goes beyond the period: "Some of what is counted here lies outside these dates: it is for {from} – {to}."
  2. `unplaced` > 0: "The days of {count} figures counted here aren't known, so they weren't held to these dates." (its own form for one)
  3. `span` null, `unplaced` 0: "Whether what was counted lies within these dates wasn't looked at."
  4. W3's sentence.
  1 and 2 may stand together. A period that can't be read as days (`daysOf` gives none): say sentence 3. `results.figures === null`: silent only where `figuresShown` says `figures-untold` on the same screen, else sentence 3.
  Of a figure's day known but hidden from the member nothing new is told: `heldTo` reads only what the page already draws.

**W5. "Only one column can say who or what each row is of" is untrue (n6djvgkq5, part 2; not plain as written).** `identified` (`ui/calculation-forms.ts:116-119`) gives `person_key` for a person's identifier and `entity_key` for any other, and `columns` refuses only a role given twice. So one column for a person and one for something else are taken together. Say: "One column can say which person a row is of, and one more which other thing. Choose only one of these: Supplier number, Contract number." Refuse in the form only two of one role.

**W6. A column called "period" without the role (n6djvgkq5).** `periodAt` finds it by its name (`substrate/analysis/src/inputs.ts:157`), but the engine's `periodField` goes by the role alone (`found/calc/src/evaluate.ts:420`) and stops with `period_unstated`. So `within`, and its standing in the menu, are only for a table with a column of the role `period`. For every other table, declared before or since, beneath From and To: "These dates leave no row of this table out. Read the table in again and say which column holds each row's day, to hold it to them." This is true whatever is known of the table. Reading it in again works: the roles are part of the bytes that the key is made of (`canonicalBytes`), so it is another table and not the one held.

**W7. A table's cell must not be read by the new rule of years (nzwzerbs6).** `rowFact` (`substrate/money/src/record.ts:252-254`) sends any cell that is no date as a fiscal label. "2011/12" is refused today. By the paper's rule it would become fiscal year 2011-12, though in a column of months it is December 2011: an amount put in the wrong year, with nobody having said that it is a year. So `placeLabel` takes who said it: a member's own label (they typed it as a fiscal year), or a row's. For a row's, a label of digits and marks alone, whose second number is 01 to 12, is compared letter for letter as today; "Year 2026/27", "FY2026/27" and "2026-27" are read by the new rule. The same where a held period is read afresh (`rowNow`): there the fact's source says whether it is a row's. A held label that now fits a year is placed at the next read, with nothing written: say so in the description.

**W8. More than one text calls a plan a payment (n5mvxefq5).** With the fraction cut, money flows are drawn for the first time in ui/find and also in `ui/person-graph.ts`, which asks with milliseconds too (`hourBegun`, line 91). Besides "Paid":
- `screen.explore.a-payment` ("a payment") names every `MNY` thing in both: make it "a figure of money". Look for every other use of the key first.
- `screen.explore.day-untold`: "because a step lies before that day, or its dates don't settle whether it held then". `screen.person.graph-undated`: "It lies before today, or its dates don't settle whether it holds today." Otherwise a payment of September 4 is told as something whose day isn't known.
- in `ui/person-graph.ts` a money step tells its stage and its period from `factLabelsOf`, so that a price that was only committed or adopted says so where it is drawn. A label not read is told as not read.
- the word itself, "A figure of money": agreed. All these go in one commit with `flowOf`.

**W9. "More was paid than was committed" looks whole where untied amounts stand beside it (n66rw123c).** Always say what was set side by side: "By what your team has recorded, more was paid than was committed at its award and by changes to it." The same limit in the other sentences. The paper lists `untied` "also where others were counted": keep that, it is what tells that the sum isn't all.

**W10. "Not tied to its award" can be false for who may not see the award (n66rw123c).** `awardEvents` drops an event that the call can't see without a word, while the amount that concerns it may be seen. The text, the same for everybody: "Committed on this contract, but no award of it that is recorded here goes with it, so it isn't counted here", then the amount, "Committed", its day. Not "Payment · Committed": leave the kind out. The lead: "To count it, the award has to be on the contract's timeline. Read the figure in again, choose the award as the event it comes from, and withdraw the first." `untied` is read with a `standingFactsOn` of its own, whose `unseen` is **not** joined to the check's (`together` would do so, and then `answered` withholds the whole check: that would tell of a hidden fact, by the check's going). `untied` is absent where the walk to the events was `cut`.

## My own view of the five, and how the paper stands to it

- **nyx6y9cwn.** Same cause: `relatedOf`, the last arm for two that stand (`m-s/src/questions.ts:172-173`). `others` and `said` are a member's word and stay. No sum reads `related`; its only reader is `ui/money-figures.ts:554`.
- **n6djvgkq5.** Same deeper cause: the form can't give the role `period`. Agreed that substrate/analysis stays untouched: its answer already holds `span`, `unplaced` and `leftOut`, so every way in is told on this page. What the notice asks of `createCalculation` is met by that. The one other place that prints the period is the case's document: a notice.
- **n5mvxefq5.** Same cause: `parseInstant` keeps the milliseconds, `validAt` refuses them, `flowOf` reads any refusal as "outside".
  - **Other callers of `validAt` that swallow a refusal: none is met by it.** substrate/people, organisations and obligations (neighbours) and kernel/dimension cut the fraction. norm-answers, action, escalation, filings, query, datasets `:1295` and class-of give a day, not an instant. datasets `:251` and entities `:57` probe on purpose. entities `:248`, organisations and people `standsAt` tell a refusal as undetermined, never as outside. datasets `handle.ts:67` keeps a roster whose vintage is refused, as undetermined. obligations `neighbours.ts:82` also takes a refusal for "outside", but of a span it wrote itself, after cutting the fraction: nothing to mend.
  - In `flowOf` no refusal may read as "outside" any more: it is undetermined.
  - The mended form passes `validityConforms`: with `from` set and `to: null`, `validAt` gives `end_unstated`, hence undetermined. To tell before from after: ask again with `to: null`; "out" then means that it begins later.
- **n66rw123c.** Same causes. `derivation` is drawn by `ui/money-checks.ts:308-309` alone. `MoneySide` of substrate/contracts has the same partial sum, but no screen draws it: nothing to do now.
- **nbarsswsf.** Same cause. Agreed that `holder` stays null. `end_unstated` is only ever the first reason where the start is known and past (`validAt` reads `from` first). One line that covers the day beside an open one stays `line_undetermined`.

## What the paper left unchecked, settled

1. **Uses of `TWO`:** the constant is commented "since they come from one document" (`sums.cases.ts:69`); all from 179 to 386 become undetermined `told_apart`. 557 stays: a member said it at 556. 540 gains `one_or_two_unsaid`.
2. **What an AI is told** of any of this: changed nowhere. Leave every `model-uses.ts`.
3. **Cases at 3012 and 3066 of `subjects.test.ts`** do have the role `period`: the menu's first choice changes there. 3012 is named "the form sends the natural resolution and nothing else chosen": bring it up to date before anything runs. 3116 is a row's cell and isn't touched.
4. **"0.62":** the steps' own output (`calculation-steps.ts`); `percent` is already used in `calculation-behind.ts:201` and `calculation.ts:170`.
5. **`checks.cases.ts`:** 462 is the only `noticed` compared whole; 623 is `noticed: null` and stays. `compared` stands only in the arm where something was noticed: so give that arm two forms, `noticed: null` and `noticed` with `compared`.
6. **No act changes what a fact concerns:** none found in money's contract; "read it in again" stays the way.
7. **Other states of a counted figure:** `reading.figuresOf` gives them. Drop from `untied` each fact whose figure is a counted one's.
8. **`period_malformed`'s shared sentence:** the paper's text is true for slice/following and money-sums too.
9. **`fiscal_year_forms`** hold a pattern `{ re, flags }`. Oakland's `FY 2024` form fits a year named by one number, which stays refused there by the paper's rule: agreed. "FY2023-25" (two years) is refused too, since 25 doesn't follow 23: agreed. "First half" and "Q1": refused.
10. **`factLabelsOf`** takes 500 ids; `factsFromPassage` a limit of at most 500.
11. **Compiling:** ui/settings and ui/entry give the reason by `codeWord`, and ui/action has one text for every other reason (true of this one too). All compile as they are. The words' list of codes needs the new one (`words/codes/substrate-organisations.ts:12`).
12. **Old cases of organisations:** 51 becomes `end_unstated`; 288 (a bound put off) stays `line_undetermined`. Before the first run read the other uses of `holderAt` in `sight`, `expunge`, `ties` and `bounds.cases.ts` for an open end.
13. **No test names the word "Paid"** or `step-paid`.
14. **`axis`:** its label is `words/outside/refusals.ts:354`; "In" agreed.
15. Not settled by reading: that the walk's total comes to 36,000.00 with two left out. The builder makes that a case of the page with the evaluator's own answer walked through by hand (rows of September 4, November 27 and December 4). What `reading.figuresOf` gives for a fact outside its asked list must be read in `sums.ts` before `untied` is written.

## The parts it calls plain

- **nvrp32m5c:** plain, and true for both axes. No code of its own is needed: the notice's "best told with the two values" is met by the sum's own `differs`.
- **nzd3yqekz:** plain. A bound whose event was put off is told as today, not as "not stated".
- **n6djvgkq5 part 2:** not plain as worded (W5). Part 3: plain.
- **nsexq9g6s parts 3 and 4:** plain. Part 2: "Why B" plain; the three acts below.

## The paper's decisions

1. "Two" only by a member's word: **agreed**, with W2's reason.
2. Held to its dates unless the member chooses otherwise: **agreed**, with W3 and W6.
3. Told and not refused: **agreed**. A refusal could stop what is kept from being worked out again.
4. A payment followed from its day on, marked undetermined: **agreed**, with W8's texts. No committed or adopted sum may be told as paid anywhere a flow is drawn.
5. Years: **agreed for what a member types; overruled for a table's rows** (W7).
6. Untied amounts named and not counted: **agreed**, with W9 and W10.
7. One line for each pair and direction, never a sum: **agreed**. Its label says how many figures, not how many payments.
8. "The same money": **overruled** (W1).
9. ngr6pbg2n in kernel/dimension and traverse: **overruled**, it leaves the unit.
10. Three acts under `owed/`: **overruled**, a notice instead.
11. A share isn't held to its dates and `heldTo` tells it: **agreed**. Its part must be chosen from its whole, so holding both would be new work.

## ngr6pbg2n: not in this unit

It can be had higher up, soundly, with no field in kernel/dimension or traverse. The walk already gives both steps between the same two; what no hop says is which declared relation a source belongs to. Only substrate/ties holds that (`CONNECTION.relation`): the op `connectionsOf` doesn't tell it, and `stepSourcesOf` (`contract.ts:743`) is called with the handle and is no op. So: a small read in substrate/ties (for the ids of steps of the kind `step_source`, the relation each is for, for who may see it), and ui/find's `explore` joins the two as it draws them: the declared kind, "by a passage that a member says states it", the passage, its grade C. The declared step's chain is dropped only where the same chain with the source stands beside it; where the relation isn't in the walk (withdrawn, or its kind not followed) the source stays as it is. The person's picture in ui/subjects does the same. ui/find isn't this unit's. **A paper of its own follows, for the unit that has ui/find; the notice stays open until then.** The words "which a walk takes in the declared hop's place" above `attachStepSource` are mended with it. Nothing of substrate/ties, traverse or kernel/dimension is changed here.

## Notices for other packages (final wording in notice-<package>.md; the coordinator raises them)

| Paper's item | Verdict |
|---|---|
| "Get the city's own copy", "Ask a member who knows budgets", "Keep my reading as a hunch" | The canon promises all three on this screen (ctghwy) and none stands there: a **flaw** left open. `notice-ui-subjects.md`, raised before nsexq9g6s closes. Not built here and not under `owed/`. |
| ui/find: (a) `states` | falls with ngr6pbg2n. (b) a step before the day: **flaw**, `notice-ui-find.md` |
| ui/shell `graph` | **flaw**, cause not proved: `notice-ui-shell.md` |
| ui/document | **flaw**, the rest of nsexq9g6s part 1: `notice-ui-document.md` |
| ui/settings, ui/entry, ui/action | **flaw**, the rest of nbarsswsf: a notice each. slice/plans and slice/action-keeping, `heldBy: null`: **nothing**, null is what isn't known |
| substrate/datasets `schema_refused` | **flaw**: `notice-substrate-datasets.md` |
| a calculation's period elsewhere | looked up: slice/case-document `src/content.ts:1659` prints "Over the period" in a case that goes out: **flaw**, weight 1, `notice-slice-case-document.md`. It is Port #41's. ui/question wasn't found to print one. |

## Out, as more than a flaw asks

- `states` in kernel/dimension and traverse, and everything of ngr6pbg2n.
- An arrowhead for `graph` made here.
- A second code in found/calc.
- Any change to `MoneySide` or to substrate/analysis.

## Words (en), for the paper's texts and those it lacks

"One amount, told more than once" stands for a payment, a commitment and a plan alike; "separate amounts" likewise.

| Key | Text |
|---|---|
| money-sums `one` | They are one amount, told more than once. |
| `two` | They are two separate amounts. |
| `one_or_two_unsaid` | because nobody has said whether some of the figures are one amount told more than once, or separate amounts |
| `told_apart` (new) | because what is recorded of the two differs, or one document gives both, and nobody has said whether they are one amount |
| `states_to_choose` | because the sources give different figures for one amount, and nobody has chosen which counts |
| `screen.money.count-latest-means`, `count-standing-means` | "Of figures that are one amount, the one ..." and the rest as it is |
| `may-be-one`, `may-be-one-brief` | These may be one amount, told more than once; may be one amount with another |
| `others`, `each-its-own`, `say-each` | Said to be a separate amount; Each is an amount of its own.; Each is a separate amount |
| `say-one`, `say-one-all`, `say-two` | They are one amount, told more than once; All of them are one amount; They are two separate amounts |
| `states`, `wait-one-or-two` | The sources that give this amount; One amount, or more? |
| `wait-some-only` | "Nobody has said whether they are one amount. If only some of them are, open one of those ..." |
| `screen.calculation.say-whether-same` | Nobody has said whether these are one amount or separate ones. Say it here, then look again. |
| refusal `not_one_figure` | These figures can't be recorded as one amount: what their sources say of them differs. / Compare what is named here. If they are separate amounts, say that instead. |
| refusal `figures_wait` | "... Where two figures may be one amount, say on their pages whether they are." |
| refusal `choice_unknown` | "... or two were chosen for one amount. / Choose one of the figures named for each amount." |
| act `say_whether_money_is_same` | Say whether these figures are one amount |
| `codes/slice-contradiction.ts` `same_payment` | Both are of money between the same two, of the same kind and at the same stage. |

The last five the paper lacks: `figures_wait`, `choice_unknown`, `say-whether-same`, `same_payment`, and the second line of `not_one_figure`. `same_payment` is a join of facts of any stage (`slice/contradiction/contract.ts:405`), so it calls a plan a payment too. "Payments counted toward this contract" (`attributions`) stays: only what was paid is counted there. Before changing any text, search the tests for the old one.

The sides (`no_committed_held` and the other three): the paper's texts are agreed. After the mend the walk's pair reads: "Undetermined, because what is recorded of the two differs, or one document gives both, and nobody has said whether they are one amount."

## Order, and the split between two builders

Each builder has a worktree and a branch of its own; no file belongs to both.

**Builder A, the packages beneath:** substrate/money, substrate/money-sums, substrate/organisation-forms, substrate/organisations; in edge/words only `src/words/codes/*`, `refusals.ts`, `outside/refusals.ts`, `acts.ts`, `programs.ts`.
1. First, alone and pushed at once: the contracts' types with the least code that compiles (`ReadingsRelated.why`, `AmountCheck.untied`, `compared`, `HolderAt` `end_unstated`), and the new codes' words. B begins from this commit.
2. nyx6y9cwn, n66rw123c (W9, W10). 3. nzwzerbs6 (W7). 4. nbarsswsf. 5. nvrp32m5c, both texts.
6. n5mvxefq5's `flowOf`, last, as a commit of its own. **It never merges without B's texts of W8:** A and B go in one pull request.

**Builder B, the screens:** ui/subjects whole; in edge/words `src/words/screens.ts` alone.
1. At once, needing nothing of A: nzd3yqekz; n6djvgkq5 (W3 to W6, parts 2 and 3); nsexq9g6s parts 1, 3, 4 and "Why B".
2. After A's first commit: the pair and its two reasons (W1, W2), the untied amounts and the sentences of `compared`, the events offered, `end_unstated` in `people-rows.ts` and on the office's page.
3. W8's texts and the person's picture.

Then B takes A's branch in, one reader reads the whole, and the suites run once: money, money-sums, organisations, ui/subjects, edge/words. Not ties, traverse or kernel/dimension, which don't change. ui/find's own cases that name a changed text are brought up to date by B, and only those. New cases stand in small files of their own.

Cases to have besides the paper's: two like rows of one document can still be said to be one; worked out again for wider dates; a set or draw in `heldTo`; a person's column beside another's; a row's cell "2011/12" stays refused while a member's is taken; an award hidden from the call; an untied fact hidden from the call (the check stands unchanged); a flow whose period can't be read is there and undetermined.

**The description** closes nyx6y9cwn, n66rw123c, n5mvxefq5, nzwzerbs6, nvrp32m5c, nzd3yqekz, nbarsswsf, nsexq9g6s and n6djvgkq5, each beside the notice raised for its rest. ngr6pbg2n stays open and is named with its reason.
