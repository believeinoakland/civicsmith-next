# w3-ai-use: account

Branch claude/w3-ai-use, worktree /home/user/w3-ai-use, one commit on claude/w3-ai-use-cut, not pushed.

**Done**
- packages/slice/ai-use has its code: `src/use/` of slice/ai-accounts moved whole, with what it shared (names, running, tables' maker, ops, marks, outcome, shapes, instants, money, amounts, owners, words) written there as far as it is used. `startAiUse` provides six ops, registers `ai-use-upkeep`, and fills the slot by `registerUseOfAccounts`.
- packages/slice/ai-accounts publishes `accountsHeld`, `registerUseOfAccounts` and their types; `src/between.ts`, `table.ts`, `consumers.ts` and what only the use needed are gone; `ai-counts`, `send` and the use's tables went up.
- Both contracts equal their papers (compared by script, spacing and bindings aside: 51,295 and 83,894 bytes). Both papers are deleted.
- app/plane starts it last of the three; slice/restore's whole record binds its tables; edge/words has `codes/slice-ai-use.ts`, wording unchanged, keys `ai-use`, `ai-use.ai-attention.about`, `ai-use.moved-from.why`. No other package names the old keys.
- Page: docs/engineering/slices/port/owed/w3-ai-use.md. Key lists agree with the canon.
- Checked: `pnpm check` on the five changed packages: all passed but edge/words' own (two lists in its tests), mended, then passed. Type checks of ui/document, ui/entry, slice/plans, slice/assistant pass. Biome clean on the changed folders.

**Contract changes beyond the papers:** none. The papers held; step 5 wasn't needed.
Users to act: slice/assistant alone, in its own job (the seam from slice/ai-use, by `AiUseRoot`). `canon merged --dry-run` raises that one notice and no other.

**Faults found in what was moved, and mended**
1. Counts not received by the service for more than 31 days were dropped, though the contract promises each day until received. Now sent 31 days at a run until caught up. New case in calls.cases.ts.
2. A step outside any project paid by a project's account, and a connection's test of one, named that project in a row without arming the alarm that takes the name out after a purge. `wakeFor` now goes by the payer too. No case: accounts' own upkeep sets the alarm as well, so nothing shows it from outside.
3. `costOf` lost calls paid by a project's account once that project was purged. They are told now, with `payer` null. Asserted in waiting.cases.ts.

**Notices**
- n686j81az (yq0xme, the sentence "Until slice/ai-accounts is split" gone): taken, asks nothing more. Close with `canon notices-done n686j81az --by <number>`.
- Not taken: app/plane n2ajsad55, npkpqvx27 and slice/restore n049b2t3n, neqnpx95g, nrm72yf4t, nyrt5zb4p, nzk02016z, n6c5b8h02 are item 556's (the two kinds of copy); n23gykytp is slice/restore's test under load, in faults-now.md. This unit adds a few lines there and touches nothing they speak of. `canon notices --below` lists them, so whoever lands it decides on item 440.

**Tests**
- The eleven files of `test/workers/use/` moved, with their imports divided. slice/ai-use also got `own-ai` and `looks` cases, and cases in `lent` and `calls`: the halves of accounts' cases that prove choosing, presenting under a hold, and what is told.
- Accounts' cases ask `accountsHeld` over a stand-in that says nothing was used (`test/workers/support.ts`: `pays`, `paying`, `presents`, `trouble`, `mine`, `waits`, `note`).
- Changed proofs, for the checker: in accounts, a stranger's call for a sign-in in a program is `account_absent` where the seam says `hold_absent`; the seam's answer is proved in slice/ai-use's calls.cases.ts. For a connection of the keyholder's, `presents` doesn't judge who calls, as its contract says; the seam does.
- Accounts has a small case of its own for a purged project's accounts and key places, since the old one moved.

**Technical decisions**
- slice/ai-use's tables begin at one step, in today's shape, and nothing is carried over from slice/ai-accounts' old tables. Cost: a copy installed before this would lose its counts and holds; there is none (item 528: split before the first installation). `asked_by` is therefore never null, and the code for a null is gone.
- The new `team_setting` has no owner column, since it holds the team's alone.
- One consumer in place of two duties: a team that shares counts for the first time may wait until the upkeep's next daily run, up to a day.
- `MACHINE` is `machine:slice-ai-use`, so a refused credential's change is told under that name.
- Test fixtures (lists, routes, gate, signing, support) are copies in both packages, as slice/ai-catalog has its own. Cost: a change to a list's form is made in three places.

**For the lander**
- It lands after claude/p14-subjects-3 and claude/w3-member-sign-ins; it touches app/plane and edge/words.
- The two sentences of the canon named in w3-ai-contracts.md, "For the canon": `yq0xme` is folded already; `kafe1f` was not looked at here.

**Questions for Bob:** none.
