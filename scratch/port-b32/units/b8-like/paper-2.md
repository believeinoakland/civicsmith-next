# Like cases, units 3 and 4: the contracts on paper

Port B #8, 27 December 2026, for [`like-cases.md`](../port/owed/like-cases.md), after [units 1 and 2](like-cases-units-1-2.md). Nothing is built. Read on `main` at `35262cf58`, and against `claude/sm-b8-held` at `a3797bbbc`.

| Contract | Bytes |
|---|---|
| `substrate/datasets`, by [`like-cases-unit-3.diff`](like-cases-unit-3.diff) | 88,643, then 98,963 |
| `substrate/people`, by the same (one read, `localitiesFor`) | 38,942, then 39,585 |
| `substrate/like-cases`, new: [`contract.ts`](../../../../packages/substrate/like-cases/contract.ts) | 20,790 |

The new contract type-checks. So does the diff; of the code of `substrate/datasets`, only the making of a `Table` (`src/datasets.ts`) then lacks `frozen`.

**`substrate/datasets` has no room after this.** What goes out first is frozen sets, draws, visits and the estimate (some 14,000 bytes, with `setWhole`, `drawWhole` and their types), to a package between it and `substrate/analysis`, which alone reads them. *Cost:* `countedOf`, `countedThrough` and the two readers of limiting are asked in two places, and a draw from a table's rows reads `datasets` from above. It isn't needed for unit 3.

## Unit 3: rulings

1. **Two tables, the same columns, but for one:** `decision` for uses, `state` for a duty's acts, in no table together. *Why:* the first is what an office did, the second what the team matched; and whether a rule was followed is neither (990, 995).
2. **`state` is `substrate/obligations`' own word.** The page's "met", "overdue" and the rest, never "followed". The table says for how many acts one that meets the duty is held.
3. **`covered` stands in a column of its own** (`yes`, `no`, `not_told`): whether the source was in force on the act's day, by `obligationOf` at that day, and whether it is known that the duty takes the act in. *Why:* the occurrence doesn't say it, and the act must stay in the table, since `slice/policy-use` counts the very same acts. It is no outcome: "it asked nothing of this act" is the evidence's to say.
4. **The table of a duty holds every dated event that sets it running, and nobody picks.** Those outside its condition, undated or canceled are numbers beside it, each as many as the call sees. *Why:* the acts are then those of `slice/policy-use`, and `actsOfTable` can be held against its own. A canceled event is no act there either.
5. **A duty that no event sets running is refused** (`duty_without_acts`). *Why:* that a yearly report never came is no act; nobody decided, on nobody. *Tradeoff:* yearly duties can't be compared so.
6. **Three answers on the reason, in a column that is never empty** (`reason_said`), beside the words. *Why:* the grammar can't ask whether a cell is empty; an empty one is only set aside.
7. **`month` and `year` are columns.** *Why:* "by period" is then a plain grouping; combining over a period, as for money, would ask the member for a resolution. *Tradeoff:* no fiscal year; whoever wants one freezes for its days.
8. **The column `kind` is called `act`.** *Why:* `found/calc` takes a column named `kind`, `phase`, `stage`, `basis`, `currency` or `period` for an axis of money, and refuses to add counts over rows that differ in it (`sum_mixed_kind`). Consistency by kind of act would be refused with today's name.
9. **The class is one the member picks for the table:** kind of entity, sector, locality, or a column of a declared table joined by an identifier or a crosswalk. So race, ethnicity, sex, age or the like come only from a captured document (`7cyfr6`), "not stated" for the rest (`7xt021`). *Tradeoffs:* a sector has no days, so it is that of the day of freezing; a table's row says of no day; an age worked out from a birth date isn't offered.
10. **The member says whether that column gives race or the like** (`ofPeople`), and it is kept with the column. *Why:* a heading can't be trusted to tell, and what leaves the team hangs on it. *Tradeoff:* a wrong "no" goes unmarked until somebody freezes anew; unit 6's look must show the column.
11. **The relationship is the kinds of line held that day** between a subject and a decider or the office; undetermined where only a line of uncertain days is held; never a declared tie, nor who a source is.
12. **What a table is seen by:** besides the acts and powers, each document that states a reason, a decision, that none is stated, an amount behind the condition, a line or a class. "Not looked for", "none held" and "not stated" rest on nothing: they are so as the member who froze it saw the record. *Why:* else a table's being hidden would tell that a line exists.
13. **A table with a kept reason or class is kept whole.**
14. **Nothing is left out of these cells,** unlike a declared table's: a reason is a quotation, and one with a mark in it would match no other. Unit 6 covers them.
15. **A frozen table stays, and `frozenStands` works it out anew when asked.** *Turned down:* a reader of `statementsChangedAfter`, which would hear of reasons alone, and not of new acts, lines or classes. So that feed has no reader now: whoever codes unit 1 leaves it out, unless unit 6 asks for it.
16. **The grade doesn't move** by a reason, a class or a line (`4x1he7` as it stands). Each stands with its own source.

