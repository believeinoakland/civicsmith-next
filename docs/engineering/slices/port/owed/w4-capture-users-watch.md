# w4-capture-users-watch: `slice/operations` and `slice/following` take the handles of capture's pieces

With them, what pull request 400 changed outside capture, as far as it is true of `main`, and `armCapture`.

## Met

From `w4-capture-contracts.md`, "Owed by others":

- `slice/operations`: takes `gathering`, `reviewing` and `withholding` beside `capturing`, and its world the starter. `capture_stopped` counts as a stop of our own.
- `slice/following`: the same.
- `intake/sources`: calls `armCapture` once the transaction that cut a paid address has committed. Its handles wait for its own unit.
- `dist/bundler`: names the archive worker.
- `edge/words`: the words for `capture_stopped`, and for `stopped_here` of a follow that is not being read.

From `w4-capture-starts.md`, "Owes": the steps for `slice/following` and `slice/operations`, of the 15 left.

## Owed by others

- `slice/import`, `slice/registers`: their worlds start `slice/operations`, and `slice/registers`' starts `slice/following` too. Until each takes the starter in its own unit, it gives `capturing` for all four handles there: `gathering: capturing`, `reviewing: capturing`, `withholding: capturing`. That unit puts the right handles in their place.
- `slice/following`, written anew in wave 8: once a transaction in which it calls `forgetRequestsUnder` of `intake/gathering` has committed it calls `armCapture`. Only the new code has `forgetRequestsUnder`.

## Owes

**Left to the landing of capture's code, by name:**

- `app/plane`: `ARCHIVE_WORKER` is bound, its client is `archives` among the fleet's, and it is reported on. `largeArchives`, by which gathering uses it, isn't given: `startGathering` takes it only then.
- `edge/words`: 400's words for `page_unreadable`, `capture_unfinished`, `no_archive_worker` and `file_unsound`, with the types they come from.
- `edge/words`: 400's new wordings of `not_posted` ("was retired") and `words_malformed` ("a single line"; it stands in `src/words/outside/refusals.ts` now). `main` refuses neither a retired copy nor a reason of several lines, so neither would be true yet. Of the three refusals that 400 worded anew the third is `page_unreadable`, which `main` doesn't have.
- `slice/operations`, `slice/following`: a case in which `capture_stopped` is answered. Nothing answers it, and no function of either contract that judges it can be called with it. It should show that it lengthens no run of failures, ends none, and lets a turn go on to the next address; that a sweep's listing page it stopped at isn't said to be out of reach; and that a follow says `stopped_here`. The cases with `browser_stopped` show the last two now.
- `intake/capture` `CaptureStopped`: the sentence "Nothing answers it yet: it comes with capture's new code." goes.
- `slice/operations`: that a source went back to an earlier text (row 30 of `faults-now.md`) needs what the new `served` tells.

## Must act

- `slice/operations` `OperationsStart`, `startOperations` -> none: the composition root and every world that starts it are in step.
- `slice/operations` `CannotTell` -> none: its words are there, and the screens say each code by its words.
- `slice/operations` `SweepCondition` -> none: `pages_unreachable` no longer names a page that our own browser or copy stopped at, and the screens' words fit.
- `slice/operations` `actsResting`, `watchedReader` -> none: their comments name the package that asks them now.
- `slice/following` `FollowUnreadCode`, `FOLLOW_UNREAD`, `Follow` -> none: a stop of our own is told as `stopped_here`, which `edge/words` words, and is counted in `failing.heldBack`. That three screens list follows without saying so is a flaw notice on each.
- `slice/following` `followsResting`, `watchedReader`, `giveReading` -> none: their comments name the package that now has what they speak of.
- `slice/following` `FollowingStart`, `startFollowing` -> none: the composition root and every world that starts it are in step.
- `intake/capture` `CaptureStopped`, `NotCaptured` -> none: nothing answers the new code yet, whoever tells the codes apart takes it, and the screens say each by its words.
- `intake/capture` `armCapture` -> none: it is new, and `intake/sources`, whose call the papers ask for on `main`, makes it.
- `app/plane` `Installed` -> none: `dist/bundler` binds the new name.
