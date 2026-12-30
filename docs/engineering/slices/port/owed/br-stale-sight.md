# `br-stale-sight`: that a calculation went stale is told to each by their own sight

A flaw of `slice/question-reading` and `slice/reevaluation` mended (item 1283): somebody was told that an input of a calculation had changed, and on which day, by a paper that they can't see.

## Met

- The flaw `n3b5fymw3`: a leg's condition `stale`, the cause `calculation_stale` and one that was closed go by the reader's own sight; and the consumer looks again wherever a calculation moved for anybody.

## Must act

- `slice/question-reading` `LegCondition`, `LegConditionCode` -> none: `stale` is left out where the call can't see why, and has the reader's own day; its type is as before.
- `slice/reevaluation` `Cause`, `CauseClosed`, `CauseId` -> none: the same, and one move of a calculation may be two causes, each told to some; every caller asks by the reader's own call.
- `slice/reevaluation` `reevaluations` -> none: a finding lies in the list only at the day of what its reader is told, and `asOf` goes by the daily looks alone; its type is as before.
- `substrate/analysis` `markedStale` -> none: new, asked by `slice/reevaluation` alone.
- `slice/reevaluation` `causesStanding` -> none: `slice/determinations`, which alone asks it, changes in the same pull request.
