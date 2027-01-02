# Like cases, unit 5d: the duties

Drawn by Port B #14, 29 December 2026, on units 5a and 5b as built (`claude/sm-b14-acts`). No code; nothing run but the types. It takes the place of 5d in [`like-cases-screens.md`](like-cases-screens.md). Part 2 was drawn anew by Port B #15 the same day, after its first reading, and is built (item 1248).

**What a member gets.** They say which event met a duty, and withdraw a duty entered by mistake. Then they enter what a law or a policy asks of an office each time something happens. Civicsmith alone works out whether that was in time, and nowhere says that a rule was broken.

**Canon:** `43wr4h`, `27322k`, `nee22w`, `m9j4zm`, `y4pe10`, `m3nb22`, `af60xm`, `gswtca`, `xpbt1b`, `4ahvgz`, `f1g411`, `rctqk2`, `2nbjma`, `jv1xs8`, `7x50zn`, `s4een1`.

## Built already

- **`matchOccurrence`** takes an event, an exception or a payment, with a reason; the latest that a reader may see governs. **`withdrawObligation`** withdraws; the page of a proceeding no longer lists the duty. Both have their words, and are missing only from the page. The page of a power has the second.
- **How this date was worked out** lists a duty's times and says "Met on", but not by what, who said so or why.
- **A payment or an exception can be matched to no duty held today:** no page enters one that has either. So only an event is asked.
- **What a document says** reaches a duty as the event that it shows, which the Timeline records.
- **A duty set off by an event** is entered on its office's page (part 3), and limited by an amount from its own page.

## In parts, each a pull request of its own

1. **What met it, and withdrawing** (`n6fm377m1`; `ui/subjects`, `edge/words`). Built, item 1242.
2. **A rule's own number of days** (`nzsa10zvv`; `found/civil-time`, `substrate/calendar`, `substrate/obligation-forms`, `substrate/obligations`), taking back a match (`matchOccurrence`, `n2j97jjcy`), and what a duty still asks once it is withdrawn, which 3 needs. Built, item 1248.
3. **Entering a duty,** on the page of an office or a body, with the list of what it owes. Built, item 1253. Unit 9b counts by such a duty.
4. **The reason given, the table of a duty's acts, its measures.** After 5c, whose gate they need. Built: the table, made from the duty's page and read on Calculation, with the reason given beneath each act where one is held. Left (`nk11dd1v5`): saying what an office's reason was, what makes two acts alike and those that ended otherwise, a class, and for how many acts a match is held and for how many none (`af60xm`).

## Rules of these pages

- A member says which event it was. No page asks whether a duty was met in time, was broken or was followed.
- No event is found or suggested for them, and none is chosen beforehand.
- An event that a member can't see is in no list, and a match to it is told to nobody who can't see it: for them the duty stands as it did.
- Only an event with a day is listed: one without can be in no span of days, and matched it would leave the duty undetermined. The page says so, beside an empty list too, and says whose timeline is listed.
- Entering a duty says what a rule asks, from its words and its passage, and never whether it was done. What a rule forbids isn't entered.
- An act on a duty that was changed since the page was read isn't sent. What was typed stays, and the page then shows the change; where the duty was withdrawn, the forms go.
- "No event that you can see" is said, and never that none happened.

## What a builder of part 4 must know

**What stands since part 2.** The rules of a match taken back, of a rule's own days and of a duty withdrawn stand in the contracts (`Match`, `MatchTakenBack`, `Occurrence`, `DueBasis` of `substrate/obligation-forms`; `DueQuery` of `found/civil-time`) and in `substrate/obligations`' `CLAUDE.md`. What the form of part 3 rests on:

