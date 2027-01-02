# A calculation told as stale after its reader may no longer be told so (n3d4cwks4)

Read on 31 December 2026 in /home/user/read-joint-40 (10b83cbe1b); nothing was run. Of the files the change touches, analysis's four sources and both contracts are the same there as on origin/main; `obligations/src/transitions.ts` differs. Paths are under packages/substrate/ unless they begin otherwise; `calc` is analysis/src/calculations.ts.
Words: Ann is in project A, Bea in B, Carl in both, Bo in none. L1, L2, L3 are letters. A **mark** is a row of `staled` whose `supersession` begins `judged:` (figures, or whether the target's norm stands, read otherwise than as the calculation was made).

**The rule chosen.** A mark says since when, and to whom. Whether it still stands for a member is asked of that member's own reading at the moment of telling. The scheduler, which judges duties for everybody at once, has the marks themselves asked again just before it judges. The first half settles cases 1 and 2 and the page in case 3; the second half settles the false "Overdue".

## 1. By the code

**How a mark comes to be.** `stalenessConsumer` (calc:986, phase 40) goes through every calculation once an hour, at most 100 readings of figures a firing. `figuresMarked` (analysis/src/read-apart.ts:156) reads each for every reading that limited papers make (four projects at most) by `readOtherwise` (otherwise.ts:42), and makes one mark for each that reads otherwise and that no standing mark concerns.
**What it names** (`Concerned`, read-apart.ts:19): `among` the projects told apart, `set` those its reader is in, `joint`, and `papers`, those by which this reading differs and the calculation's own didn't (judged.ts:142, otherwise.ts:28). A paper that only shows an event or a line which a payment `concerns` is not among them.
**When it ends.** For one who can't see a named paper, at once (`isConcerned`, read-apart.ts:29). Otherwise only as the next pass writes `lapsed`. Between passes nothing asks how the figures read now. The one exception is a mark of before `reading` was kept, which `causeSeen` asks at each read already (calc:950): so the rule chosen has a precedent here.
**Readers of a mark:**

| Reader | Where | What comes of it |
|---|---|---|
| `stalingSeen`, `statusSeen` | calc:1196, 1214 | status in every read and list (147), `gradeFactsOf` (797), search (find.ts:225, 253), an export refused (715), `movedFor` (1102) and so `calculationForCase` |
| `staleSince` | calc:827 | slice/question-reading/src/now.ts:453 (the day a leg went stale); slice/case-checks/src/late.ts:79 (told of a published case). Both read from the start; nobody keeps a position |
| `occurrenceEvidence`: `current`, `meets` | calc:887-892 | what a duty comes to on a member's page (obligations/src/occurrences.ts:635 `countedOf`) |
| `MeasuredEvidence.stalings` | calc:894, 1161 | obligations/src/transitions.ts:279 (each recorded change, by the scheduler's whole call); whom.ts:68 (who is told a recorded change: by whom the mark concerns, whether it stands or not) |
| `markedStale` | calc:839 | slice/reevaluation/src/calculations.ts:63, closed.ts:232: every instant marked, lifted ones too |
| `standingMark` | mark.ts:19 | whether a check is void; whoever may see it |

**Case 1, an unnamed paper is limited.** Bo, and whoever joins the calculation's project meanwhile, reads "stale" and since when, by `stalingSeen`, until the next pass: an hour at most. Their export is refused as stale, and their page has a duty met by it as not met by it.
*Longer than the notice says:* the lapsed mark still "concerns" them, so `markedStale` goes on naming its instant, and a duty's "Overdue" recorded by it stays readable to them. No paper, project or person is told by either.
**Case 2, L1 marks, L2 undoes, L3 brings back within the hour, then L3 is limited.** As case 1, by the same step. After the pass nothing false is left: the mark names L1, which Bo sees.
**Case 3, L2, which Bea sees, has just undone it.** L1 is open and L2 may be of project B alone. Bea's page says stale until the next pass. Obligations' own pass (phase 41, hourly from its last end, or at once after an act on a duty) has a clock of its own, so it can fall between. `entriesOf` (transitions.ts:268) then takes the evidence from Bea's reading, and if the due date has passed, "Overdue" is recorded and noticed. The next passes record that it was met. The notice stays in Bea's list for good.

## 2. The mend

**A. Asked at the telling (cases 1, 2, and the page in 3).** In analysis alone:
- A new `otherwiseNow(ctx, marked calculation)`: `null`, `"figures"` or `"limit"`, by `readOtherwise` for that very call. For a mark that a calculation took over from an input, it is asked of the input (the calculation of the staling that `by` names).
- `stalingSeen`: a standing mark counts as standing for the call only if it concerns the call and this isn't `null`. Concern is asked first, being cheap. `isLimitAlone` goes by the same answer, so a page doesn't call a duty unmet when only its rule is now in doubt.
- In the run since which it is stale (calc:1207), a mark that stands but is undone counts as lapsed at this moment: `(one.lapsed ?? Infinity) >= since`. Else one who is stale by a second cause would be told anew.
- The scheduler's whole call (`isWhole`) goes on by the marks: it speaks for all readings at once, and its `current` and its `stalings` must say one thing.
- `stalings` and `markedStale` are left alone. Whom a mark concerns is settled as it is made (item 1280), and what obligations told hangs on it.

**B. Asked again before a duty is judged (the false notice in 3).** One mark may be undone for Carl and not for Ann, so no single "stands" answers the scheduler truly: the marks must be made anew, which a read may not do.
- `registerOccurrenceEvidence` takes an optional fourth argument, `again: (ctx, calculation) => void`.
- In `readBy` (transitions.ts), once an occurrence is derived and evidence of it carries a staling that stands, `again` is called for that calculation, once in each `recordPart`, and the occurrence is derived anew. It stands outside every transaction, and nothing is awaited from there to the recording: no letter comes between.
- Analysis fills it with what the hourly pass does of one calculation, taken out of `run` as a function (`markedAnew`), over the inputs beneath it first, those with a standing cause alone. It writes marks and lapses in one transaction and leaves the pass's cursor alone. A table's supersession that stands no more is lifted by it too, at no more cost.

**Held against the notice's own.**
| Case | The notice | Here | Why |
|---|---|---|---|
| 1 | Keep which events and lines the maker saw; name their papers | A | That needs a new held list, about 120 lines, and says nothing of any calculation already made. A holds for all. What it alone would give is decision 3 |
| 2 | Name papers anew at each pass, and have the limiting of a document ask for marks | A | Naming anew takes a mark from one who was told truly by L1. The hook would reach from the record up into analysis at every limiting |
| 3 | Ask as a duty is judged, for that reading | B for the record, A for the page | The same thought. Asked by reading alone it has no name for a mark not made yet, by which a change is told later |

**Cost of A.** One judgment of the figures (as `calculationForCase` makes) for each calculation with a mark that stands and concerns the reader. None for any other calculation, and never one for each reading.
- *A list:* at most one for each row, 500 at most. Each row's facts are read already (`gradeSeen`, `figuresRemoved`, calc:140-145): about twice the work for a stale row.
- *A search by status:* one for each marked calculation gone through, 1,000 at most (`LOOK_MAX`).
- *`staleSince`:* one for each marked calculation met, kept for that call. `staleAt` (now.ts:450) reads the whole feed for each leg, so K marked calculations and L legs would cost K × L. **So `staleSince` takes an optional fifth argument, one calculation,** which `staleAt` passes: L in all, and cheaper than today. late.ts reads the feed once for each published case: K, left as it is (Port's package).
- *`overdueNoticed`:* it asks the evidence again for each key of a change that was told apart by a calculation (whom.ts:66): one judgment each while that mark stands. Few rows are of this kind.
- *No memory across calls,* and none by the call's context: a context can outlive a write. A shortcut by the record's own changes was weighed and dropped: two payments said to be one is no change of a document.
**Cost of B.** Nothing for a duty without evidence, or whose evidence has no standing cause. Else, each time duties are judged, one calculation marked anew: 1 to 17 readings, what the pass spends on it each hour already. It counts toward `PART` (200) as one derivation more.

## 3. Who sees what

"The hour" is from the change to the next pass. Case 3 is of a duty whose due date passes in it.

| Who | Today, in the hour | With A and B, in the hour | After the pass, both ways |
|---|---|---|---|
| **1. The maker,** who still sees the unnamed paper | stale, since the mark | the same | the same |
| One who sees the paper | stale | stale | stale, one run |
| Bo, who lost it | stale, and since when | not stale, nothing in the feed | not stale |
| One who joined later, not seeing it | stale, and since when | not stale | not stale |
| **2. Whoever sees L1, L2, L3** | stale since L1's mark | the same | the same |
| Bo, who lost L3 | stale | not stale | not stale |
| One who joined later, seeing L1 and L2 | stale | not stale | not stale |
| **3. Bea, who sees L2** | stale; the duty comes overdue, noticed | not stale; met, nothing noticed | not stale, met; today the notice stays in Bea's list |
| Ann and Bo, for whom L2 is hidden | stale; overdue | the same, rightly | the same |
| One who joined B later, seeing L2 | as Bea | as Bea | as Bea |

- **What a duty reads:** by a member's call `current` is true again at once. The scheduler has marks made at that moment.
- **What is kept in a list:** nothing false is recorded any more. What was recorded before this is built stays: a recorded change is never rewritten (`ar2gpe`).
- **One already told truly** ("stale since the 5th", "Overdue") keeps the notice of the duty. The calculation is no longer called stale once it isn't. If a letter brings it back after a pass, they are told anew, as now.
- **One for whom it becomes stale** is still told by the next pass, up to an hour late. That is silence, not a thing told wrongly, and it isn't in the notice.

## 4. Beneath and beside

- **Tables, migrations:** none. **Old calculations:** settled too, since nothing need have been kept. One made before figures were judged has marks only by its target's norm. **Old marks** without `reading` are asked already; their branch falls together with the new one.
- **Races.** A read is one synchronous stretch. B runs in the scheduler's one firing, as the hourly pass does; that pass awaits nothing within its run, so the two never interleave. After a purge, while an event's days are worked out again, a calculation may for that moment read as not stale: the pass does the same today.
- **Undone and brought back within one hour:** whoever reads the feed in between, *and goes on from that position*, isn't told of it later, though the label says stale. No caller keeps a position (part 1). The contract says it.
- **A stop midway.** B commits its marks first. The part of the pass that follows is run again and finds them made. Repeated, it writes nothing.
- **`standingMark`** may move up to an hour sooner, by B. It would move then anyway, so no check is found void that wasn't to be.
- **analysis/contract.ts, 99,919 of 100,000 bytes.** The end of the comment on `staleSince` (lines 1160-1164, some 560 bytes) is untrue after this and is replaced by some 250. The fifth argument and the new export `staleAgain` with its comment take some 330. About 20 over what goes: it fits in the 81 left, barely. Write the comment first and count.
- **obligations/contract.ts, 99,935 bytes, Port's.** The argument and one sentence, some 180 bytes: some 120 must go from the same comment ("obligations imports not analysis", and what `MeasuredEvidence.meets` says already). **To agree with Port before it is built:** that argument, and about 15 lines in transitions.ts.
- **obligation-forms/contract.ts** (56,012 bytes): one clause at `stalings`, that they are as last marked.

| Package | Whose | Source lines, guessed |
|---|---|---|
| substrate/analysis | ours once joint 40 is on main | +85 −45, contract ±10, CLAUDE.md lines 36 and 42 |
| substrate/obligations | Port's to agree with | +22, contract ±4 |
| substrate/obligation-forms | shared | a comment |
| slice/question-reading | ours | +2 −4 (`staleAt`) |
| app/plane | shared | +1 (the argument, compose.ts:3046) |
| tests | | +150 |

## 5. Cases

**Old cases made untrue: none found.** Searched: every use of `staleSince`, `stalings` and `markedStale` under analysis/test, and those that say "before the pass". stale-for.cases.ts:275 and 288 ask before a pass, but of one who *comes* to read otherwise. The case at 379 limits a named paper. The one at 642 waits for a pass after each letter. fence.cases.ts:226 and limits.cases.ts:217 go by the scheduler's call after a pass. In obligations, seen.cases.ts and doubted.cases.ts give evidence of their own and no fourth argument, so nothing is asked again there.
**Untrue words:** analysis/contract.ts:1160-1164 and 1196; analysis/CLAUDE.md:42 ("Status and feed both go by the stalings as marked ... never by the dates as they stand at the read"), which holds for tables alone from then on.

**New cases,** in a small file of their own (`analysis/test/workers/stale-now.cases.ts`):
1. Two payments, told apart by an event that one open paper shows: stale to all; the paper is limited to A; before any pass Bo's status, feed and evidence are as when made, Ann's are as they were; a pass changes neither.
2. L1, pass, L2, L3, L3 limited, no pass: Bo not stale, Ann stale since L1's mark; and one who joins the project meanwhile as Bo.
3. The duty of stale-for.cases.ts:642: stale by L1 before it is due, L2, of project B, undoes it for Bea and Carl, the due date passes, and obligations' pass runs without the hourly one: Ann and Bo overdue, Bea and Carl nothing; and nothing recorded by the next pass for either.
4. A calculation upon the marked one: undone, neither is stale to Bo; and B lifts both.
5. A mark undone beside a table's supersession that stands: Bo is told of it once, not again as the mark is undone, nor by the pass.
6. `staleSince` of one calculation answers that one's line alone (within case 1).
In obligations, one: the fourth argument is called for evidence with a staling that stands, before anything is recorded, and for no other.

## 6. Decisions

1. **That a calculation is stale is told to a member only while it reads otherwise to them as it is told.** *Tradeoff:* each calculation marked stale is judged again at each read, about twice the work for that row; one that isn't marked costs nothing.
2. **Before a duty is judged, the stale marks of what met it are asked again.** *Tradeoff:* some 60 lines in two packages against a rare hour. Worth it: the page mends itself, but a false "Overdue" about an office stays in a member's list for good, and `6t0dsw` says that members "are told nothing false".
3. **The papers of events and lines are not kept with a calculation.** So where such a paper is limited later, that the calculation was once marked stale, and the instant, stays readable in a question's history (`markedStale`), and a duty's "Overdue" of that time stays, to whoever was told and to one who joined later. The contract says so. *Tradeoff:* one who joined later can learn that something, unnamed, once made it so. To take that away costs the notice's own mend for 1, for new calculations alone.
4. **Whom a mark concerns stays settled as it is made** (item 1280). Only whether it stands is asked. *Tradeoff:* none new.
5. **The scheduler goes by marks, and a member by their own reading.** *Tradeoff:* a slice that asks with the whole record's sight may read "stale" for up to an hour more. It tells nobody by that alone.
6. **A table's supersession is not asked at the read.** Whether its declarations may be seen is asked at once today; only a corrected date waits for the pass, and that hides nothing. *Tradeoff:* "stale" for up to an hour after a date is corrected; a duty is spared it by B.
7. **`staleSince` can be asked of one calculation.** *Tradeoff:* one argument more; without it decision 1 would make a question with many calculations slow.

The notice closes with 1, 2 and 3. If only one half is built, A is the one that keeps `8vc2p7`. Then this is told of the rest: within one hour a duty can still come overdue to somebody by what was just undone, and the notice stays.
