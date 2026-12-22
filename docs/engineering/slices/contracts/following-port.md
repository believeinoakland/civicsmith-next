# `slice/following`: report on the contract

22 December 2026, branch `claude/contract-following`. Mode: contract only; no implementation, nothing bound.

**Done.** `packages/slice/following` did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` is written with `declare` items and no `src/`: follows of five kinds of subject; readings and looks; row-by-row comparison; what was left out and what a portal lists; the standing watch of each policy; whose meetings a document is about; links of watches to plans and the question asked once; private marks and team flags; proposals; four slots; six readers offered; seven kinds of item. The notes are `following.md`: 28 things a member would meet, 9 choices, what others must change, 7 technical questions.

**The brief and what was found.** The task speaks of the package's `CLAUDE.md` and `contract.ts` as existing, and its steps 3 and 4 of an implementation and tests; "contract only" and "run no test" govern.

**Tests.** Kept 0, dropped 0, added 0, run 0 (`RULES.md` 6). Of the old test files only the names were read, not the bodies. For the build:
- carry over: a body and period, and nothing unfollowed read; a body read whole across firings, page 2 and every matter included; a matter's enactment as a new version; meetings from the calendar against those held, a canceled one earning nothing; every reason no time can be told; a gated register never fetched; a query by name refused; row comparison with missing and repeated keys; a dataset at the bound and one byte over; a policy watched with no act, ended when superseded; every refusal of a link and of an answer; a mark no other member reads; a flag's history;
- drop: refusal numbers, declared ops, `onFollowed`, stored pieces, the browse registration's shape, the two-lane proceeding;
- new: each answer with another project's follow of the same thing present and absent, equal field by field; new bytes held, cleared, refused and withdrawn between the two steps; a policy not public, whose watch no outsider can tell; a member leaving in the middle of a body's reading; a closed address; each slot unfilled; a meeting known to one project alone moving no look.

**Checked.** `turbo run typecheck` on the package passes, and `biome check` is clean on it. The titles of the 92 entries cited were written from the canon as it stands. No other package was changed, and none imports this one.

**Contract changes elsewhere.** None made. Asked for in `following.md`: `substrate/time`, `slice/operations`, `found/html-capture`, `intake/capture`, and the profiles' legislative systems. The branch `claude/below6` was read, committed and uncommitted; it makes none of them.

**Notices.** The package has none open.

**Decisions.** The 9 choices, and points 11 to 28 of `following.md`. The three that most deserve a second look: a follow of no project tells its own member alone (12); what a policy's watch brings in is open to the team although the policy is not (5, T1); the check against asking by a person's name catches only names the registry holds (13).

**Questions.** T1 to T7, all technical; T4 needs an owner for bringing in public registers. None new for Bob.

**Provisional,** as told: sites with no https (`f79d4s`, `qepzek48a`); a file no scanner can clear (`57ccjg`, `qt5nee3gx`); limiting material after it came in (`72kdx3`, `qgzrajqmx`); and `2kmeh7` and `kgdkx4`, provisional in the canon.

**Folds this contract needs:** T1 before the merge. T2, T3, T5 and T6 may follow.

**Not read.** Of the old sources, `schema`, `legistar`, `meetings` and `snapshot`, and parts of `index`; of the contracts it rests on, the parts used here. Of the entries cited, those the package implements were read whole; many others by title and body, some by title alone.

**For the blind check, where a fault is likeliest:** `reliedOn`, `failing` and the archive route, by which a call could learn of another's act; a policy not public (`policyWatches`' `none`, `standingBehind`, looks); what is written on two versions at once; `giveReading` for a document whose address was cut back; a period or a cadence changed in the middle of a body's reading; and a question due while its watch is relied on, then not.

## Fixes

22 December 2026, from `following-verify.md`. Each finding was checked against the canon and the contracts it rests on. 28 checked, 28 fixed, none rejected; V22 also needs the coordinator's fold (T1). No test: nothing is bound, so each promise below is a test owed with the implementation. Type check and `biome check` pass.

- **V1, fixed.** No question is ever due of a policy's watch; `watch_relied_on` no longer covers one.
- **V2, fixed.** `dutyTold` takes a member: an answer ends the telling of whoever gave it alone.
- **V3, fixed.** Each link has its own question, asked once; one answer settles those then due to the same caller and shows on no other link.
- **V4, fixed.** `heldChange` is judged as the call sees it.
- **V5, fixed.** A portal's item is counted for each reader as `portalEntries` answers; a first reading raises one.
- **V6, fixed.** `FollowJudged` and `FollowWrote`: a dataset's and a body's altered rows are written on the document and flag; `k96jgc` bars only the item.
- **V7, fixed.** `MARKED_CHANGED` leaves out a difference between two versions of a dataset, marked as a follow or as a document.
- **V8, fixed.** `AsksByName` reads path and query, in parts, for every kind with an address. What can't be told (an unknown name, a search over several registers) is stated. A name beside an identifier is allowed, since `wy6nt9` refuses a name *alone*.
- **V9, fixed.** `FollowLook` has `as` and `because`; a reading says only who began it. What "read now" and a change do to one under way is stated.
- **V10, fixed.** Ending is `following-upkeep`'s.
- **V11, fixed.** `Follow.reliedOn`. `stopFollow` still isn't refused: the canon says "not offered", and a hidden plan must not hold a member to fetches made in their name. The citation of `0fbxqg`, which is of sweeps, is gone.
- **V12, fixed.** `none` may be `not_yet_made`.
- **V13, fixed.** `changeFollow` takes the subject whole (`other_subject` for another); a portal is known by its first listing page.
- **V14, fixed.** `giveReading` takes when the copy was taken, and refuses `not_later`; a teammate's equal copy is a confirmation.
- **V15, fixed.** The mark gives way to the other item.
- **V16, fixed.** Four codes in `FollowUnreadCode`, the item's condition widened, and `failing` counts such readings.
- **V17, fixed.** The To-do of a limited policy's watch goes to the owners of each project.
- **V18, fixed.** Every figure is of the looks the call may see; a reading's id is opaque and one with no such look is left out.
- **V19, fixed.** `not_of_that_kind` for the three reads; `policy_over` for the two acts.
- **V20, fixed.** Admission stated: stopping needs no capability, keeping a follow what `setFollowEnd` needs. Only owners who may see the watch are asked.
- **V21, fixed.** The cost of each consumer, at `FollowingConsumer` and in the notes.
- **V22, fixed as far as this branch may.** The contract stands by item 310; T1 says that the fold must land with it.
- **V23, fixed.** Said at `followReader`, and point 29 of the notes. It can't be removed: `cfje48` and `2x4bv8` together make it so.
- **V24, fixed.** Points 30 to 32.
- **V25, fixed.** Four codes for how a marked thing's change was found.
- **V26, fixed.** `MarkableChange`, a closed set declared here, in place of an owner's code.
- **V27, fixed.** Each kind of item is a constant with its own promise and citations; the judging and the writing stand on `FollowJudged` and `FollowWrote`.
- **V28, fixed.** `changeFollow` cites `v4vvtc`, `e7asd4`, `wy6nt9` and `9vkpjy`.

**Packages whose contracts use a changed item:** none; no other `contract.ts` imports this package.
