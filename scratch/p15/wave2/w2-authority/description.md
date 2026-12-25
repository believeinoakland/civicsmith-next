**What it does.** `packages/kernel/authority/contract.ts` is now the contract written on paper for the split (pull request #472). The members' part left with `claude/w2-members`. Three reads are new:
- `lifecycleReader`: whether a project is active, and who last closed or reopened it, and when.
- `ownProjects` (`own_projects`): the caller's standing in each project they take part in, in order of name.
- `projectOrigin` (`project_origin`): which project a clone was made from, told only to a caller who sees both.

The paper `splits/contracts/kernel-authority.ts` is deleted, and `splits/authority.md` points to the contracts.

**How it was checked.** `pnpm check packages/kernel/authority` passed on the first commit, with a test for each new promise. A blind check read that commit; its one finding, on the order of names, is mended in the second commit, which it hasn't read and whose tests I have no record of running here: `ci` runs them. `main` was then merged in without a conflict and brought no change to this package, so nothing was run again. After the merge `canon package-keys --check --since origin/main` is clean, and `canon merged --dry-run` would raise no notice.

**Contract changes.** Beyond the paper, none. Must act: nobody, since three reads and their types are new and every other item is as it was. Nothing uses them yet.

**Technical decisions** (for a harvest map §6 item)

`kernel/authority` after the split: a project's lifecycle, the caller's own projects and a clone's origin (technical, by the session under items 208 and 243).
1. Who closed a project is read from its own row, and who reopened it from its history. Tradeoff: two places, but no new column.
2. `ownProjects` puts a letter with an accent or a stroke among the plain ones, the order item 544 names as the next step for people, by a collator of one fixed language, so the order doesn't rest on the machine. Reading: that this order suits projects as well. Tradeoff: sorted in code and not by an index, since a member's projects are few; a Danish reader finds Ø beside O, not after Z.
3. `projectOrigin` answers `null` alike for no clone and for an original the caller may not be told of, an administrator included who is not in a hidden original, though they may know its name by other reads. Tradeoff: they learn less than they could, but the answer never tells that there is an original.
4. `projectStanding` and `ownProjects` make their answer by one function, so the two can't differ.

**Left open** (`docs/engineering/slices/port/owed/w2-authority.md`)
- `app/plane` gives `slice/projects` the `lifecycleReader` once that package has code.
- The screens where a project is chosen take `ownProjects`, and the project screens show a clone's origin.

**Known faults.** None.

**Notices.** None is open on `kernel/authority`. Landed past: `nth26ce81` (`kernel/store`), how a source's tables travel in a team's copy; this branch touches neither the store, nor the export, nor how any table is declared.

**Questions for Bob.** None.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
