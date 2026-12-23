# One cache of passed checks

Harvest map §6 items 121, 123, 128 and 416; canon `6arkxn`. The tool, how to use it and what a pass rests on: `tools/build-cache/README.md`. No package's contract changed. The canon was not folded.

## What was done

- **The hashes** (`turbo.json`). A test's hash now holds its package whole, the code of every package below it, the lockfile's part, Node's version and platform, `tsconfig.base.json`, and, where a package says so, the machine's programs and files outside it. It no longer holds the tests of the packages below: a change to one test file of `kernel/store` ran 66 packages' tests before and runs one now.
- **The cache.** R2 bucket `civicsmith-build-cache` (objects expire after 30 days) and Worker `civicsmith-build-cache`, both new, in item 97's account. Nothing else there was touched. No secret is stored.
- **One command.** `pnpm check <folder>`, `pnpm turbo ...` and each package's own `test` script all go through it. It shows failures and totals, and keeps the rest in a file.
- **ci.** Compares with main as merged (it took in what main had brought); a failure stops only what rests on it; each pass is kept as it is made. Cancelling a run on a new push stays: it now loses only the tasks under way.
- **The process** (`units.js`, `level.js`, the building skill): that command alone, no whole suite when landing, main merged once, a failed run mended by the one failing file and pushed once, the builder's report unread until the verifier's findings are written.

## Stale passes found and closed

- `tools/workers-test/copies.ts`, and any file a package kept outside the folders listed, were in no hash.
- This machine has no `ssh-keygen`: the tests that need it skip here and run in `ci`. A pass here would have hidden them.
- `intake/acquisition` reads fixtures of `found/readers-civic`; `edge/words`, `app/plane`, `dist/bundler` and `tool/case-checker` read other packages' files.
- This worktree's installed modules were behind its lockfile. The command now refuses to run then.
- A file edited while its test runs: the pass is neither shared nor kept here.

## Proof

`tools/build-cache/test`: 30 tests, several with many cases, all new (there were none to port): every refusal of the Worker; one case for each kind of change that must, or must not, run a test again, by Turborepo itself; a pass made in one checkout found in another; a failure never kept; a killed run's passes kept; a cache that is down.

In `ci`, on pull request 314:

| Run | What the push changed | Tasks | From the cache | Ran | Failed | Minutes in tasks |
|---|---|---|---|---|---|---|
| 1 (51362261235) | everything: `turbo.json` counts for every task | 206 | 26 | 180 | 0 | 53.2 |
| 2 (51379435791) | main merged, with `slice/docket`, `slice/import` and a change to `slice/content` | 208 | 179 | 29 | 0 | 17.3 |
| 3 (51383801968) | main merged, with a change to `kernel/authority`, which most rests on | 218 | 107 | 111 | 1 | 44.0 |
| 4 (51393327460) | one small package, `tools/build-cache` (2 tasks); the other 35 are `dist/bundler`, which main gained meanwhile, and what rests on what it changed | 222 | 185 | 37 | 0 | 2.9 |
| 5 (51394299776) | what `dist/bundler` declares, and two more programs in `CHECK_HOST` | 222 | 204 | 18 | 1 | 4.4 |

**Passed here, not run by `ci`:** `slice/docket` and `slice/import` ran on this machine before run 2 (875 and 917 s); run 2 took both from the cache. The other way, 43 of `ci`'s passes were used here while run 1 was still going. Every test run 2 did run rests on a package the merge changed, checked against the packages' dependencies. After run 3 failed, run 4 took its 110 passes from the cache.

Run 6 (51395597502) changed only words: 222 tasks, 210 from the cache, 12 ran, 0 failed, 5.0 minutes. Those 12 should not have run. They are the packages that count the machine's programs, and with run 5 I had added pnpm to these, which `ci` installs at a new time each run; in runs 2 and 4 the six of them I checked came from the cache. Pull request 314 merged with that fault; the next one (323) takes pnpm out again. That the 12 now stay cached rests on runs 2 and 4; no run has yet looked them up since.

With `turbo.json` on main, only what a pull request touches is looked up. Run 7 (51396974424), one small package: 2 tasks, 0 from the cache, 2 ran, 0.1 minutes in tasks, 38 seconds for the whole check. The push after it changes only these words; its figures are in a comment on pull request 323.

