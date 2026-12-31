# br-chapter: what is left

Branch claude/br-chapter, on top of origin/claude/br-ends as of 5cdfa8b311 (taken in; take it in again before the runs if it moved). **No test has run.** Types, biome and package-keys: see the end.

## Read by nobody but its writer
Everything up to 71174defa0 has been read by two who didn't write it (findings.md). Unread by others:
- `norm-binding: a letter alone names a part of any section; ...` (src/taken.ts, two tests), of the second reader;
- **the merge of br-ends at 5cdfa8b311**, of the same: conflicts in norm-binding (binding.ts imports, contract.ts comment, CLAUDE.md) and norm-answers `boundHeld` (src/recorded.ts); `takes` added to br-ends' two new cases in open.cases.ts; the reason that norm-answers' new case expects ("date_undetermined").

## Runs, lowest first (once, together with br-ends')
New files first, by `pnpm -w once` in the package's folder; then the one `pnpm check` of each package.

| Package | New or changed file first | Then |
|---|---|---|
| substrate/norm-binding | test/part-taken.test.ts | check |
| substrate/standards | test/part-taken.test.ts, test/detail.test.ts | check |
| substrate/law | (one field in its cases) | check |
| substrate/obligations | (the same) | check |
| substrate/analysis | (the same) | check |
| slice/norm-answers | test/part-taken.test.ts | check |
| slice/determinations, success-records, breach-effects, counsel-packets | (the same one field; and tools/world-determinations) | check each |
| slice/case-checks | test/part-taken.test.ts | check |
| edge/words | | check |
| ui/subjects | test/taken-in.test.ts | check |

All above these rest on the changed contracts and are left to `ci`, those with CHECK_HOST among them.

## Doubtful, unproved while nothing ran
1. `substrate/norm-binding` part-taken, "that an adoption of one part went is told until ...": the letter also attests the vote; that `removed` names the letter once and nothing else is read from the code, not seen.
2. The same file, "which part an expunged document says was imposed goes with it": that one firing removes it, as in outside.cases.ts.
3. `slice/case-checks` part-taken: that the only cause after the second adoption is `standard_changed` (a new act is declared too).
4. Whether the cases of more than one incorporation come in the order they were recorded (binding.cases.ts rests on the same).

## Known and left
- `edition_in_force` names an edition that was adopted in part; nothing says an outcome by it.
- The page that takes up a proposal offers no provision (owed page br-chapter.md). `n2455b02g` weighs more now.
- When it lands, `n10egwgh5` and `n7zjxhx41` close.

- The page that records that a law takes in a standard names no section of the law (`standard-forms.ts`, `path: null`), so what a code takes in reads undetermined for a body that adopted only a part of that code.

## State at the end
- br-ends taken in at 5cdfa8b311. Typecheck of the whole: clean. Biome and `canon package-keys --check --since origin/main` clean. Contracts: norm-binding 83,455 bytes, analysis 98,317, obligations 98,903.
- **No test has run.** substrate/policies and substrate/judgments have one field more in a case each: `pnpm check` them too.
- If br-ends moves again: look for each new `recordAdoption`, `recordImposition` or `incorporate` in a case without `takes` (the compiler doesn't find it).
