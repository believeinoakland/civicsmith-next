# Build cache

One record of the checks that have passed, shared by `ci` and every worker's machine, so that a test that has passed is not run again while nothing it rests on has changed (canon `6arkxn`; harvest map §6 items 121, 123, 128 and 416). Turborepo keeps it, in the R2 bucket `civicsmith-build-cache` of the Cloudflare account harvest map §6 item 97 names.

## Using it

```
pnpm check slice/find kernel/store    # type-check and test these packages; with none named, those changed since main
pnpm test                             # in a package's folder: the same package's tests, through the cache
node --test test/one.test.ts          # in a package's folder: one file, directly, while you work on it
pnpm test:asking                      # in the folder of a package in parts: one part, through the cache
```

It prints the failures and the totals, and names the file that holds the rest. Every `pnpm turbo ...` that runs a task goes through it too, but `pnpm turbo watch`, which it refuses. Don't call `pnpm exec turbo` yourself: it knows none of these rules, and what it keeps, in a folder of its own, counts only for itself. Don't edit code while tests run: no pass made after a change is kept, here or for others. A run that is stopped says "CUT OFF" and fails. If a run says that the installed modules are not the lockfile's, run `pnpm install`.

## What a pass rests on

A task's hash holds all of it. `test/passes.test.ts` and `test/machine.test.ts` prove each kind.

| What                                                                                                                                                                    | How it is counted                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The package: every file Git doesn't ignore, but `CLAUDE.md`, `README.md` and `biome.json`                                                                               | `inputs` in the root `turbo.json`                                                                                                                                |
| The packages below it, directly or not, `tools/workers-test` among them: the same, without their own tests                                                              | the task `code`, which runs nothing                                                                                                                              |
| Its part of the lockfile, patches included; the root's own dependencies (TypeScript, Turborepo)                                                                         | Turborepo                                                                                                                                                        |
| `tsconfig.base.json` and the script that runs tests                                                                                                                     | `globalDependencies`                                                                                                                                             |
| Node's exact version, the platform, the root `tsconfig.json` but for its list of packages, pnpm's own settings, and the language, time zone and `CI` every test is told | `CHECK_TOOLCHAIN` (`src/machine.ts`)                                                                                                                             |
| The programs of the machine (`ssh-keygen`, `openssl`, `soffice`, Chromium and others) and whether it runs as root                                                       | `CHECK_HOST`, for the packages whose `turbo.json` names it                                                                                                       |
| A file outside the package                                                                                                                                              | named in the `inputs` of `test` in the package's `turbo.json`, with `$TURBO_ROOT$/`; of `code` too where the package's own code reads it, for the packages above |

`src/reaches.ts` looks in every package's code for the last two. A package that reads something it doesn't declare is run each time, never kept and never answered from the cache, with a warning that says what to write. It reads the text of the code and runs none of it, so it finds a path written in quotes, alone or joined to the file's own folder, and a program started by `node:child_process` in the same file. It doesn't find a path put together from variables, or one read by a helper of another package: declare those yourself.

Tasks get an environment made anew, the same everywhere: `NODE_OPTIONS`, which raises Node's memory on a worker's machine, never reaches a test. What no hash holds: the date, the speed of the machine, the network, and where the home and temporary folders are, which differ between `ci` and a worker's machine. No test may rest on these.

A change to the settings of the whole repository makes `ci` look up every test, not only those of the packages that changed. The canon tool's tests, which Turborepo doesn't run, are kept by the same rules (`cli.ts canon`, `src/once.ts`). A package with a test script and no test file passes, and the totals name it.

`ci` takes Node's version from `.node-version`. While a machine runs another, its passes and `ci`'s don't count for each other, and the run says so.

## A slow package's tests in parts

A package whose tests take minutes runs them in parts, each a task of its own: they run side by side, and a retry runs only the part that failed. Part `asking` of `slice/inquiry` is the script `test:asking`, which runs `test/asking.test.ts`, and the task of that name in the package's `turbo.json`. The script `test` runs every other test file, so a new one needs nothing: it runs there. A part that lacks its script or its task runs there too, and none is ever left out (`src/parts.ts`). Asking for `test`, of every package or of one by its name (`@civicsmith/slice-inquiry#test`), asks for all the parts.

A part counts the whole package but the tests of the other parts, named in its `inputs`, so a mended test runs its own part alone. `src/reaches.ts` checks that: a part that leaves out its own tests, anything they or the shared files name, or anything that is no test, makes the package run each time, with a warning that says why. A test file in a deeper folder that has a part's name does too, since `test` runs it and leaves its name out. Of a file name made from values it looks for the values as words in the same file, and takes the file to name every test where it finds none; it doesn't see names some of whose values are written elsewhere, or that hold no ending in quotes (`.ts`): write those out. A new test file that the parts don't name counts for all of them, until each names it.

To make a part: move its cases to a test file of their own, add the script and the task (copy another's), and name it in the exclusions of `test` and of the other parts.

## What a run prints

`ci` prints a line for each suite as it ends, and at the end the failures and the totals. Every test's own line is in the run's file `output`, kept for seven days.

## How it reaches the bucket

Turborepo's own cache is off. It talks to a relay on its machine (`src/relay.ts`), which decides what may be found and kept, looks first in the folder where the machine keeps its passes for all its worktrees (`.turbo/passes` of the main one, for 30 days), and passes the rest on:

- **From `ci`:** to the Worker `civicsmith-build-cache` (`src/worker.ts`), with the identity token GitHub makes for the run, renewed as it ends. The Worker checks GitHub's signature, the audience, the times, the repository by its id, the workflow file and that the event is a pull request. GitHub gives a fork's pull request no such token.
- **From a worker's machine:** to Cloudflare's own API, whose key the session's proxy adds, for the account in `CLOUDFLARE_ACCOUNT_ID`.

Nothing secret is stored anywhere. Only passes are kept, each as soon as it is made, and the first one under a hash stands. Cloudflare's API can't promise that by itself, so a worker's machine looks before it writes; two machines that write the same hash at the same moment may still both do so. If the cache can't be reached, fails often or is slow, it is left alone for the rest of the run, the tests run, and the totals say so.

**What this leaves open:** Turborepo can sign what it keeps with a shared key, which `ci` can't be given without a stored secret. So whoever may push a branch here, or holds the account, could keep a false pass. That is no more than they can do by changing a test.

A branch needn't be up to date with main to merge, and nothing runs after a merge. So two pull requests that each passed can meet on main without having been tested together.

## Deploying

From this folder; the proxy supplies the token:

```
CLOUDFLARE_API_TOKEN=placeholder WRANGLER_SEND_METRICS=false npx wrangler deploy
```

Done once, on 23 December 2026:

```
npx wrangler r2 bucket create civicsmith-build-cache
npx wrangler r2 bucket lifecycle add civicsmith-build-cache old-passes --expire-days 30 --force
```
