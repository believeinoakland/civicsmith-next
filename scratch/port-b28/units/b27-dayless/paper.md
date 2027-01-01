# A day that isn't in its paper never reads "Overdue" or "Met late" again (`nfg5my6xm`), and a step's log takes no page that the document lacks (`n7fmftzs7`)

Read at 12f2b20162. Nothing was run. Paths are under `packages/`; AD = `slice/action-dates`.

## 1. The rule
**Once a day the whole record looks at every date that cites a passage, whatever became of the date or of its action, and keeps whether the passage gives the day. A date put on an action while its paper can't be read takes over what the option that started the action keeps of the same passage and day. What the text says now still goes first, and a look that finds the day lifts what was kept.**

Canon: `8ghvb1` (undetermined is an answer), `s9p9w3` (by a day found missing nothing is told overdue, late or in time), `4vgeqc` (a missed date is a question), `8vc2p7`, `xenz0n`, `aqe6nw`, `6vd4ys`, `n8zqgv`; ruling 39 of item 1392 (kept for that date, told to no other).

Why it is enough: every place that says "Overdue" or "Met late" goes through `READS` (`AD/src/stands.ts`) by `readingOf`, or for a plan through `isByUnfound`. Both already honor what is kept (`dayMissing`). Only the keeping is short. So no place that tells is changed.

## 2. The four kinds
| | Where it enters | Who looks today | Who looks then | What is kept |
|---|---|---|---|---|
| 1. Told, or stood undetermined | `lookAt`, `AD/src/consumer.ts:75-91`: waits as long again as it has stood | the consumer, more and more seldom | the consumer, daily | `day_read.missing`, by the date's id |
| 2. Met after its day | `look` and `lookAt` take `clocksOpen` alone | nobody | the same daily look | the same row |
| 3. First put on an action, paper unreadable | `isDayMissing`, `AD/src/write.ts:142-149`, asks only the action's own dates | nobody who can tell | asked once, in the act that states the date | `clock.day_missing` = 1, as today |
| 4. Of an ended action | `goesOn` in `look` and `lookAt` | nobody until it goes on | the same daily look | the same row as 1 |

What is told, once the paper was found to lack the day and then can't be read:
| Place | Now | After, to one who sees the paper | After, to one who doesn't |
|---|---|---|---|
| Action page and lists (`readAction`, `clocks`, `courseOf`) | 1, 3, 4 "Overdue"; 2 "Met late" | 1, 3, 4 "Undetermined", the day marked as not found in the words cited; 2 "Met", so marked | no day, "Undetermined", `withheld`; 2 "Met": field by field what they are told of an event they may not see (`dueSeen`) |
| Item "no reply by" (`passedDates`) | 1 stays; 3 is raised for everybody on the action | none (1 goes, 3 never comes) | none |
| History line `date_passed` | 1 has it; 3 gets one | 1 keeps it, since what was told stays; 3 gets none | not told of it (`isPassingTold`, due is `null`) |
| Deadlines file (`file.ts:167-177`) | an overdue date is left out, and counted nowhere | left out, and counted in `undated` | the same |
| Plan page (check `date_passed`, `dateShown`) | already "undetermined" | the same: plan and action now agree | as today |
| A step's own day (`holdsDay`) | an unfound date holds it | it doesn't, until met: the step tells its own day | the same |

An office that is late by a date that stands is not hidden:
- a plain "it is there" goes first at every read, and now lifts what was kept within a day for kinds 1, 2 and 4 too. Today such a finding can stand for months, or for good;
- a date whose text was never read plainly, or was found to give the day, has nothing kept and reads "Overdue" as before;
- each row is for one date. Another date of the same office, action or paper is not touched.

## 3. Edges
- **Rows from before.** Kinds 1, 2 and 4 are put right at the first daily look that can read the text. Where the text was lost before this lands, nobody kept the finding, and the date stays as it reads until somebody reads the page. Kind 3 rows stated before this are not asked of the plan afterwards (section 6).
- **A file that gives way, or that a scan holds:** the day reader answers `null`, the look writes nothing, and what was kept holds.
- **An expunged paper:** `givenIn` is `null`, so nothing is written. `bundleHeld` already makes its day count as not found.
- **A paper read anew that does give the day:** "Overdue" at the next read; the look writes `missing` 0. A date told before is not told twice (`toldOf` in `passing`). One never told is told once. One met reads "Met late" again, rightly.
- **Waived and taken-back dates are looked at too.** `isDayMissing` takes over from any date of the action, a waived one included, and that is how a date is corrected. If nobody looked at it, its stale "missing" could hide an office that is late.
- **Race.** A look reads and writes with no `await` between. Stating a date asks the plan inside its own transaction, as `registerLawCites` is asked today. A date stated while a look is under way may be passed over until the next day, and it was judged as it was stated.
- **Stopped halfway.** The place is kept with each batch, and a second run writes nothing twice.
- **A copy put back.** `day_read` travels. The place and the time of the last look don't (`exportClass: never`), so a copy looks at once.
- **A closed plan** still answers for kind 3. No round goes to it, so its finding may be old: a day read there after the closing, and lost again before the date was first stated, would be missed until a look can read it.
- **An answer that came and went between two looks** (under a day) is still lost, as item 1392 accepted. See section 6.

