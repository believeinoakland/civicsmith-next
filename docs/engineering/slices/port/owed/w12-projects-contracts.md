# `w12-projects-contracts`: the contracts of `slice/project-stances`, `slice/project-journal` and `slice/projects`, on paper

The papers are [`slice-project-stances.ts`](../../splits/contracts/slice-project-stances.ts), [`slice-project-journal.ts`](../../splits/contracts/slice-project-journal.ts) and [`slice-projects.ts`](../../splits/contracts/slice-projects.ts), made from the contract of `slice/projects` as `main` had it at `08e06de12`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-project-stances.ts` | 85,840 | 87,674 |
| `slice-project-journal.ts` | 65,572 | 67,776 |
| `slice-projects.ts` | 82,474 | 84,230 |

**The selection is in `slice/project-journal`, against the drawing.** Written as drawn, `slice/project-stances` came to 88,581 bytes, some 90,800 bound: past the line at which it is cut again, and `ORDER.md` and the drawing name this cut. The selection has a table of its own, no other package's code or contract uses an item of it, and `tieToClaim` of the journal uses its types. Nothing else moves but `NotFlaggedHere` and `CauseWithheld`, which go to the lowest piece that answers them.

`slice/project-stances` and `slice/projects` have two checkers each, since both pass 75,000. The halves of the first part at the section "a project and its questions" (36 KB and 50), those of the second at "progress and the gaps" (40 and 43). The journal has one.

`main` has the 219 items of the drawing's list, none more and none fewer. By script each stands in exactly one paper, but for `RegistrationRefused` and the private `ActRefused` and `OwnerRefused`, which each has that needs them, and the fifteen that are divided, each part under a name of its own (below, "Owes", names). What reads otherwise than on `main` stands under "Changed", every item with its reason; every other reads as it did, word for word, but for the handle it takes. The papers were type-checked together with every paper on `main`, wave 10's and 11's among them, and with the fifteen slots that their readers fill. No paper passes an item on.

## Met

On paper, for the units that write the code to make true. The notices are closed by the pull request of the piece named, not by this one.

**`slice/project-stances`**

- `gate` and `openToAll` (`ORDER.md`, "Contract first"). The table before `NotForYou` has every caller. One answer says how the caller reads the project, whether they may act in it, and why not. `slice/project-journal`, `slice/projects` and the packages above ask it and judge nothing again. With it `tellsOfSource`, so that how far a project was opened has one holder.
- `registerLife` and `lifeOf` (the same). Until the slot is filled, and where it answers `null`, nobody is told anything that a closed project isn't told, and no act or read changes. It asks no caller and applies no sight. The journal reads it here.
- `thingsSeen` (F2, and the first of "To be settled before code"). `wholeRestriction` of `kernel/record` answers for a bundle held no longer as it stood when it went, in a copy put back too, so no limit is kept beside a reference. A thing purged, which would answer as one that everybody could see, is `untold`: `purgedBundle` tells it, and in a copy put back that the record has nothing at all of a bundle that the work names. So the third word that `OWED.md` asks for isn't needed here. Of a row the record keeps nothing, so it is `untold` too: shown to nobody. A flag with such a cause says so to everybody alike (`FlagStands.untold`), and can be cleared.
- `ntmdza55t` (C2): `LookAgain.stamp`, and `seen` of `lookedAgain` and of `conclude`, which would else have closed unseen causes in the same way.
- `nw6w06rjn` (C10): the table before `StanceState`, `ProjectReading.idle`, `stancesTaken`. A statement whose lens has moved still counts, as in `slice/question-keeping`, shows as bias debt (the third of "To be settled"), and can be taken off, as an idle one can. One on the claim ends with the conclusion, and with a conclusion on another version.
- `np0pkbn1t` (C1): `project-forgetting` is gone. A conclusion's claim is read from `slice/citing` at each reading and kept nowhere here. The journal's part is `StatusReport`, and that of `slice/projects` `expungeFromProject`.
- `LookAgain` says what it says nothing of: a cited passage that a newer copy changed. `slice/citing` tells who cited it and answers at the citation, and `6qe22n` lets nothing ask it as a page is drawn.
- The number told with a drawing rises too where the claim adopted, or the version's name, was expunged: `slice/inquiry` passes over a number it has had, and would have kept the claim.
- C4, and `w8-inquiry-contracts`: `conclude` takes `limited`; it and `standOn` refuse `hunch_uncleared`; what `acceptOwnVersion` refuses is passed on, `question_over` among it.
- C11: `projectStancesRebuild`, `drawingsWillBeTold` at the start, `drawingsAllTold` by `project-drawings` once a round left none untold.
- `registerOpened`: what it opens in each piece, and that it opens no act; `thinkingOf`: that nothing else is ever public.
- `slice/projects`, "read `questionsChangedAfter` as it now is": `project-stances-moved`. "Its consumer `project-cascades`": it stands here, for all three. "Fill import's `registerProjects` with `importReader`": the reader is here.

**`slice/project-journal`**

- C12: `NotOwnHidden` is judged by `ownMatterReader` of `kernel/authority`, made since.
- C15: a rule in the head, `keepOwnWords`, and `OwnWords.kept.withheld`. No resting reader is brought.
- Reminders (T6): kept with `JoinedSinceReader`'s answer, so that they end when their member leaves though nobody looks. The package has no consumer.
- `registerOwnWordsChecker`, for filings' `ownWordsChecker`.
- What a member who left had kept: what the contract had already, in `ifTheyLeave`, `withdrawAccount`, `remindersLeft` and `ownWords`.

**`slice/projects`**

- `nbp0kcj25` (C8): `setCondition`, `watchWork`.
- `nyj7mze7j` (C16): `startFrom`, `bringJournal`. The reason given for a step holds for anything that only the first project's members could see, so nothing limited to it alone is brought either; the caller, who has joined it, is told that something was left there (`keptThere`).
- `n54cfz117` (`7jqj2r`, item 606): `expungeFromProject`.
- C3: `lifecycleReader` of `kernel/authority`, made since; the table before `ClosedAs`. C5, item 521 (1) (c): the table before `ProgressState`, `InstanceRead.discharged`. C6: `Instance.weakest` of `substrate/calendar`, made since. C7: `StepListed.ended` of `slice/steps`, `WaitShown.ended` and `waits` of `questionsChangedAfter`, made since: `WorkGoesOn`. C9: `AmountWanted`. C13: `restingReader`, `concernsReader`.
- C14: `expungeFromProject`, by `askStanceWords` and `askJournalWords` first and `expungeStanceWords` and `expungeJournalWords` after. A stop between two packages leaves words gone in the one and held in the other; the same act goes on.
- `startFrom`: the mark is written first and closed last. `lookedAtFlag` writes in the one package that keeps what is flagged. `flagsOn`, `wordsKept`: rule "one page of three packages".
- C11: `stake`, `fence` and `lifecycle` at the start, `ownMatter` at the journal's; `projectsRebuild`.
- `slice/projects`, "each that calls a function of `substrate/calendar` by a handle": this piece alone.
- `slice/projects`, `registerProjectFacts`, `registerFocus`, `registerProjectStanding`: `factsReader`, `focusReader`, `standingReader`, each named by the package that has the slot now. `stakeWatcher` fills `registerStakeWatcher` of `kernel/authority`, which nothing filled.
- "Whether a stake can be read, asked before the commit": `StakeReader` answers `null` for an id that names no project alone, so `stake_unread` is met by nobody who holds a project.
- `closeProject`: for one abandoned, the watches end after authority has closed it, so that none ends in a project that stays open.
- `ProjectShown.begunFrom`: `projectOrigin` of `kernel/authority` knows a fork alone, and `startFrom` asks for none.
- What no design named: `gapsOf` answers `adopted`. `adoptedInto` of `slice/understanding` is for this package to show beside the gaps, and nothing here showed it.

**All three**

- `nn956x4st` (`j69h1r`, item 556): each piece says by its own readings which tables travel. None is a source's, and none is sorted into the class of a complete copy alone.
- `nmy3fmpgq` (`02pqdd`): asks nothing. Nothing here gathers about anybody. Closed by the code of `slice/projects`.
- `ne8490zra` (`7senfn`), raised since: asks nothing. `objectiveReader` is for a look made because of an objective, which stands in the list as before. Closed by the same.
- What was removed under a hold: three feeds with `over`, always the project. A member's own words removed so as unlawful to hold are in the journal's, by `5qbxm3`, which has no exception, and nothing says that they were such words. The store's check is asked of any hold in the team, since they are rows of no bundle; whom to tell is found by the project.
- `expungeFromProject` asks for the password and is `terminal` (`21ce86`, items 462, 463, 539). By `arfayn` it takes the id of something purged too, as `slice/reevaluation` does.
- Every refusal that names something tells it as a fact (rule "what a refusal tells", in each head).
- "To be settled before code": the first and the third above. The second: `INLINE_MAX` of `kernel/record` bounds one file, so each act of a stance, of the bar, of the selection and of the milestones is a file of its own in its bundle. The fourth: nothing hangs on it, since `selection` asks `thingsSeen` at each reading; what sets off no cascade is only not flagged. The fifth: named below, `substrate/calendar`.

## Changed

Every item of `main`'s contract that a paper keeps under its name and whose words or type are otherwise, by script. New and divided items are under "Owes", names, and in the papers. A `C`, `F`, `T` or § is of [`projects-build.md`](../../contracts/projects-build.md).

- `slice/project-stances`: the handle alone, `barOf`; `STANCE_ID` (its words name the first id kind); `PROJECTS_PAGE_MAX` (the three packages share it); `ProjectsPage` (by whom `sourceWithheld` is met, in the gate's word); `registerOpened` (its handle, what it opens in each of the three pieces, and that it opens no act); `ActId` (how one expunging finds the package that keeps an act's words (§3)); `Moved` (names the package of `ProjectShown`); `TooMany` (what the refusal tells); `StandsOn` (a version's name that was expunged); `ConclusionEntry` (C1: the claim is read where it is held); `LookAgain` (C2 (`ntmdza55t`): the stamp, a flag set by a replay, the package that finds causes, what it says nothing of); `StanceListed` (what `lookAgain` says nothing of); `drawOn` (`drawingsOf` is `slice/question-reading`'s now); `setStance` (names the package of milestones); `standOn` (a version with a hunch as evidence is nothing to stand on (w8, `VersionStanding.unmarkedHunch`)); `conclude` (C4: `limited`, C2: `seen`, the codes that `acceptOwnVersion` adds, C10: statements on the claim); `withdrawConclusion` (C10: what was applied to the claim ends); `lookedAgain` (C2 (`ntmdza55t`)); `applyInProject` (C10: until when a statement counts, and that one no longer in force or idle can be taken off); `ProjectReading` (C10 (nw6w06rjn): a statement that counts for nothing is said, letters are the same for every reader); `NothingThere` (C14: a repeat passes over what is gone); `CauseWithheld` (names the package of `flagsOn`, and whom nothing is withheld from); `importReader` (its handle, names the package and what waits for it); `findingsUnderLens` (its handle, who sees one, the order it promises); `stanceOf` (its handle, what `lookAgain` says nothing of); `stancesTaken` (its handle, C10 (nw6w06rjn), it may name questions its caller can't see); `thinkingOf` (its handle, what it holds of the three packages); `ProjectPosition` (each of the three has its own feed); `ProjectChanged` (divided: what the other two do is in their own feeds); `projectChangedAfter` (its handle, where the rest is); `projectsExpungedUnderHold` (its handle, `over`, as standing-acts has it, each piece has its own).
- `slice/project-journal`: the handle alone, `registerOwnWordsChecker`, `registerConfidential`; `PROJECT_SELECTION_ID` (names the item that says it now); `ACCOUNT_ID` (names the item that says it now); `WaitsForShown` (a step deleted); `Milestone` (names the package of `Moved`); `setMilestone` (its answer says that something is withheld); `StatusReport` (a flag stands on it, a machine removes nothing from it (C1, `np0pkbn1t`)); `Interview` (a step withheld is said to be); `withdrawAccount` (names the package, one commit); `RecalledClaim` (a body, a step or a find withheld is said to be, and `looked` may be `undetermined`); `NotOwnHidden` (C12: one judge, `ownMatterReader`); `OwnWords` (C15: what the writer may no longer see is left out); `keepOwnWords` (C12, C15, what is told under a hold); `ownWords` (what everybody else is answered); `IfTheyLeave` (names the package, own words are not told of); `ifTheyLeave` (the closing is in another package now); `projectsTimeline` (its handle, whom it answers, that a conclusion taken back is there); `remindersLeft` (its handle, T6: from what it is told).
- `slice/projects`: `PROJECTS_PACKAGE` (what of the tables stays); `PROJECTS_READINGS` (item 556 (`nn956x4st`): which tables travel); `PROJECT_WORK_ID` (one bundle type is left here); `PROJECTS_TYPES` (divided: the others are the other two pieces'); `ProjectsStart` (C11 (`stake`, `fence`, `lifecycle`), and the handles this piece reads by, each of the package that has the item now); `ProjectsConsumer` (divided, the forgetting goes (C1, `np0pkbn1t`)); `startProjects` (divided, fills the slot of the open project); `Life` (C3, made since by `lifecycleReader`); `closeProject` (what the closing ends in the other two packages, and in what order); `NeedKey` (§3: when a need is the same); `AmountWanted` (C9: which money an instance comes to); `Need` (C5, item 521 (1) (c): which stages count as held); `setCondition` (C8 (`nbp0kcj25`): a source that the member may not see); `NeedProgress` (what is counted for all alike, whose reading it is); `InstanceRead` (C5: the instance says how a stage is held, C6, made since: `Instance.weakest`); `GapKey` (§3: what the key is made of); `gapsOf` (`adoptedInto` is for this package to show beside the gaps, and nothing showed it); `draftReport` (what becomes of a line on something withheld); `watchWork` (C8, which package's `takeOverAct`); `WorkGoesOn` (C7, made since: from which instants it is told); `ProjectShown` (aspirations' package, `begunFrom`); `readProject` (names the package of `whereEvidenceStands`); `FlagShown` (divided: milestones are flagged by themselves, and the shape is shared); `flagsOn` (a page of three packages); `lookedAtFlag` (one flag is on one thing, so one package clears it); `startFrom` (C16 (`nyj7mze7j`) and what follows from its reason, the origin, what finds no room); `WordsKept` (the shape is shared, what each package keeps is its own); `wordsKept` (a page of three packages); `expungeFromProject` (C14, C1: a member's act alone, item 463: the password, `7jqj2r` as item 606 has it (`n54cfz117`), `21ce86`); `PROJECTS_ITEMS` (divided); `focusReader` (whose answer it is made of); `PROJECTS_TEAM_TEXTS` (divided); `standingReader` (the package that asks); `restingReader` (C13: it answers at once, so from what was last kept); `concernsReader` (C13: it answers at once); `factsReader` (the package that asks); `openGapReader` (the package that asks); `measurements` (the package that asks, and what it is asked now (w11, `PursuitSource`)); `projectPurposeWords` (the package that asks); `StakeUnread` (when that is).

## Owed by others

**One job beneath, before this family's code:** two contracts' words, and the comments of six more. None changes a type.

- `substrate/calendar`: `readInstance` and `instancesFor` say "Admitted to the scheduler's class too, for the housekeeping of a package whose work an instance bears on." `project-gaps` reads both, and no contract says whether it may. **It blocks** `project-gaps`, and with it `openGapReader`, `restingReader` and `measurements`.
- `slice/operations`, `watchInvestigation`: "A document named that the caller may not see keeps the watch that stands for it, and gets none where none does; it is answered `document_unknown` either way." **It blocks** C8.
- `slice/inquiry`, comments on `Drawing`, `receiveDrawings`, `drawingsWillBeTold` and `drawingsAllTold`: `slice/project-stances` for `slice/projects`; and of the last, "called again, it changes nothing". `slice/reevaluation`, on `causesOn` and `reevaluationChangedAfter`, and `kernel/instance`, on `teamDefaultBarReader`: the same name.
- `slice/understanding`, on `noteToShare` and in its head: `slice/project-journal`. `adoptedInto` stays `slice/projects`'.
- `slice/steps`, on `stepsChangedAfter`: "for `slice/projects`, which says when a project's work went quiet". Milestones read steps when they are asked.

**With the family, or after it**

- **Handles.** `Projects` keeps its name in `slice/projects`. The others are `ProjectStances` and `ProjectJournal`. Two holds, `StancesForProjects` and `JournalForProjects`, are given to `slice/projects` alone. The users on `main`, by `canon uses` and `git grep`; each is a contract alone, and none has code or a world of tests:

| Package | Uses today | What changes |
|---|---|---|
| `slice/determinations`, contract | `DemandKindReader`, `OpenedReader` | the import, from `slice/project-stances`. With its code: `stances` in its start, and no `registerOpened` (below) |
| `slice/escalation`, contract | the same | the same |
| `slice/filings`, contract | the same, `OwnWordsChecker`, `StakeUnread` | the first two from `slice/project-stances`, the checker from `slice/project-journal`, the last where it is. Its comments on `checkOwnWords` and `ownWordsChecker` name the journal. With its code: `stances`, and `ownMatter` for `NotOwnHidden` |
| `slice/filings`, its test of types | `OwnSentence` | from `slice/project-journal` |
| `slice/plans`, contract | `DemandKindReader`, `OpenedReader`, `Projects` in its start | the first two from `slice/project-stances`; `projects: Projects` becomes `stances: ProjectStances` (`stanceOf`, `barOf`, `projectChangedAfter`) and `journal: ProjectJournal` (`remindersLeft`). The comment on `ShortReader` names `slice/project-stances` |
| `slice/case-signing`, contract | `Projects` in its start | it stays, for `showStake`; beside it `stances: ProjectStances`, for `registerOpened`. Two comments name `slice/project-stances` |
| `slice/assistant`, contract | `InterviewQuestion`, `Projects` in its start | the first from `slice/project-journal`; `Projects` stays (`standingReader`). With its code: `stances` |
| `slice/case-preparation`, contract | `LookAgain`, `OpenedTo`, `Projects` | in wave 13, by its own papers: all from `slice/project-stances` (`stanceOf`, `stancesTaken`, `barOf`, `thinkingOf`); `registerEvaluations` stays in `slice/projects` |
| `slice/action`, contract | `DemandKindReader`, `OpenedReader`, `NoneExistsReader` | in wave 14, by its own papers: the first from `slice/project-stances`; `NoneExistsReader` stays; `gate` in place of the slot |
| `edge/words`, its `package.json` alone | nothing yet | with each landing: below |
| `app/plane`, `tools/world` | nothing | with each landing: below |

- `slice/determinations`, `escalation`, `filings`, `plans` and `action`: each has a slot `registerOpened` of its own. With the handle of `slice/project-stances` each asks `gate`, `tellsOfSource` and `openToAll`, and its slot goes, with its own code or paper: how far a project was opened then has one holder, and `slice/case-signing` tells it once.
- `slice/assistant`, for `ehs7m7` (item 597): what a member could see only as one who had joined is, of a project's own work, everything that `gate` no longer lets them read; and of the record, whatever `thingsSeen` answers `withheld` or `untold` in the member's own context now. A sentence that names an act or an item of these three packages rests on the project's own work.
- `slice/litigation-holds`, wave 14: three feeds in place of one, each by project: `projectsExpungedUnderHold`, `journalExpungedUnderHold`, `projectWorkExpungedUnderHold`.
- `slice/network`: nothing. What members write here is in bundles, which its projector reads.
- `app/plane`, with each landing: the start, the package, the readings, the rebuild, the bundle types and the kinds of item of the piece. In its start `gate` is asked of no package beneath.
  - *Stances:* `teamDefaultBarReader`; `importReader` to `slice/import-lens`; `findingsUnderLens` to `slice/bias`. It takes out `recordOf(CASE_DRAFTS_PACKAGE)`, which binds the record in projects' scope until then. The scheduler's context as `whole`.
  - *Journal:* `joinedSinceReader`, `ownMatterReader`; `PROJECT_JOURNAL_TEAM_TEXTS` to `slice/find`; `projectsTimeline` to `substrate/time`. `registerConfidential` waits for a package that counts such material.
  - *Projects:* `lifecycleReader`, `stakeReader`, `projectFence`; to packages beneath, `focusReader` and `PROJECTS_TEAM_TEXTS` to `slice/find`, `standingReader` to `slice/standing-acts`, `restingReader` to `slice/operations`, `concernsReader` to `substrate/organisations`, `factsReader` to `slice/register-imports`, `openGapReader` and `measurements` to `slice/aspirations`, `projectPurposeWords` to `intake/interpretation`, `objectiveReader` to `slice/looks`, `stakeWatcher` to `kernel/authority`. Which bundles of a project cite what (`src/above.ts`).
- `edge/words`, with each landing: the ops, codes and items of the piece under its own package. New beside today's contract: `hunch_uncleared` and `question_over` of `conclude`, `milestones` as a thing flagged, `not_said`, what was left in the first project (`keptThere`), what found no room (`noRoom`), which project it was begun from (`begunFrom`), a stage held with no record (`discharged`), a statement that counts for nothing (`idle`), `stance_unchanged` of `applyInProject`, a flag's cause that nobody can be told (`untold`), and whether anybody looked, `undetermined`; and the facts `act`, `leg`, `milestone`, `progression`, `stage`.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 12: the two jobs beside contracts and pieces are the names and the users, below; the job beneath, above, is one more: 1 + 3 + 3. The table of the likeliest to be compacted: `project-stances`, contract 88, and `projects`, contract 84, measured; their writing parts where their checkers part. "How a split goes", point 4: "In that of `projects`, each piece lands by itself, from the lowest up."
  - `splits/README.md`, the row of projects: `project-stances` 86 (88 bound, two checkers), `project-journal` 66 (68 bound), `projects` 82 (84 bound, two checkers), measured on the contracts.
  - `splits/projects.md`, at its head: "The contracts are in `contracts/`. The selection is `slice/project-journal`'s, with `NotFlaggedHere` and `CauseWithheld` in `slice/project-stances`: see [`w12-projects-contracts.md`](../port/owed/w12-projects-contracts.md)."

## Owes

For whoever writes the code, by piece. There is no code of today's to open.

- **Names.** What the drawing has written again in each piece: the package, readings, types, items, start and team's texts bear the piece's name (`PROJECT_STANCES_…`, `PROJECT_JOURNAL_…`, `PROJECTS_…`). `stanceNow` is `stancesNow`, for one question, some or all; `selectionHeld` is `selectedNow`, since `slice/find` has that name; `flagsHeld` and `lookAtFlag` are `stanceFlags` and `lookAtStanceFlag`, `journalFlags` and `lookAtJournalFlag`; `wordsHeld` and `expungeWords` are `stanceWords`, `askStanceWords` and `expungeStanceWords`, `journalWords`, `askJournalWords` and `expungeJournalWords`; `emptyOf` and `changedSince` are `stancesEmpty`, `stancesChangedSince`, `journalEmpty` and `journalChangedSince`; `bringFrom` is `bringStances`, and `bringMilestones` `bringJournal`, with the selection. The feeds are `projectChangedAfter`, `journalChangedAfter` and `workChangedAfter`.
- `slice/project-stances`:
  - *Its writing parts in two,* at the line where its checkers part. The first writer has the gate, `thingsSeen`, the texts and their removal, the bar, the flags, the slots, the feed, the joining and the rebuild; the second stances, the reading, looking again, the item, the three consumers, `thinkingOf` and the readers. The drawing's 170 KB of source hold less the selection.
  - The two tables, who the gate lets in and what becomes of a stance, are the code's shape: one table in code for each, and one test that walks it, over a list of all ops for the first.
  - A bundle unknown to the record: `focusOf` refuses `BundleUnknown` of one purged in a copy put back, or never held, and answers of one deleted.
  - An act's id says its package by a prefix, which no answer explains.
  - `recordReevaluation` is given a fixed sentence.
  - `findingsUnderLens` reads many projects, and `WorkProductSource` asks that what finishes later is found after what was read. An instant and an act's id can't promise that. So its position holds, of each project it has given something of, the last `ProjectPosition` given, which only increases; what a page takes from several projects it orders by the instant.
  - The number told with a drawing is worked out and not kept, since a copy put back has only the bundles: three times the entries, and one more for each of the two that an expunging may take from the latest, the claim adopted and the version's name. `project-drawings` tells it anew when `questionsChangedAfter` has `version_expunged`.
- `slice/project-journal`:
  - One writer. The one place that asks who may read a member's own words is `ownWords`; a test compares every other answer of the three packages with some and with none.
  - A step's place (`StepListed.place`) is kept beside it when a milestone names it, for one deleted since.
  - Withdrawing an account writes every claim quoted from it too, in one commit, since a search reads a bundle again only when it is written.
  - `personsNamedIn` of `slice/inquiry` for the warning of `q7x94s`; `actsInOrder` of `slice/standing-acts` for `IfTheyLeave.behind`.
- `slice/projects`:
  - *Its writing parts in two,* at the line where its checkers part. The first writer has the documents, the life, the stage, the objective and condition, the joined acts and pages, `startFrom`, the feed and the rebuild; the second progress and gaps, watching and quiet, the page, the draft, the three consumers and the readers. About 155 KB in all, by the drawing.
  - `lifeNow(project)` is the one place that says whether it is open: for `registerLife`, `standingReader`, `Life`, the items and `watchWork`.
  - The last act on the bar, for `ProjectShown.last`, is read by calling `projectBar`.
  - Which sources a condition names is one function, for `watchWork`, `setCondition`, `Watched` and `restingReader`; those the caller may not see are given to `watchInvestigation` with the rest, and answered to nobody.
  - A share is never worked out by division. Since when a question has had evidence is `at` of `basesHeld` in `slice/question-reading`.
  - A gap's key is made of what is missing, a need's of what it says, both by canonical JSON.
- *The worlds* are the pieces' own. That of `slice/project-stances` starts the inquiry family by `tools/world-questions`, publication by `tools/world-published`, and `slice/reevaluation`.
- *A starter for the tests' worlds is worth it:* `tools/world-stances`, a package beside `tools/world`, made with the landing of `slice/project-stances`, which starts that package alone with what it rests on. The worlds of the journal and of `slice/projects` take it, and later those of `slice/case-evidence`, `case-signing`, `determinations`, `escalation`, `filings`, `plans`, `action` and `litigation-holds`. It can't stand in `tools/world`, which rests on `slice/inquiry`, whose family this one rests on. The own world of `slice/project-stances` starts it by hand, since Turborepo refuses the circle. Of the other two pieces each user above starts what it needs, by hand until a third does.

**In what order, and in how many pull requests:** six, `main` whole after each. The family needs waves 4 to 11, and `slice/reevaluation` with its code before its first piece.

1. *What is owed beneath, one job:* the words of `substrate/calendar` and `slice/operations`; the comments go with whichever job next opens each package. Two packages.
2. *The names, one job, before any code:* `slice/project-stances` and `slice/project-journal` are made as contracts alone, and `slice/projects`' contract becomes its paper, with its test of types. Until their own jobs have moved them, it passes on the types that its users take from it today (`DemandKindReader`, `LookAgain`, `OpenedReader`, `OpenedTo`, `InterviewQuestion`, `OwnSentence`, `OwnWordsChecker`), which it may, standing above both. Three packages. Nothing is promised that isn't today: each `CLAUDE.md` says that the contract has no code. After the names job of wave 11, which changes the same contract.
3. *The users, one job:* `slice/determinations`, `escalation`, `filings`, `plans` and `case-signing` take their types and handles as the table says. Five. `slice/assistant`, `case-preparation` and `action` take theirs when their own contracts are next written, and the last of them ends the passing on.
4. *`slice/project-stances`,* with `app/plane`, `edge/words`, the list of what is kept in the test of `slice/restore`, and `tools/world-stances`. Five. `slice/import-lens` can pair a finding from then on. Until 6 only a conclusion that a published case rests on is told of as to be looked at again, since nothing says that a project is open.
5. *`slice/project-journal`,* with `app/plane`, `edge/words` and that test. Four.
6. *`slice/projects`,* with the same three. Four. It fills `registerLife`.

No user changes after the code, since none has any.

- **Asked of Bob,** by whoever lands this, in the form he asked for while he is away, ending "Do you agree, Bob?": whether what only the first project's members can see is left out of a project begun from it (`8q1yq0`). It is decided as recommended and built so in the papers. The account of the unit has the options. Who is told that a member removed their own checked words under a litigation hold isn't asked: `5qbxm3` says it.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `zxxx5t`, title: "`slice/projects`: a project as a whole". Why: as it is. Body: "What a project set out to establish and what the record must hold for that to be decided; how far the record has come, and what is missing, worked out from it; its stage, and its closing by its owners; the watching of its work and the one telling that it went quiet; its page; its start from another project; and the one act by which any words kept in a project are removed. Where it stands on a question, and who may read it, is `slice/project-stances`'; what its members select and write down `slice/project-journal`'s. Who may see and join a project is `kernel/authority`'s."
- A new package entry beside it, in `de4wrd`, tier slices. Title: "`slice/project-stances`: where a project stands on the team's questions, and who may read its thinking". Why: "Three packages keep a project's thinking, since one would pass the size that a contract is held to; whether a caller may read it is one rule, and the packages above ask it too." Body: "Whether a caller may read a project's own thinking and act in it, for every package whose work is a project's; how far a published case opened it; the project's stance and conclusion on each question it draws on, how it reads that question under its own lens, and what is to be looked at again; and its bar."
- A new package entry beside it, in `de4wrd`, tier slices. Title: "`slice/project-journal`: what a project's members select and write down". Why: the first half of the same. Body: "The project's selection, held by reference; its milestones and each member's reminders of them; status reports; interviews, claims to find and shared notes, as what members recall; a member's own words that were checked, kept for them alone; and what a project is left with if a member goes."
- `py1ncz`: "`slice/projects` carries the project" *becomes* "`slice/projects`, `slice/project-stances` and `slice/project-journal` carry the project". The rest as it is.
- The keys that `slice/projects` implements today, divided by script, by which paper cites them or an entry under each:
  - `slice/project-stances`: `d9hd76`, `sda1e6`, `sbm7k6`, `gqpn6w`, `pzvntd`, `twfgah`, `5mwm51`.
  - `slice/project-journal`: `t3sakz` (its milestones and reports kept), `mwqzcb`, `hf783n` (`q7x94s`), `rdj7v6`, `gceadn` (`emc1p6`, `kft6m2`), `1kymdt`.
  - `slice/projects`: `zxxx5t`, `d9hd76`, `tg3dnr`, `xn8hzq`, `dcwvjr`, `kr48g2`, `cqyjbf`, `y4pt33`, `hf783n` (`jdbv4c`, `q7x94s`), `gceadn` (`ejktdf`, `sj96jq`), `t3sakz` (`8c4vng`, for a report's draft), `5mwm51`.
- `rmtb4v`, `9vk4q9`, `8q1yq0`, `8ghvb1`, `sjvtj7`, `8wzdz8`, `7t12ha`, `jh2h1e`, `erj0js`, `f0w48t`, `q7x94s`, `x5344y`, `02pqdd`, `zfxwwe`, `rdj7v6`, `7jqj2r`, `arfayn`, `21ce86` and `j69h1r` hold as they are.

## Must act

- `slice/projects` * -> none: no contract on `main` changes; the papers are documents.
