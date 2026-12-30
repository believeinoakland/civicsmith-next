# claude/ui-wizards at bf36c2f36: the join read blind (30 December)
**Clean. Nothing was changed, no test was run.** origin/main, claude/ui-action and claude/ui-wizards stood as landing.md says.

## The merge ab0ebe140
- ui/projects src/ops.ts and test/projects.test.ts: every name of `OPS` that comes by a spread has exactly one owner among the packages spread (compared by a script over their contracts); the others are given by name. `proposals` is norm-binding's, `namesOfNorms` is substrate/norms'. The same for ui/matter's list of ops in test/matter.test.ts.
- package.json, tsconfig.json, lock file, ui/interface: both sides, nothing twice.
- app/plane src/library.ts: neither ui/wizards src/library.ts nor its words changed in the join, so its digests stand as they were made.

## The set-aside option's link (ui/projects src/aside-kinds.ts)
- The route exists: `plan` of ui/matter, `/app/action-plan/:subject`, in ui/interface's screens and app/plane's list; `asideHere` shows it there with the act that takes it up.
- "Open it where it stands" fits.
- Whoever sees the row sees the plan: the row comes from `option_proposals`, which refuses with `plan_unknown` whom `planSeen` doesn't let see the plan.
- Known, and no fault: the plan opens at its latest run, so one set aside from an earlier run is reached by that page's list of runs; and on a closed plan it is shown without the act.

## The tests, line by line against the joined code
recording, wizards, plan-kept, plan-laid, plan; the join's and the wizards' own lines of matter.test and projects.test; aside.test; library.test. Every key, act, code, order of what the desk is told, and made-up value agrees. The cases of matter.test.ts that came with claude/ui-action were read there, and not again here.
