# Duties, step 2: a rule's own number of days, and taking a match back. For the builder

Drawn 29 December 2026 on claude/sm-b15-duty-days (10283ecf4, step 1 in it). On paper: no code written, no test run. The changed contracts are in `docs/engineering/slices/contracts/like-cases-duties.diff` (`git apply` puts them in place; formatted, and compiled over every package that uses them: "What the compiler says" below). Read blind and mended the same night (read.md). Closes `nzsa10zvv` and `n2j97jjcy`. Names hold where line numbers move.

Three things: **A** own days, **B** taking back, **C** a time still to come when its duty is withdrawn (step 3 needs it; it lies in `substrate/obligations`, so it is in).

## 1. The contracts

The diff holds every comment. What changes in types:

| Package | Item | Was | Is |
|---|---|---|---|
| found/civil-time | `NoteCode` | | `+ "last_day_closed"`, `+ "last_day_unknown"` (fills `from`, `to`) |
| | `OwnDays` (new) | | `{ days: number; count: "calendar" \| "business" }`, days whole, 1 to 3,650 |
| | `OwnDaysFrom` (new) | | `{ after: OwnDays; from: When; citation: JsonValue; jurisdiction: Jurisdiction; office: Office \| null; factOf?: FactOf \| null }` |
| | `DueQuery` | | `+ ({ basis: "rule"; statedBy: "law" } & OwnDaysFrom)`, `+ ({ basis: "commitment"; statedBy?: "report" \| "contract" } & OwnDaysFrom)` |
| | `OwnDaysTrace` (new) | | `RuleTrace & { basisKind: "rule" \| "commitment"; statedBy: "law" \| "report" \| "contract" \| "body" }` |
| | `DueAnswer`, the stated member | `trace: StatedTrace` | `trace: StatedTrace \| OwnDaysTrace` |
| | `overdueOn` | | type unchanged; the comment says how a latest day with no end is read |
| | `StatedBy`, `DueSetBy` | | types unchanged; the comments say that `statedBy` stands for a day or a number of days |
| substrate/calendar | `OwnDaysAsk` (new) | | `{ after: OwnDays; from: When; cites: CitedPassage; office: EntityId \| null } & ({ basis: "rule"; statedBy: "law" } \| { basis: "commitment"; statedBy?: "report" \| "contract" })` |
| | `dueDate` | `ask: DueAsk` | `ask: DueAsk \| OwnDaysAsk`; no new code |
| | `LiveDeadline.ask` | `DueAsk` | `DueAsk \| OwnDaysAsk` |
| | `DueAsk`, `proposeDeadline`, `workOutDeadline` | | unchanged |
| substrate/obligation-forms | `DueBasis` | | three forms more: those of a law, of the body, and of a report or a contract, each with `after: OwnDays` in the place of `date` |
| | `MatchTakenBack` (new) | | `{ match: Match; reason: string; by: Actor; at: Instant }` |
| | `Occurrence` | | `+ matchTakenBack?: MatchTakenBack`, there only where no match governs for the call because the one that would was taken back |
| | `dueAsked` | `DueAsk \| null` | `DueAsk \| OwnDaysAsk \| null` |
| | `Match`, `TransitionCause`, `Occurrence` | | comments (B and C) |
| substrate/obligations | `MatchTakenBack` | | passed on by name |
| | `NothingMatched` (new) | | `"nothing_matched"` |
| | `matchOccurrence` | answers `Match`; none of the three is `arguments_malformed` | answers `Match \| MatchTakenBack`; none of the three takes back; code `+ NothingMatched`. Two or three of them stay `arguments_malformed` |
| | `withdrawObligation`, `liveDeadlines` | | comments |
| edge/words | no type | | |

**Bytes** (bound 100,000): civil-time 53,975 to 56,958; calendar 83,556 to 84,842; obligation-forms 49,179 to 51,408; obligations 97,398 to 97,859. **Nothing is shortened.** claude/sm-b14-aside adds some 270 to obligations and fits. The next that adds to it cuts first: what is told of something removed stands in full six times (`Obligation`, `declareObligation`, `obligationsOf`, `setAgainst`, `PowerRead`, `usesOfPower`).

