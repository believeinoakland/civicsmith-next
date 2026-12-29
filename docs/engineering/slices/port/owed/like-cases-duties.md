# Like cases, unit 5d: the duties

Drawn by Port B #14, 29 December 2026, on units 5a and 5b as built (`claude/sm-b14-acts`). No code; nothing run but the types. It takes the place of 5d in [`like-cases-screens.md`](like-cases-screens.md). The contracts: [`like-cases-duties.diff`](../../contracts/like-cases-duties.diff).

**What a member gets.** They say which event met a duty, and withdraw a duty entered by mistake. Then they enter what a law or a policy asks of an office each time something happens. Civicsmith alone works out whether that was in time, and nowhere says that a rule was broken.

**Canon:** `43wr4h`, `27322k`, `nee22w`, `m9j4zm`, `y4pe10`, `m3nb22`, `af60xm`, `gswtca`, `xpbt1b`, `4ahvgz`, `f1g411`, `rctqk2`, `2nbjma`, `jv1xs8`, `7x50zn`, `s4een1`.

## Built already

- **`matchOccurrence`** takes an event, an exception or a payment, with a reason; the latest that a reader may see governs. **`withdrawObligation`** withdraws; the page of a proceeding no longer lists the duty. Both have their words, and are missing only from the page. The page of a power has the second.
- **How this date was worked out** lists a duty's times and says "Met on", but not by what, who said so or why.
- **A payment or an exception can be matched to no duty held today:** no page enters one that has either. So only an event is asked.
- **What a document says** reaches a duty as the event that it shows, which the Timeline records.
- **A duty set off by an event** can be held, and limited by an amount, from its own page. No page enters one.

## In parts, each a pull request of its own

1. **What met it, and withdrawing** (`n6fm377m1`; `ui/subjects`, `edge/words`). No contract beneath changes and nothing moves in the store. For duties held on `main` today.
2. **A rule's own number of days** (`nzsa10zvv`; `found/civil-time`, `substrate/calendar`, `substrate/obligation-forms`, `substrate/obligations`), and taking back a match (`matchOccurrence`, the flaw raised with this page). It needs nothing of 1 and may go beside it, but for what it adds to that page.
3. **Entering a duty,** on the page of an office or a body, with the list of what it owes. After 2, since a form without the days would be used with a wrong one. Before unit 9b, which counts by such a duty.
4. **The reason given, the table of a duty's acts, its measures.** After 5c, whose gate they need.

## Rules of these pages

- A member says which event it was. No page asks whether a duty was met in time, was broken or was followed.
- No event is found or suggested for them, and none is chosen beforehand.
- An event that a member can't see is in no list, and a match to it is told to nobody who can't see it: for them the duty stands as it did.
- Only an event with a day is listed: one without can be in no span of days, and matched it would leave the duty undetermined. The page says so, beside an empty list too, and says whose timeline is listed.
- An act on a duty that was changed since the page was read isn't sent. What was typed stays, and the page then shows the change; where the duty was withdrawn, the forms go.
- "No event that you can see" is said, and never that none happened.

## What a builder of parts 2 to 4 must know

Read against the code by the first reader of part 1, 29 December 2026.

**Taking back (part 2).**

- **What is recorded after it can tell of a hidden event.** `recordPart` (`src/transitions.ts` of `substrate/obligations`) then records a second "overdue", which rests on no match, so everybody sees it: whoever couldn't see the event would read that something changed, though for them nothing did. That change must rest on the match taken back, so that only those who see its event see the change. One case proves it: for whoever can't see the event, what was recorded and what the page says are the same before the match, after it and after it is taken back.
- **Who took it back, when and why must be told** (`nee22w`), or a reason is asked for that nobody ever reads. The contract as drawn has no place for it: the occurrence (`Occurrence` of `obligation-forms`) says it, `null` for whoever can't see what the match named, since it would tell them of it.
- **Every reader of `MATCH` goes by one function:** from the latest back; a row that takes back is passed over, and so is one whose event the caller can't see; the first they see governs, unless it was taken back, and then none does. It serves `governingMatch` and `metBy` (`src/neighbours.ts`), which today looks at the latest alone. `relationshipsRemoved` (`src/removed.ts`) takes the latest that names an event, and nothing of one taken back.
- With none matched, a calculation that the duty is measured by counts again.
- The page asks first whether the match still is the one shown, as for a new one (`first` in `due-met.ts`): the act beneath takes back whichever the caller sees as it comes. `screen.due-date.met-no-way-back` goes.

**A rule's own days (part 2).** Counted forward from the day after, on the calendar of whoever owes it. Business days end on an open day, so one day comes out. Calendar days are counted twice, without the move to the next open day and with it: where they differ, both days are kept with `last_day_open`, and what was done between them is undetermined; where the closed days aren't known, the due date is undetermined, with why. Beside what the types point to:

- `factsDueRun` (`src/due.ts` of `substrate/calendar`) passes over whatever has `cites`, and no type error says so: the holidays behind such a duty would never be listed to confirm.
- `workedOut` (`due-working.ts` of `ui/subjects`) takes whatever has `statedBy` for a stated day, and no type error says so: it would tell none of the days counted. `last_day_open` joins its `READINGS`, or the page says that the day may be any between the two.
- The words of `statedBy` ("A law or an order states this day") are untrue of a number of days. An answer that is undetermined has no trace to tell the two apart by, so either they say what is true of both, or `DueSetBy` tells which it is.

**Entering a duty (part 3).** A duty withdrawn between what set it off and the day it is due still gives that time (`afterWithdrawal`), which reads "pending" and, once the day has passed, "overdue". No duty entered today can come to that, since its day sets it off. Once an event does, such a time must stand as it did when the duty was withdrawn, or say that nothing is asked any more: `xpbt1b` says the same of a source that ended. It is mended in `substrate/obligations` before the form is there.

**What rests on them (part 4)** needs only 5c.

## For the canon

- `43wr4h`, acts: Say what met this duty; Withdraw this duty, with a reason; and with part 2 Take back what was said to have met it. Must show: which event met it, who said so, when and why. Never: that a rule was followed or broken.
- `27322k`, with part 3, act: Enter an obligation. Must show: what the office owes, by which rule.
- `f1g411`, with part 2: a law, an order, the body, a report or a contract may say how many days after an event something is due, and it is told as whose it is. Where the last of them is a closed day, and it isn't known whether the text lets it move, the due date is undetermined between the two days.
- `nee22w`, with part 2: a match may be taken back, with a reason, and is kept.

## Must act

Of part 1:

- `ui/subjects` `dueDate` -> none: no other package reads what the page shows.
- `edge/words` * -> none: words added, and the act's own changed.

Part 2 states here, in the form above and in its own pull request, whom it tells. Until then nothing of it has changed. By the contracts as drawn, all in that pull request:

1. The new ask and answers of `found/civil-time` (`DueQuery`, `DueAnswer`, `DueSetBy`, `NoteCode`, `OwnDays`, `OwnDaysFrom`, `OwnDaysTrace`): `substrate/calendar`, `edge/words` and `ui/subjects`. No other asks for such a count, so none is answered with one.
2. Those of `substrate/calendar` (`OwnDaysAsk`, `dueDate`, `LiveDeadline`): `substrate/obligation-forms` and `substrate/obligations`. `DueAsk` stays as it is, so the clocks of `slice/action-dates` do too.
3. Those of `substrate/obligation-forms` (`DueBasis`, `dueAsked`, `Match`): `substrate/obligations` and `ui/subjects`.
4. Those of `substrate/obligations` (`matchOccurrence`, `NothingMatched`): `edge/words` and `ui/subjects`.