- `DueBasis` takes `after` in the place of `date`: a whole number of days from 1 to 3,650, and whether every day counts or only those the office is open. `null` for `date` is the trigger's own day, and never "after no days".
- The form says beforehand that where the office's closed days aren't known, nothing under calendar days ever comes overdue, and business days give no due date.
- Each member is told what a duty comes to by what they see, as "Noticed" too, and by nothing else: by the match (`nsqbx2hye`), by the day and the status of the event that set it off (`nggepjmh5`), by the calculation that meets it (`nnk499dd7`), and with the end of a contract or the state of a law as they read it (`nw2fjvpk8`). All four are mended (harvest map item 1265).
- Whoever builds the reader of `overdueNoticed` begins again from `null` where a position is refused, and shows none that it showed before. It does so now and then besides: whoever joins a project, or comes to see a payment, a calculation or what made one stale, which don't tell whom they are limited to, goes by changes that may stand before their position.
- Such a reader shows what `overdueNow` answers too, as `slice/understanding` does for the "Noticed" of today: that is worked out by what each sees, and leaves nobody out. `overdueNoticed` may leave out a change, and tells nobody that it did, for whoever sees some and not all of more than four projects, payments, calculations or causes of a stale one that a duty's answer hangs on.
- Whoever stops seeing an event that all saw, its document being limited afterwards, reads no state twice once the match was taken back, and is told of one lapse once.
- A calculation meets a duty only by the duty's own rule, judged and met (`nbggv498m`). One that isn't judged by it is shown beside the duty as what it is, and makes it undetermined once it was due. No page names a calculation as what a duty's time was measured by yet; the one that does says so.

**What rests on them (part 4)** needs only 5c.

## For the canon

- `43wr4h`, acts: Say what met this duty; Withdraw this duty, with a reason; and with part 2 Take back what was said to have met it. Must show: which event met it, who said so, when and why. Never: that a rule was followed or broken.
- `27322k`, with part 3: "Enter an obligation" is built, of an office or a body. Must show: what is asked of them, by which rule or, where none asks it, that it is a recommendation, a clause, practice or a dependency; and a prohibition told as one. Never: whether it was done. What a rule forbids isn't entered there.
- `f1g411`, with part 2: a law, an order, the body, a report or a contract may say how many days after an event something is due, and it is told as whose it is. Where the last of them is a closed day, and it isn't known whether the text lets it move, the due date is uncertain between that day and the next open one. Where the closed days aren't known, it may be that day or any later one, and nothing reads overdue by it.
- `nee22w`, with part 2: a match may be taken back, with a reason, and is kept. Whoever may not see what it named learns neither of it nor of its being taken back.
- Beside `xpbt1b`, with part 2: what a duty had set off and was still to come when it was withdrawn never comes overdue after that; it stands as it did.

- `kqg8pf`, with item 1265: a calculation meets a duty only where its limit is the duty's own rule, for the body that owes it, binds, and is met. One that isn't met leaves the duty as it is without it. One that says nothing of that rule, a bare figure among them, is shown beside the duty as what it is: the duty is pending until it was due and undetermined after that. A duty to make or publish a calculation is met by the document or event that shows it.
- `6t0dsw`, with item 1265: each member is told what a duty comes to by what they may see, each state once; nothing told, left out, counted, dated or given as a cause says that something hidden is there.

## Must act

- `found/civil-time` * -> none: only `substrate/calendar`, in this pull request, asks for a count of `OwnDays`, so nobody else is answered with one or with its two notes; `overdueOn` answers sooner, and otherwise as before, for a due date whose latest day has no end, which nobody else makes.
- `substrate/calendar` * -> none: `DueAsk` stays as it is, so the clocks of `slice/action-dates` do too; only an owner of duties asks by `OwnDaysAsk`.
- `substrate/obligation-forms` * -> none: `substrate/obligations` and `ui/subjects` are brought into step here, and whoever else reads an occurrence is answered as before: with a match taken back, `match` is `null`, as where nobody matched anything. With item 1265 a calculation says whether it meets the duty (`MeasuredEvidence.meets`): only `substrate/analysis` answers one and only `substrate/obligations` and `ui/subjects` read it, all brought into step here.
- `substrate/analysis` * -> none: `substrate/obligations` alone asks `occurrenceEvidence`, and what it is asked and answers more concerns nobody else.
- `substrate/obligations` * -> none: only `ui/subjects` sends `matchOccurrence`, and what the others read promises the same. Since `nsqbx2hye` a change is recorded for those too who can't see what met a duty: `slice/plans` reads by the call's own sight, `substrate/calendar` lists the deadlines that this answers, `slice/reevaluation` is told of the duty alone, and `slice/understanding` works out what stands overdue at the read. Since item 1265 the same holds of the day, the status and the calculation: a change that such a member never saw has one of their own, a plan's day that hung on a repeat of one state goes to the first, and nobody has to act.
- `ui/subjects` * -> none: no other package reads what the pages show.
- `edge/words` * -> none: words added, and four reworded to be true of a number of days too.
