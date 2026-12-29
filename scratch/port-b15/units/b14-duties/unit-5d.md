# Like cases, unit 5d: the duties. For the builders

Drawn 29 December 2026 on ca8c084e7, 17a70393e merged since (claude/sm-b14-acts). Page: docs/engineering/slices/port/owed/like-cases-duties.md; contracts: docs/engineering/slices/contracts/like-cases-duties.diff (applied, formatted and type-checked in a throwaway worktree; no code, no test run). Line numbers move; names hold. ui/subjects is on the main chain's list: the coordinator says that it is free before 1 and 3.

## 1. What met it, and withdrawing (first, alone)

From main once 5a/5b is in; if it must go before that, only `withdrawObligation` has to be added to ops.ts and `power-page.ts` stays out.

**ui/subjects, `due-met.ts` (new, 190).**
- `askMatched`: the one time open (`within`) names its match's event (`named`, events), so that it is told by `eventSaid`. In the list of a duty's times nothing more is asked.
- `metBy`: "What met it": the event with the way to its timeline, who said so, the day, the reason (`recordedBy` of standard-page.ts). An event of a governing match is always one the reader may see; one being read or unread says so.
- `sayWhatMet`: button "Say what met this duty", or "Say that something else met it" where one governs. The form: *whose events* (the office's; the proceeding's too, where the duty arises in one: `matter.proceeding`), then the event, 20 a page (`eventsFor`, kinds `null`, oldest first), then the act's own reason. `to` is today: an event still to come would read as met before it happened (`metState` compares days alone). `from` is the day that set it off where an event did, else a year before the due day; "Look further back" sends `null`. The first day shown is said. Empty: "No event of theirs that you can see from this day on." with the way to the Timeline, "Record what happened, on its timeline". Sends `{ obligation, occurrence, event, exception: null, payment: null, reason }`.
- Offered only for a duty (`modality` "duty") that isn't withdrawn and whose due isn't `nothingOwed`. Where the source ended it is offered: what was met in time counts still (xpbt1b). Outside the limits and `notOwed`: never (the act refuses it).
- `withdrawing`: "Withdraw this duty", with a reason, on the duty's page and on each time's (a proceeding links to the time). Withdrawn: who, when, why; no form; and `noticed()` is no longer drawn, since members are told no more of it.

**due-date.ts (+45):** memory `metForm`, `whose`, `turnedMet`, `further`, `made`; asks; one form open at a time, with the quoting and the limits; `occurrence()` draws metBy and the form under the state. **power-page.ts (+10):** the chooser of an event of `linking` goes to parts.ts and both use it. ops.ts: `matchOccurrence`. contract.ts, CLAUDE.md.
**edge/words (+25):** 14 keys; `match_occurrence` says "It is shown as met, or met late": untrue of an event with no day. Now: "Whether that was in time is worked out from its day."
**280 lines. Cases (2), in subjects.test.ts:**
- A late duty offers the office's events and the proceeding's up to today, and sends the one chosen with its reason and no more; a met one says which event, by whom, when and why, and can be told anew; one whose event was canceled offers nothing.
- A duty is withdrawn with a reason, from its own page and from a time's; then it says who and why, offers neither form and isn't "Noticed".

## 2. The rule's own days, and taking back (beneath)

| Package | What | Lines |
|---|---|---|
| found/civil-time | `due`, a branch for `after`: as the lead is counted, but forward, `starts: "act"`, level `unknown`. Calendar days: counted without and with a roll; where they differ, both days and the note `last_day_open`; where the roll can't be told, undetermined, with why. Business days once. `setBy` unchanged | 45 |
| substrate/calendar | `dueDateRun`: `after` before `"cites" in ask`, which else takes it for a stated day; the governing office as for a rule (that block becomes one function). **`factsDueRun` skips all that `"cites"`:** not this one. `proposeDeadline` unchanged | 35 |
| substrate/obligation-forms | `readFields`: `after` in the place of `date` in three forms, a whole number 1 to 3,650, `calendar` or `business`; `dueAsked`: from the trigger's day, `office` the obligor; `null` with no day | 40 |
| substrate/obligations | model-uses.ts: the form told to a model. `matchRun` with none of the three; column `MATCH.taken_back` (step 2, `ALTER TABLE … ADD COLUMN taken_back INTEGER`): the `seq` of the match that the caller sees govern, or `nothing_matched` | 80 |
| ui/subjects | due-working.ts: `workedOut` and `notesOf` tell a trace that counts from a stated one (`"amount" in trace`): **no type error says so.** The passage in the place of "its rule gives no citation". `last_day_open` into `READINGS`. due-met.ts: "Take back" | 40 |
| edge/words | the note, the refusal with its remedy, 4 keys | 10 |

