# Like cases, units 3 and 4: the contracts on paper

Port B #8, 27 December 2026, for [`like-cases.md`](../port/owed/like-cases.md), after [units 1 and 2](like-cases-units-1-2.md). Nothing is built. Read on `main` at `35262cf58`, and brought in line on 27 December 2026 with pull request 1089 ([`b8-force.md`](../port/owed/b8-force.md)). A second reader read both without the reasons below, and joined them with [what a government is held to](../port/owed/held-to.md); what that changed is in them. Unit 3 was written anew on 29 December 2026, on the contracts of units 1 and 2 as their branches have them and on the cut of `substrate/datasets` ([`dataset-forms.md`](../splits/dataset-forms.md)); what changed is told under its rulings.

| Contract | Bytes |
|---|---|
| `substrate/datasets`, by [`like-cases-unit-3.diff`](like-cases-unit-3.diff) | 77,528, then 82,979 |
| `substrate/dataset-forms`, beneath it, by the same | 13,657, then 21,811 |
| `substrate/people`, by the same (one read, `localitiesFor`) | 38,942, then 39,585 |
| `substrate/like-cases`, new: `contract.ts` (on branch claude/sm-b13-like until its unit is built) | 24,372 |

The new contract type-checks. So does the diff; of the code of `substrate/datasets`, only the making of a `Table` (`src/datasets.ts`) then lacks `frozen`.

**The next cut of `substrate/datasets`,** when it is needed: frozen sets, draws, visits and the estimate (some 14,000 bytes, with `setWhole`, `drawWhole` and their types), to a package between it and `substrate/analysis`, which alone reads them. *Cost:* `countedOf`, `countedThrough` and the two readers of limiting are asked in two places, and a draw from a table's rows reads `datasets` from above. It isn't needed for unit 3.

## Unit 3: rulings

1. **Two tables, the same columns, but for these:** `decision`, with `decision_said`, for uses, `state` for a duty's acts, in no table together. *Why:* the first is what an office did, the second what the team matched; and whether a rule was followed is neither (990, 995).
2. **`state` is `substrate/obligations`' own word.** The page's "met", "overdue" and the rest, never "followed". The table says for how many acts one that meets the duty is held.
3. **`covered` stands in a column of its own** (`yes`, `ended`, `no`, `not_told`): whether the source was in force on the act's day, and whether it is known that the duty takes the act in. Of a use `obligationOf` at that day says it. Of a duty's act:

   | The act, by the first line that holds | `covered` | `state` | Known by |
   |---|---|---|---|
   | gives none, the source being known not to have been in force | `no` | none, as `not_owed` | the event itself, by `eventsConcerning` of `substrate/time`; then `notOwed` in the detail of `occurrenceAt`, asked by its key (`occurrenceKeyOf`) |
   | gives one, and it isn't known whether the source was in force that day | `not_told` | its own, overdue too | `derivation.sourceInForce` |
   | gives one, and it isn't known whether its amount lies within the condition | `not_told` | `undetermined`, or `discharged` where the source ended before it was due | `derivation.heldAgainst` (`lies`) |
   | gives one whose source ended before it was due | `ended` | `discharged` | `derivation.sourceEnded` |
   | gives any other, its source in force that day or of a kind that is never asked | `yes` | its own | |
   | gives none for another reason, as one after the duty was withdrawn | no row | | `occurrenceAt`, which has no `notOwed` of it |

   *Why:* since 1089 `occurrencesFor` leaves the first out, and tells of it only where something was recorded. The act must stay in the table all the same, since none is left out in silence and `slice/policy-use` counts the very same acts. Nothing is told of an office's reason for such an act: a reason is held of an occurrence, and there is none. It is no outcome: "it asked nothing of this act" is the evidence's to say.
