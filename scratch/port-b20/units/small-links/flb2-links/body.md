A member who closes a plan and then takes a watch off it was told, on the closed plan's page, that something is withheld from them, when nothing is. The closed plan's copy had no way to tell a link taken back from one that the member may not see. `slice/watches` now answers that; `slice/plans`, which isn't on `main` yet, takes it up. Closes the flaw notice `naj94e2yr`, met whole.

**What it does.** One new item in `slice/watches`: `linksSeen(watches, ctx, links)` answers which of the links given the call may see, taken back or not, in the order given, at once and in a call of any class. It goes by `linkSeen`, the one judge that `planWatches` goes by. A link the call may not see, one never made, and one whose watch or plan is gone from the record (expunged or deleted) are all left out, and the answer never says which. `planWatches` is unchanged.

**How it was checked.** One new case in `test/workers/links.cases.ts`, in workerd: a link standing, one taken back after the plan closed, and one of a watch in a hidden project, asked by a member who sees all three and by one who sees two. `pnpm check packages/slice/watches` and `biome check` pass.

**Contract changes, and who must act** (`docs/engineering/slices/port/owed/flb2-links.md`):
- `slice/watches` `linksSeen`, new -> `slice/plans`: `standsTold` (`src/stands.ts`) asks it of the links a closed plan's copy holds, in place of the watches `planWatches` lists.

**Decision, as the text of a §6 item** (technical, decided by the session under Bob's delegation, items 208 and 243; none of it Bob's words):

> **Which links a call may see is answered for links taken back too.** In `slice/watches`, mending `naj94e2yr`. (1) A function of its own, `linksSeen`, and no change to `planWatches`: a list of what a plan relies on goes on leaving out what was taken back. (2) It answers the ids alone, not that a link was taken back, by whom or when: the closed plan's copy needs only sight. *Tradeoff:* a page that wants to say "taken back since" needs another item. (3) *Reading* of `m3nb22`: one hidden, one never made and one whose watch or plan is gone are left out alike. *Tradeoff:* a watch that was expunged or deleted after its plan closed still reads as withheld in the plan's copy, to everybody; telling it apart would tell somebody who may not see a watch that it had been removed. A watch that has merely ended keeps its link.

**Left open.** `slice/plans` shows the mend once its own branch takes `linksSeen` up. No known fault. No question for Bob.

**Open notices this lands past** (`canon notices --below slice/watches`), each on another package, untouched here:
- `nnkv475yw` (`substrate/entities`), `npgyc4c6c` (`substrate/obligations`): what those packages keep of a document that is expunged; nothing here reads or keeps it.
- `np0cg8nfd` (`substrate/entities`): a changed requirement on telephone numbers; no words of a document pass here.
- `n81025sf8` (`found/jurisdictions`): facts of the profiles that don't say whose they are; this change reads no profile.
- `ny5j1sk55` (`substrate/money`): the words of a figure's standing; no figure is read here.
- `n9451g4j7` (`substrate/organisations`): values kept in a proposed match of two people; not used here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
