# `w12-users`: the users of the projects' family, brought into step

The users job of [`w12-projects-contracts.md`](w12-projects-contracts.md), "In what order", 3, by the table under "Handles". Five contracts, none with code that uses the family. No op, code or promise is changed.

- `slice/determinations`, `slice/escalation`: `DemandKindReader` and `OpenedReader` from `slice/project-stances`.
- `slice/filings`: the same two from there; `OwnWordsChecker`, and in the test of types `OwnSentence`, from `slice/project-journal`; `StakeUnread` stays with `slice/projects`. `checkOwnWords` and `ownWordsChecker` name the journal.
- `slice/plans`: the same two; `stances: ProjectStances` and `journal: ProjectJournal` in its start, in place of `projects`. It no longer depends on `slice/projects`. `ShortReader` names `slice/project-stances`.
- `slice/case-signing`: `stances: ProjectStances` in its start, beside `projects`. `startCaseSigning` and `judgeThinking` name `slice/project-stances`.
- `slice/projects`: passes on five types where it passed on seven. `OwnSentence` and `OwnWordsChecker` are gone from it, since nobody takes them there.

## Met

- `slice/determinations`, `slice/escalation`, `slice/filings`, `slice/plans`, `slice/case-signing`: their rows of `w12-projects-contracts.md`, "Handles", but for what comes with their code, below.

## Owed by others

With each one's own contract or code; until then its slot `registerOpened` stands as it was:

- `slice/determinations`: `stances: ProjectStances` in its start; it asks `gate`, `tellsOfSource` and `openToAll`, and its slot `registerOpened` goes.
- `slice/escalation`: the same.
- `slice/filings`: the same; and `ownMatter` of `slice/project-journal` for `NotOwnHidden`.
- `slice/plans`: the same three asked by the `stances` it has now, and its slot goes. It reads `stanceOf`, `barOf` and `projectChangedAfter` by `stances`, and `remindersLeft` by `journal`.
- `slice/case-signing`: fills `registerOpened` of `slice/project-stances` by `stances`; `projects` stays for `showStake`.
- `slice/assistant` (`InterviewQuestion`), `slice/case-preparation` (`LookAgain`, `OpenedTo`), `slice/action` (`DemandKindReader`, `OpenedReader`): their types from the package that has them, when their contracts are next written; and `slice/answer-check` (`InterviewQuestion`) with whoever lands it. The last of them ends the passing on.

## Must act

- `slice/determinations` * -> none: an import alone.
- `slice/escalation` * -> none: an import alone.
- `slice/filings` * -> none: two comments name another package, and promise the same.
- `slice/plans` * -> none: nobody calls its start yet.
- `slice/case-signing` * -> none: nobody calls its start yet.
- `slice/projects` * -> none: the two types it no longer passes on were taken by `slice/filings` alone, which is in step.
