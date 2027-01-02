# Build cache

One record of the checks that have passed, shared by `ci` and every worker's machine, so that a test that has passed is not run again while nothing it rests on has changed (canon `6arkxn`; harvest map §6 items 121, 123, 128, 416, 438, 447 and 470). Turborepo keeps it, in the R2 bucket `civicsmith-build-cache` of the Cloudflare account harvest map §6 item 97 names.

## Using it

```
pnpm check slice/find kernel/store    # type-check and test these packages; with none named, those changed since main
pnpm test                             # in a package's folder: the same package's tests, through the cache
pnpm -w once test/one.test.ts         # in a package's folder: one test file, or several; from the root by its whole path
pnpm once tools/x/checks.ts --part=3  # a check program that is no package's test, with its arguments
pnpm test:asking                      # in the folder of a package in parts: one part, through the cache
pnpm test:all                         # every package's tests, on all the code as it stands: for a release, or when asked
pnpm walk                             # the walk of the whole program, once it is due: for a release, or when asked
```

It prints the failures and the totals, and names the file that holds the rest. Every `pnpm turbo ...` that runs a task goes through it too, but `pnpm turbo watch`, which it refuses. **Nothing is run by hand past the record:** no `node --test`, no `pnpm test <file>`, no check program by `node`. Don't call `pnpm exec turbo` yourself: it knows none of these rules, and what it keeps, in a folder of its own, counts only for itself. A file may be edited while suites run (below, "Editing while suites run"). A run that is stopped says "CUT OFF" and fails. If a run says that the installed modules are not the lockfile's, run `pnpm install`.

## When it refuses to run

On a worker's machine, every command here looks up all that it is to do first, before the machine is loaded, and then runs nothing where one of these holds; but of what failed before it leaves out that alone, runs the rest and fails. It says which, and what to do. The flag is for the rare case that somebody means it. `ci` refuses none of them.

| What holds                                                                                                                                                                                                                                             | What to do              | The flag                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------- |
| The record can't be reached: no lookup was answered for a minute and a half, though each was made again (`src/patience.ts`). `ci` waits one minute, three at most, goes on and warns                                                                   | Try later               | `--without-record`                                               |
| It failed on exactly this code, on this machine (`src/failures.ts`; the message names the log). A run that was cut off isn't a failure, a failure bars no other machine, and it is forgotten once the same, or each file that failed, has passed whole | Find the cause, mend it | `--again="<the cause outside the code>"`, which the totals print |
| `main`, fetched at that moment, has changed what the test rests on, so that it would run again once main is taken in (`src/behind.ts` merges the two in a folder of its own and compares the hashes). Without a network, main is what was last fetched | `git merge origin/main` | `--behind-main`                                                  |

**Left to `ci`:** a suite that counts the machine's programs (`CHECK_HOST`), and the canon tool's. No worker's machine has these alike with `ci`'s, so a pass made here would never count there. The totals name what was left; one file of it can be run by `pnpm once` while mending.

## What a pass rests on

A task's hash holds all of it. `test/passes.test.ts`, `test/beneath.test.ts` and `test/machine.test.ts` prove each kind.

| What                                                                                                                                                                    | How it is counted                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| The package: every file Git doesn't ignore, but `CLAUDE.md`, `README.md` and `biome.json`                                                                               | `inputs` in the root `turbo.json`                                                                                                       |
| The items it uses of the contracts beneath it, with what they refer to (below)                                                                                          | the task `beneath`, which runs nothing: it counts the file `.turbo/beneath`, which `src/beneath.ts` writes in each package before a run |
| What the lockfile gives the shared tools it uses, such as the runtime of `tools/workers-test`, with all that rests on at any depth (`src/lockfile.ts`)                  | the same file                                                                                                                           |
| Its part of the lockfile, patches included; the root's own dependencies (TypeScript, Turborepo)                                                                         | Turborepo                                                                                                                               |
| `tsconfig.base.json` and the script that runs tests                                                                                                                     | `globalDependencies`                                                                                                                    |
| Node's exact version, the platform, the root `tsconfig.json` but for its list of packages, pnpm's own settings, and the language, time zone and `CI` every test is told | `CHECK_TOOLCHAIN` (`src/machine.ts`)                                                                                                    |
| The programs of the machine (`ssh-keygen`, `openssl`, `soffice`, Chromium and others) and whether it runs as root                                                       | `CHECK_HOST`, for the packages whose `turbo.json` names it                                                                              |
| A file outside the package                                                                                                                                              | named in the `inputs` of `test` in the package's `turbo.json`, with `$TURBO_ROOT$/`                                                     |

