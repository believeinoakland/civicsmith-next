# Verifying how `ci` and the tests are run

A blind check of the change on `claude/tests-fast` against canon `6arkxn`, the groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`, the contracts of the packages it touches, and its task. No package's tests were run. A probe is the checker's own: a small checkout under this tool's code, or a case run in workerd, kept in the session's scratch folder.

Severities: `defect`, behavior that breaks a promise or a canon entry; `gap`, something unsafe, unsaid, undone or untested; `standard`, a departure from the standards.

## V1 (defect): a test in a deeper folder with a part's name keeps a stale pass

**Where:** `tools/build-cache/src/reaches.ts:99` (with `:81`); the `!test/**/{...}` patterns in the six packages' `turbo.json`; `tools/build-cache/src/suite.ts:23`

`suite.ts` gives a part only `test/<part>.test.ts`, so `test/deep/one.test.ts` is run by `test`. The exclusions match the name in any folder, so `test` doesn't count that file, and `wrongParts` takes it for the part's own by its bare name and says nothing.

**Evidence:** probe: with parts `one` and `two`, `test/deep/one.test.ts` ran under `test`, with no warning. It was then made to fail. The next `check` ran part `one` alone and passed.

**Breaks:** `6arkxn`; the README's "a new one needs nothing: it runs there"; the task's "a stale pass is worse than a slow run". No file in the repository has such a name today.

## V2 (defect): asking for one package's tests by Turborepo's own form leaves out its parts and says "Passed"

**Where:** `tools/build-cache/src/cli.ts:110` and `:114`

Parts are added only where an argument is exactly `test`. `pnpm turbo run @civicsmith/slice-inquiry#test` runs the remainder alone.

**Evidence:** probe: with part `two` failing, `cli.ts run @civicsmith/top#test` said "Passed: 1 task", 0 failed, exit 0. Only `top` had run.

**Breaks:** the README's "Asking for `test` asks for all the parts". `ci` doesn't use this form.

## V3 (defect): in `ci`, a suite whose test timed out or never settled is said to have passed

**Where:** `tools/build-cache/src/report.ts:72-87`

The line for each suite reads only `tests`, `fail` and `duration_ms`. Node counts a test ended by its time limit, or whose promise never settles, as `cancelled`, with `fail 0`.

**Evidence:** probe: a test with `timeout: 100` and one that never settles each ended with exit 1, `fail 0`, `cancelled 1`; `endsOf` gave `passed: a test, 1 tests` for both. The totals and the exit code are still right, so the log contradicts itself and the check stays red. The pictures tests have such a limit. The test of `endsOf` has no cancelled case.

**Breaks:** the task's demand that a report still says where a failure is.

## V4 (defect): a first migration that inserts by position is now refused

**Where:** `packages/kernel/store/src/bind.ts:161-165` and `:227`

`write_order` is now the first column of an append-only table from its first statement on. An `INSERT INTO ${t} VALUES (...)` in the migration that makes the table then has one value too few.

**Evidence:** probe in workerd: `CREATE TABLE ${t} (id TEXT NOT NULL, body TEXT)`, then `INSERT INTO ${t} VALUES ('a','b')`. The store before the change binds the package; this one refuses with `migration_failed`. With the columns named, both bind.

**Breaks:** `h6t7f0`, and the report's "No package's contract changed": what a migration may do did change, and neither the contract nor a test says so. A search of the packages found no migration that does this today.

## V5 (gap): the check of what a part leaves out misses three ways

**Where:** `tools/build-cache/src/reaches.ts:83-89` and `:95-96`

Each gave no warning, and then a pass from the cache after the file had changed (probes):

- **An exclusion from the root:** `"!$TURBO_ROOT$/packages/x/top/test/workers/one.cases.ts"` in part `one`'s own inputs. Turborepo honors it; the check compares patterns only with paths inside the package. After the part's own cases changed, nothing ran.
- **A name that isn't in quotes:** `const c = { one: 3 }`, then `` `./workers/${n}.cases.ts` `` over its keys.
- **A path joined with `+`:** `"./workers/" + n + ".cases.ts"`.

The README says `reaches.ts` checks that a part leaves out nothing "they or the shared files name", with no such limit stated for parts. None of the six packages does any of these today.

**Breaks:** `6arkxn`; the task's "only where that is honest and proven".

## V6 (gap): the slowest suites are not all split, and the full run was not measured

**Where:** `docs/engineering/slices/port/tests-fast-port.md:5`, `:33`, `:62`

By the report's own figures `slice/contradiction`, `case-drafts`, `docket`, `registers` and `operations` took 240 to 375 s in `ci` and stay whole, though `intake/capture` at 334 s was split. The time of a full run after the change is given as "not measured". The retry compares 461 s in `ci` with 38 s on another machine.

**Breaks:** the task, part A: split each of the slowest suites, and give both measures before and after. The report says this openly.

## V7 (gap): a time limit was tripled

**Where:** `packages/found/formats/test/pictures.test.ts:92`

The limit went from 300 to 900 s because one test took 294 s beside others. No assertion changed and the report says so. But the test still ends by the clock, so it still depends on load, only later.

**Breaks:** `56px7a`; the task's "none dropped, skipped or loosened". Whether a limit against hanging counts as loosening is for the coordinator to say.

## V8 (gap): a failed upload of the log turns the required check red

**Where:** `.github/workflows/ci.yml:83-90`

`actions/upload-artifact` runs in the required job with no `continue-on-error`. If the upload fails, the job fails though every test passed. `if-no-files-found: ignore` covers only a missing file. Read from the workflow, not tried.

**Breaks:** the task's "keep the required check's name and behavior".

## V9 (gap): in `ci`, a long failure points to a file no one can open

**Where:** `tools/build-cache/src/report.ts:99`; `tools/build-cache/src/cli.ts:205`

`ci` used to print the whole output. It now prints 150 lines of a failure, then "(N more lines in <the task's own log>)". That log stays on the runner: only `.turbo/check-*.log` is uploaded. The last line of the run does name the file `output`, which holds the rest for seven days.

**Breaks:** the task's demand that a report still says where a failure is.

## V10 (standard): comments that tell what the code used to cost

**Where:** `packages/kernel/store/src/bind.ts:149-152`; `packages/kernel/grammar/src/sha256.ts:127-128`; `tools/workers-test/README.md`, "What a case costs"

"reading all of them for each took most of its time", "took half its time" and "that is mended there" tell the history of the change. The reason for the present form is enough.

**Breaks:** `253mer`.

## Looked at, and sound

- **The six packages' parts:** each cases file is named by exactly one test file, each part leaves out only the others' tests, and `undeclaredReaches` finds nothing.
- **The moved tests** of `found/formats` are the same but for the time limit above.
- **The required check:** a part that is planned and not reached still fails the run (`codeOf`), and a part whose file is gone fails.
- **The store's shorter reading of the schema:** a statement is held to one by `judgeText`, and the views dropped only from the first step on are dropped by `makeAt` where a table is made again.
- **SHA-256** agrees with Node's over 3,000 random inputs of every length from 0 to 2,999 bytes.
- **A failing case in workerd** names its file and line; one thrown in another object names the line that called it.
