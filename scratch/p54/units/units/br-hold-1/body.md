**What goes while a litigation hold stands that doesn't refuse it can be kept as a locked copy (item 1349, first landing)**

`kernel/store` can now keep a locked copy of every row that a commit updates, replaces or removes, in the same commit, where a judge says that a hold stands which doesn't openly cover the thing. The package that removes hears that no hold stands. Nobody can read a copy; it goes once the last hold has ended, and with what is destroyed as unlawful to hold, by a court's order or a listed demand.

**Nothing changes yet.** All of it waits for a judge to be registered (`registerLocks`), which no code does. Until then every asking is answered as before, no table is made and no row is written.

**In the store.** New: `askHoldOf`, `registerLocks`, `fileGoes`, `isLocked`, `releaseLocked`, `destroyLocked`, `removedWhileHeld`, and the rule "locked copies" in the contract's head. The code is in `src/locks.ts`. The copies are made by the engine, by triggers that stand only while such a commit is open, so no package has to say which rows it removes. A file destroyed whole takes what was locked with that whole file in it; a part that two documents share takes neither, and what else is locked of a thing that stays, as a letter of which one passage goes, stays.

**In the packages, all of it waiting for that judge:**
- What follows a document's removal says which one it follows, and goes the way that one went: `kernel/passages` (and with it the 21 packages of `whenExpunged`), `slice/import-keeping`, `slice/understanding`, `slice/assistant`.
- `intake/captured-files` and `slice/import-keeping` say which files go with what, and keep the bytes of a file that a locked copy names, without waking an idle team for it.
- What its member alone ever saw is asked of as theirs: a private note, a lead never shared, a standing question over no project, a request that stays with whoever asked, a run of the assistant over no project. Nothing that an AI is told or answers changes.

**For the packages above.** `delete_note` and `clear_standing` may refuse with `hold_unknown`, which has its words already. It can't be met before a judge is registered.

One small test file each in the store, captured-files, import-keeping, understanding, looks, standing, assistant and the feed.

**Must act:** nobody now.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
