# Blind reading of paper.md (`nfg5my6xm`, `n7fmftzs7`), at 12f2b20162
**READY TO BUILD with the changes below. One weighs (1).** Nothing was run, no code changed. This governs over paper.md; arch-answers.md governs over both. Paths are under `packages/`; AD = `slice/action-dates`. What isn't named here stands as the paper has it.

## A. Arch's condition: nothing that leaves the team says "overdue" or "met late" by what the daily look kept. HOLDS; nothing is added to the unit
Why, in one place: `isUnfound` (`AD/src/stands.ts:49-57`) asks the passage first, at every read (`givenIn`, `:39-44`), and turns to what is kept only where the answer is `null`. What is kept can only make a day count as missing, so it only ever takes "Overdue" or "Met late" away; it never gives one. `Eyes` (`#once` and `unfound`, `AD/src/eyes.ts:99`) remembers an answer for one call alone, and `State.once` of filings (`slice/filings/src/state.ts:44-53`) for one moment. Where the text can't be read and nothing was kept, a date goes by the day a member entered. That is no kept answer.

| Leaves the team | Lines | What it says, and when it asks |
|---|---|---|
| A letter or filing, its text | `slice/filings/src/blanks.ts:346-373` | `courseOf` at that moment. Prints "words: day", never "overdue"; a day found missing prints as undetermined |
| Its face, "answer by" | `slice/filings/src/lines.ts:35-61`, `outgoing.ts:168-176` | `clockOf` at that moment, only of a date that is `pending` and not unfound |
| What an approved text rests on | `slice/filings/src/basis.ts:30-39, 80, 113-121` | asked anew; "overdue" is folded into "pending", and a day found missing since moves the basis |
| A case: open requests shown at signing | `AD/src/readers.ts:34-77` (`openRequestsFor`) | `readingOf`, then `clockHeld`, at that moment; a day found missing is `DAY_UNTOLD`. Says no lateness |
| A case: our outward acts | `AD/src/outward.ts` (see `:280`), `slice/escalation/src/outward.ts:49-56, 79-113` | say what we did, and nothing of how a date stands |
| A case or a letter: a duty's act | `slice/case-checks/src/cited.ts:302-330`, `slice/filings/src/worked-out.ts:78-118` | of `substrate/obligations`, not of this look. They give days, never "overdue" or "met late", and no day that was found missing. That finding is kept as the duty is entered (`due_in_text`) and not asked anew: another rule, outside this unit |
| A docket entry | `slice/docket*` | no dependency on AD and no such word |
| A counsel packet | `slice/counsel-packets/contract.ts:154` | takes one type of AD and reads no date |
| A published page | `slice/publication`, `slice/public-read` | no date of an action |
| The deadlines file (a member may pass it on) | `AD/src/file.ts:167-177`, `:116` | `inOrder` and `clockHeld` at that moment; an overdue date is left out |

Inside the team, by the same `courseOf`/`clockOf`, so right without a change, and **missing from the paper's table**: `slice/escalation` (`edges.ts:87, 106`, `courses.ts:55`, `attached.ts:112-116`: no silence and no passed date is counted, the edge then lacks "date_uncertain"), `slice/plan-replies/src/timeline.ts:107-122`, the calendar's live deadlines (`AD/src/readers.ts:114-128`), `replied` (`AD/src/replied.ts:44-45`), and the assistant's `clocks` and `readAction`. A stage moved on before, by a date read as overdue then, stays moved: it is history.

## B. What must change
**1. WEIGHS. An old finding of the plan must not overrule the action's own.** Paper section 4 (`AD/src/write.ts:142-149`) takes `missing` from the action's dates *or* from the option. A closed plan is never looked at again (`slice/plans/src/consumer.ts:183`, `a.did <> 'closed'`). So: the plan closes with "missing"; the page is read and gives the day; the action's own date reads "Overdue", rightly, and keeps no row for it; the page is lost again; the member states the date anew, and it takes over the closed plan's "missing". An office that is late is hidden. Instead: **the option is asked only where the action has no date of that passage and day.** That is the notice's own case, "put on an action for the first time":
```ts
const same = clocksOf(state, action).filter((one) => keyOf(one.basis) === keyOf(basis));
if (same.length > 0) return same.some((one) => one.dayMissing);
return state.missing?.(action as ActionId).some((one) => keyOf(one) === keyOf(basis)) ?? false;
```
A date on the action and one of an open plan both learn at their own daily look, so nothing is lost. The slot is asked only when `given` is `null`. Consequence, which Arch has accepted: a kind 3 date from before the landing isn't mended by stating it again either, only by a look that can read the text. Paper's ruling 4 loses "or it is stated again".

**2. While a look is half done, `due` says so before it works anything out** (`AD/src/consumer.ts:120-126`). The paper lets `lookAt` answer `now`; but `due` works out `passing(state)` first, over every open date, and wake and due are each asked at each firing. Put it beside the profile: `if (isToNote(state) || state.kept(LOOKING) !== null) return now;`.

