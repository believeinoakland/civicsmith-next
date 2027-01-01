# A day that a later look didn't find in its paper stays so while the paper can't be read

Closes `nfaek133w`, the gap that ruling 2 of item 1390 accepted, for every date still to be told and for the dates of a plan's options. What it doesn't reach is listed below and stands as a flaw of its own, `nfg5my6xm`.

**What a member sees:** a date whose cited paper could not be read as the date was stated, was later read and found not to give the day, and then can't be read again (a machine reads the page anew, a scan holds the file) reads "Undetermined" once it has passed. It read "Overdue" again, and everybody on the action was told. The dates of a plan's options go the same way.

## Rulings
1. **What the daily look finds of a day is kept with the date, and holds where it can't be told now.** A plain "it isn't there" is kept, a plain "it is there" lifts it, and "can't be told" changes nothing. What the text says now still goes first. *Tradeoff:* whatever changes and is gone again between two looks is missed: a day at most while a date is still to be told as passed, longer for one that was told already, which is looked at ever more seldom.
2. **Only the unattended look writes it, by the whole record's eyes. No read does, whoever's it is.** *Tradeoff:* a member may have been told "not found" an hour before, and it isn't kept until the look.
3. **It is kept for that date alone, never for the passage.** Another date that cites the same words learns nothing by it, since that could tell that somebody in a hidden project cited the same day. *Tradeoff:* the same words are asked of once for each date.
4. **A plan's round now also goes, once a day, to each plan not closed that has a date citing a passage.** *Tradeoff:* such a plan costs a look a day until it is closed, also where its option was declined or done.
5. **The look at an action's dates is now counted from the last look.** It was counted from whenever the scheduler last asked, so that other work put it off. Its rhythm is the same. *Tradeoff:* one small write at each look.
6. **Of a paper that the record holds no more nothing new is kept:** there its own rule stands, and the day counts as not found, whatever was kept before.

## What it doesn't reach (`nfg5my6xm`)
Each reads untruly only once a paper that was found not to give the day can't be read any more:
- A date that was told already, on a team with no other date to come: the next look may be as far off as the date has been told. Nobody is told again, but its page says "Overdue".
- A date that a member recorded as met: nobody looks at it again, so it can read "Met late" by a day found missing only after that.
- A date of an action that ended, until the action goes on.
- A date put on an action for the first time while its paper can't be read, though the option that the action was started from knew that the day is missing: everybody on the action is told. The next look that can tell mends it; where a machine read the page anew, none can.

And for less than a day, an answer that came and went between two looks at a date still to be told (ruling 1).

## How it is kept
A new table `day_read` in `slice/action-dates` (by date) and one in `slice/plans` (by option, version and date). Both leave with a copy of the team, and go with their action or plan. That a passage does give its day is written there only where it lifts an earlier finding. No table that stands is changed. The contracts change in words alone.

**To undo it:** `look` in `slice/action-dates/src/consumer.ts`, `noteDays` in `slice/plans/src/option-dates.ts`.

For the canon: `s9p9w3`, the words on docs/engineering/slices/port/owed/sm-b26-unfound2.md.

The page of `b25-withdraw` states too what `slice/project-stances` and `slice/projects` owe.

Needless test runs: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