A type check rests on more: the package and all the code beneath it. Turborepo counts what a task depends on by its code, before anything has run, and the type check depends on those beneath for the declarations they write (harvest map §6 item 448).

## The items a package uses

Neither the code behind a contract counts nor the items of it that a package doesn't use (harvest map §6 item 447, which narrows item 438): where an item is as it was and its package's own tests pass, whoever uses it is proven too. What counts is, for every item that a file of the package takes of another's contract:

- **The item's declaration,** without what binds it to code, and without comments, line breaks and spaces (harvest map §6 item 470). TypeScript's own parser tells these from the code, so that what stands in quotes counts as it is written (`src/uncommented.ts`). A contract that is only reworded reruns nobody's tests but its own package's, whose files count whole.
- **What it refers to,** in the same contract, in another, or in a file of its package that a type is taken from, at any depth.

`usesOf` in `tools/canon/cli/contracts.mjs` finds them, and `canon notices --below` asks the same, so that both mean the same by what a package uses. Where it can't tell which items are used, the whole contract counts, without its comments too but in the last case: one handed on whole (`import * as ops`, then `ops` and not `ops.serve`), one taken by `import()` without names, one named by its path. Everything is found anew at each run, so there is no list to keep.

The package is the smallest unit. A part of a slow package's tests rests on what the whole package uses, and not on what its own test file does, which mostly reaches the items through the package's code.

**What this leaves open:** a change of behavior that no used item's type states, such as a promise that only its comment makes, the order of an answer, a value or a jurisdiction's data that its type doesn't tell, or a shared tool's own code, is met when the package itself next changes, when every test is run, or when the program is walked.

## Editing while suites run

A hash is taken when a run starts and the files are read later, so a pass is kept only where no file that bears on it changed meanwhile, came or went (`src/changes.ts`, `src/bears.ts`). One put back as it was has changed too. What an edit costs is the passes of what then runs, or waits to:

| The file                                                                                       | Whose passes are dropped                                                                  |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| In a package                                                                                   | Its own; the type checks of all above it                                                  |
| ... its `contract.ts` or `package.json`, or a file of `src/` that a contract takes a type from | Those of the tests above it too. Other files of `src/` and `test/` count for none of them |
| In a shared tool, but for its tests                                                            | Those of all that use it, at any depth                                                    |
| One test file                                                                                  | Its own and its suite's; the package's other test files keep theirs                       |
| Declared by a package outside itself                                                           | That package's; the type checks of all above it                                           |
| Of the root, `tools/canon` or this folder but for their tests, or in no package known          | All                                                                                       |
| A document, or a package's `CLAUDE.md` or `README.md`, declared by nobody                      | None                                                                                      |

A failure of a package's tests is remembered only where nothing at all changed: it may come from code half written behind a contract, which no hash of the tests above counts. So finish an edit in a package beneath the suites that run, or a test may fail on half of it.

## One group of suites at a time

On a worker's machine a run that has a suite to run waits until no other does, in whichever worktree of the main checkout, and says once for whom (`src/turn.ts`); then it looks up everything anew. So wait `check`, `part`, `these`, `all`, `walk` and `turbo run test`. Not `once`, which runs two files at most at a time, nor a run that has only type checks to do, nor `ci`. The turn is a lock of the system on `.turbo/turn.db` of the main checkout, which ends with the process that has it, however that ends: there is nothing to clean up. Don't delete the file while suites run. What a runner killed by `SIGKILL` had started may go on for a while beside the next group; it keeps no pass.

