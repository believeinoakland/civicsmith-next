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

**The casts.** The four the audit found, and ten like them, were never needed: with the parameter given the handle's own type, the compiler accepts every use. They are gone from eleven packages, and nothing else in those changed. One is allowed by its reason, in `app/plane/src/bound.ts`: a list of several kinds of work can't keep each one's types. Three findings are left to the units that hold the package, and stop nothing until one of these files is next changed: `slice/following/src/items.ts:176`, `intake/acquisition/src/items.ts:112` (both mended by typing the parameter `AnyOp`) and `found/jurisdictions/src/checks.ts:5` (`Raw = any`, which needs `unknown` or a stated reason).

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
- **A notice raised after a unit's first commit doesn't stand in its way,** but does in the next unit's. Otherwise work begun later could hold a finished unit for ever. *Tradeoff:* a unit may merge on a package that has just been asked to change.
- **What asks nothing of the code** is a requirement notice whose entry changed only in title, reason or place. A changed doc comment of a contract counts, since the promise stands there. *Tradeoff:* some notices that need only a look still hold a unit.
- **An open notice holds; one that is taken doesn't,** as the rulings say "open".
- **What an entry asks of code** is told by its kind and standing: requirement, rule, design, experience, screen and wizard ask, unless still open. *Tradeoff:* a rule that is met by not doing something may show as cited nowhere. The command's help says that its list is of places to look.
- **`ci` hands the canon's two secrets to a step of pull requests too,** to compare the key lists. *Tradeoff:* a pull request's own code runs with them. Whoever can push a branch here could already do that by changing the workflow, and a fork's pull request gets none.
- **A digest of built files, and no build in `ci`:** the engine takes minutes and a toolchain. *Tradeoff:* the digest shows that nothing changed since a rebuild was recorded, and can't show that somebody wrote one by hand.
- **The key lists are checked for changed packages alone,** so that a fold never fails somebody else's pull request.

## For the coordinator

- **Units started from now on are held until the notices below them are settled.** A clearing round, the lowest packages first, comes before the next landing.
- `claude/contract-lookup` stands on this branch and replaces the text of `canon outline` and one sentence of `units.js`; it is to merge after this one. Its report says what then becomes of `qmrg61ske`.
- The `ci` step has been read and its two commands run here; it runs for the first time on this branch's pull request.
- The numbers of Bob's answers were matched to the items as the task gave them; his list itself was not seen.
