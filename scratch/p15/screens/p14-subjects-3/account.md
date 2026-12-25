p14-subjects-3: done, on branch claude/p14-subjects-3 (worktree /home/user/wt/p14-subjects-3), committed and pushed, with main of 25 December (d2a5cb99) merged in. No pull request is open: whoever lands it opens one.

DONE
- ui/subjects, three screens with their contract items:
  - `moneyTrail`, /app/money/<trail | figure | entity | project> or /app/money; opens the kinds `money` and `money_set`.
  - `calculation`, /app/calculation/<calculation | trail | table-key | draw-key> or /app/calculation; opens `calculation`.
  - `standard`, /app/standard[/<rule>]; opens `norm`.
- They are led to from Person ("Its money"), from a figure on the Timeline, and from Proceeding (each decision, and "Enter a decision or an order").
- ui/shell: `bigNumber` (`mk-bignum`). ui/interface: the three joined. edge/words: 541 sentences by key (`screen.money|standard|calculation.*`).
- ops.ts takes the moved items from substrate/datasets and substrate/norm-binding.
- Canon: change cpcxyy2nq adds the three `implements` links of xqy2n0 and nothing else (docs/canon-index/population/rulings/fold-431-subjects-3.json); key list regenerated.
- Pages: ui-drawings.md, owed/p14-subjects-3.md, the package's CLAUDE.md (rules 16 to 22).
- Checks: `pnpm check` of the four packages passed; Biome is clean on them. 15 test cases are new. One of them, which runs the form's recipe through found/calc's own engine, found the share recipe wrong; it is mended.
- Pictures from made-up answers, in light alone. I looked at Money trail, Calculation and Standard at both widths; and on a desktop at the form for a figure, a figure's open row, and the list of rules with its form. They showed four faults, mended: cells too full, a sample never read, a column's inner name shown, "no link" said above a link. Not looked at: every other form, the table's page, a spreadsheet's page, the phone width of the forms, and dark. Nothing was tried against the real program.

CONTRACT CHANGES: four new items (three screens, `bigNumber`); no other package uses them but ui/interface. `canon merged --dry-run`: no contract notice.

NOTICES
- To close with the pull request's number (`canon notices-done ... --by "#n"`), raised by this unit's fold and met by it: n0p066v33, nv42rfdrc, nyg4ps1p1.
- `canon notices --below` exits 1: it names 75, the other 72 on packages this unit doesn't change (list in below.txt here). Those on what the screens show: n6a7ev269 (a workbook's comparison; and its usual faults, nsj5sx3s1 of faults-now.md, no longer listed: the page claims no check, and says that nothing remarked on doesn't mean no faults), ndr821k2t (cases alone), nq7rqpe67 (an answer these screens don't ask for).

DECISIONS, each with its tradeoff
1. One address part is a trail, a figure, an entity or a project, told by how its id begins. Against: a new form of id has to be added in one place.
2. Each figure of a trail is asked for by itself, 100 at most, which is said. Against: many requests for a large trail.
3. What can be worked out from a table is a count, a total or a share under one condition (a column, or the days between two). Against: anything more needs a member's own spreadsheet.
4. From a trail a total is asked with no recipe, so analysis composes its own, and refuses across kinds by name.
5. A sample is frozen and drawn by one press, and its list is given to the member to keep. Against: whoever loses it can't see again what was drawn.
6. A figure in a spreadsheet is tied as plain digits only. Against: a range or an "about" figure can't be tied.
7. "Hold this rule" for a law, policy or decision, "Hold this as a standard" for a code alone, since qczjb6 wins over the act's name in pex8b5.
8. A visit rests on the observation just recorded, by its id. `recordVisit` takes "a captured document they authored" and its contract doesn't say that an observation is one: not tried, and to be tried in the first walk. If it isn't one, "Count it for the thing drawn" is refused in words.
9. Figures picked together are compared, and included one by one, as the op takes one.

NOT OFFERED, each in the owed page: drawing from a table's rows; asking the city, a member's hunch, and asking a member who knows budgets; saving a calculation as a file; matching a table's columns to money; accepting a proposal that isn't of a rule.

FLAWS IN OTHER PACKAGES, for whoever lands to raise as notices (I raised none):
- substrate/analysis `recordDraw`: draws from no declared table's rows, which the journey needs (h1g4tx). The most important: the drawing's own example can't be done.
- substrate/analysis `spotCheck`, `recordDraw`: no read of a recorded draw; no list of tables.
- substrate/money `setsOf`: a trail begun outside a project is in no list.
- substrate/norms `inForceAt`, `KnownThrough`: no read of these records.
- found/calc `Step`: its comment doesn't say that a share's part is chosen from the rows that are its whole.

QUESTIONS
- Technical, on hrrzmc (a frozen set is of the record's ids): may a sample be drawn from the rows of a declared table? I recommend yes, in substrate/datasets as it moves, a row named by its table and number. Meanwhile the page says that it can't be done yet.
- None for Bob.

FOR WHOEVER COMES NEXT: shoot.ts and program.ts in this folder draw any screen from made-up answers: `OUT=<folder> SHOTS='[["name","/app/address","words of a button to press"]]' node shoot.ts`.
