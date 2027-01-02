# nk11dd1v5, acts.md read blind (2 January 2027). This governs over acts.md

Read at 16385fc38 (sm-b33-b2-rests), beside sm-b32-joint (c07a8d5b0 and its unstaged prohibition mend) and b33-held/prohibition-paper.md. Nothing was run or compiled. Paths are of packages/; `src/` alone is ui/subjects/src/. The paper's line numbers are of another tree: go by the names.

**READY TO BUILD, with the nine changes of section 1.** Where this is silent, acts.md holds. The notice opens by `canon.sh notices substrate/analysis` (it stands on `CalculationKind`), not by `show`.

## 1. What must change

### 1. "Overdue" says more than its maker could see (weighs; Arch's first question)
`screen.calculation.acts-overdue` (edge/words subject-screens.ts:148): "the day had passed, and **nothing held met it** when the table was made". The state is worked out by the maker's sight (`datesBy` passes over a match that the call doesn't see, obligations occurrences.ts). Where a match is hidden from the maker, something held did meet it. A reader who sees that match reads a false sentence about an office.
**Change the words of that key** (no page shows it yet: only `cellNamed`, column `state`):
> the day had passed, and its maker could see nothing that met it when the table was made

It is said of every overdue act alike, so it hints at nothing hidden. No count rests on what the reader can't see: each row, each matched event and each act told beside is in `rests` (occurrence-acts.ts `composedNow`, `stated.beside`, `standsOn.on`), and `isReadSeen` withholds the whole table otherwise. W1 and W2 hold.

### 2. `noticed()` is untrue on a table kept (weighs)
Its words (screens.ts:9392): "The day has passed, and **nothing that you can see here meets it**." The reader may see what the maker didn't, or what was matched since. Don't call `noticed()`. Once above the rows, where a row of the page shown is `overdue`:
`layout("note", itemClass("noticed"), gapless, said("screen.calculation.acts-duty-asks"))`
> "Overdue" is a question to look into. It does not say that anyone broke a rule.

### 3. What the table goes by: what met the duty too (weighs)
`acts-duty-held-only` speaks of acts alone. New words:
> The table goes by what your team holds and its maker could see, of the acts and of what met the duty. More may have happened.

### 4. A duty withdrawn: no form, and no making again (weighs; overrules W4's form note and section 3's "Withdrawn too")
- After a withdrawal the state stays `pending` for ever (`until` in `deriveOccurrence`). The duty's page words that "Not due yet when the duty was withdrawn" (`AT_WITHDRAWAL`, src/due-date.ts); the table would say "Not due yet", which is untrue.
- Acts from after the withdrawal are neither row nor number, so `acts-duty-none-left-out` would be untrue too.
- A duty is withdrawn because it was entered by mistake (like-cases-duties.md), so nobody needs its acts.

So: the form stands only where `given.withdrawn === null`. On the table's page, where `name.withdrawn` (`ObligationName`, obligations contract.ts:796): no "Make it again", no `acts-duty-none-left-out`, no `acts-duty-differ`, no `acts-duty-asks`; first in "Left out of it" the note `acts-duty-withdrawn`:
> This duty was withdrawn. The table stays as it was made.

`acts-table-withdrawn` goes.

### 5. The form must ask whether the duty still is as shown (weighs)
The paper leaves `first` out. like-cases-duties.md, "Rules of these pages": "An act on a duty that was changed since the page was read isn't sent." Without it a duty withdrawn, or made a prohibition, meanwhile still gets a table. Use what `withdrawing` uses (src/due-met.ts:380): `first: async (args, _, send) => ((await stands(view, duty, send)) ? args : changed(view))`; export `stands` and `changed`. The view given must have `memory.again` and `remember`. "Make it again" on the table's page needs none: it opens the new table, which says what it is of.

### 6. A prohibition: nothing but the head (weighs; smaller than the paper's section 2)
The mend in 1418 makes an occurrence of a prohibition `undetermined` (`kept_untold`) or `discharged`. So the paper's reason (pending, then overdue) is the old state: don't write it in a comment, a case or the description. What is built needs neither state:
- the form: `modality === "duty"`, by this reason: under a prohibition nothing is owed, so there is no "how it stood" to set side by side;
- a table whose obligation is now no duty (made by the operation directly, or the duty was revised since): the page stays as it is today, its head alone. No variant without a column. That also keeps an "overdue" that was frozen earlier off the page.

`isOwed` keeps its meaning in that mend (power or not); don't import it or go by it.

