# ci-once: blind verification

The change was already on `main` when this was written (pull requests 314 and 323), so `git log origin/main..HEAD` was empty; it was judged as the diff from before 314 to 6b15072e. `tools/workers-test` has no `contract.ts` or `CLAUDE.md`, and the change is in `tools/build-cache`. No package's tests were run. The probes use copies of this code in small checkouts. The check was not wholly blind: the builder's report (`ci-once-port.md`) was read along with the code; every finding rests on the code or a probe.

Looked at and found sound: the Worker's checks of the token (issuer, audience, times, repository id, workflow, event, signature, RS256 alone) come before anything else; no secret in the code, the logs read or the summary; the relay asks for its own token; garbage or an empty body from the shared cache is a miss and the test runs; a failure is never kept; the Worker holds no state and takes its clock as an argument. **Not checked:** the live Worker, which this machine's network refuses, and GitHub's treatment of a fork.

## V1 (defect)

**Where:** tools/build-cache/src/cli.ts:88-95, 145; src/report.ts:33, 40

A run that is cut off says it passed and exits 0. On SIGTERM or SIGINT Turborepo stops its tasks, leaves them out of its summary and exits 0; cli.ts returns that code and prints "Passed". The tasks cut off are neither counted nor called "not reached". A worker's command that is stopped from outside reads as green.

**Evidence:** Probe s.ts: three packages, two of 15 s, stopped after 4 s. SIGTERM to cli.ts: exit 0, "Passed: 1 task". SIGTERM or SIGINT to the process group: exit 0, "Passed: 0 tasks ... 0 ran, 0 failed". The cut-off tasks themselves were not kept.

**Breaks:** The task: a cut-off run kept as a pass, a check green without having run; 6arkxn (only a pass counts)

## V2 (defect)

**Where:** tools/build-cache/src/changes.ts:27-33; src/cli.ts:104-109

A file saved twice during a run leaves a pass of unknown code in this machine's cache. watchOf knows only each file's latest ctime, so "the earliest change" is the last save. A task that ended between the two saves counts as untouched and isn't forgotten. The shared cache is safe (the relay withholds it), but every worktree of the machine takes the local pass.

**Evidence:** Probe p.ts: low#test runs 3 s, contract.ts saved at 2 s and 7 s: "1 passes forgotten" and low's artifact stays; with one save at 2 s, 2 are forgotten and it goes.

**Breaks:** 6arkxn; README "a pass made meanwhile is not kept"

## V3 (defect)

**Where:** tools/build-cache/src/cli.ts:70, 105-109; src/relay.ts:67

