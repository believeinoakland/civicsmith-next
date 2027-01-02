# nk11dd1v5: a duty's acts set side by side (drawn 2 January 2027, read only, nothing run)

Read on one tree: `271cf33e48` = origin/claude/br-joint-1399 (d96d41fe13) + origin/claude/sm-b32-joint (6b25b31adf), no conflict. Paths are of packages/. The notice itself didn't open by `canon show`; its text is taken from p19/b27-joint/notices/substrate-analysis.txt.

## 1. What stands already
- `freezeOccurrences`, `frozenStands`, `readTable` (substrate/datasets) do all the work. **No lower package, contract, table, migration or plane row changes.** Words of the act (`acts.ts:1279`) and of its refusals (`refusals.ts:3280-3297`) are there.
- `ui/subjects/src/acts-table.ts` and `acts-cells.ts` draw the same page for the uses of powers; `calculation.ts:686-695` draws of a duty's table only its head ("No page makes a table of a duty's acts").
- So what is missing is two things: a form on the duty's page that makes the table, and the body of that table's page.
- The uses' page **can't be reused as it is**. Six things in it would be untrue of a duty:

| In the uses' page | Why untrue of a duty | Here |
|---|---|---|
| column "Who decided" | `eventCells` (datasets acts-table.ts:173) puts the office there where the event names nobody who decided; that a request came in was decided by nobody | not shown |
| cell `provision` | for a duty resting on practice it is the duty's own id, which `ruleNamed` words "A power given by something other than a rule" and links to a power | not shown; the same on every row, and the duty's page tells it |
| `covered` in words of "the rule" | a duty may rest on a contract, a report or practice | words of its own, only where it isn't `yes` |
| empty `state` read by `cellSaid` | it comes out as "Undetermined, because the rule was not in force ...": it *is* determined | told by `covered` |
| "The table holds what members linked" | every act held that sets the duty off is taken, nobody links any | words of its own |
| "Made again now, it would read otherwise", only on `differ` | `frozenStands` asks again **as of the table's own minute** (frozen-stands.ts:41), so a "Not due yet" that is overdue by today still answers `same` | the minute always stands on the page, and making it again is always offered |

## 2. A prohibition (this decides what is said of an office)
`isOwed` (obligations src/occurrences.ts:212) is `modality !== "power"`, so a prohibition has occurrences with `pending`, then `overdue`, and no page lets a member match anything to one (`mayBeSaid`, due-met.ts, asks for a duty). A table of one would read "Overdue" beside each time the forbidden thing's trigger happened. That says something of an office that no evidence shows.
- The form is offered for `modality === "duty"` alone.
- A prohibition's table made another way (the op takes one) shows its acts **without** the column of how it stood.
- **Found beside it, not this unit's:** How this date was worked out (due-date.ts `ofDuty`) lists the same "Overdue" for a prohibition today. Read from code only. Worth a flaw notice on `43wr4h`, by the coordinator.

## 3. The form, on the duty's page
New file `ui/subjects/src/due-acts.ts` (about 75 lines). Shown where: the duty's own page, not one time's (`within === null`); `held` read; modality `duty`; `trigger.kind === "event"` (else the op refuses `duty_without_acts`). Withdrawn too: what was done stands and can be compared. Place: after `ofDuty`, before `reportedOf`.

Button `screen.due-date.acts-table`; open, in order:
1. note `acts-table-says`
2. of one withdrawn: note `acts-table-withdrawn`
3. First day, Last day: **both needed** (the op takes no open end), nothing filled in beforehand
4. act `freezeOccurrences`, then `go(tableAt(table.key))`

```ts
args: ({ typed }) => {
  const [from, to] = [typed(at("from")), typed(at("to"))];
  if (from === "" || to === "") return { missing: "screen.due-date.acts-table-days-needed" };
  if (from > to) return { missing: "screen.power.table-days-turned" };
  return { obligation: duty.id, asOf: thisMinute(now), from, to, classBy: null, focus: null };
}
```
Memory: `isTabling: boolean`, in `ALL_SHUT` (due-date.ts:235), in the start memory (:980), and `isTabling: false` in the two `remember` wrappers (:465, :1052) so that one form stands open at a time. Nothing more is asked to open it.
- No `first` step asks whether the duty changed: the op reads it in the turn that writes, and keeps the version.
- A last day still to come is taken: an act planned for it stands as "Not due yet".

## 4. The table's page
`acts-table.ts`: `isOfDuty` gives way to `dutyIn(table): OfDuty | null` (like `usesIn`). New file `ui/subjects/src/acts-duty.ts` (about 150 lines), so that `acts-table.ts` stays of uses; `cellIn`, `askStands`, `askRows`, `emptyWhy` are exported from there.

