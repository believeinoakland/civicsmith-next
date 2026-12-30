# Parts 1 to 4 of the action screens are done (30 December 2026); part 5 is left: read this, plan-34.md, body.md
Branch claude/ui-action, pushed, worktree /home/user/ui-action. origin/claude/small-p34-1 (pull request 1284) is merged in, and through it main as of 28b9ee32b. No pull request yet. ids.txt: the six notices to close at the merge.

## No test ran in parts 3 and 4's second half. Never run on this code
- ui/action: every file of test/ (src/text-parts.ts, text-prepare.ts, outgoing.ts, stating.ts, templates.ts, send.ts changed; test/send.test.ts has two new cases at its end). hold and send never ran since part 2.
- ui/matter: test/matter.test.ts (two new cases after the helper `pursuit`, which takes `beside`; two contracts more in "each op is named").
- edge/words (new words in action-screens.ts and screens.ts), ui/projects, ui/home, app/plane.
All of it compiles with tests: ui/action, ui/matter, edge/words, and app/plane. The new cases were read line by line.

## Part 5
1. Merge origin/main in (1284 may be on it by then). Port B's claude/sm-b14-binds changes ui/matter's published-form.ts and rule.ts, and edge/words' screens.ts: this branch touches neither of the first two.
2. DONE (findings.md; its mends d96f1fae9 are read by nobody else). Was: a blind reader of the whole: nobody but the writers has read part 2's 915b9ccde, part 3's 36f14d27f (both read here in part: the letters' files, action-letters, stating and the diff of the second), f63b73c95 (letters) and 2bcc8cfcb (Matter).
3. Draw: ui/action's screens (draw.ts in ui-action/ was written for the old contracts), and Matter with an escalation at `notification`, `legal_tools`, `political_accountability` and `response_evaluation`: new in src/acting.ts. ui-drawings.md then says where Matter differs.
4. The checks once: ui/action, ui/matter, ui/projects, ui/home, ui/interface, edge/words, app/plane; then the pull request with body.md.

## Noted
- n7jtqhner on `beforeStarting` of slice/action-dates (which statement can't go, and why) stands: small, but a contract's change, so left for whoever has that package. Start an action tells the ways on for all alike meanwhile.
- No list tells which actions rest on an earlier determination of an escalation's line, so attaching offers all of the project.
- The notices on packages this branch changes are settled in findings.md: four more in ids.txt; ntky5p503 and n43c6npn9 wait for item 1229's unit (Port B), nebxk0z4n for unit 14b.
- origin/main is 9 commits ahead: merge it before the first run. The reader ran no test; all seven packages typecheck.
