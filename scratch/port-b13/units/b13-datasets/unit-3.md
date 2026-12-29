# Unit 3: the tables, `substrate/datasets` (see p19/b13-like/common.md; builders.md binds)
**Waits for** units 1 and 2 to be read (branches claude/sm-b13-office-acts, claude/sm-b13-condition) and for the key of `substrate/dataset-forms` (below). The cut is built on claude/sm-b13-datasets; go on there, after taking main in once 1 and 2 are on it.

**Contract:** `git apply docs/engineering/slices/contracts/like-cases-unit-3.diff` on the branch (contract, package.json and tsconfig of datasets and dataset-forms, and `localitiesFor` of people). Bytes: datasets 77,528 to 82,979 (some 700 more once bound), dataset-forms 13,657 to 21,811, people 39,004 to 39,647. Type-checked against the contracts of units 1 and 2 as at f6e48a05b5 and cfd6cb1907: the compiler then names only `frozen`, missing where src/datasets.ts:684 makes a `Table`. **It doesn't name** `freezeUses`' new arguments (parsed from `unknown`), `powers` of `heldUses` (optional), `ofPeople` (optional), nor the wider sight of `TableUnknown`: forget none. Rulings: contracts/like-cases-units-3-4.md, unit 3, 1 to 25; 19 to 25 are new. `declare const` becomes the bound item.