Within a group half as many tasks run at once as the machine has processors, two of four: four of the heaviest suites side by side ran past the 30 seconds that the platform allows one storage operation, twice, and passed two at a time. `ci` runs as many as there are processors. `--concurrency` given to `turbo run` goes before either.

## One test file, or one check program

`pnpm once <file> [arguments]` (`src/single.ts`) says "passed already, nothing it rests on has changed" and runs nothing, or runs the file and keeps the pass, in the same places as every other. A failure is never kept, nor a pass during which something it rests on changed. What it rests on (`src/rests.ts`):

- **A package's test file:** what the package's tests rest on, as above, but for the other test files that it doesn't name. Where the package's whole suite passed on this code, the file has passed too.
- **Any other program,** and the tests of `tools/canon` and of this folder: its own code and all that names, followed to the end: what it imports, but for types alone; a file or folder it names in quotes, from its own folder or its package's or put together from its own place (`join(here, "map/forms.csv")`); its part of the lockfile, Node, the settings and the machine's programs. A comment in what is only imported doesn't count.
- **Its arguments.** One that names a file or folder, by a path with a `/`, counts by what is in it, wherever it stands.

A program with a list `const PARTS = [one, two];` of its own functions, run by `--part=<number>`, is run part by part, two at once, and each part is kept by itself: the functions of the others don't count for it. It is run from the root (a package's test from its folder) in the environment that every test gets, so no variable, key or proxy set on the machine reaches it. **It doesn't see** a path put together from values, or a file that a program outside JavaScript reads: name such a file as an argument.

A hook of Claude Code (`.claude/hooks/tests-once.mjs`, named in `.claude/settings.json`) refuses the ways past the record in every session and its workers, and says which command to use: `node --test`, a test file or check program by `node`, `turbo` by itself, `pnpm test <file>`, the canon tool's `npm test`; and `pnpm test:all` and `pnpm walk`, unless Bob asked for them (`BOB_ASKED_FOR=walk pnpm walk`). It doesn't see a command put together from variables, one that a program or a package's script starts, or a script written in the same command. Where it breaks it warns and lets the command go on.

**The files of a suite** (`src/counted.ts`): each test file that passed by itself, or in a run of the suite, isn't run again with its package while what it rests on stands. `pnpm check` and `ci` run the others alone, and once all have passed they keep the suite's own pass, in Turborepo's form and under its hash. So mend with `pnpm once`, then `pnpm check`. Of a suite that failed, the files that didn't fail count only where its log names a test file for each failure. Only packages are counted so, since each of their files rests on the whole package but for the other tests; this folder's own suite runs whole. It stands outside every hash, so no pass was lost by it. A file that `pnpm once` passed before files were counted so runs once more with its package, unless `pnpm once` is asked for it again first, which runs nothing. Files that fail only when they run together may pass so, one by one.

What counts for a suite and not for a file by itself was compared one by one, by what Turborepo says of each task: `suite.ts`, `parts.ts`, the settings of `test` and `beneath` in the root `turbo.json`, `engines`, whether a file can be run, and what a folder declared whole rests on itself (`tools/world`). A file's hash mentions the runner and that folder's list only once they differ from what they were when files began to be kept (`src/rests.ts`). A branch still on this tool from before that, which changes one of them, keeps its files' passes under a hash that doesn't say so, and they count for code without its change too; this ends when it takes main in. What is left out on purpose is the package's other test files that this one doesn't name.

## Everything, and the walk

`pnpm test:all` runs every package's tests, each on all the code beneath it as it stands: only what passed on exactly that isn't run again. `pnpm walk` walks the whole program (`e2e/journeys`). Bob's rule is that this happens only once every package is built and merged with every notice settled: the command says which of these doesn't hold and stops, and `pnpm walk --anyway` walks all the same. The same holds however the walk is asked for: `pnpm turbo run walk`, or `pnpm walk` in the package's own folder. `ci` makes neither. Both are steps of a release (`packages/dist/bundler/CLAUDE.md`).

