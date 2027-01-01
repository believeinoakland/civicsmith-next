# Like cases, unit 4: the measures, `substrate/like-cases`

Port B #13, 29 December 2026, for [`like-cases.md`](../port/owed/like-cases.md). **Built** by Port B #14: [`b14-measures.md`](../port/owed/b14-measures.md). The contract is [`contract.ts`](../../../../packages/substrate/like-cases/contract.ts) of the package; [`like-cases-unit-4.diff`](like-cases-unit-4.diff) is what it was on paper, and rulings 17 to 23 are what building it changed. This page takes the place of what [units 3 and 4](like-cases-units-3-4.md) says of unit 4.

## Rulings

1. **It holds nothing.** `composeMeasure` makes the recipe, the member gives it to `createCalculation`, and `readMeasure` counts the groups again out of the same table, whose rows never change. *Why:* one engine, one holder of results (`fwyep3`). A calculation is known for one of these by its recipe, to the letter (`measureIn`); one of a member's own is a calculation like any other.
2. **Every act stands in one line:** counted, or apart, with why, and the lines add up to all. Shown before any result. *Why:* "12 of 20" says little where of 300 nobody looked.
3. **Consistency:** of the acts that have at least one like, how many ended in their group's commonest way. An act with no like is counted apart. The decision `other` is left out of it, since two such may mean different things. *Tradeoffs:* it says nothing of whether the common way was right. And two like cases that ended in two ways give one half, though neither was treated as the other: so how many groups have no commonest ending, with their acts, stands beside the share (`tied`), and it is never called how evenly an office acts. The grammar can't leave such groups out.
4. **Before and after are two shares, side by side, and no word on whether they differ.** *Why:* a comparison of rounded shares says "can't be told" of two equal thirds, and the reading is the member's. The day is the member's too, so nothing here says that a norm changed on it; a case says that by the norm's own days.
5. **Reasons missing are counted among the acts in whose documents somebody looked.** Repeated reasons are counted whether one document says it or thirty: the wordings are shown with their numbers. It goes by all that is stated of an act together, as it was copied.
6. **Those that ended otherwise are told of one group at a time,** by any column, each beside all acts of the group, those decided `other` among them. *Why:* the grammar can't say it for all groups at once (below). *Tradeoff:* a member with many small groups goes through them one by one, or asks for the share of an ending over all acts. Adding a step to the grammar for it isn't worth what it costs now: a new method version, in the evaluator, the spreadsheet and the checker that strangers run.
7. **No list is ordered by a share, and no group has a percentage.** They stand in the order of the values' text. *Why:* a list of deciders by how often they deny is a ranking of people (`0wghqb`, `y0yphv`).
8. **A measure over a duty's states stays inside the team,** whoever made the recipe (`whatItTells`).
9. **What a paper of the office's own says is counted apart from what others report of it,** decisions and reasons both. *Tradeoff:* where only a newspaper tells of the decision, the act isn't among those counted.
10. **An act whose duty's source ended before it was due has a line of its own,** so `discharged` is of what an exception freed (item [1141](../../../harvest/rulings/1141.md)).
11. **By a column of people, only shares leave the team, and only as `slice/use-counts` has it.** How often like cases ended alike, where such a column makes them alike, or that is only of those with one value of it, isn't given at all: the case names the acts and how each ended, so somebody's value could be worked out from that one share. A share within one value of such a column isn't given where an act with that value is of nobody known, as of two applicants who are alike: the calculation counts it and `slice/use-counts` tells it apart, so the difference would tell their value. Nor is what is counted apart in such a share, or the calculation's steps: those are numbers of that group which nobody judged. A reading of item [1109](../../../harvest/rulings/1109.md), "only where nobody can be singled out", for Bob to overturn. Nor is a measure given by two such columns, or within a value of one and told by another column, or by a member's own recipe over one. *Tradeoff:* a case shows unequal treatment by shares of an ending alone.
12. **The acts behind a measure are given with their persons** (`actsBehind`). An act's key is the event as it is read today, so it is the same in every edition. An act on several subjects has no person, since nobody can say whose value is whose. *Tradeoff:* joint applicants are counted among those of whom it isn't known.
13. **An act taken back by a later one counts as it was decided, and how many were is told beside** (`takenBack`). *Why:* `substrate/office-acts` asks it of whoever counts decisions, and "12 of 20 denied" says little where five of the denials were reversed. It is read through `kernel/dimension` (`neighbours`, `event_reverses` of `substrate/time`), whose own contract has no room. *Tradeoff:* one small read for each act counted, 5,000 at most; and it is of the day of reading, while the table is of the day of freezing.
14. **Repeated reasons are counted out of the acts whose reason can be told.** Where two offices stated two reasons of one act, a reason is stated and the cell is empty: such an act isn't missing a reason, and isn't one whose reason nobody repeats either, so it is counted apart (`reason_not_told`).
15. **How often reasons are repeated is given outside only where the acts whose reason is another's too, and the rest, are each none or of ten different people or more; beside another such share of any of the same acts or people only the very same one; and a wording only where it is told by itself.** *Why:* the share of two or three tells that one's reason is another's, and so do two shares, before and after one act was added; and a reason may name somebody's race (`ew2jnz`, `wg6dga`). A wording told with others, as "fewer than ten people", may itself say whose it is. A reading of item [1109](../../../harvest/rulings/1109.md) and of [1214](../../../harvest/rulings/1214.md), for Bob to overturn. *Tradeoff:* a small office's repeated reasons, and the next year's beside this year's, are told outside in no number.
16. **An event merged with another of the table since makes the table's acts untold** (`acts_moved`); the member freezes anew.