A stranger, from `ci`'s runner (run 1): with no token, a token for another audience, or one altered, reading and writing are refused with 401, for a pass that is there and one that isn't. A fork's pull request was not tried: GitHub's documentation says that its write permissions, `id-token` among them, are lowered to read, and without `id-token: write` no token can be asked for.

## Decisions

- **A relay on the machine for each run,** because Turborepo takes one token for a run and GitHub's ends sooner. It also makes a cache that is down harmless. Cost: about 100 lines.
- **An undeclared reach is not an error:** the package runs each time, is never kept, and the totals say what to write. Refusing would have stopped units landing now.
- **Node's exact version counts,** and `ci` takes it from `.node-version` (22.24.0, this environment's). When the environment moves on, change that file, or nothing is shared; the totals say so.
- **`test` no longer waits for `typecheck`,** so a type error doesn't hide the tests' results. Both must pass.
- **The first pass under a hash stands.** A wrong one is removed by hand from the bucket, or ends in 30 days.

## Left open

- **A pass made here counts in `ci`,** though this machine runs as root and is faster. A test of this package that used `/root` passed here and failed when `ci` first ran it (run 3). A test that depends on the user or the speed of the machine should name `CHECK_HOST`, or be mended.
- **No signing.** Whoever may push a branch, or holds the account, could keep a false pass. It needs a key in the repository's secrets.
- **Type checks still run again when a package below changes only its tests,** as `tsc -b` builds in that order. They are short.
- **A case of `tool/browser-capture` races the page's load:** "no host is asked for a picture that the browser had not asked for" (`test/page.test.ts`, line 466) passed in runs 1 and 3 and failed in run 5 on the same code (no picture in the copy, one expected). It belongs to that package; I left it as it is.
- **The packages that start the machine's programs** (`CHECK_HOST`) are not shared between this machine and `ci`, nor when the runner's image changes.
- **The speed of single suites** is the next unit's: found/formats 1133 s, slice/inquiry 720, slice/contradiction 594, slice/steps 585, slice/following 567, intake/capture 538, found/calc 512 (run 1).

## Questions

None for Bob. Item 416 is recorded in `docs/harvest/rulings/416.md`. A question of another unit stands open on the same entry: whether a change to comments alone runs tests again (`q8bgcn5hw`, on `6arkxn`). Until it is answered, it does.

## Fixes

The blind verifier's 20 findings (`ci-once-verify.md`), each checked against the code: 19 fixed, 1 fixed in part (V8), none rejected. No package's contract changed, and no package's hash: every pass already made still counts. The Worker's behavior didn't change, so it needs no deployment.

The main change: Turborepo's own cache folder is off. The relay is the only cache it has, and decides what is kept before anything is written, here or for everyone. V2, V3 and V9 fall away with that. A machine's passes are now in `.turbo/passes`; what is in `.turbo/cache` is no longer read, and the shared cache still holds what this machine shared.

| Finding | | Why |
|---|---|---|
| V1 | fixed | A run stopped by a signal says "CUT OFF" and exits 143 or 130; one whose summary leaves out a planned task fails. |
| V2 | fixed | Once anything has changed, no later pass of the run is kept; which save it was no longer matters. |
| V3 | fixed | The relay finds nothing for a package that reads what it doesn't declare, so its test runs. |
| V4 | fixed | Only the words no hash holds are passed over: a package's own top CLAUDE.md and README.md, and documents no package declares. |
| V5 | fixed | Tried on the bucket with an object of my own, since removed: Cloudflare's API overwrites in spite of `if-none-match`. So a worker's machine looks first, and the size limit holds there too. Two machines writing at the same moment can still both write; the README says so. |
| V6 | fixed | Language, time zone and `CI` count in `CHECK_TOOLCHAIN`. While they are what they were, the hash doesn't mention them, so nothing ran again for this. The home and temporary folders differ between machines and can't count; the README says no test may rest on them. |
| V7 | fixed | The totals name each package with a test script and no test file. They don't fail it: 12 packages not yet built are so. |
| V8 | in part | The false comment is gone, and ci.yml and the README say what is open. The hole stays: item 194 records that branches needn't be up to date, and Bob's rule is that nothing runs after a merge. |
| V9 | fixed | An unsound pass is never written, so a killed run leaves none. |
| V10 | fixed | Every `pnpm turbo` that runs a task goes by the rules; `watch` is refused. `pnpm exec turbo` can't be caught, but what it keeps is no longer read by anyone else. |
| V11 | fixed | A reach from a package's own code must be declared for `code` too, which carries it to the packages above. None does so today. |
| V12 | fixed | The three forms are found, and programs started from `src/`. The README says what a search of the text can't find. |
| V13 | fixed | `cli.ts canon` keeps the canon tool's pass by the same rules. |
| V14 | fixed | `cli.ts since` looks up every test when the repository's settings differ; pnpm's settings now count in the hash. |
| V15 | fixed | The shared cache is left alone after 5 failures in a row, 20 in all, or a minute of waiting beyond 2 s an answer. |
| V16 | fixed | New tests: `cli`, `machine`, `once`, `workflow`. |
| V17 | fixed | `ci` says when no test ran, and looks at the packages when a file one of them declares changes. |
| V18 | fixed | The code and tests that would change with `6arkxn` cite it. |
| V19 | fixed | The comment is gone. |
| V20 | fixed | `tools/build-cache/CLAUDE.md` gives the reason. |