4. **The table of a duty holds every dated event that sets it running, and nobody picks.** Those outside its condition, undated or canceled are numbers beside it, and the table is seen only by who may see each of them. *Why:* the acts are then those of `slice/policy-use`, and `actsOfTable` can be held against its own. A canceled event is no act there either. The change that is recorded where an event comes to lie outside (`discharged`, unit 2) is no occurrence, so it is no row and in no count of `state`: such an event is counted once, among those outside. **So it is with uses:** one with no known day, or canceled, is no row.
5. **A duty that no event sets running is refused** (`duty_without_acts`). *Why:* that a yearly report never came is no act; nobody decided, on nobody. *Tradeoff:* yearly duties can't be compared so.
6. **Four answers on the reason, in a column that is empty only where `covered` is `no` of a duty's act** (`reason_said`), beside the words. *Why:* the grammar can't ask whether a cell is empty; an empty one is only set aside. Every measure asks for `covered` too, so those acts are left out before it is read.
7. **`month` and `year` are columns.** *Why:* "by period" is then a plain grouping; combining over a period, as for money, would ask the member for a resolution. *Tradeoff:* no fiscal year; whoever wants one freezes for its days.
8. **The column `kind` is called `act`.** *Why:* `found/calc` takes a column named `kind`, `phase`, `stage`, `basis`, `currency` or `period` for an axis of money, and refuses to add counts over rows that differ in it (`sum_mixed_kind`). Consistency by kind of act would be refused with today's name.
9. **The class is one the member picks for the table:** kind of entity, sector, locality, or a column of a declared table joined by an identifier or a crosswalk. So race, ethnicity, sex, age or the like come only from a captured document (`7cyfr6`), "not stated" for the rest (`7xt021`). *Tradeoffs:* a sector has no days, so it is that of the day of freezing; a table's row says of no day; an age worked out from a birth date isn't offered.
10. **A column of a table that classes persons counts as one of race or the like** (`ofPeople`), whatever the member says; of bodies, the member says it. *Why:* a heading can't be trusted to tell, and by a wrong "no" a published case would tell each applicant's race. *Tradeoff:* a harmless class of persons, such as their council district from a list, is told outside by joined numbers too; a locality, a kind or a sector isn't one of these.
11. **The relationship is the kinds of line held that day** between a subject and a decider or the office; undetermined where only a line of uncertain days is held; never a declared tie, nor who a source is.
12. **What a table is seen by:** besides the acts and powers, each document that states a reason, a decision, that none is stated, how the source stood that day, an amount behind the condition, a match and what else a `state` rests on, a line or a class; and each act told beside the rows, since its number would tell of it. "Not looked for", "none held" and "not stated" rest on nothing: they are so as the member who froze it saw the record. *Why:* else a table's being hidden would tell that a line exists.
13. **A table with a kept reason or class is kept whole.**
14. **Nothing is left out of these cells,** unlike a declared table's: a reason is a quotation, and one with a mark in it would match no other. Unit 6 covers them.
15. **A frozen table stays, and `frozenStands` works it out anew when asked.** *Turned down:* a feed of `substrate/office-acts`, which would tell of reasons alone, and not of new acts, lines or classes; so it has none.
16. **The grade doesn't move** by a reason, a class or a line (`4x1he7` as it stands). Each stands with its own source.
17. **How many such acts nobody linked to a power is told beside a table of uses** (`unlinked`). *Why:* a use is linked by a member, so whoever links only the denials would have an office that always denies. *Tradeoff:* one more look through the office's events as it is frozen, and an act may be no use of any power held.
18. **A decider and a subject stand by their ids,** and two in one cell are one value. *Why:* two people may have one name. *Tradeoff:* what two decided together isn't among what either did.

**`actsOfTable`, asked by held-to: taken in,** with `namesPersons`, and with three differences, which `slice/policy-use` has taken over. It says besides which table it is and of which powers or duty, since `slice/policy-use` must refuse another duty's (`table_not_of_acts`). `called` is `null` but for a class read from a document's column: the names of the others are the interface's words, which `columnCalled` of `slice/use-counts` gives. And the day, the reason and `covered` aren't among the columns.

**What changed on 29 December 2026,** and why:

