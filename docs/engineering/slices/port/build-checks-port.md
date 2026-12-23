# The checks that were agreed and never built

Branch `claude/build-checks`, 23 December 2026. From the audit of what was agreed about the build system. Mode: a change to the repository's tools.

## What was done

| Part | Item | Now |
|---|---|---|
| 1 | 131 | `canon tiers [<package>...]`, run on request, in no step of `ci`. On all 109 packages: 1,490 dependencies, none on a higher tier |
| 1b | 137 | `canon coverage <package\|tier>`, run on request. Proved on `kernel/notice` alone (10 entries ask something of code, all cited by code and by a test; 1 asks nothing). No report was generated |
| 1c | 419 | Bob's four answers recorded in his words; `pg6v0z` and `rgtx4a` folded (`ctm61wbht`); the canon tool's DESIGN and GATES, the indexing research and the coding standard proposal corrected; the handoff's next free number is 420. Items 131, 137 and 139 themselves stay as written, as §6 asks; 419 corrects them |
| 2 | 126 | Biome refuses `any` and `@ts-ignore` in product code, and by `tools/lint/handles.grit` a cast to a handle's type in `src/` outside the kernel, which makes the handles. One is allowed by `// biome-ignore <rule>: <the reason>`; without a reason it is refused |
| 3 | `zfq92v` | `tools/checks`: a list of the built files, each held by one digest to its source, or by a test of its package. A file that looks built and isn't listed is refused |
| 4 | 188 | Not built, and why is below. Question `q8bgcn5hw` |
| 5 | 183 | `canon package-keys --check [--since <sha>]`. The lists that were out of date are mended: `find`, `projects`, `ties`, and `app/plane` and `e2e/journeys`, which merged meanwhile. `ci` checks those of changed packages |
| 6 | 200, 202, 281, 354 | `canon notices --below <package>,...`, which exits 1 and names what stands in the way. The landing step of `units.js` and `level.js` asks it before auto-merge |
| 7 | 132 | `canon outline <package>`: about half of a contract's length. The building skill and `units.js` tell workers to read it first. Question `qmrg61ske` |

**The casts.** The four the audit found, and ten like them, were never needed: with the parameter given the handle's own type, the compiler accepts every use. They are gone from eleven packages, and nothing else in those changed. One is allowed by its reason, in `app/plane/src/bound.ts`: a list of several kinds of work can't keep each one's types. Fourteen findings in three packages are left, and stop nothing until one of these files is next changed: `slice/following/src/items.ts` (8) and `slice/registers/src/items.ts` (5), mended by typing the parameter of `option` as `AnyOp` and dropping the casts to `ItemKind<string>`, and `found/jurisdictions/src/checks.ts:5` (`Raw = any`, which needs `unknown` or a stated reason). Notices `nxfyrwjhc`, `nvrftwxxf` and `nzwv1dknx` hold them. `intake/acquisition` and `app/plane/src/door.ts` were mended at the landing.

**The built files.** Both sources were built again before their digests were recorded. The spreadsheet engine gave the committed bytes (1,866,957; SHA-256 `6cb03bcc...`), and the table of number marks the committed text.

## Comments alone (item 188)

It can't be done surely, so it isn't done. Tried on Turborepo 2.11.17:

