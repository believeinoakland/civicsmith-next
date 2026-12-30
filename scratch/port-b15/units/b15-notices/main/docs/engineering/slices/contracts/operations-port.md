# `slice/operations`: report on the contract

22 December 2026, branch `claude/contract-operations`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/operations` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its 14 keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: watches, named requests and sweeps; what a look found, in two steps around the safety check; stopping, taking over, history; the pause and the due list; proposals; unwatched sources; six slots; the feed of news; eight kinds of item. The notes are `operations.md`: 28 things a member would meet, 14 choices, what others must change, 8 technical questions.

**The brief and what was found.** The task speaks of the package's `CLAUDE.md` and `contract.ts` as existing, and its steps 3 and 4 of an implementation and tests; "contract only" and "run no test" govern.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). Of the old test files, only the names of `monitoring`'s tests were read (the first nine of each of its 19 files), not their bodies; `link-sweep`'s seven files were not opened, and what is said of them comes from its requirements. For the build:
- carry over: the removal window and what clears it; a move compared at its target; which frequency governs, and the quiet steps; settings appended and never edited; an ended address neither due nor listed as owed; request fallbacks in order; the matcher over pathological terms; scope at a `/`; one hop; the budget with listing pages counted; an address filed before; anomaly and silence at 3 and 4 runs; ratifying as owner and as member; a claim across a cut run; a held-back look never a failure;
- drop: refusal numbers and sentences, declared ops, relays, the gathering file and its one writer, epochs, the docket, action clocks, Drive shell lists, counters;
- new: every answer with another project's watch, request or sweep of the same address present and absent, equal field by field; new bytes held, cleared, refused and withdrawn between the two steps; a pause in the middle of a run; a member leaving in the middle of one; an expunging with watches in three projects; each slot unfilled and unreadable.

**Checked.** `turbo run typecheck` on the package passes, and `biome check` is clean on it. The titles of the 120 entries cited were written from the canon as it stands. No other package was changed.

**Contract changes elsewhere.** None made. Asked for in `operations.md`. Four block the build: `intake/capture` (a standing order's formats; how many documents wait; a document's address without sight), `intake/acquisition` (how a document is watched, for the scheduler), a reader of listing pages in `found/html-capture`, and `kernel/authority` (whether a project is active). `claude/below6` is changing the first two, so it could take them.

**Notices.** The package has none open.

**Decisions.** The 14 choices, and points 11 to 28 of `operations.md`. The three that most deserve a second look: each project has a watch of its own on an address, against the letter of `j323sj` (T1); any member who sees an act may stop it (T3); an expunging stops other projects' watches.

**Questions.** T1 to T8, all technical. None new for Bob.

**Provisional,** as told: who takes over a sweep (`zk9t2b`, question `qwt7vb1b2`); sites with no https (`f79d4s`, `qepzek48a`); a file no scanner can clear (`57ccjg`, `qt5nee3gx`); and `2kmeh7` and `kgdkx4`, provisional in the canon. A withheld source's grade is not touched.

**Not read.** The old sources but for the heads of `named-requests`, `link-sweep`'s schema and matcher; old `following`'s requirements only where they meet this package. Of the contracts it rests on, the parts used here. Of the entries cited, those the package implements were read whole; some others by title alone.

**For the blind check, where a fault is likeliest:** anything by which a call could learn of another project's act (`Watch.schedule`, `failing`, the archive item, which rests on fetch's count over every act, `proposedWatches`, `already_held`); `checkNow` under an act that does not run; the two steps where a verdict is withdrawn; what a look sets on two versions at once; `takeOverAct` on a sweep whose project has no active owner.

## Fixes

22 December 2026, from `operations-verify.md`. Each finding was checked against the canon and the contracts it rests on. 25 fixed, none rejected; V20 also needs the coordinator's folds. No test: nothing is bound, so each promise below is a test owed with the implementation. Type check and `biome check` pass.

- **V1, fixed.** No two acts share a fetch; each presents as its own member (`Behind`). Watches with different `page` or `archiveSave` no longer meet.
- **V2, fixed.** What is written on the shared document is stated (`Look`): a project's ordinary confirmation is not. The archive fallback goes by the act's own looks (`ArchiveDueCode`). Needs `intake/capture` and `intake/fetch` (`operations.md`).
- **V3, fixed.** `watchedReader` is offered to the root, reads only watches made for no project, and is joined there with `slice/following`'s.
- **V4, fixed.** `checkNow` refuses an ended watch (`act_ended`).
- **V5, fixed.** `AddressClosed`: refused by every act that would fetch there and passed over by every sweep, an original given up included; a member's own capture opens it again.
- **V6, fixed.** `watchInvestigation`, called in the member's own act, in place of the slot and the consumer's writing; who is behind and how it ends are stated.
- **V7, fixed.** `Schedule` has `governs: "nothing"`; `setFrequency` refuses a shell (`address_unwatchable`).
- **V8, fixed.** `PauseNow` has `pause_unread`; `checkNow` answers it with the looks.
- **V9, fixed.** `ActUnknown` covers an act whose document the call may not see; a limited document is watched only for one of its projects (`document_limited`), so `watchDocument` never meets a watch it may not tell.
- **V10, fixed.** Untried links go first, in the order met; a format not taken is remembered; `budget_below_pages`.
- **V11, fixed.** `RunEnded` with what cut it, at the next turn at the latest; `not_run` in `ActEntry`; `fetchingPauses`.
- **V12, fixed.** `Running` tells the turn, due and overdue whether or not the act runs; "due" and the order are defined.
- **V13, fixed.** `Watch.from` and `from` in `ActEntry`; the proposal of a watch has all `watchDocument` asks; when a basis is `proposed` is stated.
- **V14, fixed.** One look for each address tried, each judged by itself, so a publisher's removal is flagged though a mirror serves.
- **V15, fixed.** The four are assigned in `operations.md`, and the contract says that others raise them.
- **V16, fixed.** The recheck item is for every act; `takeOverAct` ends `browser_unread`.
- **V17, fixed.** `FoundNotFollowed` with its reason, in place of `out_of_scope`; `not_rendered` holds both rendering codes.
- **V18, fixed.** `Look` states which finding writes which status.
- **V19, fixed.** `QUIET_LOOKS` sorts every finding; a look a member asked for never lengthens.
- **V20, fixed as far as this branch may.** `Schedule` says "as its project watches it"; the words to fold for five entries are in `operations.md`. No canon was folded.
- **V21, fixed.** The To-do of a project's act goes to its owners.
- **V22, fixed.** `sweepPassedOver` names each link passed over; a format not taken is among the fetched alone.
- **V23, fixed.** `StandingWork` gives a sweep a project; `declineStanding` asks for having joined.
- **V24, fixed.** `watchDocument` says whether the watch `stood` and what a new start keeps; `changeWatch`; `CLAUDE.md` corrected.
- **V25, fixed.** The promises stand on `ActId`, `OperationsConsumer`, `Behind`, `AddressClosed` and `WorkOrder`, each under its own citations.

**Packages whose contracts use a changed item:** none; no other `contract.ts` imports this package.