### 7. The body waits on the duty's name as one thing (smaller)
Not "rows wait on rows, one column on the name". Draw the body by `state(of, ...)`: waiting and refused are then told by the shell as elsewhere. A `null` name: `note(UNTOLD.unread)`. A modality other than duty: nothing. Else what it is of, what is left out, the rows (which wait on `rows`).

`askActs` already has the right shape: for a duty `of: named(askNamesOf([obligation]), ([one]) => ({ entities: one?.name ? [one.name.obligor] : [] }))`. So `ActsMore` stays as it is and **calculation-page.ts isn't opened**.

### 8. For which project (weighs: who learns of what; overrules half of ruling 4)
With `focus: null` a table is the whole team's: it stands in everybody's list (`tablesHeld`) with its maker's name. Who works in a confidential project would tell the team which duty they look into. `j5jjrt` fences a table to the project it was made in, and the form for powers asks. So the form offers it as src/power-freeze.ts does: `projectsOf`, `look(OPS.ownProjects, {})` asked only while the form stands open, `screen.power.table-project` and `-project-none`, `screen.calculation.projects-unread`; nothing chosen beforehand; no field where the member has none. NOT `screen.power.table-project-help` (it speaks of classes). `focus: chosen(at("project")) || null`. About 20 lines.

### 9. The reason is no column, but stands under its act (weighs little)
No page lets a member say what an office's reason for an act of a duty was: `OPS.stateOfAct` and `stateNoneOfAct` are asked by src/power-page.ts alone, of a use. So nearly each cell of a column would read "Nobody has looked yet", with no way to look. Under the row: "Whether a reason is stated" (`reason_said`) always, and "The reason given" only where the cell holds words. Where `reason_said` is empty (`covered` is `no`), neither line, or `cellSaid` says "Undetermined, because the rule ...".

