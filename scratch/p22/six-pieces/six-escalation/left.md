# left.md: claude/six-escalation: written, joined, mended; it waits to land after claude/w14-action-dates

**Stands at** d8a1d2055, pushed, no pull request. It holds claude/w14-action-dates whole (16dfb332e), claude/w14-litigation-holds e4c45c293 and origin/main at 893. Main stood at 905/906 when this was written and is NOT merged in: action-dates alone conflicts with it in compose.ts, own.ts, slice/network (CLAUDE.md, contract.ts, src/feeds.ts, src/tables.ts, seal.cases.ts) and tools/world-drafts, and whoever lands action-dates settles that. Merge main once, after action-dates is on it.

**Done by the lander of 26 December, 18:05 UTC**
- npddn0jnw mended (slice/determinations src/consumer.ts, one line; its told.cases.ts). It was a fault that let a held check outlive a change. src/outward.ts of this package goes by it (`stoodBetween` takes where the determination was replaced). Both packages' told tests passed after it.
- action-dates merged; slice/projects' test world gives slice/network `actions` and `dates`. `pnpm typecheck`, all 203 tasks, passed.
- All notices on slice/escalation read, and nmv8bna9w: each is met. `package-keys --check` passes.

**Left, in order**
1. Once action-dates is on main: merge origin/main, `pnpm install` where the lock file conflicts, type-check. Watch slice/projects/test/workers/world.ts (`worked`), compose.ts, own.ts.
2. `pnpm check` of slice/escalation and slice/determinations once, whole (neither was run whole since npddn0jnw's mend), and of what the merge had conflicts in.
3. `package-keys --check --since origin/main`; `merged --dry-run`. It said "slice/case-checks: who must act is not stated" and four of slice/action's: these come of main not being merged, and are to be gone after. Where they aren't, state it in the page.
4. New on app/plane since: n05sr445d, neghax7v9, nyadcsz8p (norms', judgments' and contracts' feeds of removals under a hold, to `registerRemovedUnderHold`, src/holds.ts), and nskt0cra0 (three consumers to register; ties' feed). Small, if action-dates' lander hasn't taken them.
5. `notices --below` for the packages changed; the list as it stood is below.txt beside this. Fill `@@LIST@@` in pr-body.md with those the branch doesn't touch, each with a few words why. nscep1k0p is claude/sm-22-b's.
6. Open the pull request with pr-body.md, unsubscribe, and stop.

sm-22-b, sm-22-l and sm-22-v change slice/determinations' src/consumer.ts too, in other lines; the first to be an open pull request on that file holds this back, by the coordinator's rule on files.