**Files, substrate/datasets:**
- src/uses.ts (199 lines) becomes two: src/acts-table.ts, what both freezings share (the columns, `rowOf`, the key, `repeated`, the insert, today's lines from the header on), some 220 lines; and src/uses.ts, `freezeUses` with `powers`, `classBy`, `unlinked`, some 150
- new src/occurrence-acts.ts: `freezeOccurrences`. Waits first (`occurrencesFor`, `occurrenceAt` for the events of no occurrence), then everything else in the turn that writes; `eventsConcerning` for every event of the kind; the table of `covered` as one pure function; what stands beside, once each. Some 200
- new src/class-of.ts: the class by kind, `sectorsFor`, `localitiesFor` on the day, or a declared table's column by `Resolves`; a "no" to `ofPeople` isn't taken where a subject is a person. Some 130
- new src/relationship.ts: `linesConcerning`, on the day; uncertain days; never a declared tie. Some 80
- src/said-of-acts, within acts-table.ts: `saidOfActs` by event **and office** (`ActHeld`), an occurrence with `startedBy` from `Occurrence.trigger`; own words before reported; two offices only where the same. Some 70
- src/stated.ts: what each new cell rests on (statement and none-stated documents, lines, facts, class table, the source's force, match, evidence, amounts), and each act told beside; a power asked for. Some 90
- src/frozen-stands.ts: the same asking again, cells compared, nothing written. Some 60
- src/tables.ts, src/datasets.ts (`frozen`, held as JSON with the declaration; kept inside the team by the places of its reasons and class, judged at each read by `keptFrom` as other tables), src/offered.ts (`actsOfTable`), src/declare.ts, src/start.ts, src/state.ts (four handles), src/refusals.ts, src/model-uses.ts, src/resting.ts, src/expunged.ts, src/removed.ts, src/readings.ts: some 170
- the words "frozen table of uses" in comments of nine files

**substrate/people:** src/listed.ts or people.ts, `localitiesFor`, some 25. **substrate/analysis:** no contract; its comments and test/workers/resting.cases.ts (new arguments); a test world gives `startDatasets` four handles more (test/workers/support.ts). slice/question-reading test/workers/strength.cases.ts:509 (Port B's or not, new arguments alone).
**edge/words,** own lines: codes `class_refused`, `duty_without_acts`, `occurrences_unread`; `CellWhy`'s `none_stated`, `not_settled`, `not_owed`; the columns; the words of `covered` (yes, no, not_told, ended) and of `reason_said`, `decision_said`; `not_looked_for` no longer "because Civicsmith does not look for it yet" (src/words/codes/substrate-analysis.ts:73). test/read.ts and unmet-types.ts.
**app/plane** src/compose.ts:1669: `officeActs`, `entities`, `organisations`, `people` to `startDatasets`; all four are started before it. `standsOutside` (:2804) also over lines, person facts and statements.

**Must not touch:** substrate/office-acts, obligations, obligation-forms, time (94,425), organisations; slice/case-*, ui/subjects, ui/case, slice/policy-use, slice/use-counts.

**Canon:** `2pb6vf`, `4x1he7`, `af60xm`, `xp48ts`, `0qkhff`, `mc3h9x`, `b0fwqj`, `7xt021`, `1q03pn`, `7cyfr6`, `ygwm1a`, `s0qr67`, `8ghvb1`, `p80hn5`, `5cajqx`, `xpbt1b`, `9rdt90`, `4ahvgz`. By `af60xm` acts outside or not covered are counted apart; that one whose source ended is too rests on item 1141, which Arch may add there.

**Cases that prove something nothing else does (upper bound, some 14):**
1. the table of `covered`, a line each, and several powers (pure)
2. own words and reported: `stated` with the own alone, `reported` with the other's; a decision that two statements give otherwise
3. an event under powers of two offices: the same word fills the cell, two words leave it `not_settled`; one office asked, its own word
4. each column once full and once empty with its `why`, in one table of uses
5. a duty's table: met, overdue, freed by an exception, source ended, source not in force, amount not held: six rows, six readings; outside, canceled and undated beside, one event that is all three counted once
6. class by a declared table: joined by an identifier, "not stated", two rows that differ; `ofPeople: false` over a person refused, or taken as `true` (say which in `ClassRefused`'s facts)
7. relationship: a line held that day, none held, days uncertain; a declared tie told to nobody
8. sight: a reason's document limited to a project hides the table from others; so does an act told only beside; a power asked for and not seen is refused
9. a reason in a text kept inside the team keeps the table whole
10. a document that alone gave a reason expunged: the table goes, and `tablesRemoved` tells it
11. a document that goes while `occurrencesFor` is waited for: nothing of it is written
12. `frozenStands`: same, differ after a reason is found, untold after the duty is withdrawn
13. `actsOfTable`: the events in the rows' order; refused of a declared table
14. a duty that no event sets running refused; 5,001 refused

**Size:** some 1,000 lines of code, 550 of tests. **Risk:** high in two places. Sight: a cell that rests on something not listed shows a hidden document, or that something is held; one reader for src/stated.ts alone. And the wait in `freezeOccurrences`. The rest is plain. May go in two steps on one branch: uses first, then a duty's acts.

**Who above is affected:** edge/words, app/plane, tests of substrate/analysis. slice/policy-use and slice/use-counts call `actsOfTable`, new: `columnCalled` of use-counts must know `decision_said` and `reason_said` only if they are shown, since `actsOfTable` leaves them out. No screen freezes uses today. **Unit 4's contract has to be brought in line first** (`ended`, `reported`; the page says how); it is on paper alone.

**Notices:**
- n33c4cax9 (`freezeUses`, flaw): **closed only in part by this unit.** Its columns are filled; it asks for the recipe and the screens too (units 4 and 5). Close it with a new notice for what is left, or leave it open and say so: the coordinator's to choose. like-cases.md says that unit 3 closes it, which is too much
- nr12shgm7 (`2pb6vf`): closed. Proof: `freezeOccurrences`, never both in one, the four numbers beside
- nwz9d3t5s (`4x1he7`): closed. The code gives the grade so already; proof is a case that a reason, a class and a line don't move it (within case 4)
- open besides: nsn5pjyer (`vkn739`, datasets): only the entry's title and what a published case does changed, nothing here; it can be closed with the cut, once its title is rewritten at the sites

**For Arch, through the coordinator:** the entry of `substrate/dataset-forms`, in cut.md, before the branch can merge. **For Bob:** nothing.