19. **`reason_said` and, of uses, a new column `decision_said` tell whose words are held:** `stated` where a document of the office's own has them, `reported` where only another's tells them. The cell `reason` has the office's own words where there are any, else the reported ones. *Why:* `substrate/office-acts` now holds that of each statement and asks that reported ones be counted apart; the grammar can do so only by a column. *Tradeoff:* where the office stated a reason, what others report of it isn't in the table; it is with the act.
20. **An act that used powers of two offices has a reason and a decision only where both said the same;** else the cell is undetermined (`not_settled`). *Why:* what is said is held of the event and the office, and what one said is never the other's; and an act is one row, by which a draw names it. *Tradeoff:* to see each office's answer, the member freezes for one office.
21. **`covered` has a fourth value, `ended`:** the source was in force on the day and ended before the act was due (item [1141](../../../harvest/rulings/1141.md)). *Why:* such an act reads `discharged`, as one does that an exception freed, and only a column keeps the two out of one number. Any measure that asks for `yes` leaves it out by itself.
22. **`reason` is marked `ofPeople` too.** *Why:* its words may name somebody's race, and acts counted by reason are then counted by race (`ew2jnz`, `wg6dga`). *Tradeoff:* groups of reasons go outside only as numbers by race do, though most name no such thing.
23. **An act stands beside the rows once:** outside the condition before canceled, canceled before undated. *Why:* `outside` of `occurrencesFor` has canceled and undated ones too, and the numbers have to add up.
24. **A power asked for that the member can't see is refused,** and a table is seen only by who sees each power it was asked for. *Why:* `heldUses` passes an unknown one over in silence, so a table would be empty for a wrong id; and its id, told in `Table.frozen`, would say that it is held.
25. **Items 1109, 1114, 1180, 1185, 1207, 1216 and 1218 ask nothing more of these tables:** each binds what a case says or carries, and these stay inside the team. What a case will ask is there: the event of each row, by which two editions are compared (1109); the class's own table, whose document tells whether it was public (1207, 1216); `ofPeople`; and `subject`, for a person named with a reason (1185). No cell gives an outcome, so none has a part to name (1114).

**What changed as unit 3 was built,** 29 December 2026 (item 1221):

26. **What a table was asked for is part of its key,** a class table by its stand-in. *Why:* two duties whose acts read alike would else be one table, and `frozen`, `actsOfTable` and `frozenStands` would answer for whichever was frozen first.
27. **A class table that was declared in a project alone gives a class only to a table frozen in that same project** (`class_project`). *Why:* its cells and its key would else be shown outside it. *Tradeoff:* the member freezes there. And a table always rests on the documents of its class's table, and of a crosswalk's, though no class was found: `Table.frozen` tells its key.
28. **Why a class can't be read is told in five ways** (`RefusedPart`), and the code is `subject_class_refused`: `class_refused` is already what `kernel/ops` answers a caller whose class may not act. A "no" to `ofPeople` over a person is refused, not taken as a yes.
29. **Where somebody lived is told by every locality held for the day,** joined. *Why:* a town, a postal code and a neighborhood are facts of one kind, so that two don't agree can't be told from there being both. *Tradeoff:* groups by locality are finer than by town.
30. **An act that was only done to an office isn't among its unlinked ones,** and "linked to a power" is asked of that office's own powers.
31. **A table is seen by more than ruling 12 lists:** that each act names whom the duty's trigger names, since the act stands there for that alone, and of the office that a table was asked for, that the reader sees it. What an event concerns is held of no one attestation, so where no participant states it, all that the member saw of the event must be seen. *Tradeoff:* such a table may be hidden from somebody who could have been told the act by another document.
32. **What a state stands by is asked in the turn that answers it,** and the table is worked out anew, three times at the most, where any of it went before the last wait was over. *Why:* asked later, it would leave out what went, and an "overdue" would stand with nothing behind it.
33. **An act from after the duty was withdrawn is in no number.** The duty never asked anything of it. `frozenStands` answers of a withdrawn duty as of any other, by what is held.
34. **A table whose state a calculation or a money fact of a table gave goes with that.** `tablesRemoved` doesn't tell of it on the document, since only that fact's own package knows which document it was; that package tells it.
35. **A decision that was read in a text kept inside the team keeps the table whole,** as a reason does: `substrate/office-acts` asks it of whoever shows any of it.
36. **How a source stood on an act's day is told by `standsOn` of `substrate/obligations`** (`sourceInForce`), for uses and for a duty's acts alike, over every day that the act may be of. *Why:* to read the power anew for each day counts all its uses each time, and to ask for an occurrence by its key goes through all that sets the duty running, so a table of thousands of acts wouldn't end. An act is asked for by its key only where its own zone puts it a day outside those asked for.
37. **The events of the days asked are read in parts, up to the 5,000 that one table takes.** *Why:* `eventsConcerning` answers 500 at once, so a duty with more acts was refused, and so was any table of an office with more acts of discretion, with a bound of 5,000 told. Where one day alone fills a part and more follow, or over 500 acts have no known day, a duty's table is refused as `occurrences_unread`.
38. **An act is unlinked by the days of its own zone,** as a use is asked for by them. *Why:* a linked act late on the last day would else be no row and be told as linked to nothing.
39. **An office that was corrected to another is that one** where a relationship is told, and where it is asked which acts nobody linked. *Why:* `correctOffice` leaves what names the first as it was, so a line to the office now read would else be told as "none held". The cells keep the ids as they stand (ruling 18).