**Head (as today):** "Only for your team: it goes by what members matched to a duty, and no case, letter or filing can give it." (`team-states`); "a list of the acts that one duty covers, kept as it stood"; rows, who kept it, when.

**What it is of** (`acts-of`), facts:
- The duty: what is to be done, leading to its page (`dueDateOf(obligation, null)`)
- Office: the obligor by name
- Days: `daysSaid(frozen)`
- As things stood at: `moment(frozen.asOf)`
- Those concerned are classed by: only where `classBy` isn't null (`classedBy`, exported)

**Left out of it** (`acts-left-out`), each number but 0, in this order:
1. `outside`: new word
2. `acts-canceled`
3. `acts-undated`
- none of the three: new word `acts-duty-none-left-out` (the old one says "Of these powers")
- always: new word `acts-duty-held-only`
- `stands`: `differ` -> new word; `untold` -> `acts-untold`; `same` -> nothing
- always the act "Make it again as of now": `{ obligation, asOf: thisMinute(view.now), from, to, classBy, focus: table.focus }`. Never `version`, `outside`, `canceled`, `undated` or the old `asOf`.

**The acts** (`acts-rows`), 50 to a page (`ACTS_SHOWN`), by `pager("acts", memory.turnedActs, ...)`.
Order: the table's own, by the earliest day the act may have, then by id (occurrence-acts.ts:223). No sorting, grouping, count or share by how they stood, and the page never says what the order means of the office.

| Column | It says |
|---|---|
| The act | `eventSaid` with its day; an event not to be read: `screen.power.cant-show`, as now |
| Whom it concerned | names; empty: "Nobody is stated" |
| The class | only where one was picked |
| How the duty stood | below |
| The reason given | the office's words; empty: why, by `reason_said` |

How the duty stood, by the first line that holds:

| `covered` | `state` | Says |
|---|---|---|
| `no` | none | `acts-duty-not-in-force` |
| `ended` | `discharged` | "Nothing is owed any more", beneath it `acts-duty-ended` |
| `not_told` | any | the state's word, beneath it `acts-duty-not-told` |
| `yes` | `overdue` | "Overdue: the day had passed, and nothing held met it when the table was made" (`cellNamed`, stands) |
| `yes` | `met`, `met_late`, `pending`, `discharged`, `undetermined` | "Met", "Met late", "Not due yet", "Nothing is owed any more", "Undetermined" |

Where a row of the page shown is `overdue`, `noticed()` stands once above the rows ("... That is a question to look into. It does not say that anyone broke a rule.").
Under a row: the way to the event on its timeline; "Ties held that day between whom it concerned and the office, or who decided for it"; "Whether a reason is stated". **Not shown:** `provision`, `decider`, `decision`, `decision_said`, `act` (the event says it), `month`, `year`.
Where what met a time stands, who said so and why: not in the table. The link to the duty leads there, and a note says so (`acts-duty-behind`).

**No act, one, several:** none: "No act is in it." (`acts-rows-none`), with what was left out above it. One or several: rows alone, no sentence ("one" gets none of its own). The number is in the head.

**While something is read:** the rows wait on `rows`; the column of how it stood waits on the duty's name, since its modality decides whether the column is there. Name refused or unread: no column, and the page says that it couldn't be read (`UNTOLD.unread`), never "Overdue".

## 5. Who learns of what (marked: each line decides it)
- **W1.** The table is answered only to whoever sees everything it rests on: duty, each event, each match's event, each amount, those counted as left out too (`Stated`, `standsOn.on`, `stated.beside`, `restsSeen`). Anybody else: `table_unknown`, as if there were none. Nothing here changes that.
- **W2.** The maker gets what the maker sees. An act, match or amount out of their sight is in no row and **no number**, and the page doesn't say that one may be missing beyond the sentence that stands always, for everybody alike (`acts-duty-held-only`).
- **W3.** `Stands`: worked out by the reader's own sight, so a `differ` may come from what that reader sees and the maker didn't. It tells them nothing that they can't read. The sentence doesn't name a cause.
- **W4.** Acts from after the duty was withdrawn are neither row nor number (occurrence-acts.ts:229). The form says so for every withdrawn duty, whether there are any or not.
- **W5.** A matched event isn't named in the table, nor who matched it. Whoever follows the link reads the duty's page by their own sight.
- **W6.** Stays in the team (`75fk2q`); `keptInTeam` says so already.
- **W7.** An overdue row tells each member who can see the table the maker's state, not theirs. By W1 they see at least all that it rests on. A later match isn't in it, which is why the minute stands on the page.

