An objective rests on no amount that wasn't found in its source, a closing says what it keeps, and a project leads to its acts beside rules and its calculations

Notices: `nrn8m1a9f` and `n4v5zecds` are met. Of `n3x6ybnyc` this is the project's part of 1-8 alone; 1-8 on Calculations and on a trail is F1's. 1-7, 1-9 and 6-5 were met before, by the reading of the paper.

**What is so now**
- `slice/projects`: an instance's total that counts a figure whose amount, or year or day, wasn't found in the words cited reads `undetermined`. It isn't met by it and isn't left out by it. `InstanceRead.amount.unfound` names those figures, there only where there is one. Objective says it under what the instance comes to. A figure that a sum would leave out by a year or day that its words don't have leaves the instance undetermined too, with no total (`period_undetermined`).
- `slice/projects`: that a project's progress moved on a day is told by an event only to whom that event was known then, whatever it was joined into since (`measurements`). `ProjectsStart` takes `time` for it.
- Closing a project: an owner is told that an action, a plan or a milestone is still open, or that it can't be told. The words say that what the measure of success still lacks is kept, and no more. Closed without a measure, the page says that there was none.
- The project's page lists the acts set beside a rule (rules, office, when it was set there) and what was worked out for it (the question, accepted or not), a page at a time, each leading to its own page. Who takes part in an open project gets the way to set another act.

**Rulings, as decisions of the session**
1. No objective is met by an amount that wasn't found in the words cited for it, and nothing is left out of it by one: it can't be told until the figure is read in rightly. *Tradeoff:* a scan read wrongly holds an objective back though the figure is right.
2. A closing keeps what the measure of success lacked, and says so; that actions, plans or dates are open is told before. *Tradeoff:* which were open then stands in their own histories alone.
3. Lists on a project's page give no outcome of an act beside a rule and no result of a calculation. *Tradeoff:* a press more.
4. Each of the three kinds is told by itself before a closing: one that is open is said though another couldn't be read, and then one sentence says that not all could be looked at. *Tradeoff:* it doesn't say which.

**To an AI**, word for word, at the end of the purpose of `instances_of`: "`unfound` names figures counted whose amount or day wasn't found in the words cited for them: say that the total rests on what members entered."

**Where the code asked for other than the paper**
- The day in a row of an act stands behind "Set beside the rules:", since a bare day would read as the day of the office's act.
- The names of rules are asked for 500 at most, which is all that `names_of_norms` takes: 20 acts may name 1,000. An act whose rules are beyond that is called "An act of an office, beside a rule". One citation that two norms share stands once.
- The link's words are the key `screen.matter.new-title`, which has that text already.
- Old cases: the paper says none becomes untrue. One did: `ui/projects` test/projects.test.ts holds every op against its owner's, so the two new ones stand there too. No other.

**A tradeoff told:** in a calculation, a figure typed to a wrong year outside the days asked for is still left out as any other of that year. An objective no longer does so, but doesn't name the figure. What a project closed before this kept of its progress stays as it was kept.

**Sizes:** `slice/projects` contract 93,095 -> 93,683 bytes. pnpm-lock.yaml: two links, `slice-determinations` and `substrate-analysis`, for `ui/projects`, both types alone; and `substrate-time` goes from the devDependencies of `slice/projects` to its dependencies.

**For the folds**
- Objective, and `s9p9w3`: `packages/slice/projects/src/amounts.ts:85` (`isNotFound`) and the end of `amountJudged`. It does NOT yet count a figure read from an unfound one (F1's line), nor name one that it would leave out by its year: it says that when one of the amounts falls can't be told. An instance that lacks a stage besides reads short, as with any amount that can't be told.
- Project, closing: `packages/ui/projects/src/project-life.ts:210` (`workOpen`) and :402. It does NOT keep what was open, nor say how many or which.
- Project, acts beside a rule: `packages/ui/projects/src/project-beside-rules.ts`. It does NOT say an outcome, that the evidence can't settle one now, or that the act's event was withdrawn; superseded ones aren't listed.
- Project, worked out for it: `packages/ui/projects/src/project-worked.ts`. It does NOT give a result, a doubt or a date, nor list what was worked out from a table without naming the project.
