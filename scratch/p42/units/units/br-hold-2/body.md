**A litigation hold goes by the subject of its dispute (item 1349)**

Until now any hold in the team stopped the removal of everything that belongs to no project, and so told people of a hold they can't see. From now on, while a hold stands:
- **refused** is only what a hold covers and where everybody who sees the thing may see that hold;
- **gone for good** is what its owner alone ever saw, unless they know of the dispute and say that it bears on it;
- **everything else** goes out of sight at once, for everybody, and the store keeps a locked copy that nobody can open. It goes a day after the last hold ended.

**Placing a hold** asks for one sentence on what the dispute is about, and who is told of it. Whoever is told reads that sentence, and not what the hold is on. Whoever places a hold counts as told. A hold with no sentence asks for one by a To-do.

**The question.** Where a member who knows of a dispute removes something that only they see, the same form asks whether it bears on each, with nothing chosen beforehand. Anybody else meets no question.

**One sentence** stands at every act that removes for good, hold or none. Beside a hold that stands: "Keep this Civicsmith until the hold ends."

**In the store.** `askHoldOf`, `registerLocks`, `fileGoes`, `isLocked`, `releaseLocked`, `destroyLocked`, `removedWhileHeld`. The engine copies each row by triggers that stand only while such a commit is open, so no package says which rows it removes. What follows a document's removal goes the way that one went. A file that a locked copy names keeps its bytes.

**New ops:** `tell_of_hold`, `hold_dispute`, `asked_to_keep`, `say_it_bears`, `destroy_locked_copy`. No AI may call them. `place_hold` takes `dispute` and `tell`.

**Who is told.** Whoever placed a hold hears of what went as unlawful to hold, and of what it covers that went out of sight, from the store's one feed in place of some 45, and of published documents deleted for cause from their own package.

**No hold is told any more** to a member who removes their own request to join a project they aren't in, words of a run over a project they left, or notes on a question opened to the team.

New tables only; no data is brought over.

**Not in it yet:** nine packages lock what they should refuse where an AI's words are involved; no evidence is lost by that. Taking locked copies out for a lawyer is item 1363.

**Must act:** nobody now. Whoever calls `place_hold` gives the two new arguments.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekF5xozhH8J6vGDZy6
