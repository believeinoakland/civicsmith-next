# B2, the second paper: the pages (units 4 to 6), and the page that joins events (unit 7)
Read in one tree of origin/claude/br-joint-1399 (d96d41fe1) and claude/sm-b32-joint (c2ed6d424): `git merge-tree` gives 70a1632a3d, no conflict. Nothing was run, compiled or changed. Code is in short. Paths are under packages/. **(2)** wants a second reading. Stopped over the token limit: part 6 says what isn't drawn or held.

## 0. What list.md has as open and is met already
Half of units 4 to 6 is on main since 1 January (2be71a6f3, 1bc69c2fb, 2dca92c02, 5c875253d, a457e74de; 1418 for money). Where this differs from list.md or paper-1 part 6, this governs.

| Item | Met by | Left |
|---|---|---|
| `n3x6ybnyc` 1-7 | calculation-figures.ts `daysInstead`: a sum refused for `sum_mixed_period` offers the very days From to To, and the result names what lies outside. The notice asks for the figure's name *or* this | nothing |
| `n4v5zecds` F32 | project-life.ts `stillOpen`, `workOpen`; "screen.project.close-says", "left", "left-no-measure" | nothing |
| `n4v5zecds` 1-5, 6-5, A-6 | project-beside-rules.ts; project-steps.ts; looking.ts (1399) | A-7 alone |
| `ngrrada4w` 2-10 | the field asks for the words; "a paragraph's number alone won't do" | nothing |
| 2-11 | "Whether it still stands:" (proceeding.ts:287), `inForceSaid` (person-rule.ts), "When this held:" (ui/apart dates.ts) | nothing |
| 2-12, 2-17 | `linkBeside` in the forms (I didn't walk each form); `gradeOf(one.grade)`, proceeding.ts:329 | nothing: 2-15 alone is left (unit 3) |
| `ndr52tnr3` 1-4, 2-2, 2-3 | person-graph.ts `noneOn`, ui/find `moneyOnIn`; "When this held:"; person-same.ts `apartIn` | 2-9 (cause sought and not found, b25-single/left.md: ui/shell's asking anew and its rows). New since 23:28: published numbers (2 d) |
| `njtpakgw0` | all but the joining: b28-timeline/paper.md's table, and its pr.md | part 4 |
| `nvfsxd2z9`, beneath | 1418: money find.ts gives `amount_unfound`, `period_unfound`, `beneath_unfound` | three lines in ui/find. Money isn't opened, so unit 6 doesn't wait for unit 1 |

Sizes now (code, cases): unit 4: 75, 130. Unit 5: 40, 70; the numbers some 120, 80 more. Unit 6: 40, 75.
**ui/projects is Port #51's now** (todo-port-b33.md, 23:14): 3 b and 3 c are asked of Port first.

## 1. Unit 4: calculations and money (ui/subjects, edge/words)
**a. A-1.** calculation.ts:462, :465: by `"figure" in source` the keys "screen.calculation.cells-agree-entered" ("cells that agree with the figure entered: {count}") and "cells-differ-entered" ("cells that differ from the figure entered: {count}").

**b. A-2,** after unit 2's `Workbook.results`. First in `workbookOn`, a subsection `bookGives(results)`:
- `null`: nothing. No cells: "book-gives-none". Else a row for each, `Sheet!B3` and its value; folded past 20.
- `more > 0`, `untold > 0`, `!allRead`: a note each.

| Word ("screen.calculation.…") | |
|---|---|
| `book-gives` | "What the file gives" |
| `book-gives-none` | "No cell with a result was found in the file." |
| `book-gives-more` | "More cells than are shown here: {count}" |
| `book-gives-untold` | "Cells of which the file holds no value, or of which a phone number or a street address was left out: {count}" |
| `book-gives-unsure` | "Not every formula could be read, so a cell shown here may be one that another works with, and no result." |

*Ruling 13:* no word of which cell is *the* result, since the file doesn't say it. *Tradeoff:* a sheet with many formulas lists them all.

**c. `n5m9qaj73`.** money-checks.ts:127: `...doubtsOf(of)` for `amountDoubt(of)` (that import, :32, goes). money-states.ts:178 the same, as dk2vmd asks it beside each source. Not due-limits.ts:276, :442 nor money-figures.ts:568: an amount with no period.

**d. `nzbg61cdf`.** money-tying.ts `tying`:
```ts
const mayTie = fact.withdrawn === null && offers(OPS.tieToEvent);
if (!mayTie && events.length + parted.length === 0) return null;
```
By `mayTie` alone: the act "tie-back", the notes "tie-back-says" and "tie-withdrawn", the button and its form. Who tied it, when, and the partings stand always, also to who isn't offered the act (ctghwy asks to show them). Look: that `readFact` answers `ties` of a withdrawn figure.
*Ruling 14:* a figure that counts for nothing can't be tied or parted. *Tradeoff:* a wrong tie on it stays readable.

**e. `nfg7q9qvh`.** money-forms.ts:550, given a project, a second note "screen.money.start-who-sees": "Every member can read a trail: its name, your reasons, and its figures as far as they may see them. This project isn't named to whoever can't see it."
calculation-forms.ts `working` and calculation-measure.ts `comparing`, where the focus that will be sent isn't `null`: "screen.calculation.start-who-sees": "Every member who may see what it rests on can read a calculation: its question, your words and its result. One made in a hidden project is read in that project alone. The project isn't named to whoever can't see it."
Both are true of a hidden project too: a trail is the team's whatever its focus (money contract.ts:151, 7gkfw3), a calculation is fenced (j5jjrt). *Ruling 15:* said always. *Tradeoff:* a line more at each start.

**f. `naw5txw8v`:** a trail's page gives its project by `ofTrail` already; nothing due on the page.

**Old cases.** The made-up `Workbook` of subjects.test.ts:3402 and typed-in-text.test.ts:47 get `results: null`. No test names cells-agree, cells-differ or by-workbook. money-tying.test.ts holds by `mayTie`. Look that subjects.test.ts:2094 and :2166 (`stateOf`) give no `inText.period: false`.
**New cases:**
| Page | Operations made up | Asserted |
|---|---|---|
| a spreadsheet tied to a figure and to a table | read_calculation, read_workbook, and what `asks` names beside | each count once, by its own sentence |
| the same with two results, none, `null` | the same | the value; `book-gives-none`; nothing |
| a withdrawn figure, one tie, one parting | `fact` (as `page` of money-tying.test.ts) | tied-by 1, parted-by 1, no act |
| a check that waits, `inText.period: false` | contract_checks with labels | year-not-found 1 |
| beginning a trail, with a project and without | `sets` | the note 1, 0 |

## 2. Unit 5: people and duties (ui/subjects)
**a. A later event that counts no more, on a duty's page (2: of a government).** Differs from paper-1 part 4: the event need not be a vote; only the page of one time asks; no new word is needed.
- due-limits.ts `askTimes`, in the bundle of the one shown alone, where `sourceInForce` has an `answer` and the day is one day: `undone`: an `each` over `look(OPS.readObligation, …)` (same arguments as `askDuty`, so no second request: hold `asOf`'s day against `utcDay(now())`), then, for `"norm" in source`, `look(OPS.inForceAt, { norm: source.norm, instrument: null, path: source.path, date: day })`.
- `day`: the earlier of `triggerDate` and `dueDate`, as the comment of `Occurrence` has it; `null` where either may be several days.
- due-date.ts `occurrence`, beneath the facts of "how": where the answer has `undone`, `wentDates(undone, "screen.standard.undone-withdrawn")`. timeline-withdrawn.ts `wentDates` gets `says: Phrase = "screen.due-date.withdrawn-events"`; `InForceUndone` has just its shape (`event`, `at`), and each row leads to the event's page, which tells by whom and why.
- Unread: nothing is said. *Tradeoff:* the rule's page says it. Who learns: only who could see the event and its link (`InForceUndone`). Ruling 10 of paper-1 stands but for "vote".

**b. `ngg1kns3a`, person-offices.ts:109.** Who holds each office is asked already (`asked[whoKey(office)]`): where two of the list share a label, `whoSaid(who, labelSaid)` beside it, or "who-waiting", "who-unread". *Ruling 16:* told apart among the body's own offices. *Tradeoff:* two vacant ones read alike; the rows above lead to each.
**c. `ngg1kns3a`, due-met.ts:279.** The choice is the office that owes and its case, never two offices. `askChosen(obligor, now)` while the form is open, `chosenApart(…, labelSaid)` beside the office.
**d. Published numbers: a sketch only.** A part of person.ts with `entity.identifiers`, `withdraw_identifier` (a reason), `add_identifier` (space, value, `valid: null`, the passage by `sourceIn`). To look up: where a page gets the spaces; whether an identifier names its passage and who added it; the words of `identifier_held`. By itself, after b and c.

**Old cases.** went-with-event.test.ts holds by the default. Search made-up offices for two of one label.
**New:** a duty by a rule at one time (read_obligation, occurrences_of with `undone` beside, read_norm, the facts that `asksOf` shows): told once with its link; absent and refused: 0. Two offices "Clerk": two different choices.

## 3. Unit 6: projects, a question, Find
**a. `nvfsxd2z9`,** records-said.ts `recordMarks`, last in its list: by `amount_unfound` "screen.money.amount-not-found"; by `period_unfound` "screen.money.year-not-found"; by `beneath_unfound` a new "screen.find.beneath-not-found": "The amount, or the year or day, of the figure that this was read from wasn't found in the words cited for that one. It is what a member entered."
`recordSaid` passes booleans over already. What an AI is told is 1418's. *Ruling 17:* one sentence beneath, as the search gives one answer for both. *Fold, s9p9w3:* "nothing of this is said beside a figure in what Find lists" goes.
**b. A-7.** project-seen.ts `askedIn` takes "concluded" too; :267 `["open", "concluded"]`. project-questions.ts `askedAndNot`: beside the day, for one not open, its state as a tag (vocabulary of codes/slice-inquiry.ts). `drawOn` refuses only one divided or set aside. *Ruling 18:* deferred and dismissed ones aren't listed there. *Tradeoff:* found on their own page alone.
**c. `ngg1kns3a`, objective-aims.ts:154.** `personsToTick` of ui/apart over `all`, with the page's `apart` reading found by id, as objective-measure.ts:95 does. For whom an aspiration names besides: a reading `aimed` of `askChosen`, while one is open. A choice then leads nowhere, as a choice should.
**d. `ngg1kns3a`, question changing.ts:284.** A reading `aboutApart` (`each` over read_question, `askChosen` for 20 entities), asked while the form that divides is open; `chosenApart(…, labelSaid)` beside each.

**Old cases.** project.test.ts:136, concluding.test.ts:221 and dashboard-objective.test.ts:171 hold: without the new readings the name stands alone.
**New:** ui/find said.test.ts: each of the three parts, and none. Project: a concluded question offered with its state (`askedHere` questions, `drawn` stances). Objective (`apart`, `aspirations`, `named`) and question (`aboutApart`): two of one name, two different choices.

## 4. Unit 7: the page that joins events (2)
### 4a. What the revert of e96e9ef790 gives back, against today
Three files clash on the joined tree, all by 1399 (ends-read.md's "no clash" was without it):
| File | By hand |
|---|---|
| timeline-page.ts, `Reads` | 1399 put `stated?` after `goes?`; `happened?` goes between `right` and `goes` |
| timeline.ts, `asks` | 1399's `{ goes, stated }` stays; behind it `...(form === "same" && whom.chosen !== null && { happened })`, and `events: right.parted.map(…)` into `right`'s ids |
| CLAUDE.md | the row of timeline.ts; rule 62 as in 4b, 3 |

The rest applies: timeline-joined.ts (239 lines), timeline-own.ts, timeline-forms.ts, ops.ts, the three files of words, the test (189). (docs' b27-twice.md wasn't in my tree.) What it takes from others is unchanged by reading: `chooseWhom`, `chooseHappened`, `linksAt`, `linkTold`, `restsOn`, `eventSaid`, `pager`, `EventPutRight`, both ops' arguments. Both acts have their words (acts.ts:1500, :1524). "withdraw-joined" is right still.

### 4b. What it must do otherwise
1. **Ticking waits for the new list.** In `parting`, where `right`, `own` or `links` is read and marked `again`: loading in place of the form. 3 lines.
2. **Opened by the absorbed id, then parted:** `then` remembers, and where nothing was left unmarked and the address isn't the own id, `view.go(timelineOf([own]))`. With something unmarked it stays and says so, since a new address may begin with a fresh memory (look in ui/shell instance.ts). 5 lines.
3. **Comments:** the page's own is kept by the id that the member knows, which the door turns into the one that stands. Rule 62 likewise, and: each side of a joining that is told has one id (item 1418, ruling 4).
4. **Two sentences are a little untrue since 1418** (not in ends-read):
   - "same-says": "…or once could, can read…" → "Whoever can see something of both, or could as they were joined, can read who joined them and why." (rulings 9, 13)
   - "apart-says": "Whoever can see something of both can read your reason." → "Whoever could see something of both as they were joined can read your reason." (ruling 41: that may be somebody who sees it no more, and a member writes the reason by this sentence.)
   Both are `protected`: look what that asks before they change.

### 4c. What it shows, and to whom (2)
| | Who sees both | Who sees one alone | To whom the two are two (withdrawn or gone before) |
|---|---|---|---|
| The button "This is the same event as another" | yes | yes, the same words | yes |
| Events to choose from | those that they see, less the page's own | never the other; "Only events that you can see are listed" | the withdrawn one isn't listed |
| "Joined into this one": who, when, why, sources | yes | nothing, no count | nothing |
| "Parted from another" | who saw something of each as they were joined; one they see no more is "an event" | nothing | only one from before their withdrawal |
| The id | the one known on each side | the one known | their own |

- `events_not_joined` never tells which cause it is. That hidden sources go along with a parting isn't said, since it would hint.
- To hold in the reading: that `since` names only what the call sees (time src/pieces.ts `sinceSeen`; I didn't read it), so that "can't be read just now" never stands for something hidden.
- *Ruling 19:* the form doesn't list published editions, as withdrawing does: a joining takes nothing back. *Tradeoff:* an owner learns afterward. *Ruling 20:* the one kept is the page's. *Tradeoff:* who wants the other's kind and day first opens the other's page.

### 4d. What must be on main before it
**1399, 1418 and P1** (notices-order.md, B2: "Only after P1 is on `main`"; list.md left P1 out).
| Notice, all Port's | Weight | In the joined tree |
|---|---|---|
| `ndfph1hqe`, `n1sxj0yc2` | | mended by 1399, by Arch's page; still open in the canon |
| `n7pnp0178` (determinations) | 3 | half met (`isOfCall` in `seesEvent`). Stands: comparing.ts:200 hands `args` and not the known id; the like in three packages |
| `nym3gzt75` (success-records `eventIs`) | **5** | stands, withdrawn.ts:25 |
| *`knewPair`* (norm-answers) | **5** | stands, known.ts:26 has no `as`; was not raised by 23:32 (b33-raised/knew-pair.md) |
| `n2a95kbv7` (success-records) | 3 | stands, successes.ts:296, :312 (determinations' list is met, listing.ts:88) |
| `nxm5d7z1r` (norm-answers `wasTold`) | 3 | open, not held by me |
| `ns17s3gag` (norm-answers), `nbn2tmtjf` (case-checks, first part) | 3 | open; only ever less is said than is known |
| `nmmpxp948`, Port's half (determinations `wentAt`) | 3 | stands, standing.ts:160; needs no joining, but 1418's fold of p80hn5 names it "before a screen joins events" |

**Ours, and in none of list.md's units:**
- **understanding, "more found since"** (ends-read (a), weight 4): stands, noticed.ts:179. 9 lines, a slot in compose.ts, 30 of cases. *Recommended:* with unit 7, a commit of its own.
- **Kept since a joining** (b33-raised/kept-since.md, weight 3): one read in time (98,906 of 100,000 bytes; some 500 more), a line in each of the packages it names. *Recommended:* with unit 1, which opens money and datasets first.
- **ui/feed**, an item set aside comes back once (weight 3): meant to be a notice; I saw none on kernel/notice.

### 4e. `ngg1kns3a` at timeline-forms.ts:321
Where the address names several things and form "event" is open: a reading `among` of `askChosen` for its entities (20 at most), and `chosenApart(…, labelSaid)` beside each choice. 12 lines, 25 of cases. With 2 b, 2 c, 3 c and 3 d the notice closes.

### 4f. Cases
**Old, made untrue:** none found. Search event-twice, event-withdrawn and event-put-right for a count of buttons: one more stands on every event's page. timeline-told.test.ts:313 goes by the key "near-says", not its words. Look in ui/interface for a list of operations that no page asks for.
**The four that come back** hold by reading. Given: `own` (read_event), `right` (event_put_right), `links` (timeline, relations_of_events), `about-EVT-2` (read_event), and `happened` (events_for) with the form. Asked besides and not given: `line` (timeline), `placed`.
**New** (some 75 lines): (1) address EVT-5, own id EVT-2, parted: `go` asked for EVT-2; with one unreached no `go` and `unmarked` kept; at address EVT-2 no `go` (`shown` of test/shown.ts gets a `went` list); (2) `right`, then `links`, marked `again`: no act part_events; (3) `among`: two of one name.

### 4g. Size
Back by the revert: some 300 lines and 189 of cases. New: ui/subjects 20, two sentences, 75 of cases; `among` 12 and 25; understanding 10 and 30. Some 175, not 780.
**Folds:** e9kx2j, c8rw4e: an event recorded twice is joined into another on its page, and parted there. Owes: none once 4d is done.

## 5. For Arch or the coordinator
1. P1 goes before unit 7.
2. Raise `knewPair` if it isn't yet, so that P1 takes it, with `nym3gzt75`.
3. "Kept since a joining": with unit 1, or by itself?
4. ui/projects: 3 b and 3 c through Port, or after P1.
5. `n3x6ybnyc` closes with 1 a and b; `n4v5zecds` with 3 b; `ngrrada4w` with 2-15. `ndr52tnr3` keeps 2-9 and the numbers.
**For Bob: nothing.**

## 6. Not drawn, not held
- Published numbers: a sketch. 2-9 of `ndr52tnr3`: no cause sought anew. `nj1rr41cy`, `nk11dd1v5`: as asked.
- Not read: time's `sinceSeen` and `sawParted`; the memory by which the dividing form is open; whether `go` within one screen begins a fresh memory; `readFact`'s ties of a withdrawn figure; `nxm5d7z1r`'s code; what `protected` asks. Icons and the state's vocabulary (3 b) are to be looked up.
- No draft was compiled, and the old cases were searched by grep, not read whole.
