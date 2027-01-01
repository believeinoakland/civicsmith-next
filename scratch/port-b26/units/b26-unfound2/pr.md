# A day that a later look didn't find in its paper stays so while the paper can't be read

Closes what ruling 27 of item 1390 accepted as a gap (`nfaek133w`), but for what is listed below.

**What a member sees:** a date whose cited paper could not be read as the date was stated, was later read and found not to give the day, and then can't be read again (a machine reads the page anew, a scan holds the file) reads "Undetermined" once it has passed. It read "Overdue" again, and everybody on the action was told. The dates of a plan's options go the same way.

## Rulings
1. **What the daily look finds of a day is kept with the date, and holds where it can't be told now.** A plain "it isn't there" is kept, a plain "it is there" lifts it, and "can't be told" changes nothing. What the text says now still goes first. *Tradeoff:* whatever changes and is gone again between two looks is missed: a day at most while a date is still to be told as passed, longer for one that was told already, which is looked at ever more seldom.
2. **Only the unattended look writes it, by the whole record's eyes. No read does, whoever's it is.** *Tradeoff:* a member may have been told "not found" an hour before, and it isn't kept until the look.
3. **It is kept for that date alone, never for the passage.** Another date that cites the same words learns nothing by it, since that could tell that somebody in a hidden project cited the same day. *Tradeoff:* the same words are asked of once for each date.
4. **A plan's round now also goes, once a day, to each plan not closed that has a date citing a passage.** *Tradeoff:* such a plan costs a look a day until it is closed, also where its option was declined or done.
5. **The look at an action's dates is now counted from the last look.** It was counted from whenever the scheduler last asked, so that other work put it off. Its rhythm is the same. *Tradeoff:* one small write at each look.
6. **Of a paper that the record holds no more nothing is kept:** there its own rule stands, and the day counts as not found.

## What is left of the gap
- An answer that stood for less than the time between two looks (ruling 1).
- A date that a member recorded as met: nobody looks at it again, so it can read "met late" by a day found missing only after that.
- A date of an action that ended, or of a plan that was closed, for as long as it is.
- A date put on an action for the first time while its paper can't be read, also where the plan it comes from knew that the day is missing. The next look that can tell mends it.

## How it is kept
A new table `day_read` in `slice/action-dates` (by date) and one in `slice/plans` (by option, version and date). Both leave with a copy of the team, and go with their action or plan. No table that stands is changed. The contracts change in words alone.

**To undo it:** `look` in `slice/action-dates/src/consumer.ts`, `noteDays` in `slice/plans/src/option-dates.ts`.

For the canon: `s9p9w3`, the words on docs/engineering/slices/port/owed/sm-b26-unfound2.md.

Needless test runs: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
