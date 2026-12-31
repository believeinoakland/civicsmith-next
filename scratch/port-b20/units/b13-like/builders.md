# For the builders of units 9a, 7, 2 and 1
Coordinator's word, 29 December 2026. Read $S/p18/runs/worker.md first, then common.md here, then your unit's page. Skill "building".
- You alone write your branch. Papers come from origin/claude/sm-b13-like as common.md says; the papers' numbers of items: 9a = 1211, 7 = 1212, 2 = 1213, 1 = 1214.
- A blind reader goes through the contracts while you build and writes what it finds to $S/p19/b13-like-read/<unit>.md, and tells you by a message where it changes your work. Look there before you finish the contract's code and before you end. If a finding is right, mend the contract on your branch.
- Tests: the least that prove what nothing else does; the page's list is an upper bound. Pure tables as plain unit tests. Never a random or long run. pnpm once for the file at hand, pnpm check for the changed packages once at the end, not both on the same code.
- Commit in steps and push; left.md in your scratch folder as you go. End with pr.md (first line "# title"; what changed; decisions as rulings with tradeoffs, and which are readings of Bob's items for him to overturn; contract changes and who must act; texts the canon needs; checks; notices closed with proof) and ids.txt.
- Before you end: canon package-keys --check --since origin/main; canon merged --dry-run; pnpm check packages/edge/words where a type of codes is new.
- Last message at most 8 lines.
Numbers by Arch: the split substrate/dataset-forms = item 1220, unit 3 (tables) = item 1221.
