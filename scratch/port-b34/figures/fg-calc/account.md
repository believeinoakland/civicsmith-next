fg-calc: found/calc has the types of item 714, the judgment of which state counts, and combining over a period.
Branch claude/fg-calc, two commits on claude/fg-civil-time (pull request 714, not merged when I began: the landing waits for it). Not pushed. No WAITS.

DONE
- Commit 1 (70a478997), the types and statesCounted: FigureStanding, FigureResolution, PeriodOver, Combining, StateChosen, each closed list with its value (figureStandings, resolutionOrigins, combinings, stateChoices); StateGiven; statesCounted -> StateCounted | StatesWait | FigureInvalid.
- Commit 2: method version bio-calc/2 beside bio-calc/1 (methodVersions); group widened (over, five more measures, GroupMeasure); TableField.role; TraceStep.leftOut (LeftOut, LeftOutCode); refusals sum_periods_overlap and period_unstated; resultKey and the trace go by the recipe's own version. New src/periods.ts and src/states.ts.
- substrate/analysis: GradeFacts.method is the recipe's; composed recipes and workbooks stay in bio-calc/1; fieldsOf and the money table say the period's role. substrate/patterns names bio-calc/1.
- edge/words: words for all of it, a vocabulary calc.standing, and the case checker's two new engine.* words.
- Page: docs/engineering/slices/port/owed/fg-calc.md. canon merged --dry-run raises three notices: slice/case-facts, slice/case-document, tool/case-checker.
- Checked: pnpm check of the four packages passes; biome clean; package-keys current. The direct dependents typecheck (case-checker, case-document, case-facts, case-judging, ui/subjects, money, inquiry, case-drafts, publication). Their tests were not run: left to ci.
- Older version's cases stand unchanged but for one word: recipe.test.ts listed "bio-calc/2" as an unknown method, now "bio-calc/3".

FOR THE COORDINATOR: ONE READING OF THE TASK TO CONFIRM
- The value of methodVersion is still "bio-calc/1", not the newest. slice/case-facts, slice/case-document and tool/case-checker hold [methodVersion] alone, so moving it would make them refuse every existing case until fg-calc-case lands, and those three were outside this unit. Its comment says: the version a new recipe is written in where it needs nothing that only a later one has. A recipe over a period names bio-calc/2 itself.

DECISIONS, each with its tradeoff
- group is widened, no step has a new name: 0fw818's list stays true and the landing waits for no fold. Tradeoff: one step says more.
- A row across an edge or coarser stands in TraceStep.leftOut and not in setAside: its period is known, so it isn't undetermined and isn't in undeterminedRows. It also keeps case-facts and case-document compiling. Tradeoff: analysis's `apart` doesn't count such rows until fg-analysis reads leftOut; the trace has them.
- Undetermined periods, an undecidable week or fiscal year, and ties for last/first use the existing code time_undetermined; an empty or mistyped cell its own. Tradeoff: the trace doesn't say which fact of the jurisdiction lacks.
- A row whose period can't be told makes undetermined every group it may lie in, the count too, as a blank period does in a sum today. Tradeoff: one blank period can void all periods of its group.
- A row wholly outside a period named by two days is no row of the answer and isn't named, as with select. Tradeoff: only the row counts show it.
- An average has a second column, count (resv46). A field name met twice in the answer is refused in bio-calc/2.
- PeriodOver for a fiscal year names the body ("*" for every body's), since civil time needs it.
- The last/first are found by which periods surely come before others, so two overlapping ones tie and, if they differ, are undetermined.
- sum and average keep the other axes' rule; last, first, highest and lowest don't add, so they aren't held to it (differing currencies are refused for highest/lowest).
- statesCounted holds to the choice first: "final" chosen and no final state waits, even where the amounts are equal. Equal means read alike: 1.50 and 1.5, not "1.5 million" and 1,500,000. "Latest" waits where a state out of order says another amount.
- In bio-calc/2 two ways of writing one period (2024-06, 2024-06-01/2024-06-30) count as equal.
- A join keeps one period column, the left table's.

LEFT FOR OTHERS (in the page)
- fg-analysis: show leftOut; compose in bio-calc/2 over periods; keep the week's first day and the fiscal year in EvaluationSettings; the grammar in src/model-uses.ts. "total" composed in bio-calc/1 still finds a dataset's period by the name `period` alone.
- fg-calc-case: the three packages take methodVersions; case-facts drops `role` when it writes a table today, which is harmless for bio-calc/1.

NOTICES: none open on found/calc, patterns or edge/words. On substrate/analysis those of item 714 (n1tmjnj7r on h8fhyy, n22qs9hxv on nszpfm, n2aj3pv7k on dk2vmd, and any others listed after them) were left open for fg-analysis, as told.
FOR THE CANON (words in the page): 0fw818, xkehs3 (a step that may say more is a new version too), and the sentence of nj9e72 now untrue of found/calc.
QUESTIONS FOR BOB: none found; all the above are technical. NAMES: all as given.
