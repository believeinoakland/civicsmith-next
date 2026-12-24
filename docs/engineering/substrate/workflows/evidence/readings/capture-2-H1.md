# capture, reading 2, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/settle.ts:203 (finishParts, its closePlan at :205); reached from settle.ts:171 (withdrawn, expired), src/refusals.ts:335 (an act no longer in force), src/advance.ts:457 (cutRequests); src/plan.ts:421 (closePlan)
- Source: contract.ts:1058-1059 (withdrawCaptureRequest "stops what it has not done. What it captured stays as it is"); contract.ts:926 and :583-586 (the parts "may still be coming", and why a part is not held); canon mqs8ht (a failed supporting file is recorded as failed); canon pv4be6 (another member's public capture of the same address keeps it)

SERIOUS. Stopping one member's request ends the parts of a page that another member's request is still bringing in, and the record then says those parts failed though nobody asked for them.

Cause: a page has one plan, shared by every request that met it while it was open (steps.ts:382 gives each such request `parts`). finishParts closes that plan for the whole document and never looks for another request that still works it.

Shown by a probe in workerd (scratchpad check-H1/test/h1.cases.ts, S1 and S1b). Ann captures a page whose image waits because the browser is full. A minute later Bo captures the same address and is told `already_held`. Bo withdraws his own request. At once Ann's request reads `captured`, `outstanding: 0`, `until: null`. The image is never asked for, even after the source serves it, and `partsOf` says `fetch_failed` for good. In the control, where Bo doesn't withdraw, the image is held.

By reading, the same happens in three more cases:
- a sweep or watch that met the same page is no longer in force (orderRefused);
- a run's `needs_login` request on the page expires (endRequest);
- a member marks their own signed-in capture of a page as paid: cutRequests closes the plan with `address_cut_back`, although cut.ts:128-130 takes care to spare a document that also came publicly.

So what one member asked for is lost by another's act, and Ann is told something false. The mend should let go of one request's own work, and close the plan only where no other live request (waiting, captured with parts to come, or needs_login) is on that document.

## H1-2

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/settle.ts:166-198 (endRequest records no look for `withdrawn` or `expired`); src/refusals.ts:414-418 (failedOnce rests without a look); src/advance.ts:432 and :459
- Source: contract.ts:812-813 ("whatever the source answered is recorded") and :820-824; contract.ts:714 ("the attempt is recorded"); canon c486z7 (an attempt made outside any project, where nothing comes in, is shown to the whole team); canon cx8aw6 (a capture failure is recorded as attempted and unavailable)

An attempt that the source failed leaves no trace if its request then ends by withdrawal, expiry or a cut.

failedOnce puts the request to rest for an hour, then a day, and writes no look. A look is written only by endWith or giveUpOn, at the third failure about 25 hours later. endRequest for `withdrawn` and `expired` writes none.

Shown by a probe (S3). Ann, working in no project, captures an address that can't be reached and is told `going_on`, `waiting`. She withdraws it. After two days `looksUnder` answers nothing under `{kind: capture, document: null, project: null}` or under the request's id. So the team is never shown that the address was tried, when, or by whom, though the source was asked and failed. A request paused because its member left, or a run's that expired after real failures, leaves the same silence.

Not marked serious: nothing false is said, and the request itself still stands for its owner.

## H1-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/tables.ts:508-511 (SPOOL and PIECE are not purge-exempt, while FILE, WAITING and WAITING_PAGE are); src/keep.ts:121-122 (putWhole takes a file held in `pieces` as held); src/keep.ts:394-409 (readBytes)
- Source: contract.ts:1369-1372 (WaitingFiles: "A purge leaves them, as it leaves the inbox"); the task's mend (3); canon e7qaa1 (what cannot be established about held bytes is undetermined with its reason, never repaired by guess)

A file waiting in the inbox can still be lost to a purge of the whole store, in one narrow case. The builder's account owns up to the case but understates its effect.

If the same bytes were just uploaded in several parts (over 8 MiB) and the alarm has not yet made them one, `waitingFiles.put` keeps nothing of its own and relies on the upload's pieces. The purge removes SPOOL and PIECE, but leaves FILE (`pieces`, naming that spool) and WAITING.

Shown by a probe (S4). After the purge the file is `unsound`, and three days later it still is, so its bytes can't be had again.

It also reads falsely: with its piece rows gone, readBytes returns a buffer of zeros as an accepted read. `rawFiles.read` answered [0,0,0,0] for a file that is all 0x41, both right after the purge and later. The package that judges files, or a pull, so meets zeros in place of a refusal. readBytes should refuse when the pieces don't cover the range asked for.

Not marked serious, because it needs the same large file to arrive by both ways within moments of a whole-store purge, and the account states the loss.