**`actsOfTable`, asked by held-to: taken in,** with three differences. It says besides which table it is and of which powers or duty, since `slice/policy-use` must refuse another duty's (`table_not_of_acts`). `called` is `null` but for a class read from a document's column: the names of the others are the interface's words, so `slice/policy-use` fills its `SharedColumn.called` from its own. And the day, the reason and `covered` aren't among the columns.

## Unit 4: rulings

1. **It holds nothing.** `composeMeasure` makes the recipe, the member gives it to `createCalculation`, and `readMeasure` counts the groups again out of the same table, whose rows never change. *Why:* one engine, one holder of results (`fwyep3`). A calculation is known for one of these by its recipe, to the letter (`measureIn`); one of a member's own is a calculation like any other.
2. **Every act stands in one line:** counted, or apart, with why, and the lines add up to all. Shown before any result. *Why:* "12 of 20" says little where of 300 nobody looked.
3. **Consistency:** of the acts that have at least one like, how many ended in their group's commonest way. An act with no like is counted apart. The decision `other` is left out of it, since two such may mean different things. *Tradeoff:* it says nothing of whether the common way was right.
4. **Before and after are two shares, side by side, and no word on whether they differ.** *Why:* a comparison of rounded shares says "can't be told" of two equal thirds, and the reading is the member's.
5. **Reasons missing are counted among the acts in whose documents somebody looked.** Repeated reasons are counted whether one document says it or thirty: the wordings are shown with their numbers.
6. **Those that ended otherwise are told of one group at a time,** by any column, each beside all acts of the group. *Why:* the grammar can't say it for all groups at once (below). *Tradeoff:* a member with many small groups goes through them one by one, or asks for the share of an ending over all acts. Adding a step to the grammar for it isn't worth what it costs now: a new method version, in the evaluator, the spreadsheet and the checker that strangers run.
7. **No list is ordered by a share, and no group has a percentage.** They stand in the order of the values' text. *Why:* a list of deciders by how often they deny is a ranking of people (`0wghqb`, `y0yphv`).
8. **A measure over a duty's states stays inside the team** (`tellsStates`), whoever made the recipe. *Why:* see below.

### Beside `slice/use-counts` and `slice/policy-use`

| Asked | Counted by | From |
|---|---|---|
| How often a policy was followed, and what the others have in common | `slice/use-counts` alone, inside and outside | what the evidence shows of each act |
| What an office decided: shares, consistency, reasons, waivers | `substrate/like-cases` | what documents state of each use |
| For how many acts of a duty one that meets it is held | `substrate/like-cases`, inside alone | matches, which are members' |
| Which acts a duty has in a period | `occurrencesFor` alone | both ask it |
| What is told outside of fewer than ten people | `slice/use-counts` alone | |

- *Asked of `claude/sm-b8-held`:* the rule on fewer than ten, now inside `countUse`, as a function of its own, so that unit 6 puts these measures' numbers through the same one.
- *The two may name different acts* where the member who froze the table sees one that doesn't count for the project. `slice/policy-use` then says that the table isn't of its acts, as it does today.

## The six recipes, written out

`acts` is the table, `K` the endings told, `V` those asked for, `A` the columns that make cases alike. Beside `covered`, each `counted` takes the conditions of `within`. Shown over uses; over a duty's acts `decision` reads `state`. They were run once on `found/calc` as it is on `main`, over twelve acts made up for it, five of them over states too, and gave what is counted by hand.

