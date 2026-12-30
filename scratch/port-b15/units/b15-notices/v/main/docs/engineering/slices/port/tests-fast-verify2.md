# Blind verify of what a package's tests rest on (`14574ffc`)

Read against canon `6arkxn`, `z0v3vz`, the four standards groups and the task. No test of the repository was run; each finding but V7 was shown by a small probe outside the repository.

## Findings

**V1, defect. `tools/build-cache/src/beneath.ts:37` (`givenTo`), used at 157 and 197.** The lockfile's part of what is beneath a package is only that package's own list of direct versions. What those modules themselves rest on isn't counted. Turborepo no longer counts it either, since `test` depends on no `^` task.
Evidence: with `undici` (which `miniflare` runs on) changed from 8.13.1 to 8.13.2 in `pnpm-lock.yaml`, 3 of 112 `test` hashes change (`dist/bundler`, `e2e/journeys`, `workers-test`), by the usual rule and by that of `pnpm test:all` alike; `kernel/store#test` keeps its hash. At `89199f8b`, before this change, 84 changed. So the 65 packages tested through `tools/workers-test` would be answered by old passes, in `ci` and in the full run before a release.
Breaks: `6arkxn` (the shared tools, the lockfile; "on all the code beneath them as it stands"); the task's rule (1).

**V2, defect. `tools/build-cache/src/cli.ts:132`, `157`, `168`.** The lists of what is beneath are worked out before the watch for changes starts. A change to a contract, or to code that works out a value it gives, in between is in no list and isn't noticed, since `listed()` only asks whether the files still say what was written. The pass is then kept, for everyone, under the hash of the older contract.
Evidence: `low` gives `LIMIT = 1` and `mid`'s test passes only for 2. `check x/mid` was started, `LIMIT` set to 2 while the lists were being made, and the test passed and was kept. With `LIMIT` back at 1, `check x/mid` says "1 had passed before" and exits 0, while the test run directly exits 1. The probe widened the window with a contract that takes 3 s to load; on this repository making the lists takes about 4 s.
Breaks: `6arkxn`; README, "no pass made after a change is kept, here or for others".

**V3, defect. `tools/build-cache/src/cli.ts:122`, `131`; `packages/e2e/journeys/package.json` (`walk`).** Only the first word `walk` is held to the rule. `pnpm turbo run walk`, or `pnpm turbo run @civicsmith/e2e-journeys#walk`, walks without asking whether it is due, and counts contracts alone, not all the code beneath.
Evidence: in a small checkout `walk` stops as not due; `run walk` ran it and exited 0; after the code beneath changed, `run walk` was answered "1 had passed before". By reading: `pnpm walk` in the package's own folder starts `node --test` directly, past the check and the cache.
Breaks: harvest map §6 item 438 (3); `axb1ex` ("The command says which of these does not hold yet"); README, "Every `pnpm turbo ...` that runs a task goes through it too".

**V4, gap. `tools/build-cache/src/carry.ts:50-81` (`restsOf`), `115-118`.** What must be the same for a pass to be carried leaves out Node's version in `.node-version`, the root `tsconfig.json`, `.npmrc` and pnpm's settings. The old hash is worked out with the old commit's settings, so a pass made under those is carried to a hash that states the new ones.
Evidence: with each of `tsconfig.json`, `.node-version` and `.npmrc` changed since the old commit, `carryOver` carried `mid`'s pass. None of these files differs on this branch, so no pass carried for it is wrong by this.
Breaks: `6arkxn` (toolchain and runtime versions). The note excuses only the shared tools.

**V5, gap. `tools/build-cache/src/beneath.ts:21`, `23`, `87-122`, `171-178`.** The types and data a contract takes from its own code are found by one way of writing them. Not seen, each shown by a probe in which no list changed:
- `import type * as F from "./src/form.ts"` and `export * from "./src/form.ts"` in a contract;
- a second file of its own from which the first takes the type;
- data written `= {...} as const satisfies Profile`, or typed `C.Profile` through `import type * as C from "../contract.ts"`.

And where a contract's own type file takes a type of another package, that package's contract isn't reached for whoever is above: `mid`'s list changed, `top`'s didn't. No case that goes wrong was found in today's tree: seven contracts import their code by `* as`, but none was found to take a type that way, and `edge/words`, whose type files import other packages, reaches them by its contract too. The type checks above still run, so a type that no longer fits fails there; a changed comment, or data, doesn't.
Breaks: the task's rule (1), "whatever types or values it takes from elsewhere ... at any depth"; README, "each constant that its code exports under one of the contract's own types".

**V6, gap. `tools/build-cache/src/values.ts:25-28`, `30`, `43`.** Some values a contract may give are written down the same when they differ: a property held by a function, a property under a symbol, and `-0` beside `0`. The README names functions and private fields as unseen, not these.
Evidence: `Object.assign(() => 1, { most: 1 })` and `{ most: 2 }` give one digest; so do `{ [Symbol.for("x")]: 1 }` and `2`. No contract that loads today gives a function with properties of its own.
Breaks: the task's rule (1); README, "The values it gives, as they come out".

**V7, standard. `tools/build-cache/src/walk.ts:1-2`, `carry.ts:1-3`; `test/walk.test.ts:7`, `test/workflow.test.ts` (last test), `test/cli.test.ts` (last test).** The rule of when the walk is made is stated in `z0v3vz` and `axb1ex`, but `walk.ts` and the three tests that prove it cite neither; `walk.ts` gives a person's name and a harvest map item instead. `carry.ts` opens with the history of the change and with work still to do ("this file can go once that commit is older"), which its page in `owed/` already holds.
Breaks: `jjnbmj`, `c5whws`, `n51h7f`, `253mer`.

## Looked at and found right

- By the lists: a change to `kernel/store`'s code alone changes no package's; a comment in its contract changes 72, `app/plane` among them; one in `kernel/grammar`'s, 77; Oakland's profile, 86; `tools/workers-test`'s code, 65, and its own tests none. The lists come out the same in two folders.
- In a full run a change to the store's code changes all 72 above it.
- `ci` runs `since`, which asks for `typecheck` and `test` alone; `e2e/journeys` has no `test`, so it isn't walked there.
- No package of the tree reads something undeclared.
- `since HEAD` with nothing changed says "0 tasks" and passes; a part that doesn't exist fails.
- The command names what keeps the walk from being due today: 12 contracts without code, 5 packages in the canon alone, 651 open notices.

Not probed: passes held in the real bucket, and `ci` itself.
