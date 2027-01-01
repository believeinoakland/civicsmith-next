A figure read from one that wasn't found is told so and settles nothing of an office, a choice between sources says which weren't found, and what was worked out is listed

Notices: `nvfsxd2z9` (first report) and `nc19ynjy1` are met. `n3x6ybnyc` 1-8 is met with F2's part on the project's page; its 1-7 and 1-9 were met before. The second report of `nvfsxd2z9` (Find) is not here.

**What is so now**
- `substrate/money`: a figure read from another has `beneath`, in the fact, its label and its state: what was found of the figure it rests on in the end, however many steps down. Worked out at each read, never kept. It has no `inText` of its own, as before.
- The pages (`ui/subjects`, `ui/document`) say of such a figure that the one beneath wasn't found, and a result that counts one says that it rests on what members entered.
- Nothing is settled of an office by one: `substrate/obligations` tells a duty by such an amount, or such a limit, `undetermined` (`amount_unsettled`), and a payment whose day rests so neither late nor in time (`due_day_not_found`). Beside a duty's term (`setAgainst`) an amount that wasn't found, its own or the one beneath, compares as `undetermined`, and a payment isn't left out by a day that wasn't. `slice/contradiction-acts` pairs no such amount. An objective of `slice/projects` isn't met by one, nor is anything left out by it. `substrate/analysis` did this already and now goes by the same field.
- `figures_wait` names of each figure what wasn't found, its own (`not_in_text`) or beneath (`not_in_text_beneath`), and the choice shows it beside that figure alone. Choosing one is still taken; the result says it.
- `calculationsOf` takes a project, an input, several inputs, or neither for every one, and answers the newest first. Calculation lists everything worked out that the member can see; on a trail it lists what was worked out from any of its figures.
- A total worked out from a trail is made in the trail's project.

**Rulings, as decisions of the session**
1. Of a figure read from another it is said that the one beneath wasn't found, never that this one wasn't. What it would settle of an office isn't settled, its amount and its day each by itself. *Tradeoff:* a second sentence beside the first, and a right figure read from a wrong one settles nothing.
2. Calculations are listed the newest first, wherever they are listed. *Tradeoff:* short lists elsewhere turn round too: those of `ui/matter` (a project's, at two places) now hold the newest in place of the oldest.
3. A total worked out from a project's trail is that project's, for whoever takes part in it; one who was read to take no part in it makes it in no project, as today. *Tradeoff:* from a hidden project's trail it is seen by nobody outside, who may see every figure in it.
4. A list over several inputs takes an empty list as malformed, and never as "every one". *Tradeoff:* none seen.

**To an AI**, word for word. In the purposes of the three reads of `substrate/money` that explain `inText`: "`beneath` says the same of the figure that one was read from in the end: say it of that figure, never of this one." In `instances_of`: "`unfound` names figures counted whose amount or day wasn't found in the words cited for them, or for the figure one was read from: say that the total rests on what members entered." In `calculations_of`: "List calculations, the newest first: those a project focuses on, those that use an input, or every one."

**Where the code asked for other than the paper**
- The code `amount` isn't one of `RefusedPart`; `part` takes `keyof FigureInText` as well. Its word stands in the list already. No contract type is added.
- What a trail's figures came to is a reading of its own on the page (`overFigures`), since it can be asked only once the trail is read.
- `isNotFound` of `slice/projects` takes `beneath`, in place of `isUnfound`, since F2 had split it; so a figure that a sum leaves out by a year not found beneath makes the instance undetermined too.
- The contract of `ui/subjects` says in its words which lists Calculation has.
- `packages/slice/projects/test/workers/event-joined.cases.ts` was made in two branches under one name; the joint has since put the second into `measured-joined.cases.ts`.
- `setAgainst` of `substrate/obligations` was named in no list of what settles something by a figure. It went by nothing that was or wasn't found, a figure's own included; its reader mended both. Only an AI's tool asks it.

**Old cases changed**, all by the order of the list: `substrate/analysis` test/workers/calculations.cases.ts (by focus; a page at a time, renamed "the newest first") and fence.cases.ts (a page's position). No other was found to be untrue.

**Joined in:** claude/sm-b28-projects and claude/sm-b28-went, whole. pnpm-lock.yaml has their links alone.

**Sizes:** money 99,841 bytes, analysis 99,994 -> 99,630 (17 refusals written out three times have one name, `ComputeRefused`, not exported), slice/projects 93,735.

**For the folds**
- `s9p9w3`, a figure read from another: `packages/substrate/money/src/facts.ts` (`foundOf`), `packages/ui/subjects/src/money-page.ts` (`amountDoubt`, `yearDoubt`, `countedDoubt`). It does NOT say so on a case's page, in a tension set by hand, or in an export (the three notices in left-f1.md), nor does Find. A chain of more than 32 figures, each read from the next, isn't followed to its end, and nothing is then said of it. That it can't be told of the one beneath is said nowhere. `countedDoubt` counts amounts alone, as before, and no year.
- `s9p9w3`, what settles nothing: `packages/substrate/obligations/src/condition-read.ts` (`liesTo`), `src/occurrences.ts` (`factDate`), `src/money.ts` (`comparison`, `isOut`), `packages/slice/contradiction-acts/src/consumer.ts` (`alikeOf`), `packages/slice/projects/src/amounts.ts` (`isNotFound`). `alikeOf` does NOT unpair what was paired before until the fact is read again, and goes by the amount alone: two amounts whose periods would be apart, but that one was entered to a year its words don't have, are still paired.
- `dk2vmd`, the choice: `packages/substrate/analysis/src/states.ts` (`lacking`), `packages/ui/subjects/src/calculation-figures.ts` (`differing`). It does NOT refuse the choice of a figure that wasn't found, nor put one last. Of a table or a cited figure nothing is said.
- Calculation, the lists: `packages/substrate/analysis/src/calculations.ts` (`calculationsOfRun`), `packages/ui/subjects/src/calculation.ts` (`overThis`, `ofTrail`). They do NOT tell how many there are, nor that one is withheld. A total worked out from a table still names no project.
