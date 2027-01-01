# Nobody is late by a day that isn't in the words cited for it

A member enters a date of an action and cites the passage that gives its day. Where the program has read that passage and the day isn't there, the date still said "overdue", and everybody on the action was told that it passed. Now such a date keeps its day, as it was entered, and its line says: "A day that it goes by wasn't found in the words cited for it, as they were read." Before its day it reads as still to come; from that day on, "Undetermined". Nobody is told that it passed. The same holds for a date counted from an event whose day no paper gives, and for the dates of a plan's options.

It goes on what 1418 and the first walk's joint (1421) brought. No migration.

## Decided, as rulings, each with its tradeoff

1. **Whether a passage gives a date's day is reckoned at each read, and kept nowhere.** So it holds for every date there is, one cited before this change too, and a text read later mends it. A date by an event goes by what was found as the event's day was entered; one entered before that was asked reads as before. Tradeoff: the passage is read again at each such read, and what a page said on an earlier day can't be shown again. Once the cited paper is expunged, nothing can be found of it, so the date may read "overdue" again and be told.
2. **Nobody is refused a date for it.** A scan may be read wrongly; the day stays and is marked. Where it can't be told (a scan, another language, a day written as "within 30 days"), nothing changes. Tradeoff: after that day no item tells of it, though it may be right. A reminder that a member asked for still comes.
3. **Where its law ended before such a day, the date is undetermined**, since nobody can tell which came first. The item of the ended law then says that no date of the action changes by it.
4. **Met is met.** That it was met too late needs the day, so it isn't said.
5. **Who may not see the cited document is told of such a date exactly what they are of one by an event they may not see**: no day, and that something is withheld, before that day and after it. Tradeoff: who read the day before the text was read sees it go.
6. **The signer of a case is told that the time to answer can't be told**, in one and the same answer, whether the day wasn't found or something that gives it is hidden from them. Before, a hidden event read as "no end is stated", which was untrue. Nor is the signer given the passage that a day comes from any more, where they may not see it: until now `closes` carried the document's id and the place in it.
7. **No letter gives such a day, and none asks an answer by one**; approval says that the day to answer by is missing, and the page doesn't offer it. A text that rested on one reads as moved. Tradeoff: a text approved earlier is to be looked at once more, though it may not print that day.
8. **Approval doesn't tell who may not see the document that its day is missing.** They are told that something in the file is withheld, as for a hidden event; that one no longer tells it either. Nor is it told to who sees an event by one paper, with its day, and may not see another that governs and was found not to give its own; the file then gives no day to answer by.
9. **A plan's reminder of such a date comes with no day that it is due by**, so the home doesn't list it as due soon. Its check says "undetermined".
10. **Such a date doesn't stand for a step's own day**, so the step goes on telling its own, until the date is settled as met; from then on the step is silent, as beside any other date that was met.
11. **What the assistant is told of it waits** for the design of the exchange (item 1313). It gets the mark with the date, as it gets each field; the sentence to add to `clocks`, `read_action` and `actions` is in "What else to know".

## Canon texts

None to change. It builds `8ghvb1`, `4vgeqc`, `8vc2p7` and `qd7rb1` as they stand.

## Notices met

None of the open notices is this flaw: it was found beside the joint's work on the days of events and duties. So ids.txt is empty.

## Screens that change

- An action's page, its dates and the list of actions (`ui/action`), and the dates of an action attached to an escalation (`ui/matter`): the sentence above, and "Undetermined" from that day on.
- Preparing a letter: such a date isn't offered as the day to answer by; the blank for dates says it is undetermined.
- On these, and in the file, such a day is no longer said to be what a law, a report, a contract or the body says.
- A plan: the check on a passed date says it can't be told, and the line of time of its actions says why. The plan's own dates (`OptionDate`) and the dates it waits for (`WhereItStands`) carry no mark, so they still name whose day it is; a flaw notice is written for that. The home: no item that such a date passed.
- A member's calendar file: the sentence above in place of whose day it is; after that day the date is counted among those left out, now told as "Dates left out, since it can't be told when they are due".

## Tests

Three new small files: `day-unfound` in `slice/action-dates` (6 cases) and in `slice/plans` (2), `date-unfound` in `slice/filings` (2). They hold too an event of two papers, one of them hidden (`slice/filings`), and a step whose date is met (`slice/action-dates`). No old case was made untrue, and none was changed: no world of a slice fills the slot.

## What else to know

- For later, to the three purposes: "A date with `isDueUnfound` has a day that wasn't found in the words cited for it: say so, and never that it passed."
- A history written before this keeps its line that such a date passed; the item of it is gone.
- A duty stated before the joint has no finding kept of its day, so it may still be told as overdue.
- `slice/action-dates`, `slice/filings`, `ui/action` and `ui/matter` (`src/clocks.ts` alone) are changed with Port's word.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