```text
outcome_share      bio-calc/1
  counted     select acts     where covered eq "yes", decision in K
  part        select counted  where decision in V
  share       share  part of counted                                  → output
before_after       bio-calc/1
  counted     select acts     where covered eq "yes", decision in K
  before      select counted  where date lt DAY
  before_part select before   where decision in V
  before_share share before_part of before
  after       select counted  where date ge DAY
  after_part  select after    where decision in V
  share       share  after_part of after                              → output
consistency        bio-calc/2
  counted     select acts     where covered eq "yes", decision in K (without "other")
  endings     group  counted  by A, decision   measure count
  commonest   group  endings  by A             measure highest of count
  sizes       group  endings  by A             measure sum of count
  alone       select sizes    where sum eq 1
  alone_acts  count  alone
  most_acts   sum    commonest.highest
  as_most     difference most_acts − alone_acts
  with_like   select sizes    where sum ge 2
  like_acts   sum    with_like.sum
  share       ratio  as_most : like_acts                              → output
reasons_missing    bio-calc/1
  counted     select acts     where covered eq "yes", reason_said in ["stated", "none_stated"]
  part        select counted  where reason_said eq "none_stated"
  share       share  part of counted                                  → output
reasons_repeated   bio-calc/1
  counted     select acts     where covered eq "yes", reason_said eq "stated"
  wordings    group  counted  by reason        measure count
  repeated    select wordings where count ge 2
  repeated_acts sum  repeated.count
  stated_acts count  counted
  share       ratio  repeated_acts : stated_acts                      → output
waiver_share       bio-calc/1
  counted     select acts     where covered eq "yes"
  part        select counted  where act eq "waiver"
  share       share  part of counted                                  → output
the others, by a column C, beside all
  counted, part as in outcome_share, within one group of like cases, V every ending but its commonest
  part_by     group  part     by C             measure count          → read
  all_by      group  counted  by C             measure count          → read
```

**What can't be said, and where:** which acts ended otherwise than their own group's commonest, over all groups. `found/calc` has no step that sets a group's measure beside each of its rows; a `join` takes one column and no composed key; and a condition of `select` compares a field with a literal, never with another field.

**Two things to know of the run.** An act whose day can't be told to lie before the change or after is set aside by two steps, so a calculation's own number of undetermined rows has it twice; `readMeasure` has it once. And where nothing is alike, the result is undetermined, not 0%.

## Who changes

| Package | What |
|---|---|
| `edge/words` | Unit 3: `not_settled`, `none_stated`, `class_refused`, `duty_without_acts`, `occurrences_unread`, the columns' names; `not_looked_for` no longer says that Civicsmith doesn't look for it. Unit 4: why an act is counted apart, `measure_refused`, `not_a_measure`, and a definition for each kind |
| `app/plane` | Unit 3: four more handles to `startDatasets`, after `startOfficeActs`; the reader of limiting asks the packages of lines, person facts and statements too. Unit 4: `startLikeCases` |
| `substrate/people` | `localitiesFor` |
| `substrate/analysis` | No contract. Its tests call `freezeUses` with new arguments |
| `slice/policy-use`, `slice/use-counts` (paper) | As above |

## What units 5 and 6 may rest on

- **The way through:** `freezeUses` with the provision's powers, or `freezeOccurrences`; `measureColumns`; `readMeasure` of what is asked, for what is counted apart; `trialEvaluation`, then `createCalculation`, with what `composeMeasure` gives; `readMeasure` of the calculation, by a column. The terms' population and definition are required, and are the member's words, offered by kind.
- **Before any result:** `acts.apart`, `reason_not_looked_for` first, and `beside`.
- **The others:** a group of `consistency` with a `commonest`, then `outcome_share` `within` its values, `ended` every other ending of the list.
- **A stale table:** `frozenStands`, asked when a member opens it.
- **A case:** `measureFor` for the numbers behind a calculation, asked with the case's own context; `tellsStates` before any figure is taken in, whoever made it; `ofPeople` with the rule on fewer than ten; `Table.frozen` for which powers and days. A frozen table's reasons may hold an address or a number, and words that the document's text doesn't show (`inText` of `substrate/office-acts`): the look covers both.
- **"Followed"** comes only from `slice/use-counts`.

## Canon, for Arch

`prhh8k` gets a key for `substrate/like-cases`; three new rules under `4xbafs`; `2pb6vf` and `4x1he7` reworded. The exact texts went to the coordinator. **For Bob:** nothing: every point follows from his rulings or is technical.

## For the builders