## 6. Every operation asked for
| Page | Operation | When |
|---|---|---|
| the duty's page | `freeze_occurrences` (new in `OPS`, in the `Pick` at ops.ts:183 and at :322) | the act |
| the table | `read_table` (the first 20, as now) and `read_table` by 50 with `after` | opened; turned |
| | names: `labels_of` (subjects, obligor), `read_event` and what it asks by itself | per page of rows |
| | `names_of_obligations` `{ ids: [obligation] }`, chained to the obligor's name | once |
| | `frozen_stands` | once |
| | `freeze_occurrences` | "Make it again" |
| | `calculations_of`, `draws_from`, `what is asked of the assistant`: asked by the screen already, not shown here | as now |

`cellsIn` is filtered to the columns shown before `askCells`, or it asks `read_norm` for a provision that nobody is shown.

## 7. Words, to the letter
New, 16. `edge/words` `subject-screens.ts` (screens.ts is at the compiler's limit). "obligation" is Civicsmith's word for what members see (`7x50zn`), yet the whole page How this date was worked out says "duty": kept so.

| Key | Words |
|---|---|
| `screen.due-date.acts-table` | Set its acts side by side |
| `screen.due-date.acts-table-says` | Every act of these days that sets this duty off, and that you can see, is taken; none can be picked. The table keeps how the duty stood to each of them now. |
| `screen.due-date.acts-table-withdrawn` | This duty was withdrawn, so acts from after that are neither in the table nor counted. |
| `screen.due-date.acts-table-days-needed` | Give the first and the last day. |
| `screen.calculation.acts-duty` | The duty |
| `screen.calculation.acts-duty-as-of` | As things stood at |
| `screen.calculation.acts-duty-outside` | acts outside the limits that the duty states: {count} |
| `screen.calculation.acts-duty-none-left-out` | Of this duty and these days, no act that its maker could see was left out. |
| `screen.calculation.acts-duty-held-only` | The table has the acts that your team holds and its maker could see. More may have happened. |
| `screen.calculation.acts-duty-differ` | By what is held now, it would read otherwise for that same time. |
| `screen.calculation.acts-duty-again` | Make it again as of now |
| `screen.calculation.acts-duty-behind` | What met the duty each time, who said so and why stand on the duty's own page, as they are now. |
| `screen.calculation.acts-duty-not-in-force` | What the duty rests on wasn't in force that day, so nothing was owed |
| `screen.calculation.acts-duty-ended` | What the duty rests on ended before this was due |
| `screen.calculation.acts-duty-not-told` | Whether the duty takes in this act can't be told |
| `screen.calculation.acts-duty-ties` | Ties held that day between whom it concerned and the office, or who decided for it |

Used again: `screen.power.table-from`, `-to`, `-days-turned`, `screen.power.to-event`, `screen.calculation.acts-of`, `-office`, `-days`, `-class`, `-left-out`, `-canceled`, `-undated`, `-untold`, `-rows`, `-rows-none`, `-no-subject`, `-overdue`, `acts-table.state`, `.reason`, `.reason_said`, `.subject`, `.event`.
Never on either page: followed, broke, breach, violated, failed, late as a word of the office, a share, a percentage, an average, "usually", "pattern", "compare".

## 8. Code, file by file
| File | Change | Lines |
|---|---|---|
| ui/subjects/src/due-acts.ts | new: the form | 75 |
| ui/subjects/src/acts-duty.ts | new: the page's body and what it asks | 150 |
| ui/subjects/src/acts-table.ts | `dutyIn`; five exports | 10 |
| ui/subjects/src/calculation.ts | :43, :686-695 (`dutyOn` for the `null`, comment goes), :880 `askActsOf` | 12 |
| ui/subjects/src/calculation-page.ts | `ActsMore.of` of either kind | 5 |
| ui/subjects/src/due-date.ts | memory, two wrappers, `ALL_SHUT`, place | 15 |
| ui/subjects/src/ops.ts | `freezeOccurrences` | 2 |
| ui/subjects/CLAUDE.md | rows of `due-date.ts` and `calculation.ts`; rule 45 (a duty's table; no state for a prohibition; its minute) | 4 |
| edge/words subject-screens.ts | 16 words | 50 |
| like-cases-duties.md | part 4: what is built, what is left | 6 |
| tests | one new file, one old case | 150 |

About 480 lines. Packages: ui/subjects, edge/words. No lock file change (every package is a dependency already).

## 9. Old cases made untrue
Searched by grep for `of-duty`, `isOfDuty`, `occurrences`, `freezeUses`, not read whole.
- ui/subjects test/subjects.test.ts:4399-4404: its made-up duty table has `frozen` without `version` and `asOf`, and its `more.of` has the names of a power with no `modality`, `obligor`. The assertions stay true (`of-duty`, no `of-uses`, no `measure`), but the page now reads those fields. Give `version: 1`, `asOf`, and a name with all five fields of `ObligationName`.
- same file, :4410-4416 and the six questions: of uses, untouched.
- No old case draws a duty with an event trigger and counts its acts that I found by grep; the writer looks at due-date*.test.ts and standard cases for `acts` held to a whole list before the first run.
- edge/words: its count of words or sorted-key case, if it has one; look before the run.

## 10. New cases (one file, ui/subjects/test/duty-acts.test.ts, by `shown`)
1. The form sends just `{ obligation, asOf, from, to, classBy: null, focus: null }`; with `NOW` = 2026-12-30T12:00:00Z `thisMinute` gives `"2026-12-30T12:01:00Z"`; a day missing and days turned send nothing.
2. It is offered for a duty set off by an event, withdrawn too (with the sentence), and not for a date, a prohibition or a power.
3. Opening it closes another open form, and the other way round (`remembered`).
4. The table's page: duty, office, days, minute, then what was left out, then the acts; `outside` told; no number that is 0.
5. How it stood: `no` with an empty state says `not-in-force` and never `analysis.not_owed` or "Undetermined"; `overdue` has its words and `noticed` once.
6. A prohibition's table, and one whose duty's name can't be read, has no `obligations.*` state word.
7. "Who decided", `acts-other-ground`, `acts-linked-only`, `measure` stand nowhere on it.
8. "Make it again" sends the new minute with the old days, class and project, also where `stands` is `same`.
9. `asksOf` the table: no `read_norm`.

`shown` holds `panel`s only for acts, so cells are read as `cellsShown` of subjects.test.ts:4353 does; copy it into the file, don't import a test.

**To run:** types by folder of edge/words, then ui/subjects; `pnpm once packages/ui/subjects/test/duty-acts.test.ts`; at the joint, once: ui/subjects, edge/words (the words).

## 11. Rulings (technical, for the description)
1. **A duty's table is of a duty, and a prohibition's says nothing of how it stood.** Nothing can be matched to a prohibition, so its state would read as a finding. Tradeoff: nobody sets a prohibition's acts side by side from a page until Civicsmith can say what an act under one shows.
2. **The table says the minute its states are of, and can always be made again.** Tradeoff: one more table each time; `frozenStands` stays as it is, and a lapse of time alone isn't told.
3. **Who decided isn't shown,** since the column falls back to the office. Tradeoff: an act with a named decider shows them only on its own page. A mend of the column lies in datasets and would change every table's key.
4. **No class and no project are asked for in the form.** The facts stand side by side without them, and `classing` is bound to the power's page. Tradeoff: a later part 4b adds them for measures; a table that has them already is shown with them.
5. **No measure, sample or asking of the assistant from this table yet.** `whatIsAsked` offers an office's decisions as the endings (calculation-measure.ts:210), and would offer "Who decided" as what makes cases alike, which is ruling 3's fault again; a share of "Overdue" comes near a word on the office. Tradeoff: `nk11dd1v5` doesn't close whole.
6. **No count by state.** Tradeoff: with more than 50 acts the member turns pages.

## 12. For the folds
- `43wr4h`, acts: "Set the acts that set this duty off side by side". Shows: every such act of the days given that the member can see.
- `x6e7zq` (Calculation): of a duty's table, what it is of, the time its states are of, what it leaves out, and each act with whom it concerned, how the duty stood and the reason given. Never: that the duty was followed or broken, who did better, a share.
- `af60xm` says that a table "says for how many acts a matching act is held ... and for how many none": **this page doesn't count them.** Still owed by `ui/subjects`.
- Owes something after: `ui/subjects` (what makes two acts alike, those that ended otherwise, a class, the counts of `af60xm`); nobody else.

## 13. What the coordinator decides
- **Close or split `nk11dd1v5`?** It also asks for "what makes two cases alike" and "those that ended otherwise". For uses these are built; for a duty ruling 5 leaves them. I'd keep the notice open with that rest named (or close it with a new requirement for it).
- **Raise the prohibition's "Overdue" on the duty's page** (section 2).
- Is anything Bob's? I found nothing: his ruling of 27 December settles 1, 5 and 6 as drawn. If he wants shares over a duty's acts, that is a new direction and his.

Not checked: no draft was compiled; whether Arch's outline wants the form on the office's page too; the phone's width of five columns (uses have six).
