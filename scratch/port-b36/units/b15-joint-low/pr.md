# A duty's own days and a match taken back; proposals found by the question their run was over; an amount of a table by its document

Three finished branches that lie low in the tiers, landing together so that the suites above run once. The contracts were read blind before the code, and each unit's code by somebody other than its writer.

# The duties, step 2 (item 1248): a rule's own days, and taking a match back

Unit 5d of like cases, step 2, by `docs/engineering/slices/port/owed/like-cases-duties.md`. `found/civil-time`, `substrate/calendar`, `substrate/obligation-forms`, `substrate/obligations`, `ui/subjects`, `edge/words`. Closes `nzsa10zvv` and `n2j97jjcy`.

**What a member gets.**
- A law, an order, the body, a report or a contract may say itself that something is due so many days after an event ("within five days of the award"). Civicsmith counts them on the calendar of whoever owes it, and says whose they are. No page enters such a duty before step 3.
- On How this date was worked out a member takes back what was said to have met a duty, with a reason. It stays readable, with who took it back, when and why. The duty then stands as if nothing had met it, until somebody says so.
- What was still to come when a duty was withdrawn never comes overdue afterwards. The page says "Not due yet when the duty was withdrawn".

### 1248, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)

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

### For the canon (Arch)

- `f1g411`, add: "A law, an order, the body, a report or a contract may say how many days after an event something is due, in the place of a day, and it is told as whose it is. Where the last of them is a closed day, and it isn't known whether the text lets it move, the due date is uncertain between that day and the next open one. Where the office's closed days aren't known, it may be that day or any later one, and nothing reads overdue by it."
- `nee22w`, add: "A match may be taken back, with a reason, and is kept. Then none governs, nor one that it had corrected, until a member matches again. Whoever may not see what it named learns neither of it nor of its being taken back."
- Beside `xpbt1b`: "What a duty had set off and was still to come when it was withdrawn never comes overdue after that. It stands as it did."
- `43wr4h`, acts: "Say what met this duty" and "Withdraw this duty" are built (item 1242), and with this "Take back what was said to have met it". It shows how many days the duty itself gives.

**Notices.** `nzsa10zvv` and `n2j97jjcy` are met.

**Seen and run.** `pnpm check` of the six packages passes, on the code where it last changed. Three cases expected what this changes: a call of `matchOccurrence` with nothing named is no longer malformed, and a payment hidden from a member no longer takes a deadline from their list; and two mistakes in a new case were mended. Checked beside: The types of all 114 packages that use a changed contract, biome, package keys, `canon merged --dry-run` (no notice). The page was looked at in Chromium at 1280 and 390 pixels, over made-up answers and not over the running program: a duty met with two possible days, a match taken back on a duty whose closed days aren't known, one withdrawn before its day, and the act of taking back. No page threw or was wider than the screen.

# Part 3d of item 1249: what lies beneath the project's list of what was set aside

**Why.** The project's list of what was set aside (`12mkqr`, `b386fv`) is to hold what was suggested in the project "or on one of its questions". Sixteen packages kept of an AI's run its project alone, so what a run over a question proposed couldn't be found by it (but a theory for counsel that names the question, and a conflict with a side of it), and "nothing was set aside" could have been untrue. Placements in themes could be asked for by theme alone. The list itself, part 3c, comes after.

**What changed.**
- `kernel/work`: `isMadeAbout` judges for every package what `about` finds: the project a proposal is held for, where the call sees it, or else the question that the run which sent it was over, where the call may see that. `registerRunQuestions` says how both are read.
- `kernel/credentials`: `runSubjectOf`, what the one run of a caller's credential was over.
- `app/plane` fills the slot with the two: the run's subject, and `heldAndVisible` of the record.
- `substrate/`: `analysis-proposals`, `money`, `obligations`, `organisations`, `time`, `office-acts`, `norm-binding`; `slice/`: `guides`, `wizard-scripts`, `following`, `sweeps`, `register-imports`, `bias`, `counsel-packets`, `contradiction`: the one filter of each asks it. `slice/contradiction-acts` passes its work hold on.
- `substrate/ties`: `openThemeProposals`, the proposed placements of every theme in the shape of the other reads, open or set aside.

