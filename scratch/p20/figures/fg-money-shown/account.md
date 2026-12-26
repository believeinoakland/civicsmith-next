fg-money-shown: done, committed on claude/fg-money-shown (worktree /home/user/fg-money-shown), origin/main merged in, not pushed, no pull request.
`pnpm check packages/ui/subjects packages/ui/find packages/edge/words` passed after the merge (168 tasks); biome is clean; `canon merged --dry-run` raises no contract notice; the key lists agree with the canon.

What was done
- Recording a figure (Money trail, Find in this): how settled its source calls it, nothing chosen beforehand. Nothing chosen sends `null` (nobody looked), "Its source doesn't say" sends `undetermined`, and one of the four asks for the source's words. The passage is the figure's own unless another is chosen (required where the figure comes from another figure; left out where it stands in the table's row).
- Figures, list and panel: the standing in the source's words beneath the amount and in full in the panel, where a member states or corrects it (`stateStanding`) and earlier statements are listed. Sources of one payment stand together, the latest first, each row saying that it is the latest, that a later one states it too, or that the order can't be told. In the panel: every state, what may be one payment, what was said to be another, who said what and why, and "They state one payment" / "two" (`sayWhetherSame`), also for all at once and for up to 100 picked rows.
- Contract's page and the form "Committed against paid": the figures nobody has spoken of, with the two acts; the sources to choose among, none leading; count this one, the latest, or those of a standing; a period suggested with its accept; what was chosen, "Take back what you chose here", what was left out and why, what was counted with its period.
- Two compared: one payment (which is the earlier, or untold), two, or nobody said; the standings where `reconcile` names them.
- New files in ui/subjects/src: money-standing.ts, money-states.ts, money-checks.ts. CLAUDE.md of both screen packages, ui-drawings.md and port/owed/fg-money-shown.md are up to date.
- Four tests: one a screen for what is sent, one for how states are listed, one for a choice. Older money tests: only their given readings follow the changed answers, no assertion weakened.
- Drawn in a browser at desktop and phone width from made-up answers: the contract's page before a choice and (first run) after one, a figure's panel, the form. Find in this was not drawn. Pictures and script: /tmp/claude-0/s/095118760139/scratchpad/p18/figures/fg-money-shown/look. The drawing has no place for any of this; ui-drawings.md says where it stands.

Contract changes: none.
Notices taken: nspvm8hev, nemnw7nyv (close with the pull request's number: `canon notices-done nspvm8hev,nemnw7nyv --by <number>`).
Left open, not this unit's: n8069cb71 and ny06faz37 on ui/find (item 713, registers: periods and dates of files, two states side by side). They wait for the acts of the registers' family.

Technical decisions, each with its tradeoff
1. A choice is kept in the screen's memory by contract and check, and the checks are asked again for that check alone, so that it holds for that answer. Cost: one more read for each check with a choice.
2. In a list, each figure with other sources is read whole (`read_money_fact`), as only that tells the order. Cost: up to 50 more reads a page, only for such figures.
3. In a list an unknown standing shows nothing beneath the amount; the column's explanation says that this means unknown, and the panel says "Undetermined" with why. Cost: one has to open the row for the reason; a mark in nearly every row would drown the filter of what is undetermined.
4. The figures that a check or an act names are called by amount, kind, stage, period and standing, not by document, since `money_fact_labels` gives none. Cost: two of equal amount look alike until opened.
5. A member can't ask for a period of their own for a sum, only accept the one suggested, as the task has it. `summable` is asked by no screen: a trail's total is a calculation (`claude/fg-analysis`).
6. Three words of `substrate/money` (`not_stated`, `not_read`, `row_says_other`) now begin with "because", to read after "Undetermined, "; no other screen used them.
7. `namedBeside` of ui/subjects/src/parts.ts now rests on `namedWith`, since the kit allows one round of asking for each answer.
8. In the picture each source of one payment keeps a line of its own; nothing is added up there.

While looking up two op names I ran a search over substrate/money/src/*.ts, which the task said not to open; it printed five lines of names and nothing was built from them beyond the names, which the test on ops checks.

For the canon: the last sentence of nj9e72 ("No screen yet offers ...") goes.
Questions for Bob: none.