## Unit 4: rulings

Written anew in [`like-cases-unit-4.md`](like-cases-unit-4.md). Where this page says otherwise of unit 4, of its recipes or of what unit 6 does with a measure, that page and the contract govern.

1. **It holds nothing.** `composeMeasure` makes the recipe, the member gives it to `createCalculation`, and `readMeasure` counts the groups again out of the same table, whose rows never change. *Why:* one engine, one holder of results (`fwyep3`). A calculation is known for one of these by its recipe, to the letter (`measureIn`); one of a member's own is a calculation like any other.
2. **Every act stands in one line:** counted, or apart, with why, and the lines add up to all. Shown before any result. *Why:* "12 of 20" says little where of 300 nobody looked.
3. **Consistency:** of the acts that have at least one like, how many ended in their group's commonest way. An act with no like is counted apart. The decision `other` is left out of it, since two such may mean different things. *Tradeoffs:* it says nothing of whether the common way was right. And two like cases that ended in two ways give one half, though neither was treated as the other: so how many groups have no commonest ending, with their acts, stands beside the share (`tied`), and it is never called how evenly an office acts. The grammar can't leave such groups out.
4. **Before and after are two shares, side by side, and no word on whether they differ.** *Why:* a comparison of rounded shares says "can't be told" of two equal thirds, and the reading is the member's. The day is the member's too, so nothing here says that a norm changed on it; a case says that by the norm's own days.
5. **Reasons missing are counted among the acts in whose documents somebody looked.** Repeated reasons are counted whether one document says it or thirty: the wordings are shown with their numbers. It goes by all that is stated of an act together, as it was copied.
6. **Those that ended otherwise are told of one group at a time,** by any column, each beside all acts of the group. *Why:* the grammar can't say it for all groups at once (below). *Tradeoff:* a member with many small groups goes through them one by one, or asks for the share of an ending over all acts. Adding a step to the grammar for it isn't worth what it costs now: a new method version, in the evaluator, the spreadsheet and the checker that strangers run.
7. **No list is ordered by a share, and no group has a percentage.** They stand in the order of the values' text. *Why:* a list of deciders by how often they deny is a ranking of people (`0wghqb`, `y0yphv`).
8. **A measure over a duty's states stays inside the team** (`whatItTells`), whoever made the recipe. The same read says whether a figure goes by a column of race or the like. *Why:* see below.

### Beside `slice/use-counts` and `slice/policy-use`

| Asked | Counted by | From |
|---|---|---|
| How often a policy was followed, and what the others have in common | `slice/use-counts` alone, inside and outside | what the evidence shows of each act |
| What an office decided: shares, consistency, reasons, waivers | `substrate/like-cases` | what documents state of each use |
| For how many acts of a duty one that meets it is held | `substrate/like-cases`, inside alone | matches, which are members' |
| Which acts a duty has in a period | `occurrencesFor`, and the events that give no occurrence for their day | both ask the same (ruling 3) |
| What is told outside of fewer than ten people | `groupsOutside` of `slice/use-counts` alone | any numbers of a table's acts |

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

**Unit 4 has to be brought in line before it is built** (`substrate/like-cases`): acts whose `covered` is `ended`, and of a measure of reasons or decisions those whose word is `reported`, each get a line of their own among what is counted apart. Its recipes ask `covered eq "yes"` already; `outcome_share`, `before_after` and `consistency` would ask `decision_said eq "stated"` besides.