**3. `look`, so that it can be followed alone.** `AD/src/held.ts`: `clocksCited(state, after, limit)`: `SELECT * FROM CLOCK WHERE document IS NOT NULL AND clock > after ORDER BY clock LIMIT limit`. `AD/src/consumer.ts`:
- `isMovable` loses `document !== null`. Only a basis with `cites` has one (`AD/src/basis.ts:77-79`, confirmed), and a rule's date stays movable by its basis.
- `lookAt`: `waits` begins with `DAY` where `clocksCited(state, "", 1)` has one. The rest keeps its rhythm.
- `look(state, now): boolean`: a batch of `BATCH` after `kept(LOOKING) ?? ""`; the filter is `givenIn(state, date.basis) === date.dayMissing`, without `goesOn`. One transaction writes the rows and, where the batch was full, `LOOKING` = its last id; else it deletes `LOOKING` (AD has `keep` and no `forget`: one DELETE by `runIn`) and keeps `LOOKED` = now. It answers whether it was full.
- `run`: looks where `kept(LOOKING) !== null || lookAt(...) === now`; `endedRows` is also true where `look` answered true (`kernel/scheduler/src/firing.ts:37`: otherwise the consumer is held). The passed dates are told in the same run, after the look, as now.
- With no cited date the first batch is empty and `LOOKED` is still kept, which the other dates' rhythm needs.

**4. Three worlds, not five.** `tools/world-stances/src/reevaluating.ts:33-60` already gives `contents`, and `slice/project-stances` and `slice/reevaluation` spread it (`...gives`, `...both`). A line is needed only in `slice/steps/test/workers/world.ts`, `slice/aspirations/test/workers/world.ts:59` and `slice/understanding/test/workers/world.ts:54`, and in `app/plane/src/compose.ts:2046`.

**5. Words.** `AD/CLAUDE.md:54` also says "a look since" and "looks each day at the most at one whose day was found missing": put right. `AD/contract.ts:40-41` and `:345-347` as the paper says; the latter must also say what it costs: a wake a day for a team with any date that cites a passage, each passage read once a day, 50 to a firing (`aqe6nw`).

**6. Fewer cases** (Bob, rule 7). AD `day-kept`, three: (a) told long ago, met after its day and of an ended action, together, each beside a date whose paper was never read, with one member who can't see the paper: paper's 1 to 4 and 6; (b) the waived date stated again: 5; (c) 51 dates: 7. Plans `day-taken`, one, as the paper's 8, plus finding 1: the action's own date was found to give the day, the plan closed with "missing", stated again unread: "Overdue". Steps, one, as the paper's 9. In (c) it is enough that the first and the last by id are found missing.

## C. Looked for and found sound
- **An office that is late and hidden:** besides 1, none. A plain "it is there" goes first at every read, and one found by a machine's reading lifts too: `givesDay` answers `true` before it asks `isWhole` (`app/plane/src/in-text.ts`).
- **A wrong "not there".** A day in words, a month's name, "within 30 days", another language or a machine's reading give `null` and never `false`, so none is kept for those. What remains: a page typed out wrongly is found to lack the day, and then read anew in a form that no matcher takes. That is `null`, so "missing" stays, now for every kind. It is put right by typing the page rightly, or by stating the date anew by another place of the paper, whose key is another. **Say this in the description as a tradeoff.** No code.
- **Hidden papers (`8vc2p7`).** `dueSeen` (`AD/src/stands.ts:64-69`) answers as of an event withheld, in every field. The option is of the action's own project (`slice/plans/src/starting.ts:184`, `project: rows.project`; nothing updates either), and whoever states the date has passed that project's gate and may see the passage cited (`judgeBasis`). The slot tells nobody else.
- **The keys agree.** An option's basis comes back from `judgeClockBasis` (`slice/plans/src/options.ts:67-69`), so its place has passed the same `citesRead` as a date's.
- **Starting.** An option's start puts no date on the clock (`starting.ts:166-196`), so no date is stated before `started` is written. Plans starts after AD, in one go; nothing starts it twice on one AD.
- **Cost.** Bounded to 50 a firing and it starves nobody, since what is due is told in each run. The number of cited dates only grows, as ended actions are in it; Arch accepts it.
- **Waived and taken-back dates looked at too:** needed, since a date stated again goes by them.
- **Races, a restart midway, a copy put back, rows from before:** as the paper has them. `LOOKING` is in `KEPT`, which isn't exported.

## D. `n7fmftzs7`
Agreed: `placeBounds`, asked in `passageOf` (`slice/steps/src/finds.ts:80-87`) after sight and after `fits`; refused only where it answers and `ok` is false. `null`, and a thing that is no document, pass. Confirmed: no package outside `slice/steps` calls `recordStepLook`; `slice/content` is already a dependency (`package.json:34`); content starts at `compose.ts:1526`, before steps.

## E. The rulings
| Paper's | |
|---|---|
| 1 every cited date daily | Agreed |
| 2 daily look, no feed | Agreed, and Arch's: the gap of under a day stands in the description as a tradeoff |
| 3 the option of its own action alone | Agreed, with "where the action has no date of that passage and day" |
| 4 asked as stated, never after | Agreed, less "or it is stated again" (1) |
| 5 a closed plan answers | Agreed **only** with 1; without it, overruled |
| 6 what was told stays | Agreed |
| 7 a look's place judged once | Agreed |

**Smaller and as true?** Keeping the finding in the plan alone, or sending it by the feed of dates, needs a write function into AD: more, not less. No batch would be 10 lines less, but the dates only grow. So this size stands, less the cases and two worlds.

## F. Port's files, apart
`slice/action-dates` whole: `contract.ts`, `src/{bound,state,write,held,consumer,tables}.ts`, `CLAUDE.md`, and the tests. Port #46 has given them to this unit, src and contract (arch-answers.md). Ours: `slice/plans`, `slice/steps`, the two worlds, `app/plane`.

**Lines expected:** src about 75, contracts 20, tests 140, the rest 35: **about 270.** The notices of `5qbxm3` change no behavior, as the paper says (by their text; the citing places were not read one by one).
