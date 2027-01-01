# ct-1: account

Branch `claude/ct-1`, one commit on f98a4f4a3 (836), pushed; no pull request opened. Worktree /home/user/ct-1. No canon fold.

**Notices taken:** `njjmwtr9r` (`conflictsToDisclose`), `nwkk2zgnv` (`tensionsOn`). Both are still open: whoever lands closes them (`canon notices-done <id> --by <pr>`).
As I began, `canon notices --below slice/contradiction,slice/question-reading` also named n344h1a9j, nt8wx8g3m, n8a1e7ft1, nhz76abt1, n6pntc9rk and nn4vka7ja, on packages beneath. Run it again for slice/contradiction,slice/docket before auto-merge.

**Done**
- (a) `conflictsToDisclose`, in a call of class `scheduler` alone, reads the pinned version by `versionStanding` (slice/citing) and `chainOf` (slice/question-reading). Every other call still goes by `read_version`, so no member gets the wider read.
- The like of it: in the system's call the date a side's document states read `not_stated`, because its op refuses that call. It now reads `not_read`; the title is `null`. The contract says both.
- (a) `docketOwes` of claude/w10-docket-signing was wrong for some owners, by this cause: `conflictsRead` asks `conflictsToDisclose` in the system's context for the words of a side the owner may not see, was always refused, and so a conflict whose both sides the edition states was still owed. Mended here; nothing changes there. I read that code and did not run it.
- (b) `tensionsOn` takes `SideRestedOn` (a `Side`, or a rule with `portion: null`). A passage has the marks of the amounts read from it too; a whole norm, those of each portion. The 20 marks, `more` and sight are as before.
- (b) `ContradictionChanged` has `readFrom: { a, b }`: the documents an amount was read from, several for a table declared from several, none for any other side.
- The like of it on main: `slice/docket` (src/conflicts.ts) found no finding for a conflict on an amount, so it never owed one. It takes `readFrom` now.

**Contract:** 91,833 bytes. Changed: `tensionsOn`, `ContradictionChanged`, the comment of `conflictsToDisclose`; new: `SideRestedOn`. `canon merged --dry-run`: no contract notice raised. Users on main: slice/docket (changed here); ui/document and edge/words import the contract and use none of these; app/plane passes the handle on. What slice/docket-signing and slice/reevaluation drop or call is in docs/engineering/slices/port/owed/ct-1.md.

**Tests:** two cases in test/workers/telling.cases.ts: the system's call beside a member's, on a version rejected since; and the marks and `readFrom` of an amount and a whole norm, with a portion the call may not see.
- The first `pnpm check` of both packages failed in 5 tasks (7 cases), each by "Durable Object storage operation exceeded timeout", with the machine at load 26 and no assertion failing; the two new cases passed in it. Run again without any change of code, one package at a time: slice/contradiction and slice/docket both passed whole.
- slice/docket, slice/contradiction-acts, ui/document and app/plane type-check; biome is clean on the two changed folders.
- The mend in slice/docket has no case of its own: only an amount in a conflict held irreconcilable shows it, and claude/w10-docket-signing no longer has that file. Its existing cases pass.

**Decisions (technical)**
1. `chainOf`, not `basesHeld` as the notice suggests: `basesHeld` gives accepted versions alone, and the contract goes by the pinned version "whether or not that is held still". Cost: it resolves the whole chain, so it is slower for the consumer.
2. `marksOn` is unchanged: it says what stands beside a side as shown, and a passage is not itself wrong because an amount was misread from it. Cost: the two answer a passage differently, which the contract says.
3. `readFrom` is a field of its own, so `Side` and its key stay as they are. Cost: readers join two fields.
4. `readCandidate` still refuses the system's call, as the notice allows. So `sidesOf` of slice/docket-signing never gets an answer from its second round, and a conflict that ended since and whose sides the owner may not see counts as one that can't be told, as the contract of `docketOwes` says.
5. slice/docket was changed though the task only has it looked at: the flaw is the same one, and two lines mend it.

**Questions for Bob:** none.
