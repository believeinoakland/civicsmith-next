# "unfound": no date of an action or a plan calls anybody overdue by a day that isn't in its passage

Lines are of `/home/user/sm-b22-replies` ("replies") for action-dates, escalation, understanding, filings and ui/action, and of
`origin/claude/br-walk-joint` ("J") where said. Neither tree has the other yet. Nothing was run; this is from reading alone.

## 1. The flaw, and the mend in short
A date of an action has two kinds of day that are only a member's word, and can be wrong against the paper:
- **Stated with a passage**: the three shapes of `slice/action-dates/src/basis.ts:53-55` that have `cites` (a law's own day, `anchor.at`; a
  body's own commitment; a report's or a contract's day).
- **Counted from an event** whose own passage was found not to give its day (`anchor.event`, `precedes`): `isDayUnfound` of
  `substrate/time` (J `src/handle.ts:146`) answers that, and action-dates never asks it.

**The mend is smaller than the notes foresaw.** They wanted a column kept with each date, asked in every act that states one. The joint's
reader works without waiting: in J `app/plane/src/in-text.ts` `dayReader` is `async` in name alone, and `textAt`, `passageParts` and
`givesDay` are all plain calls. So the finding is **reckoned at each read**, like everything else of a date in this package ("how a date
stands ... neither is kept", its CLAUDE.md). So there is:
- no column and no migration; none of the five ways a date comes to be (`stateClock`, `recordSent`, `recordReceived`, `recordSentFor`, a
  proposal taken up) changes; rows from before are right at once;
- **one slot**, in `slice/action-dates`; `slice/plans` asks action-dates, whose package it already rests on;
- one judge, `isUnfound`, and one flag, `isDueUnfound`. Most readers go by `stands` alone and need no change.

## 2. The one judge (slice/action-dates)
- `contract.ts`, beside `registerReplyFollower` (:1243): `type DayGiven = (ctx, passage: CitedPassage, date: DateTime) => boolean | null` and
  `registerDayReader(dates, reader): Outcome<true, SlotFilled>`. Until it is filled it can't be told, and nothing changes.
- `contract.ts`, beside `judgeClockBasis`: `isDateUnfound(dates, ctx, basis: ClockBasis): boolean`, for `slice/plans`.
- `src/state.ts:59`: `days: C.DayGiven | null = null`. `src/bound.ts`: both bound.
- `src/stands.ts`, beside `goneOf`: `isUnfound(state, ctx, basis)`. Of a basis with `cites`: the slot says `false` of that passage and day
  (an instant given as text is handed over as `{ value, precision: "second", zone: "UTC" }`, as `theDay` of `days.ts:59` does). Of one with an
  event (`namedIn`): `eventOf` ok and `isDayUnfound(time, ctx, event)`. Any other basis: `false`.
- **Whose sight:** the passage is asked with `given.whole()`, so that all go by one finding; the event with the call's own, as its day is.
- `null` ("can't be told": a scan, another language, a paper not read yet or expunged) changes nothing: the date reads as today.
- It is asked lazily, and once in each `Eyes` by the date: only of a date with `cites` or an event, and only where the answer would change
  something (§3). `passing` (`consumer.ts:57`) runs at every wake, so it asks `toldOf` first, by the days alone, and how the date stands only
  of one not told yet. Else each wake would read again the passage of every date that passed long ago.
- `app/plane/src/in-text.ts:373` (J): the body of `dayReader` becomes a plain `dayGiven(text, view)`, and `dayReader` wraps it for the two
  older slots. `compose.ts`, after `startActionDates` (:2650 of main): `kept(registerDayReader(dates, dayGiven(text, common.view)))`, under a
  third name in the import. `matchersOf(view)` is built anew at each call: `givesDay` keeps it by its view (a `WeakMap`, 4 lines).

## 3. How a date then stands (`src/stands.ts:54-79`, `src/shown.ts:37-50`)
`Facts` gains `unfound: () => boolean`; `READS` changes in three places:

| Reads | Today | After |
|---|---|---|
| `met_late` | met after the last day | not where unfound: it reads `met`, which is the member's own word and says nothing of "in time" ("Met") |
| `source_ended` | its law ended before that day | not where unfound, and `ended` is `null`: which came first can't be told |
| (new, above `overdue`) | | `undetermined` where unfound and today is past the **first** day it may fall on |
| `overdue`, `possibly_overdue` | the day is past | only where not unfound |
| `taken_back`, `waived`, `nothing_owed`, `pending` | | as today |

**To whom.** Today somebody who may not see the cited document still gets the day, with `basis: null`, no citation and `withheld: true`
(contract.ts:519-522; `dates.cases.ts:445-452`). If they read "undetermined" beside a past day, they would learn that the hidden passage
doesn't give it. So of a date that is unfound **and** whose cited document is hidden from the call, `due` is `null` too: it reads, at every time
and in every field, exactly as a date that goes by an event the call may not see, which is an answer the package gives already. The flag isn't
there for them. Whoever may see the document gets the day, `isDueUnfound: true`, and the state above. An event needs nothing: one that is
hidden gives `due: null` today, and the day, and so the finding, of one that is seen is that of the papers the call sees.
One function in `shown.ts`, `dueSeen(eyes, date)`, gives `{ due, unfound }` so; `readingOf` (:37) and `teller` (`teller.ts:18`, which counts
by itself, and would else still name the duty of that day) both take it.

## 4. Every place in action-dates that says, or puts a day before somebody

| Place | Today | After: who sees the passage / who doesn't |
|---|---|---|
| `items.ts:169` "no reply by", "not done", "passed" | item to all on the action | no item / no item. Same key if the day is found later |
| `consumer.ts:57-72` `passing`, the line `date_passed` | written once the day is over | not written. Before the day it waits as ever |
| `consumer.ts:86` `isMovable` | event, law or rule | and `document !== null`: a text read later may give the day or take it away, and nobody tells this package. One look a day at most, spaced out as the others are |
| `replied.ts:44` | of `overdue` alone | `null`, by the state |
| `shown.ts:76-101` `clockHeld` (`clocks`, `readAction`, `clockOf`, `courseOf`, acts' answers) | | flag, day, state / as a hidden event |
| `page.ts:32` `nextOf` | `pending` to `overdue` | and `undetermined` that has a day, else ui/projects says "No date" of an action that has one / skipped, as a hidden event is |
| `page.ts:159` at a glance | counts pending and maybe past | not counted once its day came; no count of passed ones exists |
| `file.ts:155` calendar file | the day, "Due by law: ..." | before the day: the entry stays. Of `cites`, in place of whose day it is, and of an event, beside it: "A day that it goes by wasn't found in the words cited for it, as they were read." After it: counted in `undated`, as any undetermined one / no entry, and `undated` |
| `items.ts:280` dates of one who left | pending, maybe past | while pending, as today |
| `items.ts:326` a law that ended | names dates owed no more | not this one; "No date of this action changes by that" stays true, since it reads `pending` till its day |
| `items.ts:185` a reminder that came | says nothing of passing | as today |
| `readers.ts:48-57` `closes` of a request for comment, shown to who signs | the day | an undetermined `DueDate` (`notTold`), which ui/case draws as "when the time to answer ends can't be told" / `null`, as a hidden event |
| `readers.ts:97` `holdsDay` (`slice/steps`) | the action's date holds the step's day, so the step is silent | `false` where unfound, at all times: else nobody would tell of the day the team itself set for the step |
| `readers.ts:114` deadlines for the calendar's facts; `:191` `takeReminder` | | as today: a reminder is asked for, and claims nothing |
| `proposed.ts:103` dates a rule proposes | counted from letters alone, never from an event or a passage | nothing |
| `dates.ts:73`, a day of settling | by the zone of the day | as today; where `due` is `null`, the team's own, as with a hidden event |
| `actionHistory` | that a date passed was noted | lines from before stay: they say what was noted then |
| `declare.ts:271` what the assistant is told of `clocks` | | one sentence: "One with `isDueUnfound` has a day that wasn't found in the words cited for it: say so, and never that it passed." |

Not touched: a day the other side stated (`other_side`) and a letter's own day name an entry and no passage, so there is nothing to hold them
against; and how many days a rule counts (the joint left that too).

## 5. Who reads them

**slice/plans** (J; `isByUnfound` of `src/option-dates.ts:33` asks of events alone)
- `option-dates.ts:33` `isByUnfound`: its body becomes `isDateUnfound(dates, ctx, basis)`. The basis it hands over has no `why`, which isn't asked.
- `option-dates.ts:61` `counted`: `null` where unfound and the cited document is hidden from the call, as the line for a hidden event above it.
- `checks.ts:31` `date_passed`, `date_before_phase`: through `isByUnfound`; `undetermined` instead of "holds" / the same by `due: null`, and the plan
  says already that something is withheld.
- `option-dates.ts:111` `NOT_SETTLED`: and `undetermined`. Only an entry with a certain day is matched there, so this lets in the unfound ones
  alone. Without it, a date's reminder would part from the action's clock on the day it came (one date, one reminder).
- `compared.ts:32`, `items.ts:173`: by `dateNow`; nothing. `stands.ts:60` `AWAITED` has `undetermined`; `:84`, `:259` order and copy days; nothing.
  `phases.ts`, `promises.ts` go by duties, which the joint mended.

**slice/filings**
- `blanks.ts:333` `dates()`: after the lines that say "withheld" (:343-349), a date with `isDueUnfound` gives "undetermined" in place of its day, before it
  passes too, since a letter would say it to a government as a day that stands / "withheld", by `due: null`.
- `lines.ts:40` `answerDayStands`: `pending` and not unfound. Approval then asks for a day, as of any date that can't be told.
- `basis.ts:32` `dateSays`: an unfound date's `undetermined` is kept as `pending` (that a day passed moves nothing), and the flag is added where it is
  there. So a text that prints such a day, one from before too, reads "what it rests on moved", and nothing moves for any other date.
- `prepare.ts:130`, `outgoing.ts:170`: by `clockOf` and `due`; nothing.

**By the state alone, nothing to change**
- `slice/escalation`: `edges.ts:87` (an edge met by time), `attached.ts:115` (silence), `courses.ts:55` (reasons to open) want `overdue`;
  `edges.ts:95-106` then says `date_uncertain`, which is true. What an escalation went on by earlier stays as its acts. Its dates carry the flag.
- `slice/plan-replies` `timeline.ts:105-125`: places the day, says no lateness. `slice/counsel-packets`, `slice/case-checks`: read no date of an action.
- **`slice/understanding`** (`src/items.ts:119`, `src/sources.ts:265`): `overdue_named` is made only of what `overdueNow` of `substrate/obligations` gives, and since
  the joint that leaves out an occurrence whose day wasn't found, its own or its event's. Nothing here is untrue of such a day.

**Pages**
- `ui/action/src/shown.ts:179` `clockSaid` (the list, the page, the dates; all go through it): it would draw "Undetermined" and the day, and "a law sets
  it", with no why. One line among its `sentences`: where `isDueUnfound`, `screen.action.day-not-found`. This is Port's package: **the coordinator
  agrees this one line with Port** (today ours there is "replies" alone); else it goes on the owed page, and the unit still holds.
- `ui/projects` `project-actions.ts:50`: "Undetermined" and the day; the why is on the action's page. `ui/home`: items alone.
- An option's date on `ui/matter` stays unmarked, as the joint left it for events; its check says "undetermined".

## 6. Contracts, words, migrations, rows from before
- `slice/action-dates` 81,663 bytes, some +1,900: the two functions and the type; `readonly isDueUnfound?: true` in `ClockShown`, with its
  sentence and the change to "Where that is the passage its basis cites"; the rows `met_late`, `source_ended`, `undetermined` of the head's table.
- `slice/plans` 99,433 (J), at most +250, so under 100,000: the sentence of the checks (J :1096) and the one on `due: null` (:735).
- `slice/filings` 99,967: **no change**; its words "undetermined" and "withheld" serve. `slice/escalation`: no text changed.
- `edge/words`: one entry in `action-screens.ts`, `screen.action.day-not-found`: "A day that it goes by wasn't found in the words cited for it, as they were
  read.", with its page's line, or not at all. No new code, so nothing for `unmet-types.ts`.
- Migrations: none. Rows from before: an item for such a date is gone at the first read, and an approved text on one reads as moved.
- CLAUDE.md of action-dates: `registerDayReader` under Slots, `isDateUnfound`, and two lines on the finding under "How it is built".

## 7. Old cases made untrue
None that I found. No world of a slice registers the slot, and `tools/world` (J) says `null` of an event's passage until a case says otherwise. Looked at:
`action-dates` `dates.cases.ts:429-452` (a hidden passage: the day is still told, as nothing was found), `readers.cases.ts:328`, `removed.cases.ts:172`,
`told.cases.ts:168-202`, `replied.cases.ts:139`; `plans` `options.cases.ts:326-383`, `scenarios.cases.ts:213`, `:495`; `app/plane` `tools.test.ts:193` (shapes alone).
The joint's cases in `plans` and `filings` ask of events as before.

## 8. New cases (each package a small file of its own, `day-unfound`; a slot that says what the case sets)
action-dates:
1. Of the three shapes with `cites`, each with its day past: found not there, `undetermined`, flag, day shown, no item and no `date_passed`; `null` or `true`, `overdue` and told.
2. The same before its day: `pending` with the flag; met a day late: `met`; its law ended before it: `pending`, `ended` null.
3. Two dates on one action, one unfound: only the other is told, and `next` is the earlier by day whichever it is.
4. Who may not see the document: every field equal to that of a date by a hidden event, but the ids, words and acts; before and after the day; `toldBy` null.
5. A date counted from an event whose day no paper gives: as 1; once another paper gives it, `overdue`, and told (the consumer looks again).
6. The day found missing after it was told: the item goes; found again: the same item (same key).
7. The calendar file's sentence, `closes`, and `holdsDay` `false`.

plans: 8. `date_passed` is `undetermined` for a commitment whose passage doesn't give the day; to who can't see it `due` is null; a reminder stays with the clock.
filings: 9. The blank gives "undetermined", an answer by such a day is refused (`answer_day_missing`), and a text prepared before the finding reads moved.
app/plane: 10. None of its own: `in-text.test.ts` covers `givesDay`, and the types hold the slot.
escalation: none: the state it goes by is proven in 1.

To run at the end: action-dates, plans, filings, app/plane; escalation, plan-replies, case-signing and steps rest on a changed contract or answer; edge/words and ui/action if the line lands.

## 9. Who must act (owed page `sm-b23-unfound.md`)
- `slice/action-dates` `ClockShown` -> `ui/action`: draw `isDueUnfound` (none, if the line lands here). `registerDayReader`, `DayGiven` -> none: `app/plane` fills it here.
- `isDateUnfound` -> none: `slice/plans` asks it here. `OpenRequest`, `deadlinesFile`, `clocks`, `actionReader`, `ClockStands` -> none: comments or the answer alone.
- `slice/plans` `OptionDate`, its checks -> none: as they answer for an event already.

## 10. Decided (worded as rulings)
1. **Whether a date's passage gives its day is reckoned at each read, and kept nowhere.** So it holds for every date there is, however it was stated, and a text read later mends it. Tradeoff: what an
   item or a page said on an earlier day can't be shown again from a kept answer; the passage is read again at each such read; and once the cited paper is expunged, or its text can't be read, the date reads as it did
   before, overdue among it. (A duty keeps the answer with its version, and an expunging clears that too.)
2. **Nobody is refused a date for it.** A scan may be read wrongly; the day stays, is shown as entered, and is marked. Tradeoff: after that day nobody is told of it by an item, though it may be right: the member cites another
   passage, or states it as the team's own.
3. **Until its day it stays "still to come", though its law ended meanwhile.** A doubt takes no date away (this package's own rule). The notes and the duties say "undetermined" there; here that would make the item's "No date of this action
   changes" untrue. Tradeoff: a date and a duty of one day read differently between the law's end and that day.
4. **Met is met.** It is a member's record that the thing was done; only "after its date" needs the day.
5. **To who may not see the passage, such a date reads as one that goes by something withheld, its day too.** Tradeoff: they lose a day they may have read before the text was read.
6. **A letter to anybody never gives such a day,** before it has passed either. **A text that rested on one reads as moved.** Tradeoff: a text approved earlier is to be approved once more, though it may not print that day.

Nothing here is Bob's to answer: 8ghvb1, 4vgeqc, 8vc2p7, qd7rb1 and the joint's rulings settle it.

## 11. Size, and points for the blind reader
Code some 130 lines (action-dates 70, plans 15, filings 12, app/plane 15, contracts and words 20), tests some 260, owed page and CLAUDE.md 20: **about 410, one branch, no split.** It starts once the joint and "replies" are on main.
Weigh above all: (a) ruling 1 against a kept column, which would cost a migration in action-dates, answers kept beside plans' options, an await in each of five acts, and leave every older date as it is; its gain is fewer reads of a passage; (b) §3,
that the two hidden answers are the same in **every** field: `lawSets` is `true` for a law's own day and for a rule by an event, and `false` for a commitment and a dependency, and `law` is told in both, so I found no field that parts them;
(c) the reason in `closes`: `notTold` wants a reason code, and the nearest is `event_unresolved`, which nobody draws there; (d) a date and its adopted duty may differ for a duty stated before the joint, whose answer is `null`: the duty then still tells it as overdue, by
`toldBy` too. That lies in `substrate/obligations`, as rows from before; not this unit's.
