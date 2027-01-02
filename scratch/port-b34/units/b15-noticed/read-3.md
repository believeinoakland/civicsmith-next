# Third reading of claude/sm-b15-noticed

By reading alone: no code changed, no test run. Canon and the diff first, 4811b6f81 most closely, read-2.md last.

**The rule.** Each call reads what the record without the matches hidden from it would tell, once; nothing in it depends on a hidden one. The code keeps it by three things: a state is derived by reading (`asks`), told to those readings alone (`told`), and compared with the last change of that reading by the same sight (`isTheirs` with the set, `metSeen` with `asks`).

| Case | What the code does | Right? |
|---|---|---|
| Seen by all: matched, taken back, matched again | one row to all each time the state differs | yes |
| Seen by some: matched before the day, day passes | they "met"; the others "overdue", due_passed, once | yes |
| Seen by some: taken back before / at / after the day | they alone are told; at the day a row apart by its cause | yes |
| Hidden E over seen F; E taken back / F taken back / both, in either order | who sees E goes by E alone, then by none; who sees F alone goes by F's own acts | yes |
| Limits that can't be told (K), the same acts | K is one more thing a reading is "in"; as above | yes |
| K dated by an event whose day differs by reader | the payment by the whole sight, its day by the reading's own | yes |
| K beside a project, or two K | asked each by its own name in the set | yes |
| The event's day differs by reader | rows apart by `dated`; one state twice at one instant: the second a second later, the smallest reading first | yes |
| The same state by another match or date | nothing recorded | yes |
| Match undated, put off or canceled for some | "undetermined" to those, by their own `putOffBy` | yes |
| Set-off event canceled, then on again | rests on no match, told to all, cause source_changed (`calledOff`) | yes; a row from before the mark may be followed by "matched" where a match stands |
| Exception made, replaced, taken back | seen by every reading; the cause of what follows is the match | yes |
| Source ended, kept open by what met it in time | who sees that stays "met"; the others "discharged", ended | yes |
| Amount not told, then told | rests on no match; then each their own, source_changed | yes |
| Past four projects | no "late" against a match that governs for them; the rest by the first four | as ruled |
| Comes to see E: its document opened | told anew, "met" | yes |
| Comes to see E by joining, or K | the list of those who saw it | yes, see below |
| Stops seeing E, leaving the project | the list of who doesn't see it, whole, since every reading is kept whether anybody has it or not | yes |
| **Stops seeing E: all saw it, and its document is limited afterwards** | "met" goes, "overdue" is told them at the next pass | yes |
| **The same, E having been taken back before that** | "pending, pending", or "overdue, overdue" with two "Noticed" | **NO** (1) |
| Table's binding opened, or its fact gone | those who see it stay "in" K; else the reading without it, which has its rows | yes |
| A matched event's days being worked out anew | nothing recorded | yes |
| A project's reading and a member's | a call in A alone reads as {A}, a member of A and B as {A, B}; each has its rows | yes |

**Findings**
1. RAISED, not mended (the canon joined it to `nggepjmh5`, at `transitionsOf`). The bold row. main kept the second state from them by `isTakenBack`; so here this unit gives up something, for a member newly come above all. Uncommon, tells no false state and names nothing.
2. MENDED in words (docs, pr.md). Changes that a member comes to have by joining, or by K being shown them, may stand before their position in `overdueNoticed`. The reader of it isn't built; its builder is told to begin again from `null` now and then. No fault of this unit: any project joined does the same.
3. For whoever takes up `nggepjmh5`: the status of the event that sets a duty off (`Rests.status`) is hidden and untold just as its day is.

**The accepted cost of X** (whoever comes to see it goes by what those who saw it were told): right. A change is told to a reading and not to a person; the alternative is a list for each member, or a second telling to those who had the first. They see X by then, so nothing hidden shows. Its one consequence is 2.

**Patch after patch?** Yes, in this: the first reader's finding, the second's and mine have one cause. Whether a change is one is judged as it is recorded, by who sees what then; whether it is seen is judged at the read. 4811b6f81 closed that for K by making it a reading, which is the general way and no patch. What is left is sight that narrows. The one rule that closes it, not built:

> A recorded change is told to a call where it is told to its reading, the call sees what it rests on, and it says another state or ground than the last one before it of which the same is so.

| Rows (E seen by all, limited to A after the last) | In A | Not in A, now | Not in A, by the rule |
|---|---|---|---|
| pending, met E, pending | all three | pending, pending | pending |
| overdue, late E, overdue | all three | overdue, overdue | overdue |
| pending, met E, overdue | all three | pending, overdue | the same |
| pending, met E, met F | (the last isn't recorded) | pending; "met" F at the next pass | the same |
| discharged (ended), then discharged (canceled) | both | both | both: another ground |

It stands in `transitionSight` alone; `changeLimits` has to follow it (only those who see one between). It replaces no code of this branch. A change resting on the match before it (`isTakenBack` for all) is not the way: once a letter is expunged it takes the change from everybody and tells the lapse anew.

**4811b6f81:** read whole, right. `Reader.set` is needed, since a sight of projects can't say "in K"; the bogus project in `withSight` lets nobody see anything; `limitsTold` never lets a key out as a project; `isLast` and the derivation ask by one sight, so no row at every pass.