## 4. Files and lines
**AD: Port's package by worker.md. Port has to agree to these, or to take them.** Contract 85,676 bytes, about 86,800 after.
| File | What | Lines |
|---|---|---|
| `contract.ts:40-41`, `:345-347` | the rule's words "while it is open" go; "ever more seldom" no longer holds of a date that cites | 5 changed |
| `contract.ts`, after `:1287` | `DaysMissing = (action: ActionId) => readonly ClockBasis[]` and `registerDaysMissing(dates, reader): Outcome<true, SlotFilled>` | +14 |
| `src/bound.ts`, `src/state.ts:64` | the slot, like `registerDayReader` | +9 |
| `src/write.ts:142-149` | `isDayMissing` compares its `keyOf` with the action's own missing dates, then with the slot's answer | +4, 2 changed |
| `src/held.ts` | `clocksCited(state, after, limit)`: `document IS NOT NULL`, by id, at most 50 | +6 |
| `src/consumer.ts:65-115` | `isMovable` loses `document`; `lookAt` adds a wait of one day where any date cites, and answers `now` while a place is kept; `look` takes one batch and keeps the place, or the time once done | +22, -12 |
| `src/consumer.ts:137-157` | `run` reports `endedRows` while a batch is left, else the scheduler holds the consumer (`gcrkad`) | 3 changed |
| `src/tables.ts:50, :180`, `src/state.ts` head, `CLAUDE.md` | comments, and the third slot | 8 |

Every basis with `cites` has its `document` column set (`namedIn`, `src/basis.ts:77`), so the query misses none.

**slice/plans: not one byte of its contract (99,957 of 100,000).** It fills the slot itself as it starts, so `app/plane` changes nothing for it, and the contract's sentence at `:369-370` stays true.
| File | What | Lines |
|---|---|---|
| `src/option-dates.ts` | `daysMissing(state, action)`: the option whose start made the action (the join that `remindedBy` has, `src/consumer.ts:165`), and from `rowsOf(...).option(...)` the bases with `dayMissing` | +14 |
| `src/start.ts:42-59` | one more registration, `slice/action-dates` | +2 |
| `CLAUDE.md:82` | one sentence | 1 |

**slice/steps** (section 8): `contract.ts` about +4 (89,796 bytes, limit far), `src/finds.ts` +6, and `contents` given in `app/plane/src/compose.ts:2046` (content starts at `:1526`, so it is there) and in five test worlds.

`edge/words`: no new code that a page meets. `DaysMissing` carries none, and `SlotFilled` is known.
**All:** src about 75 net, contracts about 20, tests about 190, worlds, comments and the owed page about 45: **about 330.**

## 5. Cases
**Old cases made untrue: none found by reading.** Walked: AD `day-anew.cases.ts:18-60` (the met date is now looked at; the live `true` decided already), `:62-88`, `day-later`, `day-gone.cases.ts:78-112` (a gone paper: nothing is written), `day-unfound.cases.ts:74-98`, `told.cases.ts:119-126` (by an event, no passage, so the old rhythm); plans `day-later`, `day-gone.cases.ts:62-70`. Neither package has a case that counts wakes. `slice/steps` `finds.cases.ts:190-202` and `places.cases.ts:17-33`: paragraph 0 and the whole document are within; the others are refused by form, before the new question, with the same codes.

**New, in a file of their own in each package:**
1. AD `day-kept`: a date told as overdue two months ago; the text lacks the day for one look and then can't be read: "Undetermined", no item, the old history line stays, nobody is told anew.
2. The same of one met after its day: "Met", marked; the text gives the day for one look: "Met late".
3. The same of a date of an action that ended, read where the action is named.
4. Beside each of these, a date by a paper never read stays "Overdue" or "Met late", and its item stays.
5. A waived date whose text gives the day for one look: stated again while unread, it reads "Overdue".
6. Who can't see the paper reads 1 and 2 the same before and after the text is lost.
7. 51 cited dates: all are looked at, and the next look is a day later.
8. plans `day-taken`: option found missing, paper unreadable, started, date stated: "Undetermined", nobody told; another day of the same passage is "Overdue"; an action not started from the option is "Overdue" too.
9. steps, in `places.cases.ts`: paragraph 999 of a text read is refused as subject and as result; of a document not read yet it is taken.

