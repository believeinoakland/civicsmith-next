# A duty says how many days it gives, and a match made by mistake is taken back (1248)

Unit 5d of like cases, step 2, by `docs/engineering/slices/port/owed/like-cases-duties.md`. `found/civil-time`, `substrate/calendar`, `substrate/obligation-forms`, `substrate/obligations`, `ui/subjects`, `edge/words`. Closes `nzsa10zvv` and `n2j97jjcy`.

**What a member gets.**
- A law, an order, the body, a report or a contract may say itself that something is due so many days after an event ("within five days of the award"). Civicsmith counts them on the calendar of whoever owes it, and says whose they are. No page enters such a duty before step 3.
- On How this date was worked out a member takes back what was said to have met a duty, with a reason. It stays readable, with who took it back, when and why. The duty then stands as if nothing had met it, until somebody says so.
- What was still to come when a duty was withdrawn never comes overdue afterwards. The page says "Not due yet when the duty was withdrawn".

## 1248, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **How many days a text gives stands in the place of its day** (`after` for `date` in `DueBasis`), a whole number from 1 to 3,650, with the same passage and the same rules on whose it is. *Why:* the forms differ in that alone. *Cost:* a text that gives months, hours or weeks isn't entered by it, unless weeks as days.
2. **Whether a last day that is closed moves isn't asked, and both days are kept** (`last_day_closed`). *Why:* most texts don't say, and the law on it is each place's. *Cost:* an act between the two reads undetermined, also where the text does say.
3. **Where the office's closed days aren't known, the last day is told and no latest one** (`last_day_unknown`). What was done by it is met; what wasn't is undetermined after it, and never overdue. *Why:* `rctqk2`, `swbmf2`, `84kats`: a guessed next day would call an office late that isn't. *Cost:* where no closed days are held, which is most offices, nothing under a text's own calendar days comes overdue. Business days give no due date there.
4. **It is counted on the calendar of whoever owes it.** *Cost:* a text that means a law's own list of business days, and not that office's, may come out a day off.
5. **The words for whose a date is are true of a day and of a number of days** ("A law or an order says when this is due."). *Why:* an undetermined answer doesn't tell the two apart; the page tells how many days from the duty's own fields.
6. **`OwnDaysAsk` stands beside `DueAsk`,** so an action's clocks stay as they are. *Cost:* two names.
7. **`matchOccurrence` with nothing named takes back;** there is no act of its own. *Why:* `linkUse` links and unlinks in one, and the refusals are the same. *Cost:* its answer has one of two shapes.
8. **It takes back the match that its member sees govern,** and is `nothing_matched` where they see none, whatever others see. *Why:* they would else undo one unseen, and learn of it. *Cost:* for others the duty may still read met; and one made in the instant between the page's asking and the act is what is taken back. The answer names it, and it is kept.
9. **What a match had corrected doesn't come back** for whoever saw both. *Cost:* whoever wants the older one says it anew.
10. **Who took it back, when and why stand beside the time** (`matchTakenBack`) for whoever sees what the match named, until something else is said to have met it. *Cost:* afterward it is kept and shown on no page, as a corrected match is.
11. **The change of state that a taking back makes rests on the match taken back, and is recorded though the state be the same; what changes later rests on none.** While an earlier match governs for whoever sees only that, every change rests on the one taken back. *Why:* whoever can't see the match would else read a second "overdue", or be told of a day long past on the day of a hidden act (`8vc2p7`, `m3nb22`). *Cost:* a state that stays the same is recorded twice for whoever saw the match.
12. **A live deadline goes by the last change that its reader sees.** *Why:* whoever can't see the matched event would lose the deadline. *Cost:* one more read for each whose last change they can't see.
13. **Nothing falls overdue after a duty is withdrawn: what was to come stands as it did,** and whether its source ended first is asked of that instant too. What met it only after its day, matched or measured, doesn't make it late either: it stays as it stood, with the match shown. *Cost:* whoever else reads the time is answered "pending", under a duty shown as withdrawn.
14. **A note on the last day names the last of the days counted,** also where the event is known only to a month. *Why:* the first may be an open day, of which the note would be untrue.
15. **Before the earliest day a due date may be, nothing is overdue, for either side,** also where the latest day has no end.

**Hidden things.** One function reads the matches for every read (`src/matches.ts`). A test compares all that a member reads who can't see the matched event (the time, its recorded changes, "Noticed", live deadlines) before the match, after it and after it is taken back: equal each time.

`nsqbx2hye` stays open: whoever can't see a match isn't told as "Noticed" when the duty comes overdue while it stands. This doesn't mend it, and adds one way to come to it: a member who takes back a match that they see, while a later one hidden from them stands, reads "Overdue" with no such change recorded or noticed, so their page and their recorded changes differ. The same mend covers both, and the owed page says so. Its last sentence says that they are told once the match is taken back, which doesn't hold: that would tell them the day of a hidden act.

**Migration.** A column `taken_back` on obligations' `match`, empty in every row held. The rest only gains forms.

## For the canon (Arch)

- `f1g411`, add: "A law, an order, the body, a report or a contract may say how many days after an event something is due, in the place of a day, and it is told as whose it is. Where the last of them is a closed day, and it isn't known whether the text lets it move, the due date is uncertain between that day and the next open one. Where the office's closed days aren't known, it may be that day or any later one, and nothing reads overdue by it."
- `nee22w`, add: "A match may be taken back, with a reason, and is kept. Then none governs, nor one that it had corrected, until a member matches again. Whoever may not see what it named learns neither of it nor of its being taken back."
- Beside `xpbt1b`: "What a duty had set off and was still to come when it was withdrawn never comes overdue after that. It stands as it did."
- `43wr4h`, acts: "Say what met this duty" and "Withdraw this duty" are built (item 1242), and with this "Take back what was said to have met it". It shows how many days the duty itself gives.

**Notices.** `nzsa10zvv` and `n2j97jjcy` are met.

**Seen and run.** `pnpm check` of the six packages passes, on the code where it last changed. Three cases expected what this changes: a call of `matchOccurrence` with nothing named is no longer malformed, and a payment hidden from a member no longer takes a deadline from their list; and two mistakes in a new case were mended. Checked beside: The types of all 114 packages that use a changed contract, biome, package keys, `canon merged --dry-run` (no notice). The page was looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program: a duty met with two possible days, a match taken back on a duty whose closed days aren't known, one withdrawn before its day, and the act of taking back. No page threw or was wider than the screen.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
