# Like cases and what a government is held to: tables of what offices did, how to measure them, and which bodies an office is part of

Units 3, 4 and 8a, with small repairs, of [like cases](docs/engineering/slices/port/owed/like-cases.md) and [held to](docs/engineering/slices/port/owed/held-to.md) (items 1221, 1230, 1231 and 1238; Bob's item 954). Both lie low in the tiers, so they land together and the suites above run once. Each contract was read blind on paper before its code, each unit's code by somebody other than its writer, and the readers' own mends by somebody else again.

# Unit 3 (item 1221): the tables of acts

Unit 3 of like cases, on units 1, 2, 7, 9a and the cut of item 1220 (pull request 1253).

**What a member gets.** A frozen table of an office's uses of its powers now says of each act the reason, the decision, the class of whom it concerned and the relationship, each with whether the words are the office's own or reported. A second table holds the acts that one duty covers, with how the duty stood to each. Both tell beside their rows what is no row: canceled, undated, outside the duty's limits, linked to no power. A table can be asked whether it would read otherwise now.

**What changed**
- `substrate/datasets`: `freezeUses` takes powers and a class; new: `freezeOccurrences`, `frozenStands`, `actsOfTable`, `Table.frozen`, `subject_class_refused`, `duty_without_acts`, `occurrences_unread`.
- `substrate/dataset-forms`: the columns of such a table and what each means. `substrate/people`: `localitiesFor`. `substrate/obligations`: `standsOn` answers how the source stood on those days too (`sourceInForce`), and of an event that sets nothing running what tells that, the day it would have been due among it.
- `edge/words`: the words of the new codes. `app/plane`: the four handles. `tools/world-analysis` starts `substrate/office-acts` too.

**Decided, as rulings** (docs/engineering/slices/contracts/like-cases-units-3-4.md, unit 3, 1 to 39). Those made while it was built:
- 26: what a table was asked for is part of its key. Else two duties whose acts read alike were one table.
- 27: a class table declared in a project alone gives a class only to a table frozen there. *Tradeoff:* the member freezes there.
- 28: the refusal is `subject_class_refused`, since `class_refused` is what `kernel/ops` answers a caller.
- 29: every locality held for the day is told. *Tradeoff:* groups by locality are finer than by town.
- 31: a table is hidden from whoever can't see that an act names the one whose act sets the duty running. *Tradeoff:* where no participant states it, all that the member saw of the event must be seen, so a table may be hidden from somebody who could have been told the act by another document.
- 32: what a state stands by is asked in the turn that answers it, and the table is worked out anew where any of it went before the last wait was over, three times at the most, then refused.
- 33: an act from after the duty was withdrawn is in no number.
- 34: a table whose state a calculation or a table's money fact gave goes with that, and that one's package tells it.
- 36: how a source stood on an act's day is told by `standsOn` of `substrate/obligations`, once for each act. Else a power's uses were counted anew for each day, and all that sets a duty running gone through for each act that it asked nothing of.
- 37: the events of the days asked are read in parts, up to the 5,000 that one table takes. *Tradeoff:* where one day alone has 500 and more follow, or over 500 acts have no known day, the table is refused.
- 38: an act is unlinked by the days of its own zone, as a use is asked for by them.
- 39: an office that was corrected to another is that one, for a relationship and for what nobody linked.
- 35: a decision read in a text kept inside the team keeps the table whole.

All are the session's, on technical questions; none is in Bob's words.

**Contract changes and who must act:** docs/engineering/slices/port/owed/b13-tables.md. Nobody: whoever must follow does so here.

**Canon:** no text is asked for.

**Notices closed,** with proof (acts.cases.ts and sets.cases.ts of `substrate/datasets`)
- `n33c4cax9`: the columns are filled ("a reason and a decision are the office's own before a reported one ..."). What is left, the recipes and the screens (units 4 and 5), is notice `nk11dd1v5`.
- `nr12shgm7` (`2pb6vf`): "a duty's table has every dated act with how the duty stood to it, and tells the others beside, each once"; the same act is never in both kinds of column (`columnsOf`).
- `nwz9d3t5s` (`4x1he7`): the grades with and without a reason, a class and a decision are held equal in the first case named.
- The notice that 1253 raises on `substrate/datasets` (`Occurrences`, `occurrenceAt`, `heldUses`, `standsOn`): taken in here.

**Checks:** after the second reader's mends, on main with 1248 and 1250, `pnpm check` of `substrate/obligations` and `substrate/datasets` passed. Before the first reader's mends, `pnpm check` of `substrate/analysis` and `substrate/people` and the plane's own cases passed; `edge/words`' `bound.test.ts` after its one mend, and `slice/question-reading`'s `strength.test.ts`. What rests on the later mends runs in ci. `canon package-keys --check` and `canon merged --dry-run` name nothing of this unit.

# Unit 8a (item 1230): which bodies an office is part of

Unit 8a of [what a government is held to](docs/engineering/slices/port/owed/held-to.md), item 1230. A policy holds for the whole of the body that issued it, its departments included (`nyrt0k`, item 957). For that somebody has to answer whether an office was part of a body on the day of an act, and to say so only where the record shows it (`bze10j`). This gives the answer, in one place. **Nothing that `binds` answers moves**, and no package of the main chain changes: unit 8b takes it up.

- `substrate/norm-binding`: `bodiesAbove` walks the lines `part_of` from a body upward, at any remove, and says of each body above whether the office is part of it that day, or that this isn't known, with the lines that show it. With no day it tells every line on every way, for 8b, which asks of each whether it counts. The lines come through `partsOf`, since this package never imports `substrate/organisations`.
- `substrate/time`: `ownDaysOf`, the one day on which each document was made or given out, by the dates that `statedOrder` goes by. The contract is 99,995 bytes, with what #1264 added.
- `app/plane` gives `partsOf`: the standing lines of every office that is one body with the one asked about, page by page, each with the own day of its document. `compose` hands out `bindings`, for the case below.
- `tools/world-norms`: a test's world without lines says none.

### Decided

1. **An office is part of a body on a day where a line's own days hold it, or where the record shows it on that day, or both before and after with no end or beginning between.** Anything else isn't known, but where the day lies outside every line's days: then it is no part. *Why:* another team may hold the end, or the office may have left and come back (`bze10j`). *Cost:* a line without an end needs one later document with a date of its own.
2. **A line that ended before a day and one that begins after it don't show the time between.** *Cost:* none; the office had left.
3. **A document whose day may lie outside the line's own days shows the line on neither side,** such as an ordinance that founds an office from next year.
4. **Of a day known only as a month, a year or roughly, any day it may be is taken against.** A bound marked as about or uncertain, and one that is an event without a day, may be any day. An instant without a zone may be the day before or after. *Cost:* a line "from 2015" tells nothing of a day in 2015, though an organisation's page lists it as held then.
5. **A document that gives two days of its making, or one not known to the day, has no own day.** *Cost:* another document is needed. A list "as of 1 July" that doesn't say when it was issued has none either.
6. **A document's day is known only where a member had it drawn out** (`f49wsh`).
7. **Lines recorded of an office before it was corrected count for the one read in its place,** and a line between two that are one body is none.
8. **A step that isn't known leaves the whole way so, one that doesn't hold ends it, and a body reached for certain by any way is reached.** "On every way" is what the office reaches that leads to the body, not a list of ways, which grows with each fork.
9. **Every line that shows a step is named, not the first alone,** so that 8b can leave one out that doesn't count.
10. **What went is told of the lines at a body of whatever kind,** since `substrate/organisations` tells no closer. *Cost:* a note may be of a line that is no `part_of`.

These are the sessions' readings of items 957, 961 and 991, for Bob to overturn.

### The contract

As drawn and read blind on 29 December 2026; the code found nothing in it to mend. Nobody must act: the new items have no user yet, and three comments of `substrate/time` are shorter and promise the same, set anew after #1264. The diff of 8b, brought along with the page, still applies on top.

### Tested

The table of days, 39 rows as one pure function (`test/part-on.test.ts`). In workerd: two removes with one unknown, one ended, two ways, no day; a circle and a corrected office; a line that the call may not see; what a document's own day is. Each package's type check. In the whole program (`app/plane`): a member records an office as part of a city by two dated lists, one of them of an office since corrected to it, and a statement; between the lists it is part of the city, after them that isn't known. Reading past the first thousand lines of an office is not run.

### Notices

Closes `nzqfbvj6c` (`bze10j`). Those on what `binds` answers wait for 8b.

# Unit 4 (item 1231): the measures over a table of acts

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

# Reads for the count in a project, corrected offices, and who sees a request to the registers (item 1238)

**`slice/norm-answers`, for `slice/policy-use` (unit 9b; contract `held-to/policy-use.diff`).** Two reads, with no caller yet:

- `actsHere` tells of events, each in a project, whether the act counts there, on which days, and whether it is off, by the papers that count in that project alone. It is `actHeld`, the working that an outcome goes by, so no count can put an act on another day than its outcome does. An act that doesn't count is told exactly as an event that nobody holds: that it is held elsewhere shows in nothing.
- `documentsCount` tells of lists of documents whether every one counts in a project; of a list of none it says yes, as a thing that rests on no paper is held back by none.
- Both apply no sight and say so. One case proves both, with papers limited to another project that would date the act, add a day and cancel it: they move that project's answer, and nothing in this one.

**`slice/determinations`, for the same (by the same diff).** `determinationsOfActs` tells of acts, each with a project, an office, a norm and its portion, which determinations made in that project name all four and had their place taken by none since, in the order they were made, and how each stands. Events and offices are compared as they read today, so two that were found to be one are one act. A determination of the same act in another project is not given, and nothing tells that there is one. One on a finding not yet known to be published has no standing, as in `determinationsOnFindings`, by the same code. It applies no sight and says so. One case proves it, with a determination of the same act in another project.

**A corrected office's lines (notice `n7mj7fdjj`).** Which list reads a rule goes by the bodies that the office is part of. The lines recorded of an office that was later corrected to another now count for the one it really is, and a line to a corrected body leads on from the one that body really is. Before, such a rule could find no list, and no outcome was stated though the record would give one; nothing false was stated. A line between two offices that are one says nothing and is passed over. Two offices found to be one may each have a line to the same body, one of them with no known beginning: with no end recorded, neither says anything against the other, where before the unknown one would have taken the list away. The bound of 1,000 lines stays, now for each office read alike: no body has so many.

**Item 1238: what is sought in the registers for a project is its members' to do (notice `nkfkzqmad`).** Entry `72p2gr` keeps "a search of the public registers" to its asker, and says that the members who have joined the project a request concerns see it. `askForRegisters` asks for three things: a search in the member's own words, which rows may be about the team's people, and what a project might watch. Only the first is a search, and the contract of `slice/register-imports` already keeps that one alone to its asker. So a request for matches or for what to watch, made for a project, is shared with those of its members who may see it, and the first who takes it has it; one for matches without a project stays in its asker's queue alone, and is told, as the entry has it, on the page of what it is about. What a member of the project is told: who asked, that it is for something in the registers, and the project; no words, since only a search has any. Nobody meets this yet, since the assisted part of the registers still waits (`REGISTERS_WAIT`).

**What the registers page says of addresses (notice `nnetba80e`, with `n05fth6ej`).** It said that a street address or telephone number is never published. Since item 1218 one may be, in the copy of a public document that prints it. It now says what holds: bringing a register in leaves them out, and a private note, shared with a project or not, is never published. Of a case's own words it says nothing, since no check holds them all to `vkn739` yet (flaw `nhr7t5crd`).

Ran, the reader's changes included: `slice/determinations`, `slice/norm-answers` and `edge/words` whole, `app/plane` test/tools.test.ts; all passed.

# slice/plan-replies, its tests alone

Each call of a case first stores what was written before it, as in `slice/plans` and `slice/escalation`: the first run of ci ended a case of 57 seconds, since the platform allows one storage operation thirty.

# For the canon: rh116q

Its last paragraph takes this clause (asked of Arch): how often reasons are repeated is told outside only where the acts whose reason is another's too, and the rest, are each none or of ten different people or more; and beside another such share of any of the same acts or people, only the very same one.

It and what stands there already rest on two rulings, readings of Bob's item 1109 and not his words, for him to overturn; both publish less, not more:

- Ruling 11. **By a column of people, only shares leave the team, and only as `slice/use-counts` has it.** How often like cases ended alike, where such a column makes them alike, or that is only of those with one value of it, isn't given at all: the case names the acts and how each ended, so somebody's value could be worked out from that one share. A share within one value of such a column isn't given where an act with that value is of nobody known, as of two applicants who are alike: the calculation counts it and `slice/use-counts` tells it apart, so the difference would tell their value. Nor is what is counted apart in such a share, or the calculation's steps: those are numbers of that group which nobody judged. A reading of item [1109](docs/harvest/rulings/1109.md), "only where nobody can be singled out", for Bob to overturn. Nor is a measure given by two such columns, or within a value of one and told by another column, or by a member's own recipe over one. *Tradeoff:* a case shows unequal treatment by shares of an ending alone.

- Ruling 15. **How often reasons are repeated is given outside only where the acts whose reason is another's too, and the rest, are each none or of ten different people or more; beside another such share of any of the same acts or people only the very same one; and a wording only where it is told by itself.** *Why:* the share of two or three tells that one's reason is another's, and so do two shares, before and after one act was added; and a reason may name somebody's race (`ew2jnz`, `wg6dga`). A wording told with others, as "fewer than ten people", may itself say whose it is. A reading of item [1109](docs/harvest/rulings/1109.md) and of [1214](docs/harvest/rulings/1214.md), for Bob to overturn. *Tradeoff:* a small office's repeated reasons, and the next year's beside this year's, are told outside in no number.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
