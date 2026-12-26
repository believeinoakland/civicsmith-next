fl-2: the flaws `nzsv4mkrt` (substrate/calendar) and `nk2g307e8` (substrate/time) are mended on claude/fl-2 (worktree /home/user/fl-2), head a96658140, pushed, origin/main (807) merged in. No pull request opened. The last commit, a96658140, is not yet read blind.

DONE IN THIS RUN (`nk2g307e8`)
- `teamTime(time, ctx, zones?)` and `eventPutOffFrom(time, ctx, event, zones?)`: a reader may name the zones it counts days in. An old day that lies on one local day of such a zone, where the date beside it isn't settled to lie on that day, is told, though both are one day in the team's zone. Without zones every answer is as before.
- `expectedMeetings` passes the zones of the body's recurrences that the sight asked may see, in both sights.
- One case, in packages/substrate/calendar/test/workers/recurrences.cases.ts, both sights: a recurrence in UTC, a meeting moved from 10:00 to 20:00 of one Los Angeles day, and one moved so and then to another day.

DONE BEFORE (`nzsv4mkrt`)
- `ExpectedMeetings.expected[]` has `held`; `meeting` names the meeting held on the day, else one put off from it or canceled on it, else `null`; `unexpected` leaves out a moved meeting that an instance names. Two cases added; the older case of a postponed meeting, which asserted the flaw, asserts the mend.

CHECKED
- `pnpm check packages/substrate/time packages/substrate/calendar`: passed whole, 0 failed. Biome clean. Key lists up to date.
- Type check of slice/following, the one package outside these two that names a changed item in its code: clean. ui/find, ui/subjects and edge/words are listed as users by the dry run, but name none of the items; not type-checked again.

CONTRACT CHANGES
- substrate/time (86,920 bytes): `teamTime` and `eventPutOffFrom` take an optional `zones`; the comments of both and of `TeamEvent` say what it does.
- substrate/calendar: `ExpectedMeetings`, as above; unchanged in this run.
- `canon merged --dry-run`: one contract notice, on slice/watches, by the page docs/engineering/slices/port/owed/fl-2.md: where it sets `putOffFrom` beside the days of `expectedMeetings`, it should pass the zones of those instances. I did not read its code, so whether it needs this is for its builder to see.

NOTICES: taken `nzsv4mkrt` and `nk2g307e8`; closing both is left to the landing.

TECHNICAL DECISIONS
1. The zones are an argument of the read, none by default. Tradeoff: a reader that counts in another zone and names none gets the answer for the team's zone; the comment of `teamTime` says so.
2. A date not settled to lie on the old day in a named zone counts as another day, so the old day is told. That is the lean `putOffFrom` had already (left out only where settled to be the same). Tradeoff: a meeting moved to a whole day of the team's zone, which covers two days in UTC, reads as not held on its old UTC day; before, that day read as an absence.
3. Where a `rescheduled` leaves open which day it moved from, a day that is another only in a named zone is told besides the one told without zones, not in its place. Tradeoff: one more old day may be told there.
4. For the sight `team`, `expectedMeetings` calls `teamTime` twice, since the zones come from the recurrences that the first reading admits. Taking the zones of every recurrence would let one the team doesn't see change the answer. Tradeoff: document limits are read a second time.
5. From before: meetings held are matched first, those never put off before those moved; where several instances fall on one day, each names another meeting while there is one, then one is named again, so that `null` is said only of a day no meeting was to be on (two different meetings expected on one day, one of them missing, is therefore not told). A meeting moved from a day before the range asked still reads as unexpected in it.

FOR WHOEVER LANDS IT
- It waits for claude/w8-following-family: `comingOf` on main would take a meeting moved between two expected days twice. The steps are in /tmp/claude-0/s/622983753133/scratchpad/p19/small-p19-7/fl-2/left.md; the pull request's text is /tmp/claude-0/s/622983753133/scratchpad/p19/small-p19-7/fl-2/body.md.

POSSIBLE QUESTIONS FOR BOB: none.
