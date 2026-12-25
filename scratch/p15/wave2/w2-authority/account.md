# Account: w2-authority

Committed on claude/w2-authority, one commit on top of claude/w2-members (8cfaecdd). Not pushed, no pull request. Worktree /home/user/w2p-authority is clean. It must land after claude/w2-members, which had not merged when this was written.

**Done**
- `packages/kernel/authority/contract.ts` is the paper word for word, each function bound to its code. Compared by script: only the binding, line breaks and the order of the passed-on names differ. 74,529 bytes, about 470 under one checker's 75 KB.
- New: `lifecycleReader`, `ownProjects` (op `own_projects`), `projectOrigin` (op `project_origin`), and the types `ProjectLifecycle`, `LifecycleReader`, `ProjectOrigin`.
- The members' items passed on were in place already from w2-members, and I found none of the members' own code left here.
- The paper `splits/contracts/kernel-authority.ts` is deleted, `splits/authority.md` points to the two contracts, the package's CLAUDE.md names the new reads. Its keys match the canon (`package-keys --check`); no stale citations.
- Three tests, one for each new promise (`projects.cases.ts`, `readers.cases.ts`).
- `pnpm check packages/kernel/authority`: passed. Biome: clean.

**Not changed, though the task named them**
- `edge/words`: the new reads are looks and bring no new code or refusal. I judged this by reading its lists; its type-check and tests were not run here, `ci` does that.
- `app/plane`: it has nobody to give `lifecycleReader` to until `slice/projects` has code. Owed, on this unit's page.

**Contract changes beyond the paper:** none. Users of the new items: none yet. `canon merged --dry-run` raises one notice, `slice/action` (`expungeWords`, `WordsItem`, `authorityWordsExpungedUnderHold`): that is w2-members' change, stated on its page. This unit's page is `docs/engineering/slices/port/owed/w2-authority.md`; Must act: none.

**Notices on `kernel/authority`:** five open, none asks for more here: `nff7mmk7k`, `n44x1xgev`, `nqpdcgc5e`, `ntbtedhy6`, `nxv14t6em`. w2-members' description lists them all to be closed with its pull request. I closed none.

**Technical decisions**
1. Who closed a project is read from its own row, who reopened it from its history. *Tradeoff:* two places, but no new column; the row's `closed_by` was written and never read before.
2. `ownProjects` orders names with accented letters among the plain ones, as item 544 asks for people. *Tradeoff:* sorted in code, not by the index; a member's projects are few.
3. `projectOrigin` answers `null` to an administrator for a hidden original they are not in, though they may know its name by other reads. *Tradeoff:* they learn less than they could; the contract limits it to sight in full or by invitation.
4. `projectStanding`'s answer is now made by one function, shared with `ownProjects`, so the two can't differ.

**Faults:** I read all of `src/` and found none in behaviour; two comments were out of date and are mended (a fork's original, what the history holds). Nobody else has read this change.

**Questions for Bob:** none.
