# One place that judges who may be told how a duty stands (item 1297, notice nrjqw7mwz): the design
**Not built.** The way that is right comes to some 1,250 new lines in five packages, over the bound of 900, so the work stopped here as asked. Line counts and times are by judgment, not measured. Nothing but the merge is on claude/br-joint-40.

## What must come out
A row of a table of a duty's acts is told to a reader exactly where that reader's own sight gives the same answer, with nothing listed by hand.
- **The answer** is only what a table says: whether the source was in force (yes, no, not told), the state, that it had ended, that the event lies outside. Not why, nor which version: naming papers for those kept rows for nothing.
- **The reader** is judged by what they see *of what the one who froze it saw*. Whoever sees more is still shown the table, as today: it says how things stood as that member saw the record. If somebody with a sight of everything weren't shown it, `readOf` (datasets, expunged.ts) could take the table for one that went.

## Who calls it
- `standsOn`: `substrate/datasets` alone, twice in occurrence-acts.ts (an occurrence or an event outside; no occurrence) and once in uses.ts. Every other hit of the name in the tree is another function.
- The lists under it have two more users: `ruleStands` (rule-stands.ts, for `substrate/analysis`, which keeps its `on` with a calculation) and recorded changes (`behind` in transitions.ts, kept in `Rests.force` and `Told.on`, read again by `forceSeen`). **So `forceBehind`'s lists can go only once all three ask the new judge.**
- `Rests` of a table (lists of ids) is read by `restsSeen`, `lostOf`, `Outside` and `statedIn` in datasets, and through `countedThrough` by analysis (behind.ts) and app/plane (assisting.ts). An id does four jobs there: who sees it now, who sees it once it is opened, who sees it once it is limited, and whether it still stands or was expunged.

## Way 1: by the readings' projects (`Told`, as a recorded change)
Ask again for each set of projects, up to four told apart, and keep the sets that read the same. The projects needn't come from a list: give the question a sight that notes each project it is asked about.
- For it: no change of `kernel/record`. It also catches what goes by project and not by paper: a calculation stale to some.
- **Against it, and decisive:** it is settled at the freezing.
  1. A public paper that was passed over and is limited afterwards stands for no project then. Whoever doesn't see it reads a doubt, and would still be shown the firm answer. Today's lists name it, for tables and for recorded changes (`forceSeen`). So the lists couldn't go: this would be a second judge beside them.
  2. A table resting on a project's letter stays hidden once the letter is opened, until somebody freezes it again.
  3. `Told` stands beside the ids, so all six readers of `Rests` above learn a second form, in datasets, analysis and app/plane.
- Cost: about 800 lines, up to 16 answers for an act. It takes away only `stands-on.ts`' own lists.

## Way 2: norms' sight checks write down what a read touches
- Against it: the same gates stand in time, money, organisations, norm-binding, contracts, calendar and analysis; each would need them. The contract of norms has 33 bytes left (time's 26, money's 33): **several would have to be split.**
- What was touched is far more than what matters. As a list it would keep rows for nothing, let an expunging of a paper that decided nothing take the table along, and keep members from limiting such a paper (`datasetsResting` counts what a table rests on).

## Way 3, chosen: the one gate beneath them all writes it down, and the answer is asked again without each paper
All those packages ask `kernel/record` whether a document or norm is seen (`heldAndVisible`, by `bundleSeen`), but for a paper's history (`bundleHistory`, the same package) and two places that read the sight's projects themselves (time's `letsIn`, norm-binding's `fullySees`), to be looked at one by one. Its contract has 21,000 bytes free.
1. **`kernel/record`** gives a context that sees as the call does but for papers left out, and that notes each paper asked for. It is known by its sight, so everything beneath takes part without a change. It only ever hides more, never less.
2. **`substrate/obligations` `src/judge.ts`:** takes a question (context in, answer out) and says what the answer takes to be told:
   - ask once and note the papers touched;
   - ask again without each one. Where the answer differs, the paper is needed. New papers that turn up are taken in too;
   - ask without all the rest together. Where that differs, two papers stand in for each other: halve the rest until the pair is found, and say "either";
   - of papers limited now, ask each set of their projects, up to four, so that what holds of several at once is known and not inferred. Past four, all the others must be seen.