Run: this package's type check and tests (both passed), and the canon tool's tests through the new way (51 passed; the second call ran nothing). The changed workflow first ran on GitHub in run 51403335271 (below).

Questions: none for Bob.

## Landing the fixes

Main had nothing new to merge. `e2e/journeys`, `slice/registers` and `ui/feed` have landed, so their own `test` scripts now go through the cache, as every other package's does. That changed them, so they were run by `pnpm check`: 110 tasks, 71 from the shared cache, 39 ran, 0 failed. No other test was run here. `ui/feed` has no test file yet.

Pull request 324, merged on 23 December. Its own run and the runs of the four other pull requests that had main merged in with the cache on it (314), none of them with 324 itself in it:

| Run | Pull request | Tasks | From the cache | Ran | Failed | Minutes |
|---|---|---|---|---|---|---|
| 51400187794 | 320, `s-cover-hold` | 149 | 112 | 37 | 0 | 26.2 |
| 51400410093 | 305, `s-place-data` | 198 | 48 | 150 | 0 | 32.1 |
| 51403335271 | 324, this one: every test looked up, as `machine.ts` changed | 222 | 166 | 56 | 0 | 26.2 |
| 51404378880 | 325, `build-checks` | 147 | 97 | 50 | 0 | 21.7 |
| 51407594794 | 321, `s-resting-readers2` | 168 | 110 | 58 | 0 | 28.1 |

Together 533 of 884 tasks came from the cache. No test ran twice under the same hash in these five runs, by the hashes in their logs. 99 of the 111 test hashes of 324 are the same on this machine; the other 12 are packages that count the machine's programs, which differ here. Of those 12, 324 found two in the cache (`found/signatures`, `slice/seal-format`), kept a minute earlier by the run that a second push had cancelled (51403202230): what they count holds from one runner to the next, and a cancelled run's passes stand. It found none for the other ten, whose list of programs had changed since `ci` last kept them (323). 55 of its 56 new passes were kept; one request to the cache failed.

**The minutes have hardly fallen.** Each branch changed something low, and the same eight suites, of five to nine minutes each, rest on it: `slice/import`, `slice/inquiry`, `slice/steps`, `slice/contradiction`, `slice/following`, `slice/docket`, `slice/case-drafts` and `intake/capture`. They are what the next unit is for.

## For harvest map §6

The number is the discussion session's to give.

> **What a kept pass rests on, and who keeps it** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out item 416; `../../engineering/slices/port/ci-once-port.md` holds the reasoning). (1) A relay on each machine is the only cache Turborepo has: it decides what may be found and kept, and lets the tests run when the shared cache is down or slow. (2) `ci` shows a small Worker GitHub's own short-lived token; a worker's machine uses Cloudflare's API through its session. No secret is stored, so passes aren't signed. (3) A pass rests on the package whole, the code of those below it but not their tests, its part of the lockfile, Node's exact version, the platform, and the outside files and programs it declares. (4) A package that reads what it doesn't declare is run each time and never kept: a warning, not a failure. (5) A pass made on a worker's machine counts in `ci`. (6) The first pass under a hash stands for 30 days. (7) A run cut off fails. *Reading:* "tests that have passed" covers type checks and the canon tool's tests too. *Tradeoff:* whoever may push a branch could keep a false pass, and a test that depends on the machine's speed or user can pass here and be hidden in `ci`; in return no key has to be kept, and work done once counts everywhere.
