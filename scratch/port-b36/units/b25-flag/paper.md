# A moved event under a question's flag (`npq02qs0z`): stopped before code, by reading alone, nothing run
Time's rule: `eventMovesSeen(time, ctx, {source, at, cause})` of `substrate/time`. "Insider" sees the paper that moved the day; "outsider" sees the event and the leg, not that paper.
**Result: mending `flagOf` alone isn't enough, and one contract (`slice/project-stances`) promises the opposite today.**

| Path | Insider | Outsider, once `flagOf` is mended |
|---|---|---|
| `flagOf`: `seen`, `through` | as now | `seen: false`, `through: []`: untold |
| its `stamp` | same | covers every event, keyed by a secret, and only `slice/reevaluation` gets it: no leak |
| causes that stand, their number, lists, items, `reachedFrom`, `causesOn` (stances), `causesOnEach` (determinations) | told | untold: all go through `isTold` (found.ts), by `told: event.seen`. Cause ids don't depend on who asks |
| **closed causes and notes** (`reevaluationOf.closed`, `reevaluationWords`) | told | **STILL TOLD, with the instant and the insider's note.** `toldNow` (reevaluation/src/closed.ts:208-217) sets `told: true` and asks only whether the event is seen, for `date_moved`, `participant_corrected`, and `record_flagged` over such an event |
| **a project that selected the event, or whose accounts or claims name it** (`project-journal` flags, shown by `projects`) | told | **STILL TOLD**: source, cause, instant. `flagEventsSeen` (project-stances/src/flag-events.ts:96) answers `not_asked` for all but acts on questions; the journal then asks only whether the event is seen. Looks at such a flag likewise (`flagLookSeen`: "seen") |
| project's work, stances | - | their edges go to questions, not events: not reached, though they use the same function |
| `movesSeen` | - | acts on questions only; its contract says no other cause is asked there |
| `rests_on_weaker` on a question above | told later | told later to all alike, without the reason: the contract says so on purpose |
| `finding_moved` feed, `asOf`, exports | - | feed is between packages; `asOf` goes by the daily turn; I did not trace exports table by table |

**Settling.** Already right in `slice/reevaluation`. An outsider closes what they were shown; the untold event is answered by no closed cause, so the flag stands for the insider (`settle`, acts.ts). No refusal and nothing in the answer says so. An insider who closes all of it clears the flag.

**A cascade kept before time recorded its grounds** (that record was added 26 December 2026), or whose papers were all purged: `withheld` from everybody, the scheduler too. The consumer then files it as nobody's: no cause, no item, and it holds no flag back. So a true flag is lost to members there. Right here: nobody can say whom it may be told to, and `determinations` and `success-records` already do the same. Whether any installed team has such rows I don't know.
Side effect to decide: a note that closed such a cause would vanish for everybody, its writer too, and then can't be expunged by its act (`nothing_there`).

**Same rule, like case, not in the notice:** `record_flagged` closed over an act on another question is also told by `seesStill` alone, without `movesSeen`.

## What I recommend (one rule, asked in one place)
1. `slice/question-reading` gains one reader for the packages above: of events under a flag (`source`, `cause`, `at`), whether a call may be told of each: time's two causes by `eventMovesSeen`, acts on questions by `movesSeen`, others not judged. `flagOf` uses it. `FlagEvent.seen` gains a clause. All callers already hold the reading handle, so no start changes.
2. `slice/reevaluation` `toldNow` asks it for its event causes, `record_flagged` included. `CauseClosed` already promises this ("had they stood"). I would add "or whoever closed it", as for calculations and duties: it keeps the writer's own note. That is a change of promise.
3. `slice/project-stances` `flagEventsSeen` and `flagLookSeen` ask it by the set-off instant already kept (`REPLAYED`). The values stay; the promise "anything else is `not_asked`" changes, and the journal's `settles` must follow.

Tradeoff: 1 and 2 close the notice for questions. 3 is the same leak in another package and can be a unit and notice of its own; without it a project's page still tells the move.
Not recommended: `flagOf` alone. It moves the leak from the standing cause to the closed one.

**To decide:** (a) the new reader, and 1+2 as this unit; (b) the closer's exception in 2; (c) 3 here or as its own notice on `flagEventsSeen` (I raised none).