## 2. Smaller, or added beyond the notice
- **Goes:** the class (fact and column, `classedBy`'s export): no page makes a duty's table with one. "Make it again" still passes `classBy: frozen.classBy` on as it is.
- So the columns are three: the act, whom it concerned, how the duty stood. The phone's width is no question any more.
- **`acts-duty-differ`:** the reader's own sight decides it. Words: "By what you can see now, it would read otherwise for that same time."
- **The button's name:** `formButton(..., leads)` with `[OPS.freezeOccurrences]` (CLAUDE.md rule 58); the paper forgot it. The act itself: label `screen.power.table-do` ("Make the table"), also missing in the paper's list.
- **Words of the act** (acts.ts:1279) say "as they stand today": true, left alone.
- An overdue act whose `covered` is `not_told`: the whole overdue sentence, and beneath it `acts-duty-not-told`. Such a state is real (a source of which it isn't known whether it was in force).
- `thisMinute` is the END of the minute that runs, so "As things stood at" may be up to a minute ahead. So it is everywhere on the duty's page: left.

## 3. The paper's decisions
| Decision | |
|---|---|
| No lower package, contract, table, migration or plane row | Agreed: `freeze_occurrences` is published and worded already |
| A table of its own, not the uses' page; its six reasons | Agreed; each holds in the code |
| Ruling 1, prohibition | Agreed in what it wants; reason and build replaced (6) |
| Ruling 2, the minute always shown, always made again | Agreed: `frozenStandsRun` asks as of the table's own minute. But not of a duty withdrawn (4) |
| Ruling 3, "Who decided" not shown | Agreed: `eventCells` falls back to the office |
| Ruling 4, no class; no project | The class: agreed. The project: overruled (8) |
| Ruling 5, no measure, sample or asking of the assistant | Agreed: src/calculation-measure.ts offers `DECIDED`, an office's decisions, as the endings; a duty's are `STATES`. Its reason "a share of Overdue comes near a word on the office" goes out: `75fk2q` allows such a figure inside the team. It is work left, not ruled out |
| Ruling 6, no count by state | Agreed for now, but only as **owed**: `af60xm` is settled and says that the table tells for how many acts a match is held, and for how many none. No operation answers it short of reading every page. Don't word it as a decision against counts |
| Provision not shown | Agreed |
| "Ties held that day between whom it concerned and the office, or who decided for it" | Agreed: the old words say "between them", and nobody else stands in the row |
| Order: the table's own | Agreed |
| First and last day needed, neither filled in | Agreed: the operation takes no open end |
| W1, W2, W5, W6 | Agreed |
| W3, W7 | Agreed with the words of 1, 2 and `differ` above |
| Section 13, close or split | **Keep `nk11dd1v5` open**, with what is left named: of a duty's acts, what makes two alike, those that ended otherwise, a class, the counts of `af60xm`, and saying what an office's reason was. Its part on uses and on the words of columns is met. The prohibition on the duty's page is being mended in 1418: nothing to raise |

## 4. Words, whole list (edge/words src/words/subject-screens.ts)
As in the paper: `due-date.acts-table`, `-says`, `-days-needed`; `calculation.acts-duty`, `-as-of`, `-outside`, `-none-left-out`, `-again`, `-behind`, `-not-in-force`, `-ended`, `-not-told`, `-ties`.
Changed here: `acts-duty-held-only` (3), `acts-duty-differ` (section 2). New here: `acts-duty-asks` (2), `acts-duty-withdrawn` (4). Gone: `acts-table-withdrawn`. Reworded in place: `acts-overdue` (1).
Used again besides: `screen.power.table-do`, `screen.power.table-project`, `-project-none`, `screen.calculation.projects-unread`. No longer used: `acts-class`.

## 5. The build, in two parts (each a commit that stands alone)
Base: main once 1418 (with the prohibition) and 1399 are in; both change ui/subjects, and 1399 src/ops.ts too.

**Part A, the table's page (about 300 lines).** First, since the form leads to it.
| File | Lines |
|---|---|
| src/acts-duty.ts, new: what it asks (shape of `askActs`), the body, "Make it again" | 125 |
| src/acts-table.ts: `dutyIn` for `isOfDuty`; export `cellIn`, `askNamesOf`, `askStands`, `askRows`, `cellsIn` and `emptyWhy` as needed | 10 |
| src/calculation.ts: `tableOn` (the branch of `uses === null`, its untrue comment goes), `askActsOf` | 12 |
| src/ops.ts: `freezeOccurrences` in the `Pick` of datasets and in the list | 2 |
| edge/words subject-screens.ts: the `calculation.*` words, `acts-overdue` | 40 |
| ui/subjects CLAUDE.md: row of `calculation.ts`, rule 45 | 3 |
| test/duty-acts.test.ts, new: cases A | 100 |

`cellsIn` filtered to what is shown before `askCells`, or `read_norm` is asked for a provision that nobody sees.

**Part B, the form on the duty's page (about 190 lines).**
| File | Lines |
|---|---|
| src/due-acts.ts, new | 85 |
| src/due-date.ts: `isTabling` in the memory, `ALL_SHUT` and the start; `isTabling: false` in the two `remember` wrappers (`sayingWhatMet`, `limitsOn`); `projects` asked while open; placed between `ofDuty` and `reportedOf`, where `within === null` | 20 |
| src/due-met.ts: export `stands`, `changed` | 2 |
| edge/words: three words | 12 |
| CLAUDE.md, row of `due-date.ts`; docs/engineering/slices/port/owed/like-cases-duties.md, part 4: built, and left | 8 |
| test/duty-acts.test.ts: cases B | 65 |

**Packages opened:** ui/subjects, edge/words. **No contract changes**, no dependency, no lock file.

## 6. Cases (the paper's list, cut and mended)
A: (1) order of the page: duty, office, days, minute, left out, acts; `outside` told, no number that is 0. (2) `covered` `no` with an empty state says `acts-duty-not-in-force`, and never "Undetermined"; `overdue` has `acts-overdue`, `acts-duty-asks` once, and never `screen.subject.overdue-asks`. (3) the name of a prohibition: only the head, no `obligations.*` word, no act. (4) a duty withdrawn: `acts-duty-withdrawn`, no act, no `none-left-out`. (5) "Make it again" sends the new minute with the old days, class and project, also where `stands` is `same`, and no `version`, count or old `asOf`. (6) `asksOf` the table: no `read_norm`. `acts-linked-only`, `acts-other-ground`, `measure` and the decider stand nowhere.
B: (7) the form sends `{ obligation, asOf, from, to, classBy: null, focus }`; a day missing, or days turned, sends nothing; changed meanwhile: `met-changed`, not sent. (8) offered for a duty set off by an event; not for one withdrawn, a date, a prohibition, a power, nor on one time's page. (9) one form open at a time, both ways.

Old case, test/subjects.test.ts:4399: its made-up duty's name must say `modality`; with a power's name the page shows the head alone and its assertions stay true. Look at what its `of` gives before the first run, and make its `frozen` whole (`version`, `asOf`).
To run: types of edge/words, then ui/subjects; the new file by `pnpm once`; both suites once at the joint.

## 7. For the folds
- `43wr4h`: as in the paper, and "of a duty that stands and that an event sets off".
- `x6e7zq`: as in the paper, but **strike "a share" from its "Never"**: `9pqt3j` and `75fk2q` let a member take one inside the team, and it is only not built for a duty.
- `af60xm`: unchanged; `ui/subjects` still owes its counts.
- Nothing here is Bob's to decide.
