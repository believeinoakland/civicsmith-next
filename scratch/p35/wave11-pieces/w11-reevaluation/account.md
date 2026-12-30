# claude/w11-reevaluation: what waited for the docket is in

NOT CHECKED BLIND: 4569330b6 and 4c2420027, made after the blind check. The branch is pushed at 4c2420027, with main merged in up to 851 and claude/w10-docket-family at cdda90c57 (850, open as I end). No pull request. The lander waits for 850, then merges main in again: 852 and 853 are there and not in the branch.

## Done
- contract.ts: `signing: DocketSigning` in `ReevaluationStart`, after `docket`; package.json, tsconfig.json, `dependsOn`.
- `conflict_found` and `conflict_found_unseen` are read, for the newest edition of each case: src/conflicts.ts and `conflicted` of src/reading.ts. `undisclosedOf` is paged. The consumer is told of each as `conflict_found`; a call that sees both sides (`readCandidate`) too; a member's own session that sees one side, by the marks, as `_unseen`. `CAUSES` has no "nowhere" any more; the 30 days, the closed causes and the lists take the two in.
- ct-1: a leg on a whole norm is asked of `tensionsOn`; `readFrom` is among the ids of the contradictions feed.
- qk-1: an event withheld from the consumer too holds no flag back and is told to nobody (new table `nobodys`, never exported). One sentence in the comment of `recordReevaluation`.
- `EditionStanding.deletedBy` is gone with the docket family: `editionsNow` goes by the withdrawal alone.
- app/plane: slice/docket-signing starts before slice/reevaluation, which gets its handle. edge/words had the words of both causes; `refusal.fact.act` stood there twice after the merge, and the one of this branch went ("Act" stays).
- Tests: conflicts.cases.ts, three cases. The tests' world starts slice/docket-signing, and slice/docket as it now is. In moving.cases.ts a filing states `came: null`, as slice/docket now takes it. No other package on main starts slice/reevaluation in its tests; slice/restore's test needed nothing.

## Checks
`pnpm check` passes for slice/reevaluation (108 s), app/plane (81 s) and edge/words; biome and the key lists are clean. In the first run app/plane failed one case, "while a copy is written every call of the package that puts it back is answered, and no other", the runtime saying `overloaded`, with the machine at a load of about 20. Run again with nothing changed in app/plane, it passed. slice/reevaluation's tests took 279 s in that same run, near the five minutes at which they would be divided.

## What the tests don't show
- "An edition that can't be read whole": the case shows that such an edition is unread and no conflict of it is told. The only way I found to it, a version held no more, makes `weakened` say unread as well, so the case would pass without the new code. Nothing shows what happens where a page answers conflicts with `whole: false`.
- An event that nobody may be told of, a whole norm and an amount found wrong have no case, since the task allows no other. The pure reading of the first was run once by hand and did as the contract says.

## Contract changes and Must act
`ReevaluationStart` (its one user, app/plane, is done here) and the comment of `recordReevaluation`: none must act. claude/w12-project-stances: no item it uses changed (`causesOn`, `Cause`, `Unread`, `reevaluationChangedAfter`). `canon merged --dry-run` would raise one notice, the docket family's own: slice/case-checks on `CarriedSide`.

## Notices
None taken, none raised; none is open on slice/reevaluation. `canon notices --below` names 76 for the three packages, four of them on packages this unit changes: app/plane n8kycvsd0, nc8w2mrxt, nq3t9sqcx; edge/words nk772cjq9. All four are on canon entries, and many of the rest are on the docket's and court orders' entries. I did not read them one by one: ask again once 850 has merged.

## Decided (tradeoffs on the unit's page)
- One conflict is one cause for each case, where the contract's table names the candidate alone: else the owners of a second case with the same finding are told nothing. A finding of two cases has two causes for it.
- Where a part of an edition's conflicts can't be read, none of that edition is told.
- `conflict_found_unseen` has `since: null`, as `found_wrong_unseen` has; its id is made of the instant.
- "Their project" comes of the marks on the claim, the legs and the publishing project's conclusions, by the pinned version. A claim or conclusion with more marks than are given makes the edition unread for a member's session, always, so that it betrays no conflict.
- That nobody may be told of an event is known from the consumer's last look: after a purge the flag may be held back up to a day.

## Questions for Bob
None.
