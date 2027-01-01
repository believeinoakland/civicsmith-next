# A project tells that an event under a flag moved only to whoever may see the paper that moved it

Meets `npq02qs0z` with claude/br-case-words, which is merged here and mends the same for a question and for what was closed on it. Its side stands whole in `slice/question-reading` and `slice/reevaluation`.

**Before.** A project that selected an event, or whose work, milestones or accounts name one, told every member who sees the event that its day had moved, and when, though only a paper hidden from them had moved it.

**Now.**
- `slice/project-stances` (`flagEventsSeen`, `flagLookSeen`) asks `isFlagEventTold` of a moved date and a corrected participant, as it did of an act on a question, by the instant at which the cascade was set off. `slice/project-journal` and `slice/projects` go by it. Whoever may not be told is told nothing, and not that anything is left out; the flag stands on for whoever may.
- A member's look at such a flag is told to the same people, looks kept before this change included. Of what a project selected, and of its accounts, they have to see the event still, as before: time says who is told of a move, and not who sees the event.
- A look at any event is told only to whoever is told of what the event was of too (`flagLookSeen`, `nnjrw142b`). Before, a look at the flag on the project's work over a question that went whole was told to members from whom that question was withheld.
- Once the paper is purged, the words of a look at what it moved are found by it (`flagLookPurged`), since nobody is shown them any more. `substrate/time` answers by which papers a move is judged (`eventMovesOn`, with no sight, for a removal alone), and `slice/project-stances` is given its handle at the start.

**Rulings, with their tradeoffs**
1. One rule for a question and a project, asked of whoever set the cascade off. Tradeoff: a cascade from before time kept its grounds, or one that a project got before it kept when it was set off, is told to nobody and holds no flag back, as in `slice/determinations`. A true flag may be lost so; nobody could say to whom it may be told.
2. `withheld` isn't said of such an event. Tradeoff: a member who looks clears what they were shown and isn't told that the flag stands on; saying so would tell them what is hidden.
3. `time` is a new field of `ProjectStancesStart`, in place of one more reader in `slice/question-reading`, which another branch is changing. Three places start the package; all three give it.
4. The comments of `eventMovesSeen` and `eventMovesGone` were shortened to keep the contract of time under 100,000 bytes (99,963). They promise the same.

5. A member isn't given their own look once they may not be told of what it was on, as elsewhere in the three packages. Tradeoff: they can't name it then to have it expunged; whoever sees what it was on can, and once that is purged anybody can, by its id.

**Tests.** A new case, `projects/test/flag-look.test.ts`: a look at a hidden question that moved, and its removal once that is purged. Two new cases, `project-journal/test/flag-moved.test.ts`: a hidden paper's move, an open one's after it, both looks, the removal by the purged paper; and a participant whom a hidden paper names, corrected. Nothing in an old case was untrue. Types of every package that stands on `slice/project-stances` pass.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
