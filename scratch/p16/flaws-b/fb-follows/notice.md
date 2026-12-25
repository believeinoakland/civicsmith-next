What goes wrong: `Follow` doesn't say why the last reading of a follow that runs reached nothing. `Follow.failing` gives how many readings in a row, since when, and how many the team's own Civicsmith held back or broke off; `FollowReading` gives counts; `FollowRunning.why` is there only for a follow that isn't run. The code (`FollowUnreadCode`) is told in the item `FOLLOW_UNREAD` alone.

What it breaks: mz962p: a follow that is not being read says so, with the reason, wherever follows are listed. The lists of ui/intake and ui/find now say that it isn't read and since when, and can't say why.

How sure: Stated in the contract, on main and in the paper of wave 8 (docs/engineering/slices/splits/contracts/slice-following.ts, `Follow.failing`).

Who mends it, and when: Wave 8, claude/w8-following: `Follow.failing` tells `why` and `leadsTo` as `ReadingsTold.failing` of slice/follow-readings has them on paper. ui/intake (`failingTold`, src/found.ts), ui/find (`failingTold`, src/registers-watch.ts) and ui/subjects then say it.
