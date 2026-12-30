What goes wrong: no act asks for any of the three kinds of work (`analysis_recipe`, `analysis_table`, `analysis_lint`), so no member can ask for a recipe, a table's types or structure, or an explanation of lint. `askForWork` of `kernel/work` is called for none of them, in this package or above it. Since the assistant takes such work only when a member asks for it and hands it over, its tool `proposeToAnalysis` (given in `app/plane` by claude/sm-b10-analysis-tool) is never used until then.

What it leaves undone: `fahg3b` (the assistant may propose a recipe, a table's types or structure, and explain lint).

What would mend it: an op here that asks for one of the three, in the member's own session, refused with `suggestions_off` where their suggestions are off (`vq7txc`), whose request holds what the assistant is to go by: for a recipe the member's question in their words, under `question`, since the check of what is proposed holds the recipe's question to the words that came with the work; for a table its key, or its document and capture; for lint the workbook and the finding. Then `app/plane` offers that op among the acts an answer may offer (`OFFERED`), and `ui/subjects`, which has the pages of calculations and tables, a button for each.

Its likes: nothing asks either for the work of `substrate/money`, `substrate/time`, `substrate/norm-binding`, `substrate/obligations` and `substrate/organisations`. Whether they are to have such an act wasn't looked into.

How sure: every call of `askForWork` on main was read on 29 December 2026; nothing was run.