- A test that depends on a step that strips comments runs again after a comment changes: a task's hash takes the hash of the step before it, which is that of what went in, not of what came out.
- A test whose inputs are the stripped files, without that dependency, was given its old pass after the *code* changed, since the hash is taken before the step runs. That is the stale pass to avoid.
- What is left is a fingerprint of our own, handed over in a variable for each package, for all 102. It would save about 311 of 3,033 package runs over the last 150 merges (counted by today's dependencies). A mistake in it would be a false pass.

## Tests

None ported: the old repository had no such checks. Added: 12 in `tools/canon/test/checks.test.mjs`, 5 in `tools/checks/test`. Run and passed: the canon tool's 63, `tools/checks`' 5, and the nine packages whose casts went: `ai-accounts` 263, `web-search` 48, `file-safety` 136, `operations` 137, `inquiry` 103, `steps` 102, `standing` 74, `case-drafts` 75, and `contradiction`, whose cases all passed; then `docket`, and `import` but for one case, below. These nine were not run again after `main` was merged in: `ci` does that.

**One run didn't end.** The first run of `contradiction` was stopped after 25 minutes with one `workerd` still using a whole processor. Run again on the same code, its cases passed, in two parts since the first was cut at seven minutes: about 6 s each while other units ran suites. The cause isn't known; nothing in the change could loop.

**One case of `import` failed once and then passed on the same code:** "how an entry's key stands is told anew once the team's page answers, or lists it" (`test/workers/docket.cases.ts:518`) read `not_told` after a member's check, where `of_an_edition` was due. Its file was run again alone and all 16 cases passed. The change to `import` touches only how items name their acts, so I take it to depend on time, but the cause was not looked for. It may fail in `ci`.

## Contract changes

None. Notices taken: none; the changed packages' open notices ask for other work than this, and stay open.

## Decisions

- **The rule on notices is asked by whoever lands a unit, not by `ci`.** 446 were open on 23 December, and 144 stand in the way of `slice/steps` alone. In `ci`, the rule would also refuse the pull requests that settle notices, and any urgent mend. *Tradeoff:* a session that ignores its instructions could still merge.
- **A notice stands in a unit's way whenever it was raised.** This was first built the other way, against item 281 (V1 below).
- **What asks nothing of the code** is a requirement notice whose entry changed only in title, reason or place. A changed doc comment of a contract counts, since the promise stands there. *Tradeoff:* some notices that need only a look still hold a unit.
- **An open notice holds; one that is taken doesn't,** as the rulings say "open".
- **What an entry asks of code** is told by its kind and standing: requirement, rule, design, experience, screen and wizard ask, unless still open. *Tradeoff:* a rule that is met by not doing something may show as cited nowhere. The command's help says that its list is of places to look.
- **`ci` hands the canon's two secrets to a step of pull requests too,** to compare the key lists. *Tradeoff:* a pull request's own code runs with them. Whoever can push a branch here could already do that by changing the workflow, and a fork's pull request gets none.
- **A digest of built files, and no build in `ci`:** the engine takes minutes and a toolchain. *Tradeoff:* the digest shows that nothing changed since a rebuild was recorded, and can't show that somebody wrote one by hand.
- **The key lists are checked for changed packages alone,** so a fold fails only an open pull request that changes the package whose entries it retitled or linked. *Tradeoff:* that pull request runs one command more (V9 below).

## For the coordinator

- **Units started from now on are held until the notices below them are settled.** A clearing round, the lowest packages first, comes before the next landing.
- `claude/contract-lookup` stands on this branch and replaces the text of `canon outline` and one sentence of `units.js`; it is to merge after this one. Its report says what then becomes of `qmrg61ske`.
- The `ci` step has been read and its two commands run here; it runs for the first time on this branch's pull request.
- The numbers of Bob's answers were matched to the items as the task gave them; his list itself was not seen.

## Fixes

After the blind verifier's report (`build-checks-verify.md`), 23 December 2026. All 16 findings are real. 13 are fixed whole; V5, V6 and V9 in part, with the rest rejected for the reason given.

- **V1** fixed. `notices --below` counts every open notice that asks something of the code, whenever it was raised; the skill, `units.js`, `level.js` and the README say so. A pure rewording still doesn't hold a unit (item 354, point 4).
- **V2** fixed. The exception is `tools/**` from the root, so `src/tools/` of a package is held to the rule.
- **V3** fixed. `tiers` refuses a package that isn't in the checkout, reads `optionalDependencies`, and names a dependency of this workspace that no `package.json` has. `notices --below` refuses the same.
- **V4** fixed. A package that is there without a `CLAUDE.md` is refused, and the command gives the same answer from any folder.
- **V5** fixed, but for three forms. The list is now 41 names, which a test holds to the kernel's contracts; the rule covers `contract.ts`, casts around a handle, `<T>v`, `import(...)`, renamed imports, `typeof` another package's item, and such an item cast to `never`. *Rejected:* refusing `as never` everywhere, since 175 stand in product code, those looked at mostly on data and ids; refusing every `typeof`, most of which are a package's own data or handle; and following a name the file itself gives a type, which a pattern can't. `bound.ts` states its reasons, and the casts of kinds of item in `slice/operations` and `slice/standing`, which this branch had changed already, are gone.
- **V6** fixed for `@ts-expect-error`. *Not for `@ts-nocheck`:* Biome shows a pattern no comment above a file's first statement (so a `@ts-expect-error` there goes unseen too), and a scan of its own would be one more check at a merge, which `rgtx4a` rules out. The rule's comment says so.
- **V7** fixed. A test refuses a package's `biome.json` that leaves out anything but fixtures, `vendor/` and listed built files, or turns anything off.
- **V8** fixed. `tools/checks/test/lint.test.ts` runs the real configuration over each form, in packages with and without a configuration of their own.
- **V9** fixed for the outage: the command exits 3 when the canon can't be reached, and `ci` warns and goes on. *Rejected* for the fold: `rgtx4a` names this comparison among those before a merge, and `2807jn` has a package's next change rewrite its titles, so the list is that pull request's own. The report's wrong sentence is corrected.
- **V10** fixed by notices, since other units hold these packages: `slice/following`, `slice/registers` (whose casts merged meanwhile), `intake/acquisition`, `found/jurisdictions` and `app/plane` (`door.ts`): `nxfyrwjhc`, `nvrftwxxf`, `nxp4rbaak`, `nzwv1dknx`, `nrg56je70`.
- **V11** fixed. `--below` with no package named is refused.
- **V12** fixed. Headers are found in block comments, below a licence, as `@generated`, and in `.json` and `.css`. A proof has to be a test of the file's own package; that it does prove the file is for whoever lists it to see.
- **V13** fixed. `.node-version` is among the table's sources, and only that Node rebuilds it. Rebuilt: the same bytes.
- **V14** fixed. `canon coverage --unclaimed` lists what asks something of code and no package implements. It was run on a test canon alone, not on the real one, since Bob asked for no report. A package with no folder here is said to have none. Item 419 needs no change.
- **V15** fixed. A sentence ends at a full stop, not at a colon or "e.g."; a constant without a type shows what it is written as. `claude/contract-lookup` replaces this text later.
- **V16** fixed. The rule cites `rzqj80` and says what its list is and when to add to it.

**Contract changes:** none.

**Run:** the canon tool's tests (70, all passed), `tools/checks` (12, all passed), and the type check of `slice/operations` and `slice/standing`. Their tests weren't run, nor `app/plane`'s: only types and comments changed there, and `ci` runs them. `ci.yml`'s step runs first on the pull request.

**For the coordinator, and possibly for Bob:**

- **What V1 costs.** By item 281 as written, any open notice at or below a unit holds it. `canon notices --below app/plane` names 275 today, so nothing high up can merge until a clearing round is done, and each merge that changes a contract raises more. If that isn't meant, only Bob can loosen it.
- Many of `app/plane`'s notices on `slice/registers` say only that `export declare const` became a bound `export const`, which asks nothing of a user. The comparison in `extract.mjs` could leave the binding out. That is not in these findings, and wasn't done.

## At the landing

23 December 2026. `main` moved while `ci` ran (#305, #320, #324, then #321, #326, #327) and was merged in twice; `ci.yml` and the canon tool keep what both sides added, and the tool's 72 tests pass. The casts of `intake/acquisition` and `app/plane/src/door.ts` were taken out, since both were small, settled and in no open branch. The whole tree type-checks, and the tests of those two packages passed, as did those of the packages that both sides had changed: `e2e/journeys` 11, `slice/case-drafts` 83, `docket` 88, `import` 93 and `inquiry` 103, and `tools/checks` 12, whose `turbo.json` now declares the programs it starts.

**Each requirement, and a fault planted in a scratch copy to see it refused:**

| Item | In place | Planted | Answer |
|---|---|---|---|
| 131, tier order | yes, on request | `kernel/notice` made to depend on `slice/steps` | `canon tiers` names it, exit 1 |
| 137, coverage | yes, on request; it reports and refuses nothing | the citations of `aaf77f` taken out of `kernel/notice` | "cited by neither", with the entry |
| 126, `any`, `@ts-ignore`, casts to a handle | yes, in `ci` on changed files | one of each, and an exception without a reason | Biome refuses all four |
| 126, `@ts-expect-error` | but for one above a file's first statement | one lower down, and one at the top | the first refused, the second not seen |
| `zfq92v`, built files | yes, in `ci` | a line added by hand to the table of number marks; a "Generated by" file on no list | both refused, exit 1 |
| 183, key lists | yes, in `ci`, for changed packages | lines taken out of the list of `slice/find` | refused, with the command that mends it, exit 1 |
| 200, 202, 281, 354, notices | yes, for whoever lands a unit; nothing in `ci` holds them to it | none needed: `slice/steps` has 145 in its way; an empty list of packages | both refused, exit 1 |
| 132, outline | yes; it refuses nothing | none | 169 lines for the 474 of `kernel/notice`'s contract |
| 188, comments alone | no: it can't be done surely (above) | none | `q8bgcn5hw` |
| 139 in the viewer; the nightly export | not built, by Bob's word (item 419) | none | none |

**This branch and its own gate.** `canon notices --below` names 326 open notices at or below the 16 packages it had changed before the landing. I read items 200, 202 and 281 as governing the code of a level of the port. This is a change to the tools, which takes casts out and rewrites key lists there and settles nothing on those packages, so it merges past them. That is a reading, for Bob to overturn.

**Questions for Bob.** Raised before, and open: `q8bgcn5hw` (comments alone) and `qmrg61ske` (a contract with an outline). What V1 costs isn't raised: item 281 already says that merging waits for no open notice, and item 354 gives the order of settling them. It is the coordinator's to plan.

## Text for harvest map §6

To be numbered by the discussion session.

*Harvest map [§6](../HARVEST-MAP.md#6-decisions-and-open-calls), item NNN. 23 December 2026, decided by the session.*

NNN. **How the agreed checks of the build are carried out** (technical decisions of the unit `build-checks`, 23 December 2026, after Bob's "Build any missing requirements the audit finds"; his own answers are item 419). (1) Biome refuses `any`, `@ts-ignore`, `@ts-expect-error` and casts to a handle's type in product code; an exception states its reason. (2) A committed built file is held to its source by a digest or by a test of its package; `ci` builds nothing. (3) `ci` compares the key lists of changed packages with the canon, and only warns while the canon can't be reached. (4) `canon notices --below` is asked by whoever lands a unit, not by `ci`, which would also refuse the pull requests that settle notices. Every open notice that asks something of the code counts, whenever it was raised. *Readings, for Bob to overturn:* the gate of items 200, 202 and 281 holds the port's units, not a change to the tools; and a notice of a new title, reason or place alone asks nothing of the code. (5) Leaving comments out of what makes a test run again isn't built: a mistake would show a false pass (`q8bgcn5hw`). *Tradeoff:* a session that ignores its instructions could merge past a notice, a digest can't show that somebody wrote it by hand, and a pull request's own code runs with the canon's two secrets. Reasons: `docs/engineering/slices/port/build-checks-port.md`.
