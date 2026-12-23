# Build cache

One record of the checks that have passed, shared by `ci` and every worker's machine, so that a test that has passed is not run again while nothing it rests on has changed (canon `6arkxn`; harvest map §6 items 121, 123, 128 and 416). Turborepo keeps it, in the R2 bucket `civicsmith-build-cache` of the Cloudflare account harvest map §6 item 97 names.

## Using it

```
pnpm check slice/find kernel/store    # type-check and test these packages; with none named, those changed since main
pnpm test                             # in a package's folder: the same package's tests, through the cache
node --test test/one.test.ts          # in a package's folder: one file, directly, while you work on it
```

It prints the failures and the totals, and names the file that holds the rest. `pnpm turbo run ...` goes through it too. Don't edit code while it runs: a pass made meanwhile is not kept. If a run says that the installed modules are not the lockfile's, run `pnpm install`.

## What a pass rests on

A task's hash holds all of it, and `test/passes.test.ts` proves each kind.

| What                                                                                                              | How it is counted                                                         |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| The package: every file Git doesn't ignore, but `CLAUDE.md`, `README.md` and `biome.json`                         | `inputs` in the root `turbo.json`                                         |
| The packages below it, directly or not, `tools/workers-test` among them: the same, without their own tests        | the task `code`, which runs nothing                                       |
| Its part of the lockfile, patches included; the root's own dependencies (TypeScript, Turborepo)                   | Turborepo                                                                 |
| `tsconfig.base.json` and the script that runs tests                                                               | `globalDependencies`                                                      |
| Node's exact version, the platform, the root `tsconfig.json` but for its list of packages                         | `CHECK_TOOLCHAIN` (`src/machine.ts`)                                      |
| The programs of the machine (`ssh-keygen`, `openssl`, `soffice`, Chromium and others) and whether it runs as root | `CHECK_HOST`, for the packages whose `turbo.json` names it                |
| A file outside the package                                                                                        | named in the `inputs` of the package's `turbo.json`, with `$TURBO_ROOT$/` |

`src/reaches.ts` looks in every package's code for the last two. A package that reads something it doesn't declare is run each time and never kept, with a warning that says what to write.

Tasks get an environment made anew, the same everywhere: `NODE_OPTIONS`, which raises Node's memory on a worker's machine, never reaches a test. What no hash can hold: the date, the speed of the machine, and the network.

`ci` takes Node's version from `.node-version`. While a machine runs another, its passes and `ci`'s don't count for each other, and the run says so.

## How it reaches the bucket

Turborepo talks to a relay on its own machine (`src/relay.ts`), which passes each request on:

- **From `ci`:** to the Worker `civicsmith-build-cache` (`src/worker.ts`), with the identity token GitHub makes for the run, renewed as it ends. The Worker checks GitHub's signature, the audience, the times, the repository by its id, the workflow file and that the event is a pull request. GitHub gives a fork's pull request no such token.
- **From a worker's machine:** to Cloudflare's own API, whose key the session's proxy adds, for the account in `CLOUDFLARE_ACCOUNT_ID`.

Nothing secret is stored anywhere. Only passes are kept, each as soon as it is made, and the first one under a hash stands. If the cache can't be reached, the tests run and the totals say so. Each machine also keeps its passes in one folder for all its worktrees (`.turbo/cache` of the main one, which Turborepo shares by itself).

**What this leaves open:** Turborepo can sign what it keeps with a shared key, which `ci` can't be given without a stored secret. So whoever may push a branch here, or holds the account, could keep a false pass. That is no more than they can do by changing a test.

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
