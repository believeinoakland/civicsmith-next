# rs-shown: account. Built and checked; not blind-checked, not pushed, no pull request.
Worktree /home/user/rs-shown, branch claude/rs-shown, one commit, 87e79ed79, on claude/rs-listed as it stood at 00d446b07. rs-listed has moved on since, to 86d2ddf66 (pushed). It is pull request 783, open; 778 to 782 are in it. The two merge without a conflict (tried by git merge-tree, nothing merged or run). Land 783 first, then merge main in here.

## Done
- slice/find: `DocumentTold.data` = { standing (`StandingTold`, `null` while the document is out of use), brought (`BroughtIn`) }, read for the documents an answer names, in the call's sight, kept in no index. src/states.ts puts two states of the same data together on a page of documents, the later first. Contract 95,287 bytes (+648; the task said some 600).
- ui/find: how settled the figures are, in the document's words, among a result's facts; beneath it "An earlier or less final state of the figures in <name>" where the answer names the later one, else that the team holds a later one, with the way to it; then the reason or its lack. On documents, passages, marked passages and Find in this.
- ui/intake: "Show what it passed over" on a sweep's run (`sweepPassedOver`), "Bring it in all the same" on `later_held` (`captureAddress`, for the sweep's project, with an optional reason), what came of it as on Add (src/passed.ts); Held captures say that a later state is held, with the reason or its lack (src/later.ts, `why_brought_in`).
- edge/words: 17 sentences in screens.ts. ui-drawings.md: three lines. Page: docs/engineering/slices/port/owed/rs-shown.md.

## Checked
- `pnpm check` of the four packages: passed, 167 tasks. Biome clean. Key lists right.
- Typecheck of slice/standing, ui/subjects, ui/document, ui/settings, ui/interface, app/plane: passed.
- Find, Held captures and a sweep's page were looked at once in Chromium with made-up answers, desktop and phone. What a bring-in came to, and Find in this, were not looked at.
- Tests: one new case in slice/find (sight), one new test in ui/find; in ui/intake the sweep's test was extended. No test covers the new line on Held captures.
- slice/find's test world now also registers `registerDimensions` and `registerLaterHeld`, as the root does.

## Contract changes, with users
- slice/find `DocumentTold`: ui/find in step; ui/subjects takes `name` and `address` alone: none must act.
- slice/find `OrderTold`: comment, that two states on one page stand together: none.
- `canon merged --dry-run` still shows one notice, on ui/intake for slice/sweeps `LinkSkipped`, `LinkPassed`. It is rs-listed's, raised when that merges; this unit does what it asks, so close it with this pull request's number.

## Notices
None taken. n8069cb71 and ny06faz37 on ui/find are other jobs'. n16etbncm is rs-listed's to close. No notice was raised.

## Technical decisions, with the tradeoff
1. Where the member orders by a field, the two states are linked and not moved (`t144kd`: a field can be sorted on; `dk2vmd` speaks of a member who hasn't chosen). Tradeoff: the later one may stand further down.
2. Only the lane of documents is put together. Passages, records and Find in this show the link alone, since each has an order of its own by place or owner.
3. Where each of two holds something in a later state than the other, neither leads. Several linked documents stand in one group at the place of the first, so a third may move up with them.
4. On Find, a document whose figures nobody has read says nothing of how settled they are. Tradeoff: undetermined isn't said there, but most documents hold no figures and every row would carry the line.
5. Beside several later states a list tells one (on Find, all that the answer names) and counts the others; the document's page has them all.
6. A reason given is shown to whoever reads the document, also where they may not see the later state; the lack of one only beside a later state.
7. Bringing one in asks what Add asks (page, weighing, archive) with the same defaults in sight, not the sweep's own archive setting. Tradeoff: a longer form.
8. Add has no field for a reason, as this unit's task says; rs-listed.md names one as owed. The page says so.

## For whoever lands it
Blind check still to be made. rs-listed's line "Must act: ui/intake" is met here.

## Questions for Bob: none.
