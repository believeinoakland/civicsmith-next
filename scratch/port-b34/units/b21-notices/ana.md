**An act is missing: the recipe that an AI proposes from a table through `found/ai-exchange` can't come to a member whole as a proposal.** `b7szx9` says that it comes as one, and item 1330 (1) that its result goes into the recipe proposal of today (`fahg3b`). `proposeToAnalysis` can carry only part of it, and not for every recipe.

**What the job hands over** (`TableRecipe`, the result of `tableRecipe` in `packages/found/ai-jobs/contract.ts`; on branch `claude/sm-b21-jobs`, not on main yet):
- what each column holds, and of every row whether it is kept;
- what is done with the kept rows: grouped by which column, what is taken (sum, count, first, last or list), of which column, sorted by what and in which order;
- what came out, calculated by the program and never by the AI; `null` where the recipe has a fault or can't be carried out;
- **what the program did apart** (`DoneApart`), since no recipe of `found/calc` can say it: `rows_unnamed` (no column has a cell of its own for each row, so the kept rows can't be named), `first_or_last` (the row of the first or last day), `order_by_letters` (an order by a column of words);
- the faults found, as codes, for each column, row and part of the recipe, and what the AI leaves open there in its own words;
- whether the AI, shown what came out, said that it answers the question;
- rows that may be counted twice, such as a kept line "Total", and rows whose number or day is written in a form that the program doesn't read.

**Where today's act falls short** (lines as on main at e2fd948c21):
- `AnalysisProposal` (`contract.ts` of `substrate/analysis-proposals`, 214): `recipe` is a bare `RecipeFor` (`substrate/analysis`, 1521), which has question, period, kind, terms, inputs and steps. There is no place for what was done apart, for faults, for what is left open, for the AI's word on the outcome, or for rows perhaps counted twice or not read.
- So only a recipe with nothing done apart, and with something that came out, can be proposed at all. Even then a member would adopt it without the warnings that belong to it.
- `RecipeFor` also needs a kind and terms. The job gives neither, and nothing says who does.
- `acceptAnalysisProposal` (409) makes a calculation of the steps alone. Of a recipe with something done apart it would come out otherwise than what the program made by it.

**What the widened `proposeToAnalysis`, or a new kind of proposal in it, must do:**
1. Take the recipe with everything listed above, by the table's own columns and rows.
2. Say in plain view what was done apart. Such a recipe is held and shown, but isn't taken up as a calculation unless the calculation comes out the same. If `found/calc` can't say it, the act refuses the taking up and says which part is missing; whether the grammar learns the three is for `found/calc`.
3. Hold no figure as the AI's (`mm1ddk`, `pzpn62`). What came out is worked out again by the program from the table as it stands, and shown so.
4. Leave kind and terms to the member as they take it up, or say by which rule they are filled.
5. Have `openAnalysisProposals` (389) answer the recipe, the table it works on and all the warnings together. A member takes, changes or leaves it.
6. Hold what is left open as the AI's own words (`ANALYSIS_FREE_WORDS`), judged by `slice/answer-check` before it is sent.
7. Go on taking the recipes, types, structures and explanations of today.

**To know for the wiring:** a request for a recipe runs under the part `investigate`, while this job was tried under `extract`. `RecipeAsked` (255) takes several tables, documents, money facts and calculations; the job takes one table and a question.

**Who may see and take it:** as a proposal in analysis today. A member whose own suggestions are on, who may see everything it names and all that its run had read; and, for a run over a project, who sees that project. Never taken up by the assistant.

**It states no breach.** Neither what the AI hands over nor the act says that a rule was broken, and the act has no place for such a statement.

**When:** after the findings of the first internal walk are mended; nothing that is walked needs it. No team is offered the job before the conditions of `3axwg0` are met: the final rules approved, and an AI tested for the job under them. This act is to stand before that offer.
