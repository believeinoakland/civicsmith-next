# `slice/steps`: report on the contract

22 December 2026, branch `claude/contract-steps`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/steps` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: planning and sharing a step; doing it; its looks, finds and why something is held; waits, day and reminder; costs and what sharing owners are told; reading; following a question; proposals; expunging; three consumers, four kinds of item, two slots. The notes are `steps.md`: 29 things decided that a member would meet, 13 choices of structure.

**The brief.**
- Its steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist.
- The canon has the package's entry already (`xy6e31`), so none was made and nothing was folded.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). For the build, from the old requirements (the old test files were seen by name only):
- carry over: every refusal of planning, referring, deleting and waiting, each with its control; a reopened step; an outcome per question with its history; the circle of waits, whole; a day across midnight in the team's zone; one date held by an action, and a reader that throws; exact totals for each currency; the owners of two, of three, and of one hidden project; follow, stop and neither; a later find told once to each;
- change: a waiting step starts (against the old code and the investigation document Bob approved, §3; `steps.md` 15); a step set aside leaves a wait stuck; an outcome only for a question; steps alike are weighed before the step is planned;
- drop: refusal numbers and sentences, the counts of acceptance, what was learned as a text of its own, kinds of cost, a day's kind of basis (in that document too; `steps.md` 37), migrations and triggers, the page of find recipients;
- new: every read, refusal and item equal field by field whether a step was taken in a hidden project or in none; a private question opened to the team, with its steps before and after; `seen_apart` in each combination; deleting from one of two questions, the other unseen; a run's looks before, during and after a take-over; a look handed over twice; a hidden project joining a cost already told; words expunged wherever they show.

**Checked.** `turbo run typecheck` on the package passes, a compile that refuses unused names passes, and `biome check` is clean on the folder. Cited titles were written from the canon by script; every entry cited is settled. No other package was changed.

**Contract changes elsewhere.** None made. Asked for in `steps.md`: `slice/network` must learn of work kept as rows; a comment each in `slice/inquiry` and `slice/looks`.

**Notices.** The package has none open.

**Decisions.** Points 12 to 40 and structure 1 to 13 of `steps.md`, each with its tradeoff. The four that most deserve a second look: rows and not a bundle (structure 1), which answers `network.md` and `find.md` otherwise than they expected; a hold on a step like another (12); steps on private and team questions kept apart (13); a waiting step may start (15).

**Questions.** For Bob: none. One fact for him, in `steps.md`: his own rule on shared costs lets an owner guess at a hidden project from silence. Technical: T1 to T4, each recommendation followed meanwhile; T1 restores something he approved that the canon entry lacks.

**Not read.** The old code past its products and waits, beyond passages; the old tests. Bob's old rulings by search only; the design document that holds D27 to D64 was not found in the old repository, so those are known from the requirements, K2398 to K2418 and `BIO_Investigation_v0_1.md`. Harvest map items 309 to 346 by their openings, cut short. Of the contracts it rests on, the parts used here; of `found/calc`, `intake/capture`, `slice/content` and `substrate/time`, the items named. Of the standards, the tests group by titles, the other three in full. Many cited entries outside the package's own groups by title alone.

**For the blind check, where a fault is likeliest:** what a refusal tells of a hidden project or question (`step_worked_on` where the only find is unseen, `questions_over`, `alike_unweighed`, `wait_circle`); `takenIn` through `steps` and the history; `sharedCosts` when a project's sight changes; a run over a hidden project doing a step on a team question; looks under a run counted as the step's after a take-over; `unreferStep` against `tq4y33`; the expunging of a step in no project under a hold.

## Fixes

After the blind check (`steps-verify.md`), 22 December 2026. 32 findings: 32 fixed, none rejected. Checked by types and `biome` alone, since nothing is implemented; each fix names what the build must test.

- **V1** fixed. `StepDoer` names no run, whoever asks. *Test:* a step done in a run over a hidden project reads field by field as one over a question.
- **V2** fixed. `holdsDay` takes the call's context; a day held by an unseen action is told to nobody who can't see it, and they get the overdue report. *Test:* both readers.
- **V3** fixed. `foundSince` counts only finds the call may see. *Test:* a find limited to a project, read from outside.
- **V4** fixed. `seen_apart` and `questions_over` are judged by the questions the caller sees; what a step is after one of its questions is opened is stated. *Test:* the finding's own case, and a limited question refused on such a step.
- **V5** fixed. A wait on what the call may not see is left out, from `waiting` too; `wait_circle` turns on seen waits alone, and a circle closed unseen reads `stuck` to who sees it whole. *Test:* a question opened and a project hidden after the wait is set.
- **V6** fixed. With V5 a wait discloses nothing, so `awaited_narrower` and `seenByAll` are gone. *Test:* a project's step waits for its own request.
- **V7** fixed. A find is tied only to a started step, so `step_worked_on` turns on what every reader of the step sees. *Test:* a planned step refuses a tie.
- **V8** fixed. `recordRunLook` says which step a run's look was for, and it stays. *Test:* one run, two steps; a take-over in the middle; a look given twice.
- **V9** fixed. One item for each find and member; the steps are its instances. *Test:* three absent looks and two steps, one find.
- **V10** fixed. Only a step planned or under way is overdue; `stands` is `null` for the others. *Test:* a step set aside with its day past.
- **V11** fixed. The subject is the log's `SubjectSeen`; no copy is kept once the log has the look; before that `expungeFromStep` takes it by its id. *Test:* words expunged before and after the hand-over.
- **V12** fixed. `expungeStepProposal` reaches a proposal in any state, with the reason for setting it aside. *Test:* one open, one declined, one taken up.
- **V13** fixed. The purge is stated as the store does it; steps on questions outlive the project they were taken in; `steps-orphans` clears a step with no question left. *Test:* each of the three.
- **V14** fixed. `workLeft` answers a promise; `stepOf` leaves `waiting` out; `handToRun` returns the id.
- **V15** fixed. A step placed in a project is covered by its hold; any other by any hold, whatever project it was taken in. *Test:* the finding's own case, equal answers.
- **V16** fixed. `StepAct.said` carries the outcome, day, cost, wait, product or look. *Test:* a judgment revised, a cost taken off.
- **V17** fixed. `acceptStep` takes the project the member is working in.
- **V18** fixed. A proposal is labeled by who sent it; `StepListed.proposed` says whether that was the machine. *Test:* a member's own.
- **V19** fixed. A wait goes with the step it awaited, and `workLeft` counts it no more. *Test:* delete and purge.
- **V20** fixed. From a question, only its reference goes; the team's step is deleted by naming none, and not while questions refer to it (`still_referred`). *Test:* both.
- **V21** fixed. Someone who left the step's project counts as not there to be told (`joined`). *Test:* the setter leaves the project.
- **V22** fixed. A doer who stopped following the step's questions is not told. *Test:* one of two stopped, then both.
- **V23** fixed. A project's steps are those placed in it and those whose `takenIn` names it; the header speaks only of steps on questions or for the team. *Test:* the project hidden.
- **V24** fixed. A told cost is withdrawn whole once a project it names stops sharing or is hidden, and nobody writes under it. *Test:* two sharers and three.
- **V25** fixed. `recordProduct` is repeatable, and a tie made by hand becomes the act's. *Test:* called twice; after a tie by hand.
- **V26** fixed. `followChoices` leaves out a question the caller can't see. *Test:* a member who left the project.
- **V27** fixed. `setStepWait` takes a project, `StepWaitShown.setIn` names it while discoverable.
- **V28** fixed in the notes (`steps.md` 15 and 37): both departures name the document. The contract keeps them; the first is the coordinator's to confirm.
- **V29** fixed. `logged` is `null` only until the log has taken the look; what the log would refuse is refused when it is recorded.
- **V30** fixed. Which code is the summary and which the derivation is said.
- **V31** fixed. Wrapped and reworded.
- **V32** fixed. No refusal code in prose; `awaited_unknown`, `not_served` say what they cover.

**Contract items changed, and who uses them.** `StepsStart`, `StepsConsumer`, `StepDoer`, `StepDay`, `StepListed`, `deleteStep`, `StepLook`, `tieProduct`, `Awaited`, `StepWaitShown`, `setStepWait`, `StepAct`, `acceptStep`, `stepOf`, `workLeft`, `handToRun`, `recordProduct`, `ActionReader`; new: `StillReferred`, `StepActSaid`, `expungeStepProposal`, `RunNotDoing`, `recordRunLook`; gone: `AwaitedNarrower`. The reason of each is its finding above. No package's contract uses any of them: nothing imports `slice/steps` yet, so no other was changed or type-checked.

## Landing

22 December 2026. Main merged in; the lockfile regenerated without a further change; the whole tree type-checks. No test was run: the only existing packages touched changed in comments alone.

**Changes asked of others, made here:** the comment of `makeTeamQuestion` in `slice/inquiry` (a question's steps are seen with it once it is the team's), the comment of `ActAuthorityKind` in `slice/looks`, and the row on this package in `network.md`.

**Still listed:** `slice/network` must learn of work kept as rows (a slot, or a read of `stepsChangedAfter`), before a week of steps alone is counted; T1 to T4 of `steps.md`, whose canon folds are not made.

**For Bob, against "Questions" above:** one, whether a waiting step may be started (V28), in `FOR-BOB-steps.md`; not raised. It departs from a detail of a document he approved, so a session does not settle it.

### Text for a harvest map §6 item

**The contract of steps** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `docs/engineering/slices/contracts/steps.md`, where every point stands with its tradeoff). (a) *A step is rows of its package, not a bundle,* since who sees it follows its questions, one of which may open to the team later (`emcsgr`). *Tradeoff:* history and expunging are kept in the package, and `slice/network` needs a feed. (b) *A step like another is held until the member says it is other work;* it never refuses for good (`ddebj4`). *Tradeoff:* one more act. (c) *One step can't serve a team question and one limited to a project,* so that private work does not show to the team. *Tradeoff:* the same work may be done twice unless the question is opened first. (d) *When a limited question becomes the team's, its steps show with it,* notes and handles included. *Tradeoff:* nothing of the work can be kept back; the screen must say so. (e) *A wait on what a reader can't see is left out for them,* unsaid. *Tradeoff:* they may start a step that somebody knows to be waiting. (f) *A wait for a step set aside is stuck, not met* (`psdvea`). *Tradeoff:* a member must take it off. (g) *Any contributing member who sees a step on questions may act on it, and any who sees a question may judge its outcome;* the history names each. *Tradeoff:* two members can undo each other. (h) *A shared cost is worked out once a day and kept;* one already told stays when a hidden project joins, and goes whole when a named project stops sharing or is hidden (`26b6nt`). *Tradeoff:* a total may go stale. (i) *The owners' messages on a shared cost, which Bob approved on 9 October 2026 and the canon entry lacks, are in the contract;* the entry is to say so (T1). (j) *A find is told once to each member, however many steps it answers* (`n6g1rj`). *Not settled here:* whether a waiting step may be started, which is Bob's (`981gac`).