**Decided, as rulings (technical, a session's under Bob's delegation; none of it Bob's words)**
1. **The question of a run is told by the credential that sent the proposal, and no package keeps it.** *Why:* one credential opens one run, and every package keeps who sent a proposal already. So there are not sixteen columns and migrations, and what was proposed before is found too. *Cost:* one read of a run for each proposal that no project matched.
2. **Who may see the question is asked by `kernel/work`, never by the package.** *Why:* the packages of `substrate/` lie below questions and can't judge it, and one place can be read whole. A hidden project or question finds nothing, not even a proposal that the caller sees otherwise, and nobody is told so. *Cost:* none seen.
3. **A proposal held for a project and sent in a run over a question is found by either.** *Cost:* the project's list may name it under both; each read answers it once.
4. **Until the slot is filled, a proposal is found by its project alone.** *Why:* a world of tests of one package needs no questions. *Cost:* a composition root that forgot it would find less without a word; `app/plane` is the only one.
5. **`openThemeProposals` leaves out of the open ones a hunch in whose place another placement stands for the call.** *Why:* it can't be taken up while that stands. Among those set aside it is told, as `readTheme` does.
6. **`substrate/ties` keeps whether a machine proposed a placement** (a column `machine`, step 4 of its table). *Why:* a member may propose one too, and the other reads tell it. Of what is held from before, the name tells: no member's handle has a colon, and every machine's name has one.
7. **A recommendation of `slice/contradiction` that a second run came to again is found by the first run alone, and so is a placement of `substrate/ties`.** *Why:* the same thing is held once, under whoever came first, as before.

**Hidden things.** A case of `kernel/work` asks by a project and a question the call sees, by one of each that it doesn't, and by neither; a case of `substrate/ties` asks as two members of whom one sees the project alone and the other the question alone. Whether a proposal itself may be seen is judged by each package as before.

**Migration.** The column of ruling 6. Nothing else.

**Notices.** Met: the eight in ids.txt. `docs/engineering/slices/port/owed/set-aside-beneath.md` says who must act: nobody.

**How tested.** `pnpm check` of the 21 packages changed, through the record, each on the code where it last changed. The first run found one thing: the sample position of the new look in ties' test of shapes. The types of all 125 packages that use a changed contract, biome, package keys, `canon merged --dry-run` (no notice). `app/plane`'s filling of the slot has no case of its own: its two halves are proved where they stand. What lies over the changed packages is `ci`'s to run.

# Money: an amount of a table goes by its document

**What a member gets.** Where "over $50,000" sets a duty running, a member of a project who may see the table that an amount was read from is told in the duty's recorded changes what its own page says, and is noticed when it comes overdue. Until now those changes read as if nobody held the amount.

**What changed**
- `substrate/money`: `documentUnder` answers the document that a fact rests on in the end, a table's too, to whoever sees the fact. The contract was at 99,971 of 100,000 bytes; it says the same in fewer words (99,875 with the new function).
- `substrate/obligations`: the readings of a duty with limits go by that document (`documentsOfFacts`). No contract changes.

**Decided, as rulings**
1. Only the amounts and limits of a trigger's condition go by a table's document. In what a duty names, in `standsOn` and in `changeLimits`, a fact of a table still names none. *Why:* a table's reading may be hidden from who sees its document, by its project or by a list its names are read through; there the document alone would let in who may not see. A reading of the changes is worked out by its own sight, so it can't be wrong. *Cost:* a change of a duty that itself names a figure from a table is still told of by `changeLimits` to nobody.

**Closes** `nxx50srhd`. `ny1hrh6fv` is Port #34's (claude/small-p34-1).

**Must act:** nobody.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
