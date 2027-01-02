# The code of "gone" (nvjre4zx7), last reading: SOUND
Read: `git diff $(git merge-base HEAD origin/claude/br-undo)...HEAD` at 85c7ca8886, before pr.md and paper-read.md. Nothing was run but biome. All below is from reading.

## Is anybody still told "overdue" by a day whose paper is gone?
- Not by a passage that a date cites. `stands`, the item, the consumer, the file, `holdsDay`, escalation, filings and the plan's check and reminder all go by `isUnfound` or by what it makes of `stands`.
- **By an event with a testimony of the same day: yes.** `attestationSeen` (time/src/events.ts:693) drops the paper at once, the testimony governs, its `inText` is absent, so `isDayUnfound` is false. Whoever could not see the paper read it so all along. pr.md ruling 9 says it; I added that everybody on the action is told.
- **By a day that the other side stated in a reply (`other_side`): yes.** It names an entry and cites no passage, so it was never asked of a text, before this unit either. pr.md didn't say so, and its title reads as if it did: added as ruling 10. Outside the notice. Whether it should follow the same rule is a question for a notice, not a mend here.

## Is a true lateness hushed for another cause?
No. `bundleHeld` is asked only after "can't be told". The package's hold is of the meaning scope, which is team-wide, so it finds every team-wide document. Limited, held out of use by a scan, without text, or given way to a copy: still held, so nothing changes.

## `isHidden` (plans/src/option-dates.ts)
It tells nobody more. Only `gone` of `thingsSeen` opens the day, which is: not purged, and the call could see it as it went. A call let in by a published case is asked `tellsOfSource` first. Whoever could not see it gets `null`, as of a passage withheld that lacks the day and of a hidden event; that the day went tells them that something withheld changed, and not what.

## The four without a case
- **Purge:** `thingsSeen` is `untold`, so `hides` (action-dates) and `isHidden` (plans) are true for all: no day, `undetermined`, withheld, no mark, no item.
- **Deletion:** a document is deleted only together with its expunging (`forgetCaptured`). A deletion alone would read the same: the text reader refuses by `heldAndVisible`, `bundleHeld` is false, and its limits still tell who could see it.
- **Approved unsent letters:** pr.md was untrue, see below.
- **Testimony:** above.

## pr.md against the code
Corrected:
- 8: every unsent approved text of the action moves, not only one that names the day; one already approved keeps its "answer by" line, and recording that it was sent isn't refused; after a purge its file opens for nobody (`daySeen`, filings/src/outgoing.ts:168).
- 6: on the plan the day is read without its basis, and with "something is withheld".
- 9 as above; 10 is new; the head says "once the day has passed".
- The canon text for `te0cnm` said "undetermined once the copy is gone"; until its day passes the date reads as not due yet.
1 to 5 and 7 are what the code does.

## Mended (8d571409f8)
The sentence on the page said "So this date is never called overdue". By ruling 4 it can be, after the page is read anew. Now: "So this date isn't called overdue." No test holds the words.

## Open
- notice-read-anew.md isn't raised yet; ruling 4 names it.
- No new case written, no suite run. left.md "To run" holds.
- origin/claude/br-undo has moved on (0595224928); not taken in.
- No further reader needed.
