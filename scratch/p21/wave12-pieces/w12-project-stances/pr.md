Wave 12 of the splits (§6 items 525, 528, 529 and 674).

**What it does.** `slice/project-stances` has its code: who may read a project (`gate`), its evidence bar, its stances with their record, conclusions and what would overturn them, a project's lens on its own reading, what is to be looked at again, and what it hands to the packages above. Every item of its contract is bound. It starts in `app/plane`, its acts and refusals have their words in `edge/words`, and `tools/world-stances` starts it for other packages' tests. A conclusion is refused on a question that the package which opened it alone concludes, as a contradiction's is (`concluded_elsewhere`).

**A moved question is told only to who may see what moved it** (unit `st-1`, `claude/st-1`, in this branch; the rest of `nhz76abt1`, mended in `slice/question-keeping` by pull request 841). The record's flag on a stance is told event by event. `project-cascades` keeps when each cascade it replays was set off, and by that `flagEventsSeen` answers of each event under a flag whether the caller is told. One withheld is in no cause, stamp, instant, item, page or refusal. A look settles what the member was shown and no more, going by a stamp, and is itself told only to whoever may be told of an event it settled. The record's flag goes once every event was settled or can be told to nobody.

**How it was checked.** `pnpm check` of `slice/project-stances`, `slice/inquiry`, `app/plane` and `edge/words`, all passed; the whole tree typechecks. Blind checkers read it against its contract, and what they found is mended, but the fault named below. For `st-1`, `pnpm check packages/slice/project-stances` passed whole, and only line breaks and words of comments changed after it; `slice/project-journal`, `slice/projects` and `app/plane` typecheck. A blind checker found three faults in it, all mended, each with a case in `look-again.cases.ts`.

**Contract changes, and who must act**
- `slice/inquiry` `Question` gains `concludedBy` -> none: whoever reads a question and concludes nothing needs nothing of it.
- `slice/project-stances` `stanceFlags`, `stanceWords` gain `sourceWithheld`, as `registerOpened` promises -> none.
- `slice/project-journal` `journalFlags`, `journalWords` gain the same -> none; the package has no code yet.
- `slice/project-stances` `ProjectStancesStart`, `openToAll`: comments alone -> none.
- `slice/project-stances` `FlagStands`, `lookAtStanceFlag` -> `slice/project-journal`, `slice/projects`: `FlagStands` has a `stamp`, and `seen` is that stamp and no more the last instant. Neither has code on `main`; their branches are told by hand, as no notice reaches them.
- `slice/project-stances` `flagEventsSeen`, `FlagEventSeen`, `flagLookSeen`, `FlagLookSeen` -> none: new, for the same two, by `port/owed/st-1.md`.
- `slice/project-stances` `LookAgain`, `lookedAgain`, `stanceWords`, `WordsAsked`, `stancesChangedSince`, `ProjectStancesConsumer`, `projectStancesRebuild`, `PROJECT_STANCES_PACKAGE`, `PROJECT_STANCES_READINGS`: comments -> none; a caller is told less.

`canon merged --dry-run` raises two, both stated in `port/owed/st-1.md`: `FlagStands` and `lookAtStanceFlag`, on `slice/project-journal` and on `slice/projects`.

**Decisions, as the text of a §6 item**

> **A project's stances are worked out from its acts, and each reader is told only what they may see of what moved** (DATE, decided by the session that built `slice/project-stances`, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A stance is worked out from its acts at each reading and kept nowhere else; each act keeps its place in its own file, so a copy put back has the feed as it was. *Tradeoff:* a stance with many acts costs as many small reads. (2) The item is asked of the stances under which something may have moved, not of every conclusion. *Tradeoff:* it comes at the next firing, and the stance's page says it at once. (3) A stance with a settled cause that lasts, or on another team's finding, is read again at each reading of a queue, since another member may be told of it as another cause. (4) *Reading:* scrutiny lowers a letter or sets a leg aside, and an inference statement that blocks refuses the inference; licences and patterns do nothing. (5) A statement applied to a leg that somebody may not see is told to them only as something withheld; one on a leg since purged is told to nobody, and ends as the project leaves the question. (6) Until `slice/projects` says which projects are open, only a conclusion that a published case rests on is told of as to be looked at again. (7) Who is told of an event under a flag is judged at each reading by what the act was on, so when each replayed cascade was set off is kept, also in a team's copy, until a purge. *Tradeoff:* a small row for each cascade that flagged something, never tidied. (8) A look goes by the names of the events shown, not by the last instant, since one before it may come to be told later. *Tradeoff:* a longer stamp. (9) A look answers `cleared` though the flag may stand on for others, since any other answer would tell that something withheld stands. (10) A flag left with events that nobody can be told of is cleared by the system within a day, with a note why. *Tradeoff:* it stands, unsaid, until then. (11) *Reading:* a second look at a conclusion is told to every reader of the stance, since it can be written with nothing shown.

The rest is in `docs/engineering/slices/port/owed/w12-project-stances.md`, "Decided".

**Known fault, open.** In `askStanceWords`: a member's words on looking at a flag are shown to nobody once every document that the flag's events concerned is purged, and they aren't found by the purged document's id, as `WordsNamed` promises (`arfayn`). Only the act's id finds them. The mend needs `slice/question-keeping` to answer what an act was on, and `slice/question-reading` to pass it on: `port/owed/st-1.md`, "Owed by others". Read in the code, not run.

**Left open.** That a stance on another team's finding stays among those the item asks of was read in the code, and no test shows it.

**Notices.** Closes `nt8wx8g3m` (`slice/inquiry`); `ntmdza55t`, `nw6w06rjn` (`slice/projects`); and, asking nothing of the code, `n4hr82v4d`, `nabg7kym7`, `nk35bb00p`, `nqdsbg4f1`, `nxkr7k89v`, `n5h8atqx1`. Met for this package alone, and left open for the others of the family: `np0pkbn1t`, `nn956x4st`.

Landed past, each on a package that this branch only uses, and none on what it changes:
- `slice/contradiction`: `njjmwtr9r`, `nwkk2zgnv`, on what `slice/reevaluation` is told.
- `slice/content`: `n344h1a9j`, on the file of an observation in a published case.
- NEXT WORKER: `ntfsvcyv1`, on `slice/inquiry` `setQuestionAside`, came at 05:02 UTC on 26 December. This branch changes that package, so it is to be mended here or in a unit before it; the mend is in `slice/question-keeping` too.
- NEXT WORKER: name the rest from a fresh `canon notices --below slice/project-stances,slice/project-journal,slice/inquiry,app/plane,edge/words`.

QUESTIONS FOR BOB: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