**What changed as it was built,** 29 December 2026:

17. **`composeMeasure` is refused to a call from which the table's words are kept,** as `not_a_session`. *Why:* where a table's days were left open, the period tells the day of an act in it; and why a measure can't be asked tells which columns it has. `trialEvaluation` refuses the same call. *Tradeoff:* the assistant can't draft a recipe over such a table.
18. **An act counts as taken back only by an event that wasn't canceled.** *Why:* a decision that was called off took nothing back.
19. **The jurisdiction is given at the start,** for the zone in which a table's days stand as a calculation's period. *Why:* a table holds days without a zone, and `UTC` would be untrue of them.
20. **Why a measure is refused is a closed list** (`MeasureRefusedWhy`), and `actsBehind` tells by it which of its three grounds holds. *Why:* `edge/words` words a code by its type.
21. **A column stands once in a measure,** among those that make cases alike or in `within`, not in both. *Why:* among acts that all have one value of it, it makes none less alike, and one measure would have two recipes.
22. **An act that the call can't see is in no number of those taken back.** *Why:* a number tells of it, and nobody could look up which act it is. *Tradeoff:* two members may read two numbers.
23. **Of an act in whose document somebody found no reason, `actsBehind` says that none is stated,** and not that it can't be told. *Why:* a reader outside would else be told something untrue.

Items [973](../../../harvest/rulings/973.md), 1109, [1114](../../../harvest/rulings/1114.md), [1180](../../../harvest/rulings/1180.md), [1185](../../../harvest/rulings/1185.md), [1207](../../../harvest/rulings/1207.md) and [1216](../../../harvest/rulings/1216.md) ask nothing more: what an office decided is no outcome, so there is no part to name; and the others bind what a case says or carries.

## The recipes

`K` is the endings told, `V` those asked for, `A` the columns that make cases alike; each `counted` takes the conditions of `within` too. Over a duty's acts `decision` reads `state`, and `decision_said` isn't asked. They ran once on 27 December, before `decision_said` was among their conditions and with `stated_acts` as a count of `counted`.

```text
outcome_share      bio-calc/1
  counted     select acts     where covered eq "yes", decision_said eq "stated", decision in K
  part        select counted  where decision in V
  share       share  part of counted                                  → output
before_after       bio-calc/1
  counted     select acts     where covered eq "yes", decision_said eq "stated", decision in K
  before      select counted  where date lt DAY
  before_part select before   where decision in V
  before_share share before_part of before
  after       select counted  where date ge DAY
  after_part  select after    where decision in V
  share       share  after_part of after                              → output
consistency        bio-calc/2
  counted     select acts     where covered eq "yes", decision_said eq "stated", decision in K (without "other")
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
  stated_acts sum    wordings.count
  share       ratio  repeated_acts : stated_acts                      → output
waiver_share       bio-calc/1
  counted     select acts     where covered eq "yes"
  part        select counted  where act eq "waiver"
  share       share  part of counted                                  → output
the others, by a column C, beside all
  counted, part as in outcome_share, within one group of like cases, V every ending but its commonest and "other"
  part_by     group  part     by C             measure count          → read
  all_by      group  counted  by C             measure count          → read
```