## Passes from before this form

Until item 470 a hash counted the comments of the items a package uses. `src/carry.ts` finds what the same test's hash was at an earlier commit, by that commit's own rules, and, where the package, the items it uses but for their comments, the lockfile's part and the settings of the whole repository are the same here, keeps that commit's pass under the hash of now. A note at the end of the entry says which hash and which commit it was taken from (`tail -c 400` shows it); the totals count them. It happens by itself while a branch's base, or its own last commit before main brought it this form, is from before; `node tools/build-cache/src/cli.ts carry [commit ...]` does it for the commits named and runs nothing. Once no branch in use began before item 470 merged, the file can go. Passes from before item 447 are no longer carried.

## What a package must declare

`src/reaches.ts` looks in every package's code for the last two rows of the table. A package that reads something it doesn't declare is run each time, never kept and never answered from the cache, with a warning that says what to write. It reads the text of the code and runs none of it, so it finds a path written in quotes, alone or joined to the file's own folder, and a program started by `node:child_process` in the same file. It doesn't find a path put together from variables, or one read by a helper of another package: declare those yourself.

Nor does it see data that a test takes through a contract. What `found/jurisdictions` ships (its profiles, the words of its languages, its lists of rule questions) has a type that tells none of it. A package whose tests hold that data itself to something names its files in the inputs of `test`: one that takes every place or list shipped, as `found/rule-questions` does, and one of the foundations that reads by a shipped place or its language. One that only sets its tests in a place doesn't, or a word changed in a profile would run nearly every suite (harvest map §6 item 447).

Tasks get an environment made anew, the same everywhere: `NODE_OPTIONS`, which raises Node's memory on a worker's machine, never reaches a test. What no hash holds: the date, the speed of the machine, the network, and where the home and temporary folders are, which differ between `ci` and a worker's machine. No test may rest on these.

`ci` takes the tests whose inputs differ from main's, by the same rule, and the type checks of what changed and all above it; a test whose package only had code change beneath it isn't even looked up. A change to the settings of the whole repository makes it look up every test. The canon tool's tests, which Turborepo doesn't run, are kept by the same rules (`cli.ts canon`, `src/once.ts`). A package with a test script and no test file passes, and the totals name it.

`ci` takes Node's version from `.node-version`. While a machine runs another, its passes and `ci`'s don't count for each other, and the run says so.

## A slow package's tests in parts

A package whose tests take minutes runs them in parts, each a task of its own: they run side by side, and a retry runs only the part that failed. Part `asking` of `slice/inquiry` is the script `test:asking`, which runs `test/asking.test.ts`, and the task of that name in the package's `turbo.json`. The script `test` runs every other test file, so a new one needs nothing: it runs there. A part that lacks its script or its task runs there too, and none is ever left out (`src/parts.ts`). Asking for `test`, of every package or of one by its name (`@civicsmith/slice-inquiry#test`), asks for all the parts.

A part counts the whole package but the tests of the other parts, named in its `inputs`, so a mended test runs its own part alone. `src/reaches.ts` checks that: a part that leaves out its own tests, anything they or the shared files name, or anything that is no test, makes the package run each time, with a warning that says why. A test file in a deeper folder that has a part's name does too, since `test` runs it and leaves its name out. Of a file name made from values it looks for the values as words in the same file, and takes the file to name every test where it finds none; it doesn't see names some of whose values are written elsewhere, or that hold no ending in quotes (`.ts`): write those out. A new test file that the parts don't name counts for all of them, until each names it.