**What the compiler says** once the contracts are in (obligations, ui/subjects, ui/matter, slice/action-dates, slice/plans, app/plane, edge/words and all beneath them were compiled): only `civil-time/src/rules.ts` (`due`), calendar's binding of `dueDate`, `obligation-forms/src/occurrences.ts` (`dueAsked`), and the two missing words of edge/words. **Of these it says nothing:** `factsDueRun`, `officeUndetermined` (calendar), `readFields` (forms), `model-uses.ts`, everything of B and C, `workedOut`, `due-date.ts` and the words of `statedBy`. No package of the main chain has to change.

## 2. A: own days, package by package

### found/civil-time, `src/rules.ts`, `due` (about 45 lines)
A branch for `"after" in q`, before the one for a stated date.
- `set`: `STATED[q.statedBy]`, else `STATED.body`. Every answer of the branch spreads it.
- The rule counted: `{ rule: null, units: "days", amount: q.after.days, count: q.after.count, direction: "forward", roll, citation: q.citation, starts: "act" }`, by `evaluateRule` with `anchor: q.from`, `level: "unknown"`, no `closures`: so the office's own calendar is read (`calendar(j, null, office)`), and no venue and no rule of receipt.
- `held` = counted with `roll: false`. Where that is an undetermined or a refusal, it is the answer. **Business days end there:** they come out on an open day.
- **Calendar days are counted again** with `roll: true`, for the later day:
  - counted: `due` = `either(held.due, its due)`. Where that differs from `held.due`, the note `last_day_closed` with `spanned(due)`.
  - undetermined, since the closed days aren't known (not held, withheld, disputed): let `to` be the next day after the last of `held` that is no weekend day, by `rollDay(n + 1, 1, weekendsOf(j, office, factOf), [])`. `due` = `{ candidates: [the first day of held.due, { value: `${to}/..`, precision: "edtf", zone }] }`, and the note `last_day_unknown` with `spanned(due)`. **Never `to` alone:** 24 December 2026 with no closed days held would give 25 December, and an office closed until Monday would be told to be late on Saturday. Where the weekend itself isn't held, the undetermined of the second count is the answer.
- `overdueOn` (3 lines): on the body's side, `not_overdue` where the earliest hasn't passed, **asked before** the latest is refused as undetermined. So what was done by the last day is met and what is still ahead is pending, though the latest has no end; after the last day it is undetermined, and never overdue. Its other callers (`progressions.ts`, `observed.ts`) come out right by the same order.
- Trace: that of `held`, with `roll: []`, `basisKind` and `statedBy`, the note, and the `calendar` of the second count where it was counted (it read the entries by which the last day is open or closed).

### substrate/calendar, `src/due.ts` (about 40)
- `dueDateRun`: `"after" in ask` is asked **before** `"cites" in ask`, which would take it for a stated day. It is counted by `due` on the governing calendar.
- What a rule does with `ask.office` where that is an entity (`entityHeld` or `entity_unknown`; `governingOffice` as of the day counted from; `onlyOf`; the role) becomes one function, asked by both.
- `officeUndetermined` takes what sets the date: `setBy(ask)`, no longer `basis: "rule"` in it.
- `factsDueRun` passes over what has `cites` **and no `after`**, so that the holidays behind such a duty are listed to confirm. `rulesDueRun` needs nothing: it asks for `rule`.
- `dueAskOf` and `eventGone` need nothing: they take a `DueAsk`.

### substrate/obligation-forms (about 45)
- `src/fields.ts`, `due`: in the three stated forms either `date` or `after`, never both nor neither (`arguments_malformed`). `after`: exactly `days` and `count`, days a safe integer from 1 to 3,650, count one of the two, else `arguments_malformed`. `date: null` keeps its meaning, the trigger's own day. `window` takes no `after`.
- `statedDayStands`, `namedIn` and `amountNamed` need nothing: they go by `statedBy`, `cites` and `norm`.
- `src/occurrences.ts`, `dueAsked`: for `after`, `{ basis, statedBy (where there), after, from: trigger.when, cites, office: fields.obligor }`; `null` where the trigger has no day, which obligations tells as `trigger_undated`.

