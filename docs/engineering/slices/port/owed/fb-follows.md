# fb-follows: a follow that isn't being read says so, where follows are listed

## Owed by others

- `slice/following`: `Follow` doesn't say why its last reading reached nothing. `FollowReading` carries no code either, so a screen can say of a follow that runs how many looks brought nothing and since when, and not why. `ReadingsTold.failing` of `slice/follow-readings` has `why` and `leadsTo` on paper; `Follow.failing` on paper doesn't. The flaw notice on `Follow` asks for them.
- `ui/subjects`: its list of what is followed about somebody (`netzz0wfn`) can say the same by the same keys, `screen.watched.failing`, `failing-held`, `failing-held-alone` and `failing-held-means`.

## Owes

- `ui/intake`, `ui/find`: say the reason beside the count (`failingTold`) once `Follow.failing` tells it.

## Must act

- `edge/words` * -> none: words of screens alone; the two screens that had the words taken out are changed here.