A package said to be "never kept, since it reads what it doesn't declare" is still answered from the cache. `barred` stops only the keeping of new passes: the relay serves reads of a barred hash, and a local hit is neither refused nor removed. A pass kept before the reach was seen (the file outside didn't exist yet, or the rule in reaches.ts was narrower) stands while the totals say the package is run each time.

**Evidence:** Probe r.ts (D2): a test fails if docs/x.json exists; it passes and is kept; docs/x.json is added. The next run prints "1 had passed before ... 0 ran" and "@civicsmith/top is never kept", exit 0; the test run directly exits 1.

**Breaks:** 6arkxn; README "is run each time and never kept"

## V4 (defect)

**Where:** tools/build-cache/src/changes.ts:21

watchOf skips every .md file, but the hash leaves out only a package's own top CLAUDE.md and README.md. An edit to a .md fixture or source file while its test runs goes unseen, so the pass is kept and shared under a hash of the text before the edit.

**Evidence:** Probes: watchOf gives null after test/fixtures/a.md changes; the same edit changes the package's test hash (u.ts). Such files exist: packages/found/readers-civic/test/fixtures/{budget,court}/README.md, packages/fleet/ocr-worker/{src/assets,test/fixtures}/README.md.

**Breaks:** 6arkxn; README "a pass made meanwhile is not kept"

## V5 (defect)

**Where:** tools/build-cache/src/stores.ts:37-42, 79-86; README.md:42

From a worker's machine a pass is written over whatever is there. README says "the first one under a hash stands"; that holds only in the Worker (artifacts.ts:47). The way through Cloudflare's API sends a plain PUT with no headers, so two machines, or a --force run, replace what is kept. It also skips MOST_BYTES. No test covers `keep` by that way.

**Evidence:** Read in the code: `headers` is `async () => ({})` and `keep` adds none. Not tried against the live bucket, so as not to write to it.

**Breaks:** README "How it reaches the bucket"

## V6 (defect)

**Where:** tools/build-cache/src/machine.ts:59-73; turbo.json:3-4

The environment the tool gives every test is in no hash. environment() sets TZ, LANG, CI, HOME and TMPDIR, Turborepo passes them to tests without counting them, and only suite.ts is a global dependency. Changing TZ in machine.ts makes no test run again: ci picks none and every old pass stands.

**Evidence:** Probe q.ts (H): after a change to tools/build-cache/src/machine.ts, `--filter=...[base]` picks no package's test. passes.test.ts:80 itself asserts that TZ and CI change no hash.

**Breaks:** 6arkxn (runtime and its versions); the task's (1): a hash holds everything that can change a result

## V7 (gap)

**Where:** tools/build-cache/src/suite.ts:21

A package with a test folder and no test file passes: `node --test` with a pattern that matches nothing exits 0. The pass is kept, and counted with the rest as if tests had run. A renamed folder or a wrong extension would go green the same way, and nothing says so.

**Evidence:** Probe: `node --test "test/**/*.test.ts"` in a folder without tests: "tests 0", exit 0. 13 packages are so now: dist/installer, ui/feed and slice/{action, assistant, case-preparation, case-signing, determinations, escalation, filings, plans, projects, registers, understanding}.

**Breaks:** The task: a check that goes green without having run and doesn't say so; gjgwft

## V8 (gap)

**Where:** .github/workflows/ci.yml:31-33, 64-65; repository ruleset "main"

"What is on main passed before it merged" isn't so. The ruleset doesn't require a branch to be up to date (strict_required_status_checks_policy: false), so two pull requests that each passed can merge into a main never tested as a whole. Nothing runs after the merge, and the base is now the main merged in, so a later pull request doesn't run what an earlier pair broke unless it touches it. The combination's hashes have no pass, but nobody looks them up.

**Evidence:** gh api of the rulesets; the step "The packages" runs only on pull_request. That nothing runs on the push is Bob's rule of 22 December; the unsaid hole and the false comment are the finding. A look-up on the push would cost only what has no pass.

**Breaks:** 6arkxn (the matching pass, not the merge, spares a run); item 128

## V9 (gap)

**Where:** tools/build-cache/src/cli.ts:104-109

Forgetting happens only at the end of the whole run. Until then Turborepo's local cache, which all worktrees share, holds the unsound and the undeclared passes; any other run may take them. If the command is killed outright, or Turborepo writes no summary (lines 95-98), they are never forgotten. Suites run for up to 19 minutes here.

**Evidence:** Probe r.ts: contract.ts edited while low's test ran, then SIGKILL: low's pass stays, and after the file is put back the next run says "1 had passed before". The window between worktrees is read from the code.

**Breaks:** 6arkxn; README "a pass made meanwhile is not kept"

## V10 (gap)

**Where:** tools/build-cache/src/cli.ts:50-53; package.json:9; README.md:13

`pnpm turbo` goes through the cache's rules only when the first word is `run`. `pnpm turbo test ...`, `pnpm turbo --filter=x run test` and `pnpm exec turbo run` start Turborepo bare: no CHECK_TOOLCHAIN or CHECK_HOST in the hash, no check of the installed modules, nothing forgotten or barred. Such passes are kept here under hashes that don't hold Node's version, so they outlive a new Node for the next bare run.

**Evidence:** Probe q.ts (G): `cli.ts test --dry=json` gives other hashes than `cli.ts run test --dry=json`, and CHECK_TOOLCHAIN has no value in it.

**Breaks:** 6arkxn (toolchain and runtime versions); README "`pnpm turbo run ...` goes through it too"

## V11 (gap)

**Where:** turbo.json:9-12; tools/build-cache/src/reaches.ts:82-88

A file outside its folder that a package declares counts for that package alone, not for those above it. The inputs are on `test`, and `code`, which carries a package to its dependents, doesn't have them. undeclaredReaches doesn't name the dependents either, since the reaching file isn't theirs. It bites where the reach is in src/ or contract.ts.

**Evidence:** Probe u.ts: low/contract.ts reads docs/a.json, declared in low/turbo.json; a change to it changes low's hash only, though mid and top use low; nothing is flagged. No package's src/ reads outside itself by such a path today; dist/bundler, which reads the whole tree and is used by dist/installer, is the likely first.

**Breaks:** 6arkxn ("the code of the packages it depends on, directly or not")

## V12 (gap)

**Where:** tools/build-cache/src/reaches.ts:18-21, 105-114

The search for undeclared reaches misses plain ways to write one: `join(import.meta.dirname, "..", "..", "low", ...)`, `resolve(import.meta.dirname, "../../../..") + "/pnpm-lock.yaml"` (a bare folder counts only inside `new URL(`), and `"./../../../pnpm-lock.yaml"`. A program is looked for only in test/ and container/, only when the file imports "node:child_process". README presents this as what guards both kinds of reach, and doesn't say what it misses.

**Evidence:** Probe u.ts: undeclaredReaches is empty for all three forms.

**Breaks:** 6arkxn; README "looks in every package's code for the last two"

## V13 (gap)

**Where:** .github/workflows/ci.yml:56-61

The canon tool's tests are outside the cache: `npm test` runs whole on every push to a pull request that touches tools/canon or ci.yml, though they passed on the same code a push before.

**Evidence:** Read in the workflow; reaches.ts:40 says Turborepo doesn't run them, and ci-once-port.md doesn't list it as left open.

**Breaks:** 6arkxn; Bob's order of 23 December (item 416)

## V14 (gap)

**Where:** tools/build-cache/src/machine.ts:12-19; README.md:25; .github/workflows/ci.yml:75

A change to the root tsconfig.json beyond its list of packages changes every hash, but the filter in ci picks nothing for it, so ci says "Passed: 0 tasks" and is green. The cost falls on every later pull request, which finds no pass for anything it touches.

**Evidence:** Probe q.ts (H): tsconfig.json changed, `--filter=...[base]`: no test task. The same with pnpm-workspace.yaml and .npmrc, which are in no hash (ci.yml:44 counts the first as a change to the packages).

**Breaks:** 6arkxn; README's table of what a pass rests on

## V15 (gap)

**Where:** tools/build-cache/src/relay.ts:36-48; src/stores.ts:9-10

A cache that is slow, not down, is never given up. Only failures count toward the 5 in a row, and an answer may take 20 s to read and 60 s to write. At 19 s an answer, a run of about 220 tasks, 4 at a time, waits some 17 minutes and the totals don't say why. One success also sets the count back to nothing, so a cache that fails 4 times in 5 is asked to the end.

**Evidence:** By arithmetic from the code; not measured. The tests cover only a cache that refuses at once.

**Breaks:** The task: the cache down, slow or full; relay.ts:2-3 "must cost a run nothing but the tests it would have saved"

## V16 (gap)

**Where:** tools/build-cache/test/

The parts that decide whether a pass is sound have no test: cli.ts (forgetting, barring, the lockfile check, signals, the exit code), and toolchainOf, hostOf and environment in machine.ts. passes.test.ts gives CHECK_TOOLCHAIN and CHECK_HOST made-up values, so nothing shows that they change with Node or a program. README:17 says passes.test.ts "proves each kind"; it doesn't for the root tsconfig, the programs or a declared file outside. V1, V2, V3 and V9 all lie there.

**Evidence:** grep of test/ for cli.ts, toolchainOf, hostOf and environment( finds nothing.

**Breaks:** 2nzkzj (a promise proved); gjgwft

## V17 (gap)

**Where:** .github/workflows/ci.yml:39-49

When a pull request changes neither packages nor the canon tool, `ci` goes green without a line that says no test was run or why; the log has only the list of files. The same list decides for a file outside packages/ that a package declares: a test that declares docs/... would be skipped though its hash changed. No package declares one today.

**Evidence:** Read in the workflow. Probe q.ts (H): Turborepo itself does pick a package whose declared docs/a.json changed; the workflow's list stops it first.

**Breaks:** The task: a check that goes green without having run and doesn't say so; 6arkxn

## V18 (standard)

**Where:** tools/build-cache/src/ (all files)

No code there cites the canon. The code that decides what a pass rests on and which are kept (toolchainOf, hostOf, watchOf, undeclaredReaches, startRelay, handle) would have to change if 6arkxn did. Only one test cites it; the tests of changes, reaches and stores prove the same entry and cite nothing.

**Evidence:** grep "canon:" tools/build-cache/src: none.

**Breaks:** jjnbmj, c5whws, n51h7f

## V19 (standard)

**Where:** .github/workflows/ci.yml:65

A comment carries process: "(Bob, 22 December 2026)".

**Evidence:** Added by this change.

**Breaks:** 253mer

## V20 (standard)

**Where:** tools/build-cache/package.json:9-13

A new third-party dependency, @cloudflare/workers-types, has no recorded reason: the folder has no CLAUDE.md, and README doesn't mention it.

**Evidence:** Read in the folder.

**Breaks:** vg78jc