### substrate/obligations (about 25 for A)
- `src/model-uses.ts`: in the three forms, the day or how many days. `declareObligation` and the proposals take them by `readFields`.
- **A latest day with no end** (`last_day_unknown`). `src/occurrences.ts`, `metState`: where the latest candidate has no end, the reason is `due_not_computed`, not `due_between_days`, whose words name two days; the reading by the date alone gives that already. `src/how-far.ts`, `countedOn`: with `passedAt` and a latest that has no end, `why` is `canonical(["last_day_unknown", the year of the earliest candidate])` and `at` stays `null`: so `walksOf` passes over a duty none of whose days can come overdue, and doesn't read all its events for each page of `overdueNow`. The year stands in it since a later year's closed days may be held.
- **Nothing else.** `timedFromTrigger` is true of what has no `date`, so one put off is undetermined, and one canceled asks nothing, before calendar is asked. `mostBack` gives `null`: such a day never comes before its trigger. `lastDayBy` and `latestBy` rest on a later trigger never being due earlier, which holds of both readings. `setBy(due)` reads the new forms.

### ui/subjects (about 25 for A)
- `due-date.ts`, `occurrence`: in the facts, where `"after" in basis`, how long it gives ("5 calendar days after what starts it"), from the duty's fields: so it stands beside an undetermined answer too, which has no trace. `dayStated` answers `null` where `"after" in due`: a date that sets the duty off isn't the day it is due.
- `due-working.ts`, `workedOut`: in the branch of the stated ones, where `"amount" in told.trace`, the steps `ruleSteps(told.trace).slice(1)` between the passage and the due day (the first step is the rule's citation, which the facts give). `last_day_closed` joins `READINGS`, `last_day_unknown` `RANGES`: `dayTold` words the open end already ("or later").
- `proceeding.ts` and `dueInLine` need nothing.

### edge/words (about 12 for A)
- `civil-time`: `last_day_closed`: "The last day, {from}, is one on which the office is closed. It isn't known whether the text lets it move to the next open day, {to}, so both are kept."; `last_day_unknown`: "The last day is {from}. It isn't known whether the office is closed then, or whether the text would let the day move. If both, it is due on the next open day, {to} or later."
- True of a day and of a number of days alike: `law` "A law or an order says when this is due."; `report` "A report recommends when this is due. It is no deadline the law sets."; `contract` "A contract says when this is due. It is no deadline the law sets."; `body` "The body itself said when this is due. It is no deadline the law sets." `team` stays. `ui/matter` shows them too, of a stated day, of which they are true.
- `screen.due-date.own-days`: "How long it gives". `test/unmet-types.ts`: `OwnDays` only if the test asks for it.

**Migration of A:** none. The fields are JSON and only gain forms. What was held reads as it did.

## 3. B: taking a match back

### The act (`src/matching.ts`)
| The call | What comes of it |
|---|---|
| one of the three | as today |
| two or three | `arguments_malformed` |
| none of the three | the same refusals in the same order as today (member, reason, hypothesis, obligation, occurrence, owed), then: the match that the caller sees govern now is taken back, or `nothing_matched` |

A row of `MATCH`: the next `seq`, the occurrence, the current version, event, exception and payment `null`, the reason, who, when, and `taken_back`, the `seq` of what it takes back. Then `markDue`, as for a match. It answers `MatchTakenBack`. **What governs is read in the transaction that writes,** not before the occurrence is looked for: of two who take back at once, the second is told `nothing_matched`.

**Migration:** step 2 of `MATCH`: `ALTER TABLE ${t} ADD COLUMN taken_back INTEGER`. Empty in old rows: each is a match. `expunged.ts` copies whole rows and keeps it; what reads `event` or `payment` alone finds neither in such a row (`resting.ts`, `occurrencesRemoved`, the lookup by event in `neighbours.ts`).

### One function reads the matches (new, `src/matches.ts`)
Given the rows of one occurrence known at the instant, the latest first, and whether the call sees what a match names (`matchSeen`):
1. a row with `taken_back` is passed over; what it names is noted;
2. a match that the call can't see is passed over, and kept in `read` (what went of it is told, as today);
3. the first that it sees **governs, unless it was taken back; then none does**, and nothing earlier is gone to.

It answers `{ match, takenBack, isOver, read }`. `takenBack`: `MatchTakenBack` or `null`. `isOver`: whether an earlier match that the call sees, not taken back and naming something else, governs for whoever can't see the one taken back. `matchesRemoved` gets `read`, with the governing one.

It serves `governingMatch` (so `deriveOccurrence` and `overdueNow`), `matchRun`, and `metBy` of `neighbours.ts`, by occurrence: that one takes the latest row alone today, and answers nothing where the call can't see its event though it sees an earlier one. `relationshipsRemoved` of `removed.ts`: for each occurrence the latest match that is no taking back, where it names an event **and wasn't taken back**.

`deriveOccurrence`: with none governing, measured evidence counts. The occurrence gets `matchTakenBack` where there is one. `standsOnRead` takes in what the match taken back names only where `isOver` (asked anew as of `matchTakenBack.at`): else a stranger to it would come to the same state.

### What is recorded after it (`src/transitions.ts`, `src/rests.ts`)
The consumer sees every project. A change that rests on no match is told to everybody. So, where none governs because a match was taken back:

- `Rests.match` gains `isTakenBack?: true`, beside `event` and `payment`. `restsSeen` and `limitsOf` then hold it from whoever can't see the event or the payments, with no change.
- **The change that the taking back makes rests on the match taken back:** for each reading whose `last` change rests on a match (`rests.match` not `null`) without `isTakenBack`, while the match that governed was taken back, the next change recorded has the `rests.match` of that `last`, with `isTakenBack`. (Mostly the match taken back itself; where an exception had been set over it and taken back within one pass, still the match, which may be hidden.) It is recorded **even where the state is the same** (undetermined before and after): else the change after it would be taken for it, and be kept from everybody else.
- **What changes after that rests on no match,** as where nobody matched anything, and everybody is told: a day that passes later is "overdue" for all, its due date passed.
- **But where `isOver`,** every change rests on what the match taken back names, with `isTakenBack`, for as long as none governs: whoever can't see it reads an earlier match still.
- What turns on an amount rests on no match, as today. The readings of one pass that rest on it and those that don't are recorded apart, beside `byAmount` and `isOpenByMet` in the loop that ends in `record`: one row isn't both, nor rests on two matches.
- `causeOf`: a `rests.match` with `isTakenBack` never gives `matched`; a match to the same event made anew does, since the two are not the `sameMatch`. Nothing else in it changes.
- An exception names nothing hidden, so `matchRests` gives `null` for it, and its taking back is told to all.

`liveDeadlinesRead`: the last change **that the call sees**, not the last recorded: `isOne` asks `seen(one) !== null` too. Else a deadline of whoever can't see the event would be gone from their list for good.

### Who sees what
E is what the match names: an event, or money facts. "Before" is overdue, with nobody having matched anything.

| Reader | E matched | Then taken back |
|---|---|---|
| **sees E** (a public one, everybody): the time a duty falls due | met or met late, by which event, who, when, why | overdue; `matchTakenBack`: that match, and who took it back, when, why |
| the same: changes recorded | overdue, met | overdue, met, overdue ("what it rests on changed") |
| the same: "Noticed" | | told again (`6t0dsw`) |
| the same: walking the record (`metBy`) | E, by the member | nothing |
| **can't see E**: the time | overdue, no match | overdue, no match, no `matchTakenBack` |
| the same: changes, "Noticed", live deadline | overdue; as before; as before | the same, to the letter |
| can't see E, and an earlier match to F, which they see, stands beneath | met by F | met by F; no change told |
| sees E, and F was corrected by it | met by E | overdue: F doesn't come back |
| can't see E; the due day passes between the two | "pending" recorded; the page says overdue (`nsqbx2hye`) | the same, to the letter: told once `nsqbx2hye` is mended |
| can't see E; taken back before the due day | pending | pending; when the day passes, told as everybody |
| calls to take back and can't see E | | `nothing_matched`, as where there is none |
| takes back F, not seeing E, matched later | | for them none governs; for whoever sees E, met by E |
| feed to the packages above (`obligationsChangedAfter`) | that the duty changed, as today | the same |

**A flaw of `main` that this unit neither mends nor widens:** whoever can't see E isn't recorded as overdue where the day passes while the match stands, raised as **`nsqbx2hye`** (`overdueNoticed`). It needs a row for them **on that day**. Telling them on the day of the taking back instead would give them, of a day long past, the date of an act that they may not know of (`m3nb22`). So too whoever sees F, once F was taken back while E stood over it. Their page says "Overdue" all the while.

### ui/subjects (about 65 for B)
- `due-limits.ts`, `askTimes`: the event named is `match?.event ?? matchTakenBack?.match.event ?? null`.
- `due-met.ts`, `metBy`: with `matchTakenBack`, three facts: what had been said to have met it, linked as today; who said so, and why; who took it back, and why. Then the calculation that counts, where one does.
- `takingBack`: where a match governs, for the same duties as `sayingWhatMet` (a duty, not withdrawn, something owed): a note and `act(OPS.matchOccurrence, { key: "met-back", label, tone: "quiet", args: ({ reason }) => ({ obligation, occurrence, event: null, exception: null, payment: null, reason }), first, then })`. `first` is that of `listing`, made one function of the two: it asks that the match is still the one shown. `isSameMatch` compares `matchTakenBack?.at` too.
- `screen.due-date.met-no-way-back` goes, from the form and the words.
- An exception or a payment, matched by a call, is taken back alike.

### edge/words (about 14 for B)
- `match_occurrence`: "Say what met this duty", "Whether that was in time is worked out from its day. What is taken back is kept, and counts no more."
- `nothing_matched`: "Nothing that you can see is said to have met this.", "There is nothing to take back."
- `screen.due-date.met-take-back` "Take back what was said to have met it"; `met-take-back-means` "Then nothing is said to have met it, until somebody says so. What was said stays readable, with your reason."; `met-taken-back` "Had been said to have met it"; `met-taken-back-by` "Who took it back, and why".

## 4. C: a time still to come when its duty is withdrawn

`deriveOccurrence` takes `withdrawnAt` (`null` while it stands). Its clock is `at`, the earlier of `asOf` and `withdrawnAt`: for `overdueOn`, and for the day by which the source had ended (`reader.ended`). Not for the matches, nor for the day by which a source with no day to ask of was in force, which go by `asOf`.
- Pending at the withdrawal: "pending" for good, under a duty shown as withdrawn. Between two days then: stays so. Overdue then: stays overdue. Met since: met.
- **The page (ui/subjects, about 6 lines).** "Not due yet" would be untrue of a day long past. Where the duty is withdrawn, `standing` words a pending time by `screen.due-date.not-due-at-withdrawal`: "Not due yet when the duty was withdrawn"; and `coming` is empty, so that none is counted among those still to come.
- Callers: `deriveAll` and `derivedOf` of `occurrence-at.ts` give `held.row.withdrawn_at`; `recordPart` and `overdue-now.ts` give `null`, since neither goes through one withdrawn.
- `afterWithdrawal` stays. No type, code or row changes; the one word is the page's.

## 5. Cases (five; each proves what no other does)

1. **civil-time, `rules.test.ts`, one table.** Five calendar days from a Monday: Saturday to Monday, with `last_day_closed`. Ending on an open day: that day, no note. Ending on a weekday whose year isn't held: that day to the next or any later, with `last_day_unknown`; `overdueOn` of it: not overdue on that day, undetermined a year after. Three business days over a holiday: one day; in a year not held: undetermined. Each told as whose it is. (Of two days that both end, `overdueOn` has its own cases.)
2. **calendar, `due.cases.ts`,** in the case of the facts due for confirmation: a live deadline of own business days has the office's holidays listed.
3. **obligations, `occurrences.cases.ts`.** A policy's five days after an award: posted on the third, met; not posted on the second, pending; the law's form refused for a policy (`stated_day_refused`); `after` with `date` refused.
4. **obligations, `transitions.cases.ts`: taking back, before Bo, who can't see the event.** Overdue recorded; matched by Ann to an event of project A; taken back. Ann: overdue, met, overdue, with who took it back, when and why, and the match kept. Bo: his occurrence, changes, notices and live deadlines are deeply equal before the match, after it and after it is taken back, and his own call gives `nothing_matched`. Then with a second time the duty falls due: matched while pending, taken back before the day: still equal; once the day passes Bo is told overdue, `due_passed`, and once.
5. **obligations, `occurrences.cases.ts`,** in the case of a withdrawn obligation: a request whose answer wasn't due at the withdrawal reads pending long after its day.

ui/subjects: in the two cases of step 1, one duty of own days (how long it gives, both days) and one taken back (who and why; the call sent with three `null`s).

What runs, once each after its last change: `pnpm check` of found/civil-time, substrate/calendar, substrate/obligation-forms, substrate/obligations, ui/subjects, edge/words. `pnpm-lock.yaml` moves only if a package.json does: none should.

**Also to change:** CLAUDE.md of obligations (what sets a due date: the forms told apart by `rule`, `cites`, `date`, `after`; the one reader of matches; what is recorded after one is taken back; withdrawal's clock), of calendar and of ui/subjects where they tell of these. No key is added; `canon package-keys --check --since origin/main` before the push.

## 6. Lines

civil-time 50, calendar 40, obligation-forms 45, obligations 33 + 90 + 10, ui/subjects 25 + 65 + 6, edge/words 30: **about 395 of code, 170 of cases**, beside some 100 of contracts. The first drawing said 250: what the hidden event asks wasn't seen then. Order: civil-time, calendar, forms, obligations (A, C, B), words, page.

## 7. Rulings (technical, a session's under Bob's delegation; none of it his words)

1. **How many days a text gives stands in the place of its day** (`after` for `date`), with the same passage and the same rules on whose it is. *Why:* the notice; three forms that differ in one field. *Cost:* a text that gives months, hours or weeks isn't entered by it, unless weeks as days.
2. **Whether a last day that is closed moves isn't asked, and both days are kept.** *Why:* most texts don't say, and the law on it is each place's. *Cost:* an act between the two reads undetermined, also where the text does say.
3. **Where the office's closed days aren't known, the last day is told, and no latest one.** What was done by it is met; what wasn't is undetermined after it, and never overdue until the closed days are held. *Why:* `rctqk2` (overdue only after the latest day it may be), `swbmf2`, `84kats`; nobody holds how long the office was closed. A next day that is no weekend day, as first drawn, would call an office late that isn't. The day left whole undetermined, as the page once said, would hold back even that a contract posted on the third day of five was in time. *Cost:* where no closed days are held, which is most offices, nothing under a text's own calendar days comes overdue, and the page says why.
4. **Counted on the calendar of whoever owes it.** *Cost:* a text that means the business days of a law's own list, and not of that office, may come out a day off: its member says "business" of days on which the office is open. For one that isn't an office of the places' profiles, the calendar held for all offices, and where there is none, 3.
5. **The words of `statedBy` are true of a day and of a number of days;** no type tells the two apart in an undetermined answer. *Why:* the page knows it from the duty's own fields, and a second mark could disagree with them. *Cost:* whoever has the answer alone can't tell.
6. **`OwnDaysAsk` stands beside `DueAsk`.** *Why:* an action's clocks are typed by `DueAsk`, and are the main chain's. *Cost:* two names.
7. **`matchOccurrence` with nothing named takes back;** no act of its own. *Why:* `linkUse` links and unlinks in one; the refusals are the same. *Cost:* its answer is one of two shapes.
8. **It takes back the match that its member sees govern,** and says "nothing" where they see none. *Why:* they would else undo unseen one that they can't see, and learn of it. *Cost:* for others the duty may still read met; and one matched in the moment between the page's asking and the act is what is taken back, as today it would be replaced. The answer names it, and it is kept.
9. **What it had corrected doesn't come back** for whoever saw both. *Cost:* whoever wants the older one says it anew.
10. **Who took it back, when and why stand beside the time** (`matchTakenBack`), for whoever sees what the match named, until something else is said to have met it. *Cost:* afterward it is kept and shown on no page, as a corrected match is today.
11. **The change that a taking back makes rests on the match taken back, whatever it comes to; what changes later rests on none.** *Why:* else whoever couldn't see the match would read a second "pending" or "overdue", or a day long past told on the day of an act hidden from them (`8vc2p7`, `m3nb22`). *Cost:* whose due day passed while a match hidden from them stood is told once `nsqbx2hye` is mended, and not by the taking back. A state that stays the same is recorded twice for whoever saw the match.
12. **A live deadline goes by the last change that the reader sees.** *Cost:* one more read for each whose last change they can't see.
13. **Nothing falls overdue after a duty is withdrawn: what was to come stands as it did.** *Why:* nothing is asked any more; "nothing is owed" would need a word and a place of its own, and the page says above that the duty was withdrawn. *Cost:* a word of the page's own; whoever else reads the time is answered "pending", with the duty shown as withdrawn.

## 8. Who must act

On the page, `docs/engineering/slices/port/owed/like-cases-duties.md`, "Must act", in words. The pull request that builds this puts them there in the form of `owed/README.md`, since a merge tells whoever is named so.

## 9. Open

Nothing that the builder waits for. `nsqbx2hye` stays open; its last sentence (that such a member is told once the match is taken back) no longer holds, and whoever mends it reads section 3.
