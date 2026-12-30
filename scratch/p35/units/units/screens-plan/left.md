# The plan screen: for part 2 (part 1 written, 30 December 2026)
Worktree /home/user/ui-plans, branch claude/ui-plans, pushed; stands on origin/claude/ui-action d13563eaa and origin/main. No test was run.

## What part 2 does, and where
- `plan.ts` `shown`: suggestions after `optionsShown`/`legalShown`; scenarios before `startedShown`; the marks of the plan (`plan.marks`: phase_opened, next_routes), rhythm, reviews, comments, reports after `lineOfTime`.
- Scenarios: `lay_out_scenario`, `set_scenario_aside`, `judge_checkpoint`, `take_up_item` {scenario, phase}. A layout the caller sees in part gives `null`/short parts back.
- Suggestions: `ask_for_options`, `option_proposals`, `adopt_option`, `set_option_proposal_aside`; also without an AI (a colleague's). Words there: `screen.plan.suggested*`. "Suggested for a <kind> project": `kindsOfWork`.
- `change_plan` {rhythm}, `record_review` (opens with `plan_history` after `historyAt`), `comment_on_plan`, `save_report`, `plan_notes`, `take_up_item` {reviews}.
- `expunge_from_plan`, `expunge_option_proposal` (removing.ts has the grounds); "Help me write this"; `askAsked` for the plan's open work.
- To use: `mayAct`, `changing`, `worded`, `reasonOf`, `turning`, `oneOf`, `someWithheld`, `todayAt` (plan-parts.ts); `scenarioNamed`, `phaseNamed` in plan-going.ts are to be exported.
- Words go to packages/edge/words/src/words/plan-screens.ts. Lock file: edited by hand, then `pnpm install --frozen-lockfile`.
- Fixtures: test/plan-given.ts (typed), test/plan.test.ts (two cases, type-checked, NEVER RUN: part 2 changes their code).

## Pictures
`STATE=plan|list|listnone|question|closed|paused|withheld|none PRESS="word;word" PICK=1 TAG=-x node draw.ts` here: shots/. drawing-*.png is the design's.

## Runs at landing (none done)
After Port B's and ui-action's own list. `once` first, then the package's one `pnpm check`:
| ui/matter | test/plan, test/matter (the ops' names) |
| ui/projects | test/projects (the ops' names), test/project (a new reading, `plans`) |
| edge/words, ui/interface, app/plane | - |
ui/shell didn't change.

## For the canon
`mfsxfm` is to be said to be implemented by ui/matter (fold), then `canon package-keys packages/ui/matter`. The key list has no `mfsxfm` until then.

## Notices open on the packages changed (item 440), to be read before landing
In ui-action's ids.txt already: n0b0rxd7m, nrt61pq9r, nmc8rysr5 (ui/matter). Not taken by this unit: ntky5p503 (e7r034, the list of what was set aside: a page of Port B's design), n43c6npn9 (12mkqr) on ui/projects; nebxk0z4n (sentences of case and publish) on edge/words; nn913fa1k (UNASKED) on app/plane. More stand on items used of other packages: `canon notices --below ui/matter,ui/projects,ui/interface,edge/words,app/plane`. No ids.txt: no notice was met by this unit.
