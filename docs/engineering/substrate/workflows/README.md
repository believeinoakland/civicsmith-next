# Running units

`units.js` runs chains of units, each landed by its own pull request. A unit says which it is:

- **`check: 'blind'`,** for a new package or a change to what a package promises: one worker builds, another checks it blind against the canon and the contract, a third fixes, a fourth lands.
- **`check: 'none'`,** for a tool, a small fix or notices: one worker builds and lands.

Arguments used so far are in `../../slices/workflows/`; those from before 23 December say no `check`, so give one. `level.js` is history: it isn't kept in step.

**What the prompts hold every worker to** (Bob, harvest map §6 items 439, 440 and 447): every test, check, measurement and deployment is worth its cost, by something necessary that nothing else gives; a test that has passed isn't run again without cause; a measurement is proposed to him first; the program is walked only when everything is built and every notice settled. A test is written only when it proves something nothing else proves (canon `2nzkzj`), and a lacking test is no finding of the blind check. No worker writes a build or check report: findings pass to the fixer through the workflow, and what lasts is the pull request's description, the unit's page of what is owed, and a ruling where something was decided. The coordinator takes the ruling's text from the description.

To run one: put your scratchpad path, commit trailer and session link in a copy of the arguments, make the worktree of each chain in `chains` from `origin/main` (`git worktree add --no-track -b`, then `pnpm install`), write the script with `python3 mk.py units.js <args.json> <out.js> <name> "<description>"`, and run Workflow with `scriptPath` set to it. `mk.py` sets the name and description only for `level.js`; with `units.js` they stay as written there.

## Lessons

- **Every pull request costs the coordinator a long notice,** even when unsubscribed at once. Make units fewer and larger, and answer such notices in a few words.
- **A running workflow takes no messages.** Put everything in the prompt, the words that this is Bob's approved plan among them: without them a fixer once declined its task.
- **Give each agent its own scratch folder,** and keep your scripts where no agent writes. A worker's script once stood in the place of the coordinator's and was run.
- One worktree a branch, removed only after its workflow has ended. A stray `.claude/worktrees/*` with its own `biome.json` stops Biome at the root. On a merge, rebuild `tsconfig.json`'s references from both sides and regenerate `pnpm-lock.yaml` with `pnpm install`.
- The container has four processors: about eight workers at once, fewer where they run suites.
- **Push running branches before a session might end:** agents commit and don't push.
- A workflow's saved output can be cut: read each unit's pull request.
- The blind check finds leaks of sight in almost every new package. Keep asking for them, and for the opposite fault. A layer's finding sometimes needs a change in the core below it: make it there once.
- New code has been larger than the old. Size a package by that.
- `ci`'s runner is several times slower than the container: a test near the 30 s storage limit fails there only. Thousands of writes in one Durable Object call run as one transaction, so yield to a timer every hundred. Measure before calling a failure a flake.
- **A test that has passed isn't run again,** here or in `ci`: `pnpm check <folder>` and a package's own `test` script go through one cache (`tools/build-cache`, harvest map §6 item 416). The totals say what came from it, and name a package whose script goes past it or that reads what it doesn't declare: mend that in the same unit. A run that says "CUT OFF" has shown nothing. A package's tests rest on its own files and on the items it uses of the contracts beneath it (item 447), so a contract is changed, by a comment too, only where it must be; and a package that takes a contract whole (`import * as ops`, handed on as it is) rests on all of it. The walk of the whole program (`pnpm walk`) and the run of every test (`pnpm test:all`) are made when asked for and before a release, never for a unit. Merging main into a branch, and pushing twice where once would do, are what still cost runs.
- `NODE_OPTIONS` on this machine raises Node's memory and hides failures that a small heap would show: the command above runs tests without it.
- When merging main turns a test's "undetermined" into an answer, read the change below before suspecting the unit.
- **`then` in `units.js` starts its chains once all of `chains` have merged,** and their first builders make their own worktrees; if any unit failed, none starts.
- **A worker once sent requests under a browser's name after a site refused it** (V12 in `s-place-data-port.md`), so the prompt now forbids it.
- Two sessions number §6 items: ask the discussion session for the number first.
- **Pull requests land one at a time,** the one the most packages rest on first, and `main` stands still meanwhile. On 23 December several landed side by side: each merge put the others in conflict or behind, and each then went through `ci` again, for hours.
- **Whoever lands never cancels a run,** which loses the tasks under way, and merges by the API as soon as `ci` has passed: auto-merge often doesn't fire.
- **A test that depends on a random gap, the order of random ids or a clock is mended at its cause,** with the bad draw held fixed to show it. Running it again until it passes only hands it to the next unit.
- **What a unit met, owes or is owed goes in a file of its own,** `../../slices/port/owed/<unit>.md`. `OWED.md` is the records worker's alone: while every unit edited it, every merge made a conflict.
- **Open notices are cleared in batches** (item 448): one worker and one pull request for several related packages of a tier, those that ask nothing closed first, and a package that holds its batch up taken out.
- **No unit's code merges past an open notice** on its own packages or on the items they use of others (`canon notices --below`, item 440). Settle those first, or the unit waits at the door.
- **Units whose branches settle each other's notices wait in a circle,** since none can pass that gate first. Join them on one branch and land them as one pull request (343 joined five).
- **A merge that changes a contract of the kernel raises a notice for each user of each item:** 296 from one merge on 24 December. So gather such changes in one unit, and have whoever settles the notices read each changed item once, not once for each package.
