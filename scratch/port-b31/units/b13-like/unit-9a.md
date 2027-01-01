# Unit 9a: the counting, `slice/use-counts` (see common.md)
**Can begin now. Nothing of it is built; `ui/question` is not in it** (that is 9b). It isn't overtaken by `slice/norm-answers` or `slice/determinations`: they state an outcome for one act, and no package counts acts by a policy.

**Contract:** packages/slice/use-counts/contract.ts (21,939 bytes), type-checked. Changed on 29 December: (1) a count names the part of the policy its list asks about and what wasn't looked at, and an act whose outcome is of another part is `not_told` (`d738cc`, `g8fs3a`, item 1114); (2) Bob's item 1109 replaces "once in public": `besideEarlier`, `ToldBefore`, `SharedCounted.before`; (3) only one column of people is told in a count outside the team (`another_told`); (4) a reading that a member agreed to isn't counted (1127).

**Files** (new, packages/slice/use-counts):
- src/counts.ts: `countsAs` (table of the head; `samePart` of found/rule-questions), `countUse` (malformed cases; values in the order of their text, by one comparison without locale; `uneven`). About 120 lines
- src/groups.ts: `groupsOutside` (joins until none of 1 to 9 stands and none is the whole of its kind; the smallest next, ties by text) and `besideEarlier` (its table, line by line). About 150 lines
- src/says.ts: `useSays`, `columnCalled` (the column names are in contracts/like-cases-unit-3.diff). Quotation marks in names and values are treated as `civicsmithSays` of slice/case-facts treats them. About 150 lines
- test/: about 250 lines. CLAUDE.md, package.json, tsconfig files, contract bound to the code.

**Canon:** `9qrh54` (package); `xq8p37`, `g8fs3a`, `d738cc`, `8g2s0y`, `rh116q`, `wg6dga`, `xw0xb7`, `7xt021`, `8ghvb1`, `mc3h9x`, `7tkt9r`, `98nbyw`, `y30j5f`, `2gfktb`.

**Must not touch:** slice/case-facts, found/rule-questions, slice/norm-answers, any page.

**Cases that prove something nothing else does:** the table of `countsAs`, another part among them; a group of 9 joined, and one of 10 told; a joined number from which one of fewer than ten could be worked out joins one more; all acts refused lying in one group: joined; all joined: not given; the same acts in another order give the same; each line of the table "beside what is public" (the same; +10 in two values; +9; all the change in one value; another column); the whole sentence once with a part and once without; `useSays` never has "uneven" or "unlawful". No random or long runs.

**Size:** some 420 lines of code, 250 of tests. **Risk:** low: pure, and nobody uses it yet. The one hard piece is `groupsOutside`: whether a number can be worked out from what is told, by all four numbers and their sum. A reader goes through it by hand.
**Who above is affected:** nobody on main. If test/unmet-types.ts of edge/words asks for this contract's types of codes (`ActCounts`, `CountMalformed`, `notGiven`), add them as between packages.
**Notices closed:** none is open on it.

**For Bob:** nothing. For the coordinator, to state as a ruling: `besideEarlier` refuses more than the ten of 1109 by itself would (a change that lies whole in one value; another column; other values joined), since the case names each act and what came of it. *Tradeoff:* a rightful correction is told in words more often than in numbers. The other way is to go by the ten alone; then a year after three months could tell the race of every person added.
