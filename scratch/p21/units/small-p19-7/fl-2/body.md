`expectedMeetings` of `substrate/calendar` names a meeting that was put off or canceled at the day it was expected on, and says that it wasn't held then. Until now that day read as an absence. It is the unit claude/fl-2, for a flaw met while building.

## What it does

- Each instance in `ExpectedMeetings.expected` has `held`. `meeting` names the meeting held on that day; else one that was to be on it and was put off or canceled (`held: false`); else `null`, which now says that no meeting was to be on that day.
- The old days come from `TeamEvent.putOffFrom` (sight `team`) and `eventPutOffFrom` (sight `own`), read in the recurrence's zone. What only a document out of the sight asked tells of a move changes nothing.
- Where several instances fall on one day, each names another meeting while there is one, those held first; then one is named again.
- The days and the meetings are matched as a whole (`src/naming.ts`), so a meeting held on an expected day is among `unexpected` only where that day's instances can't name it beside the others, and never by chance of an id. A moved meeting that an instance names isn't among them.

- `teamTime` and `eventPutOffFrom` of `substrate/time` take, optionally, the zones a reader counts days in. An old day that is another day in one of them is told, though it is one day with the new one in the team's zone. `expectedMeetings` passes the zones of the body's recurrences that the sight asked may see.

What is owed: `docs/engineering/slices/port/owed/fl-2.md`.

## How it was checked

- `pnpm check packages/substrate/time packages/substrate/calendar` passed on this code, with main (807) merged in. `ci` runs the rest.
- Another worker read the unit blind against its contract, twice, with two findings each time. All four are mended; one plain test (`test/naming.test.ts`) holds the last two.
- Three cases were added to `recurrences.cases.ts`. The older case of a postponed meeting asserted the flaw (`null`), and now asserts that meeting with `held: false`.

## Contract changes, and who must act

- `substrate/calendar`, `ExpectedMeetings`: `expected[]` has `held`, and the comment says what `meeting`, `held` and `unexpected` mean. Nobody must act: `slice/watches`, which calls it, takes only the expected days from it. `ui/subjects` and `edge/words` import the contract and need no change.

- `substrate/time`, `teamTime` and `eventPutOffFrom`: an optional last argument, `zones`; `TeamEvent`: its comment says what they do to `putOffFrom`. Without them every answer is as before. `slice/watches` had to pass the zones of the days expected, where it sets `putOffFrom` beside them, and does since d3dcf657e, on main with the family of `slice/following`. Nobody else must act.

## Technical decisions, for harvest map §6

**A meeting put off or canceled is named at the day it was expected on** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) `expectedMeetings` names it there with `held: false`, and `null` is left for a day that no meeting was to be on (`0sqc31`, `1c53r8`). Why it wasn't held the event itself says. *Tradeoff:* a reader that takes every meeting named must look at `held`, or take a moved one twice. (2) As many instances as can be name a meeting held on their day, and then as many meetings as can be are named: a meeting moved to an expected day that has another, which nothing else would name, is named only at the day it left. Where not all can be named, those never put off come first and the rest are `unexpected`. (3) An absence is told by day. *Tradeoff:* where two different meetings were expected on one day and one is on the record, both instances name that one, and the other's absence isn't told. (4) `unexpected` leaves out a moved meeting only where an instance of the answer names it. *Tradeoff:* one moved from a day before the range asked still reads as unexpected in it. (5) Which old days are told is the reader's to widen by the zones it names, and `substrate/time` never guesses them. *Tradeoff:* a reader that counts days in another zone and names none gets the answer for the team's zone.

No question was raised for Bob.

## Notices

Closed by this pull request: `nzsv4mkrt`, on `substrate/calendar`, and `nk2g307e8`, on `substrate/time`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