To run: the new files, then the suites of AD, plans and steps, then `app/plane` and the four packages whose worlds start steps.

## 6. Left out on purpose
- **The feed of readings.** The paper of item 1392 says that no feed of readings reaches these packages. One could: `readingsAfter` (`intake/text/contract.ts:1202`) tells each reading that ended, and its contract says that every package but one follows it. By it a date would be looked at as soon as its paper is read, and the gap of a day would shrink to the consumer's next turn. Not taken: it needs `text` in `ActionDatesStart`, `compose.ts` and six test worlds, about 60 lines more, and it can't replace the daily look, since a file let go by a scan is no reading. **It is the next step if a day is too long.**
- **Asking the plan again at each look**, for kind 3 rows from before. A date whose text was found to give the day keeps no row, so an old "missing" of the plan could then hide an office that is late.
- **Keeping that a passage does give the day** for every date: a row for each date, and no kind above needs it.
- **The other way round** (an option written after the action's date was found missing) and **an action that follows another**: neither is in the notice. Ruling 39 stands against a wider hand-over.
- **A date that goes by an event** whose paper is read later: `substrate/time` keeps what was found as the day was entered. Another package, another rule.
- **The comments of `nc53f0kxn`, `nwvsrkcmr`, `ng2fvq4dh`** (`5qbxm3`, a litigation hold and what is removed): comments alone. Each place that cites `5qbxm3` is read against the entry as it stands on the day of building, and the notices close with it. No behavior here bears on them.

## 7. Rulings
1. **Every date that cites a passage is looked at once a day, also once told, met, waived or of an ended action.** *Tradeoff:* a team with one such date has a wake a day for as long as it keeps the action, and each such passage is read once a day, 50 to a firing.
2. **The daily look stays, and the feed of readings isn't followed.** *Tradeoff:* what was read and lost again within a day isn't kept.
3. **A date takes over what the option that its action was started from keeps, and no other option's.** Plan and action are of one project, which neither changes, so it tells nobody of a hidden project. *Tradeoff:* the same passage on another plan is found anew.
4. **It is asked as the date is stated, and never after.** *Tradeoff:* a kind 3 date stated before this stays as it is until its text is read or it is stated again.
5. **A closed plan answers too.** *Tradeoff:* its finding may be older than the text's last reading; the other way, offices would be called late by a day that the plan shows as not found.
6. **What was told stays in the history, once, and is taken back nowhere.** The item goes. *Tradeoff:* the line "the date passed" stands beside "Undetermined".
7. **A look's place is held to the document as it is recorded, and never again.** *Tradeoff:* looks recorded before keep their places, as does one whose document is read anew later.

Owed page: "Must act" `slice/plans` -> fills the slot, in the same pull request; `StepsStart` -> `contents`, in the same pull request. For the canon, `s9p9w3`: after "at a daily look since" add "(at each date that cites a passage, whatever became of it)", and "a date first put on an action takes over what the option that the action was started from keeps of the same passage and day".

## 8. `n7fmftzs7`
`passageOf` (`slice/steps/src/finds.ts:80`) asks for a form and for sight. It then asks `placeBounds(contents, document, extent)` of `slice/content`, the function by which AD refuses a date's place (`citesOutside`, `AD/src/basis.ts:118`), and refuses where that says outside. `null` (not read yet, never captured) is taken, and so are the names of a document that `nameOutside` can't judge (item 1385, 5).
- Not `placeInDocument`: it refuses a document out of use too, and a look at a paper that a scan holds is still a look.
- Both callers go through it, so the codes stay: `subject_refused` and `result_unknown`. Each one's comment gains "or a place that its document doesn't have". The figure isn't told, since these codes carry no detail; adding one would change the contract for no page that sends it today (no package outside `slice/steps` calls `recordStepLook`).
- `StepsStart` gains `contents: Contents`. Steps depends on `slice/content` already, so no package.json and no lockfile changes. Worlds: `slice/steps/test/workers/world.ts:940`, `aspirations/test/workers/world.ts:59`, `understanding/test/workers/world.ts:54`, `project-stances/test/workers/reevaluating.ts:94` (each has `contentsOf(w)`, steps its own `contents`), `reevaluation/test/workers/world.ts:93` (not seen to hold `contents` by that name; the builder looks where `both` comes from).
- Who can't see the document is refused before the question, by the same code, so the answer tells nothing of its length.