## Who changes

| Package | What |
|---|---|
| `edge/words` | Unit 3: `not_settled`, `none_stated`, `subject_class_refused` with its five reasons, `not_owed`, `duty_without_acts`, `occurrences_unread`; `not_looked_for` no longer says that Civicsmith doesn't look for it. Unit 5: the columns' names and the codes in `covered`, `reason_said` and `decision_said`, which no screen shows before. Unit 4: why an act is counted apart, `measure_refused`, `not_a_measure`, and a definition for each kind |
| `app/plane` | Unit 3: four more handles to `startDatasets`, after `startOfficeActs`. The reader of limiting needs nothing more: a table rests on documents, norms, events, obligations, money facts and calculations, never on the id of a line, a person fact or a statement. Unit 4: `startLikeCases` |
| `substrate/people` | `localitiesFor` |
| `substrate/analysis` | No contract. Its tests call `freezeUses` with new arguments |
| `slice/policy-use`, `slice/use-counts` (paper) | As above |

## What units 5 and 6 may rest on

- **The way through:** `freezeUses` with the provision's powers, or `freezeOccurrences`; `measureColumns`; `readMeasure` of what is asked, for what is counted apart; `trialEvaluation`, then `createCalculation`, with what `composeMeasure` gives; `readMeasure` of the calculation, by a column. The terms' population and definition are required, and are the member's words, offered by kind.
- **Before any result:** `acts.apart`, `reason_not_looked_for` first, and `beside`.
- **The others:** a group of `consistency` with a `commonest`, then `outcome_share` `within` its values, `ended` every other ending of the list.
- **A stale table:** `frozenStands`, asked when a member opens it.
- **A case,** in this order:
  - `whatItTells` before any figure is taken in, whoever made it. One over states is left out, and the member is told. One by a column of race or the like that is no measure made here is left out too, since its numbers can't be put through the rule.
  - *The words* of a measure come from its recipe (`measureIn`), and not from the terms alone, which are a member's. With it stand `ActsCounted` whole, `tied`, both shares of before and after, which powers and days (`Table.frozen`), the table's columns by which nobody measured, and that there may be other acts that this doesn't have.
  - *By race or the like:* the numbers of `measureFor` go through `groupsOutside`; of `consistency` by such a column the share alone is given, and no group; a figure `within` one value only where that value is told by itself; and all of it once in public, by the events of `actsOfTable` (ruling 17 of [held-to](../port/owed/held-to.md)).
  - *The table it carries* has the columns the recipe reads and no other, names in the place of ids, and never one of race or the like, or `state`. Without a column the recipe reads, the checker says that it can't compute it again.
  A frozen table's reasons may hold an address or a number, and words that the document's text doesn't show (`inText` of `substrate/office-acts`): the look covers both.
- **"Followed"** comes only from `slice/use-counts`.

## Canon, for Arch

`prhh8k` gets a key for `substrate/like-cases`; three new rules under `4xbafs`; `2pb6vf` and `4x1he7` reworded. The exact texts went to the coordinator. **For Bob:** nothing: every point follows from his rulings or is technical.

## For the builders

- Order: 2, 1, 3, 4. Unit 3 reads `heldUses` by `powers`, `conditionStands`' reasons and `saidOfActs`.
- Acts that meet: a statement, a line or a document that goes while `occurrencesFor` or `occurrenceAt` is waited for. So everything else is read after the last wait, in the turn that writes.
- The number of canceled acts is counted from the events, since one of a day on which the source wasn't in force gives no occurrence either.
- First tests: each row of the table of columns, once full and once empty; each row of the table of ruling 3; each line of what is counted apart; each recipe with its numbers counted by hand; the two orders in which columns can be given make one recipe.
- One table in one place: the endings told (K) are `DECISIONS` of `substrate/office-acts`; taken from there, not written again. `substrate/like-cases` then depends on it too.
- `packages/substrate/like-cases` has its contract, `package.json` and `tsconfig.json` alone. Its `CLAUDE.md` waits for the key.