To make a part: move its cases to a test file of their own, add the script and the task (copy another's), and name it in the exclusions of `test` and of the other parts.

## A large run of `ci`, over several machines

`ci`'s first job, `work`, looks up what has passed and runs the rest itself. Where that is worth more than one machine, at about four minutes of suites each, it runs none of it and shares it out over up to four, the jobs `share 1` to `share 4` (`src/shares.ts`; harvest map §6 item 470). Each task is named in one share, and a share runs the tasks named to it and no other. The type checks are all in one share, since each takes what those beneath it write. What a suite will take isn't known, so the size of its tests' code stands for it. The canon tool's tests, the built files, the key lists and the lint are `work`'s alone.

The required check is the last job, `ci`: green only where `work` passed and either shared nothing out or every share passed. Running the failed jobs again on GitHub runs that share alone, and of it only what hadn't passed.

## What a run prints

`ci` prints a line for each suite as it ends, and at the end the failures and the totals. Every test's own line is in the run's file `output`, or `output-1` to `output-4` for the shares, kept for seven days.

## How it reaches the bucket

Turborepo's own cache is off. It talks to a relay on its machine (`src/relay.ts`), which decides what may be found and kept, looks first in the folder where the machine keeps its passes for all its worktrees (`.turbo/passes` of the main one), and passes the rest on:

- **From `ci`:** to the Worker `civicsmith-build-cache` (`src/worker.ts`), with the identity token GitHub makes for the run, renewed as it ends. The Worker checks GitHub's signature, the audience, the times, the repository by its id, the workflow file and that the event is a pull request. GitHub gives a fork's pull request no such token.
- **From a worker's machine:** to Cloudflare's own API, whose key the session's proxy adds, for the account in `CLOUDFLARE_ACCOUNT_ID`.

No pass expires by its age, in the bucket or on a machine: one stands until what it rests on changes. A pass may be deleted only when no live version of its package, on main or on an open branch, has the hash it was stored under (harvest map §6 item 449). Nothing deletes any yet: that is built when their size makes it worth its cost.

Nothing secret is stored anywhere. Only passes are kept, each as soon as it is made, and the first one under a hash stands. Cloudflare's API can't promise that by itself, so a worker's machine looks before it writes; two machines that write the same hash at the same moment may still both do so. A request that gets no answer is made once more. Before a run begins it is asked with patience (above). If it fails often while the tests run, it is left alone until they end, and the totals say so: after five failures in a row or twenty in all, or once lookups that failed took a minute together. One that gets no answer within 20 seconds has failed. An answer that came, however late, says nothing against the cache, since a machine full of type checks takes every answer in late. What `ci` has found lacking before its run isn't asked for again in it; a worker's machine asks once more as each test begins, for what others have passed since. No run waits for a new pass on its way there: it is given beside the run. What the cache lacks at the end is offered to it then, and what fails once again, for about half a minute in all; the totals say how many passes it still lacks.

**What Cloudflare's API refuses for now** (`src/relay.ts`, `src/owed.ts`): it takes 1,200 requests in five minutes from all of the account's machines together, then answers 429 to everything for up to five minutes, and says in `retry-after` for how long. A pass it refuses so waits that long and is given again; after a refusal that names no time, or a fault of its own (500 and above), for a second, and twice as long each time, up to half a minute. Two are given at once meanwhile, not 16. A 429 to a write doesn't count among the failures after which the cache is left alone.

A run doesn't last longer for it. What the cache lacks at the end is noted on this machine, in `.turbo/owed` of the main checkout, and the totals say how many passes the next run offers it. That is any run of suites or type checks, and `pnpm once`, which offers them as it ends: 300 in one run, so that lookups get their share of the requests. So a second `pnpm check` of the same packages runs nothing and only hands them up. A run that got no answer from the record offers none.

- **What is noted** is a hash alone, of a pass that the run itself kept, so never of one that changed while it ran or is never kept. A run with `--behind-main` notes none. What is offered is this machine's own pass under that hash, and the first one that the cache has stands.
- **Several commands at once** may note, offer or take away the same hash. The note says the same whoever wrote it, and goes only once the cache has the pass or this machine doesn't. Both may give the cache the pass, which is the same one; a note written after that is taken away by the next run, which finds the pass there.
- **Not noted:** a pass of `pnpm once` that couldn't be kept, which it says at once; and those of `ci`, whose machines end with their run. `ci` gives its passes to the Worker as before.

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
```
