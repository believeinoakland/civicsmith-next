# Like cases, unit 5d: the duties

Drawn by Port B #14, 29 December 2026, on units 5a and 5b as built (`claude/sm-b14-acts`). No code; nothing run but the types. It takes the place of 5d in [`like-cases-screens.md`](like-cases-screens.md). The contracts: [`like-cases-duties.diff`](../../contracts/like-cases-duties.diff). Part 2 was drawn anew by Port B #15 the same day, after its first reading.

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
2. **A rule's own number of days** (`nzsa10zvv`; `found/civil-time`, `substrate/calendar`, `substrate/obligation-forms`, `substrate/obligations`), taking back a match (`matchOccurrence`, `n2j97jjcy`), and what a duty still asks once it is withdrawn, which 3 needs. After 1.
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

**Taking back (part 2).** A call of `matchOccurrence` with nothing named takes back the match that its member sees govern, with a reason. The match is kept.

- **For whoever sees what the match named** none governs then, nor does one that it had corrected, and a calculation that the duty is measured by counts again. The occurrence says who took it back, when and why (`matchTakenBack`), until something else is said to have met it.
- **Whoever can't see it learns nothing of either act:** what governed for them governs still, and a call of theirs to take back says that there is nothing.
- **The change that it makes is recorded as resting on the match taken back,** though the state be the same, so that nobody else reads that something changed, or on what day. What changes after that, such as that the due day passes, rests on no match and is told to all.
- **Every reader of `MATCH` goes by one function:** from the latest back; a row that takes back is passed over; so is a match that the caller can't see; the first they see governs, unless it was taken back, and then none does. It serves `governingMatch` and `metBy` (`src/neighbours.ts`), which today looks at the latest alone. `relationshipsRemoved` (`src/removed.ts`) says nothing of one taken back.
- **A live deadline goes by the last change that its reader sees,** or one who can't see the event would lose it.
- Whoever can't see the event isn't told as "Noticed" that the duty came overdue while the match stands, nor by its being taken back. That is so on `main` and is a flaw of its own, `nsqbx2hye`.
- The page asks first whether the match still is the one shown, as for a new one (`first` in `due-met.ts`). `screen.due-date.met-no-way-back` goes.

**A rule's own days (part 2).** Counted forward from the day after, on the calendar of whoever owes it. Business days end on an open day, so one day comes out; where the closed days aren't known, the due date is undetermined, with why. Calendar days are counted twice, without the move to the next open day and with it: where they differ, both days are kept with `last_day_closed`, and what was done between them is undetermined. Where the closed days aren't known, as of most offices, the later day has no end (`last_day_unknown`): what was done by the last day is met, and after it the duty is undetermined and never overdue. Of this no type error says anything:

- `factsDueRun` (`src/due.ts` of `substrate/calendar`) passes over whatever has `cites`: the holidays behind such a duty would never be listed to confirm.
- `workedOut` (`due-working.ts` of `ui/subjects`) takes whatever has `statedBy` for a stated day: it would tell none of the days counted.
- The words of `statedBy` ("A law or an order states this day") are untrue of a number of days. They come to say what is true of both ("says when this is due"), since an undetermined answer has no trace to tell the two apart by. The page tells how many days from the duty's own fields.

**A duty withdrawn (part 2, for part 3).** What was set off before the withdrawal and was still to come reads as it did on that day, and never overdue, though a match may still say that it was met. It stands under a duty shown as withdrawn, and the page says "Not due yet when the duty was withdrawn".

**Entering a duty (part 3)** waits for part 2 alone.

**What rests on them (part 4)** needs only 5c.

## For the canon

- `43wr4h`, acts: Say what met this duty; Withdraw this duty, with a reason; and with part 2 Take back what was said to have met it. Must show: which event met it, who said so, when and why. Never: that a rule was followed or broken.
- `27322k`, with part 3, act: Enter an obligation. Must show: what the office owes, by which rule.
- `f1g411`, with part 2: a law, an order, the body, a report or a contract may say how many days after an event something is due, and it is told as whose it is. Where the last of them is a closed day, and it isn't known whether the text lets it move, the due date is uncertain between that day and the next open one. Where the closed days aren't known, it may be that day or any later one, and nothing reads overdue by it.
- `nee22w`, with part 2: a match may be taken back, with a reason, and is kept. Whoever may not see what it named learns neither of it nor of its being taken back.
- Beside `xpbt1b`, with part 2: what a duty had set off and was still to come when it was withdrawn never comes overdue after that; it stands as it did.

## Must act

Of part 1:

- `ui/subjects` `dueDate` -> none: no other package reads what the page shows.
- `edge/words` * -> none: words added, and the act's own changed.

Part 2 states here, in the form above and in its own pull request, whom it tells. Until then nothing of it has changed. By the contracts as drawn, all of it done in that pull request:

1. `NoteCode`, `overdueOn`, `DueQuery`, `DueAnswer`, `StatedBy`, `DueSetBy`, `OwnDays`, `OwnDaysFrom` and `OwnDaysTrace` of `found/civil-time`: `substrate/calendar`, `substrate/obligations` (`overdueOn`), `edge/words` and `ui/subjects`. No other asks for such a count, so none is answered with one: `slice/action-dates`, `slice/plans` and `ui/matter` have nothing to do.
2. `OwnDaysAsk`, `dueDate` and `LiveDeadline` of `substrate/calendar`: `substrate/obligation-forms` and `substrate/obligations`. `DueAsk` stays as it is, so the clocks of `slice/action-dates` do too.
3. `DueBasis`, `dueAsked`, `Match`, `MatchTakenBack`, `Occurrence` and `TransitionCause` of `substrate/obligation-forms`: `substrate/obligations` and `ui/subjects`. Whoever else reads an occurrence is answered as before: with one taken back, `match` is `null`, as where nobody matched anything.
4. `matchOccurrence`, `NothingMatched`, `MatchTakenBack`, `withdrawObligation` and `liveDeadlines` of `substrate/obligations`: `edge/words` and `ui/subjects`.