3. **What is kept:** ids, as now. "Either" is what a statement in `Rests` says already. "Whoever sees A must see B" needs one new mark, "doesn't see A". A reader of the ids that doesn't know the mark takes it as not seen, so it hides and never shows; but `statedIn` and analysis' `gone` must pass it over, or a table or calculation is taken for one that went.

**Right by construction:** an answer that asked for a set of papers and nothing else is the same for whoever sees the same of them. A paper opened, limited or expunged later is judged by its id, as now.

**What it can't reach**, and keeps by its own id as today: a calculation or a row that is seen by who the reader is and not by a paper; and one that is stale to a project (its marks go by project, not by paper). For the latter the judge also notes the projects asked for by name and, where the answer turns on one, tells the row only to who sees the calculation's own papers and isn't concerned; it needs one read more from analysis. Until that is there, this gap stays open and the notice with it.

**Limits of the promise:** of public papers, two that must *both* be limited later are found by the "all the rest" step, not every set of them.

**Bounded:** the source's part is asked once for each stretch between two days on which it may turn (`turnsFor`), not for each act. An act's own part touches a few papers (event, line, amount, match), so some three to six answers more for each act, in place of `forceBehind`. At 5,000 acts I expect two to three times today's work. That must be measured before it lands; past a set number of answers, all papers touched are named instead: rows kept for nothing, none told wrongly.

**Rows stored already:** same form, no move of data. They go on by the ids they have, gaps included; nobody sees an old table more or less than now. `frozenStands` works the asking out again as before. A new freezing of the same cells rests on other ids, so it is a declaration of its own, seen by its own ids, beside the old one.

**Who sees a new table:** more people where a paper was named for nothing; fewer where one was missed. Told why nowhere, as now.

## Size of way 3
| Part | New | Goes |
|---|---|---|
| kernel/record: the context, contract, cases | 210 | 0 |
| obligations: judge.ts | 180 | 0 |
| `standsOn` by it (asks also as of when) | 90 | 148 (stands-on.ts), 80 (lines.ts `linesPassed`, `areSure`; force.ts `mayReadEnded`) |
| datasets: the mark, as of when, its cases | 150 | 10 |
| `ruleStands` and recorded changes by it; `forceBehind` left with what the answer itself is read in | 170 | 150 |
| analysis: the stale calculation, the mark, cases | 130 | 10 |
| obligations: cases new and changed (32 lines of cases read `on`) | 320 | 60 |
| **Together** | **1,250** | **460** |

No contract is split. Obligations' has 65 bytes: `standsOn`'s own comment is some 1,000 bytes and becomes half.

## In two units, if you want it
1. **About 750 lines:** kernel/record, judge.ts, `standsOn`, datasets. Tables are then right but for a stale calculation. `stands-on.ts`' lists, `linesPassed`, `areSure` and `mayReadEnded` go. `forceBehind` stays for the other two.
2. **About 500:** `ruleStands`, recorded changes, the stale calculation; `forceBehind`'s lists of what was passed over go, and `nrjqw7mwz` closes.

*Tradeoffs to decide:*
- A change of `kernel/record`'s contract makes every package above it run again in `ci`, and its lander's list longer. Way 1 avoids that and leaves the lists.
- `substrate/datasets` stands under "Not ours" in the handoff.
- The first unit doesn't shorten `forceBehind`. Until the second there are two judges: this one for tables, the lists for recorded changes and calculations.
- Leaving it: the lists are whole as far as four readers found, but for the stale calculation; each new rule beneath can open a gap that nobody notices.

**I recommend** landing joint 40 with the lists as they are, and the two units on a branch of their own after it, so that 1295 and joint 39 don't wait for a change in the kernel.