**250 lines.** Reading matches with one taken back, in every reader of `MATCH`: go from the latest back; a row that takes back is passed over; one unseen is passed over, as today; the first seen governs, unless it was taken back: then none does. `governingMatch` and `metBy` (neighbours.ts) by one function; `relationshipsRemoved` (removed.ts) takes the latest that names an event; `matchesRemoved`, `resting`, `expunged` need nothing (a row with neither is passed over; `takeRecorded` copies whole rows). The recorded change after it reads "What it rests on changed" (`source_changed`): right, and tells nobody of a match they can't see.
**Migration:** none for the fields, which are JSON and only gain a form; one column for MATCH, empty in old rows. A team's copy from before reads on.
**Cases (4):** five days from a Monday end on Saturday: both days, overdue only after Monday; business days pass over a holiday (one table in civil-time's rules.test.ts); a policy's five days after an award: posted on the third met, on the second still pending, and the law's form refused for a policy (obligations, occurrences.cases); an office's holiday behind such a duty is listed as due for confirmation (calendar, due.cases); a match taken back leaves the duty overdue and stays kept, and one that the member couldn't see still governs for who can (obligations).

## 3. Entering a duty (after 2)

**person-duties.ts (new, 240).** On the page of an office or a body, by the powers: "Obligations", "What a law, an order or a policy asks of them." `obligationsOf` (obligor, duty and prohibition, 25 a page), the rule by its citation; a row leads to its times. No state in the list: each would be a read of its own. Empty: "No obligation that you can see is held here yet."
Form "Enter an obligation", in this order:
1. The rule and its part; the words that ask it, copied (as for a power: `entering` of person-powers.ts gives both, 40 lines moved).
2. What has to be done, in their own words. Help: "Say what the rule asks, not whether it was done."
3. What sets it off: a kind of event (closed list). A sentence says the whole: "Each time an award concerning this office happens."
4. By when: the same day; so many days after; so many days that the office is open after; a rule of your places (`chooseRule`). For the first three the passage that says so (`chooseSource`).
Whose day: `rule`/`law` where the rule is a statute, a regulation, an ordinance, a court's or an agency's; else `commitment`. Nobody is asked; beneath refuses it otherwise.
Above the button: "Acts of the past year are asked too. Each reads overdue until a member says what met it." (`BACK_DAYS`; members are told once, with the number.) Then its page opens, where limits for an amount are stated.
**Not offered:** a prohibition; a repeating date; a contract's clause; an exception; months or hours (only by a rule of the place's list); more than one kind of event (two duties).
**Edits:** person.ts, person-page.ts, ops.ts none new, contract.ts, CLAUDE.md, words 24 keys. **330 lines. Cases (2):** a law and a policy, each sent by its own basis and days, with the event kind and this office; a rule of the place's list is sent by its key, and nothing is chosen beforehand.

## 4. After 5c

The reason given, on one time's page, by power-said.ts, never beside a decision (60); "Make a table of these acts", both days asked, `asOf` now (60); its names in the measures and "What met it is what members of your team matched." (50). 170 lines, 24 keys, 2 cases: a reason alone is asked and shown; its table is never called uses.

**Together 1,030 lines, 10 cases, where 580 and 5 were drawn:** the count of the days in two packages more, and taking back, weren't seen then.

## Order

1 now. 2 beside it, on its own branch; the lines in ui/subjects and `due-met.ts` after 1. claude/sm-b14-aside changes obligations too (contract, tables.ts PROPOSAL, model-uses not): other lines, whichever is second merges. 3 after 2, before 9b. 4 after 5c.

**Bytes of the contracts** (limit 100,000): civil-time 55,995; calendar 84,655; obligation-forms 50,216; obligations 97,650, with aside some 97,915. It fits, so nothing has to be cut for 2. The next that adds to it cuts first: what is told of something removed is said in full six times (Obligation, declareObligation, obligationsOf, setAgainst, PowerRead, usesOfPower); said once at the head and named there it gives back some 2,500.

## Rulings (all technical; none Bob's words)

1. **A member chooses the event; its day decides.** No question of "met?", "late?". *Cost:* a report that the team knows only as a paper is first recorded as an event.
2. **An event only; no payment, no exception.** *Why:* no duty that a page can enter has either. *Cost:* until a page enters a debt, one is matched by a call.
3. **Events up to today, from the day that set it off or a year before the due day, further back when asked.** *Cost:* one more press for an early act.
4. **The rule's days go before the form that enters a duty,** and not after, as they were listed. *Why:* the notice; "within five days" entered as the same day calls an office late. *Cost:* the form comes a pull request later.
5. **Whether the last day moves when it is closed isn't asked, and both days are kept.** *Why:* most texts don't say, and the law on it is each place's. *Cost:* an act between the two reads undetermined, also where the rule says it. A field may be added if members meet it.
6. **Days and business days only.** *Cost:* "within six months" is entered only where the place's list has the rule.
7. **Counted on the calendar of whoever owes it,** not of whom the event concerns. *Cost:* where none is held, business days are undetermined, as for any rule.
8. **`OwnDaysAsk` beside `DueAsk`,** not in it. *Why:* an action's clocks are typed by `DueAsk`, and are the main chain's. *Cost:* two names.
9. **Taking back names the match that its member saw.** *Why:* else they would undo, unknown to them, one that they can't see, and that would tell of it. *Cost:* one column; for others the duty may still read met.
10. **What a match taken back had itself corrected doesn't come back.** *Cost:* whoever wants the older says it anew.
11. **Withdrawing keeps the times that had come,** as built. On the page they stand as they stood, marked withdrawn. *Cost:* an old "Overdue" stays readable there.

## Texts for Arch to fold

In the page, "For the canon". With 1: `43wr4h` acts and must-show. With 2: `f1g411`, `nee22w`. With 3: `27322k`.

## Phone and keyboard

Every choice a field or a button; a form opens under its row and gives the keyboard back to its button; pages of 20; the days asked by the kit's fields; nothing by hover or color alone.
