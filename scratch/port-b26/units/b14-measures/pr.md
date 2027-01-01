# Like cases, unit 4: the measures over what offices did, as recipes over a frozen table of acts

Stacked on `claude/sm-b13-tables` (unit 3, item 1221), which lands first. Item 1231.

**What it does.** `substrate/like-cases` (`s94rp3`), new. Over a table of acts that a member froze it measures how often acts ended in a way, how often like cases ended alike, before and after a day, how often no reason is stated or one is repeated, and how many acts are waivers. It makes the recipe; `createCalculation` runs it and keeps the result; the package holds nothing. Beside a result it tells which acts are counted and which apart, with why, so that the lines add up to all; the groups, wordings or values behind it; and how many of the acts counted were taken back later. For the packages of a case it gives the acts behind a number by a column of people, each with its person (`actsBehind`), and what a figure goes by that decides whether it may leave the team (`whatItTells`). `edge/words` has its words, `app/plane` starts it. No screen shows it before unit 5, and no case before unit 6.

**Rulings** (all with their reasons: `docs/engineering/slices/contracts/like-cases-unit-4.md`)

1. By a column of people, only shares leave the team, and only as `slice/use-counts` has it. How often like cases ended alike isn't given at all where such a column makes them alike, or of one value of it; and a share within one value of it not where an act of that value is of nobody known, as of two applicants alike. *Why:* the case names the acts and how each ended, so from that one share somebody's value could be worked out; and the calculation counts such an act while `slice/use-counts` tells it apart, so the difference would tell it. *Cost:* a case shows unequal treatment by shares of an ending alone. **This is the session's reading of Bob's item 1109 ("only where nobody can be singled out"), for him to overturn.**
2. How often reasons are repeated is told outside only where the acts whose reason is another's too, and the rest, are each none or of ten different people or more; beside another such share of any of the same acts or people only the very same one; and a wording only where it is told by itself. *Why:* of two or three it tells that one's reason is another's, and so do two shares, before and after an act was added. *Cost:* a small office's repeated reasons, and the next year's beside this year's, are told in no number. A reading of items 1109 and 1214, for Bob to overturn.
3. An act on several subjects has no person. *Why:* nobody can say whose value is whose. *Cost:* joint applicants are counted among those of whom it isn't known.
4. A figure over how a duty's occurrences stand never leaves the team, whoever wrote its steps; `whatItTells` follows such a column through every step, a workbook's cells, and the calculations taken in.

**What changed in the contract as it was built**

5. `composeMeasure` is refused as `not_a_session` to a call from which the table's words are kept. *Why:* the period may tell the day of an act, and why a measure can't be asked tells the table's columns. *Cost:* the assistant can't draft a recipe over such a table.
6. An act counts as taken back only by an event that wasn't canceled.
7. The jurisdiction is given at the start, for the zone in which a table's days stand as a calculation's period.
8. Why a measure is refused is a closed list, `MeasureRefusedWhy`, which `edge/words` words.
9. A column stands once in a measure, among those that make cases alike or in `within`. *Why:* one measure is one recipe.
10. An act that the call can't see is in no number of those taken back. *Why:* a number would tell of it. *Cost:* two members may read two numbers.
11. Of an act in whose document somebody found no reason, `actsBehind` says that none is stated, not that it can't be told.

**Must act:** nobody. The contract is new.

**Beside it:** the test worlds can say that a text is kept inside the team (`keptFrom` of `tools/world-analysis`, `keptFromOf` of `tools/world`); and the kind `consistency` is called "How often like cases ended alike", since it never says how evenly an office acts.

**For the canon** (Arch): to `rh116q`, last paragraph: how often reasons are repeated is told by ruling 2 above. That how often like cases ended alike isn't given of one group alone stands there already.

**How it was tested.** Seven cases. By hand-counted tables: each of the six recipes, every line apart, the states of a duty, one recipe for one measure. Over the real packages: a measure asked, calculated and read back; the acts behind a share, with two subjects, a group alone and a merged event; what a calculation goes by, through another one and a member's own steps; and that a kept table tells the assistant nothing, that a hidden one is none, and that a hidden act which took another back is in no number. `pnpm check` of `substrate/like-cases`, `edge/words` and `app/plane` passed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
