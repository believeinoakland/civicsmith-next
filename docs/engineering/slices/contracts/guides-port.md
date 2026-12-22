# Report: the contract of `slice/guides`

22 December 2026, branch `claude/contract-guides`. The choices, limits and questions are in `guides.md`.

## What was done

- `packages/slice/guides` scaffolded as the merged packages are: `contract.ts`, `CLAUDE.md` (keys written by `canon package-keys`), `package.json`, two `tsconfig.json`. The root `tsconfig.json` and `pnpm-lock.yaml` name it.
- **Contract only.** Items are `declare`d, with no `src/` and nothing bound, as in the contract drafts of `slice/basis` and `slice/case-document`. Steps 3 and 4 of the task (implementation and tests) are left to the build.
- 17 ops, one slot (`registerRulesCheck`), two kinds of work, Civicsmith's library as data (empty).

## Checks

- The package's type check and `biome check` on its folder pass. No test was run, here or in the old repository: a contract round runs none, and there is none to run.
- All 29 citations' titles were compared with the canon and match. `canon stale --local` could not run (it needs `npm ci` in `tools/canon`).

## Old tests, triaged by title for the build (61; the test bodies were not all read)

| File | Tests | Verdict |
|---|---:|---|
| `acts` | 10 | reshape: write, retire, propose and their refusals; drop the approving review |
| `across` | 6 | reshape: share, take in, refusals; drop the channel and the missing slug |
| `check` | 8 | keep the shape and purity cases; drop the word lists and openers |
| `conduct` | 5 | reshape to the slot; "a check that throws" is now a defect |
| `library` | 6 | keep: an entry without approver or measured use, and read-only to teams |
| `procedure` | 12 | keep most: unsourced route, kind, order, label; drop the approver and the old table's migration |
| `reads` | 7 | reshape: the order in force, listing; drop table and row-number internals |
| `t46-words`, `declared-ops` | 7 | drop: words and declarations by the old process |

New cases the build owes: a review that changes nothing; author-only adoption; a withdrawal that restores the earlier guide; profiles that disagree; a run's member and no other; a proposal from a hidden project's run neither listed nor counted; a withheld guide with no substitute; every refusal code.

## Contract changes and notices

- No merged contract was changed. `slice/guides` is new, so no package uses it.
- Open notices taken: none (`canon notices w68ndd`: no open notices).

## Decisions

Listed with tradeoffs in `guides.md`. The main ones: immutable guides; one in force per kind, the last adopted; the assistant given nothing rather than another guide; the old word lists replaced by the assistant's own check; kinds of document a member may name; the run's member read from `kernel/credentials`.

## Questions

- **For Bob (3):** whether teammates read a guide before adoption (`t27grc`); whether a teammate may take one out of the team's (`t27grc`, `kd939c`); which of two adopted guides is in force (`gaj5pq`).
- **Technical (4):** own words for a procedure guide (`eg4sh8`); setting a proposal aside (`kernel/work`); who receives and measures library proposals (`gaj5pq`); citations as text.
- **Canon links owed:** `w68ndd` implements `0g18m6` and `vh1bas`, now reached only by `slice/filings`.

From stored memory, not the canon: Bob decides build order, and the later entry governs a contradiction. Both agree with `RULES.md` and §6.
