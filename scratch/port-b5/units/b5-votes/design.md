# A vote to remove an owner: every state (item 974)
All owners = the project's owners as they stand, active or not, the one concerned (T) included. needed = floor(n/2)+1.
There is no vote against: not voting is against. No withdrawal and no lapse exist; a vote ends only by carrying, or with T's or the voter's leaving.
"Told" = `participants` and `ownerRemovalBallotsReader`: to every owner alike, T too; nobody else. "Asked" = feed To-do, to each active owner who hasn't voted.

| State | counted | moves it on | told / asked |
|---|---|---|---|
| none open | - | first vote of any owner, T too | - |
| begun, by another or by T | votes of present owners | any other owner's vote | told: by, at, reason of the first counted vote, who voted, who is awaited; asked: all who haven't voted, T too |
| T votes for | counts as any | carries at needed | T's item goes, the rest as before |
| T doesn't vote | in n only | the others' majority | stays asked |
| 2 owners | needed 2 | both | same rule, no exception |
| 3 owners | needed 2 | any two, T one of them or not | |
| 4 owners, 2 votes | tie: needed 3 | a third | stays open |
| owner added while open | n, needed grow; every earlier vote stays, T's too | | the new owner is told and asked |
| voter leaves / loses ownership | their vote goes | | `by`, `at`, `reason` pass to the next counted vote; none left: closed, nobody told |
| non-voter leaves, majority now there | needed falls | any owner's same act again, T's too | all active owners asked ("that is enough") |
| T leaves | votes on T deleted | ended | leaves everyone's lists |
| T becomes the last owner | nobody eligible | T's vote refused `last_owner` | not shown; T's own earlier vote counts again if an owner is added |
| voter deactivated | vote counts, in n | | not asked |
| too few active for needed | | rescue / reactivation | told "too few can act" |
| reason of the first expunged | vote counts | | `reason: null`, shown as removed; history keeps the next held |
| carried | | | T stays participant; history: deciders, first held reason |
| open when this comes in | all rows count, a vote T cast as one of two included | if that makes the majority: any owner again | reason shown from then on; no migration |
