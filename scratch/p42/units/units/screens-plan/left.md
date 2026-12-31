# The plan screen: parts 1 and 2 written (30 December 2026)
Worktree /home/user/ui-plans, branch claude/ui-plans, pushed; stands on origin/claude/ui-action d13563eaa and origin/main a632f5adb.

## What is left
- Landing after claude/ui-action. Read blind whole, mended (findings.md); d08f85235 read blind by a second reader and mended; the second reader's two commits after it have been read by nobody else.
- Owed, in docs/engineering/slices/port/owed/ui-plans.md: the link from ui/question (Port B's package); "Help me write this" (a unit of its own); the five wizards.

## Pictures
`STATE=whole|wholeclosed|part|plan|list|listnone|question|closed|paused|withheld|none PRESS="word;word" PICK=1 TAG=-x node draw.ts` here: shots/. drawing-*.png is the design's. More: STATE=matter (another team's work on the matter's page), HIST=1 (earlier wordings), STALE=1 (a colleague's change, 48 s each), PRESS="#1:Show it" (the second of that name).

## Runs at landing (the one list)
test/plan and test/plan-laid passed by `once` on d08f85235 (runs/*-reader.txt). The code they rest on changed since, so both are run again: plan-seen (memory `rewording`, the history's asks), plan-parts (`rewording`), plan-going, plan-keeping, plan-laying, plan-matters, plan-about, plan-options, plan-scenarios, plan-suggested, plan-removing. The second reader ran nothing.
1. `pnpm -w once test/plan-kept.test.ts` in packages/ui/matter (new, three cases, never run; read against the code).
2. Then the package's one `pnpm check` each, after Port B's and ui-action's own list:
| ui/matter | all files; test/matter also for src/standing.ts and the ops' names |
| ui/projects | test/projects (the ops' names), test/project (a new reading, `plans`) |
| edge/words, ui/interface, app/plane | what their own list has; edge/words has one new sentence, `screen.plan.all-planned` |
ui/shell didn't change. origin/claude/ui-action has e0ca36cad (case-checks), not taken in here yet; origin/main was at a632f5adb, which is in.

## Which notices hold the merge (reader)
`canon notices --below` lists 138. On the packages changed, five: ui/matter nrt61pq9r (met here); ui/projects ntky5p503, n43c6npn9 (the list of suggestions set aside: not built, nothing to change here); edge/words nebxk0z4n (four sentences of the case screens); app/plane nn913fa1k (UNASKED). The last two are flaws that this unit doesn't touch. The rest stand on packages beneath; new through this unit is substrate/obligations: nsqbx2hye, nggepjmh5, nnk499dd7. slice/plans and slice/plan-replies have none.

## For the canon
`mfsxfm` is to be said to be implemented by ui/matter (fold), then `canon package-keys packages/ui/matter`. The key list has no `mfsxfm` until then.

## Notices
n0b0rxd7m and nmc8rysr5 are closed already (done). nrt61pq9r is met by this unit (ids.txt): src/standing.ts `acceptedSaid`; `readDetermination` gives the team, case, edition and stake. n7wa04dfy on slice/action is another unit's. ntky5p503 and n43c6npn9 (ui/projects) wait for Port B's screens. nebxk0z4n (edge/words) and nn913fa1k (app/plane) aren't touched. ui/matter uses substrate/obligations now: nsqbx2hye, nggepjmh5, nnk499dd7 stand there.
