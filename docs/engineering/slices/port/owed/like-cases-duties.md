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
- Only an event with a day is listed: one without can be in no span of days, and matched it would leave the duty undetermined. The page says so.
- An act on a duty that was changed since the page was read isn't sent. What was typed stays, and the page then shows the change.
- "No event that you can see" is said, and never that none happened.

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