- Order: 2, 1, 3, 4. Unit 3 reads `heldUses` by `powers`, `conditionStands`' reasons and `saidOfActs`.
- Acts that meet: a statement, a line or a document that goes while `occurrencesFor` is waited for. So everything else is read after the last wait, in the turn that writes.
- First tests: each row of the table of columns, once full and once empty; each line of what is counted apart; each recipe with its numbers counted by hand; the two orders in which columns can be given make one recipe.
- One table in one place: the endings told (K) are `DECISIONS` of `substrate/office-acts`; taken from there, not written again. `substrate/like-cases` then depends on it too.
- `packages/substrate/like-cases` has its contract, `package.json` and `tsconfig.json` alone. Its `CLAUDE.md` waits for the key.

---

# Only here: the folds for Arch, exact text

None of it is Bob's words; none is his to decide. All rest on 954, 956, 973, 990, 991, 995.

## 1. New package key, under `prhh8k` (kind package, tier substrate)
Title: `substrate/like-cases`: the measures over what offices did, as recipes
Text: What a member may measure over a frozen table of acts: how often acts ended in one way, how often like cases ended alike, before and after a norm changed, reasons missing or repeated, and waivers among all acts. For each it makes a recipe in the closed grammar, which `substrate/analysis` runs and keeps, and it reads the groups behind a result out of the same table. It says which acts are counted and which apart, with why. It holds no row and no number, freezes no table, orders nobody by a share, and never says whether a rule was followed.
Why: `substrate/analysis` has no room for it, and a measure is a recipe like any other: a package of its own needs no second engine.
Implements: `9pqt3j`, `fwyep3`, `k1agqy`, `s0qr67`.

## 2. Reworded: `2pb6vf`
Title: A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
Text: The held uses of powers the asking member may see (acts of discretion, waivers, assessments) can be frozen by that member into a table, one row per act. So can the acts that set one duty or prohibition running, every one in the days asked, with how each stands. The two are never one table. A machine never freezes one.
Note: departures from a duty are no uses of a power, and come in by the duty (`like-cases.md`).

## 3. Reworded: `4x1he7`
Title: Each row of a frozen table of acts takes its act's governing attestation's grade, and the table its weakest row's
Text: Each row of a frozen table of acts takes the grade of its act's governing attestation. The table's grade is its weakest row's. A reason, a class or a relationship in a row doesn't move it: each stands with its own source.

## 4. New rule, under `4xbafs`
Title: How often like cases ended alike is counted among the acts that have a like
Text: A member says what makes two cases alike. Of each group of two or more, the acts that ended in its commonest way are counted, out of all acts in such groups. An act with no like, and one of which something asked can't be told, are counted apart and shown before the result. That a way is the commonest doesn't make it the right one.
Why: A case with no like would count as consistent with itself.
Link: `9pqt3j`, `s0qr67`, `y30j5f`.

## 5. New rule, under `4xbafs`
Title: A figure over how a duty's occurrences stand stays inside the team
Text: How many acts have one that meets the duty held rests on what members matched. It shows the team where to look, and no case, letter, filing or review copy gives it. How often a rule was followed is told outside only by what the evidence shows of each act.
Why: Two counts of the same acts, by two rules, would let one case say two things, and two cases contradict each other.
Link: `mc3h9x`, `ssvp3f`, `xq8p37`.
Goes with fold 5 of `arch-1.md`, which stays as it is.

## 6. New rule, under `4xbafs`
Title: Groups in a measure of what offices did stand in no order of merit
Text: Deciders, classes and other values are told in the order of their text, each with how many acts out of how many, and never ordered by a share.
Why: A list of officials by how often they deny is a ranking of people.
Link: `0wghqb`, `y0yphv`, `j8r8nb`.

`q74d9r`: as `arch-1.md` has it (`like-cases` at level 10); `datasets`, at 8, now reads `office-acts`, `people`, `organisations` and `entities`, all lower. `9pqt3j`, `b0fwqj`, `k1agqy`, `7cyfr6`, `7xt021`: unchanged.

# For the coordinator
- To `claude/sm-b8-held`: `actsOfTable` is taken with the three differences above (`called` may be `null`); and `slice/use-counts` should give its rule on fewer than ten as a function of its own.
- To whoever codes unit 1: `statementsChangedAfter` has no reader.
- The proof's script: `proof/recipes.ts` in this folder; not committed.
- For Bob: no question.
