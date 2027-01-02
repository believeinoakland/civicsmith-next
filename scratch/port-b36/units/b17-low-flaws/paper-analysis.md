# Since when a calculation is stale, told to each by how they read its figures (nxec5g4wx)

On paper only, 30 December 2026, by reading `claude/sm-b17-low-flaws` (218305d88), which holds harvest map item 1265. Nothing was run. Paths without a package are in `packages/substrate/analysis/src/`. Canon: r2pxqg, m3nb22, 8vc2p7, 6t0dsw, p80hn5, ar2gpe, 0f45ks, rw0sg1.

Words: Ann is in project A, Carl in A and B, Bo in none. **Figures read otherwise**: of a calculation's figures another would count now, or be left out, or stand otherwise, or a choice is waited for (`judgedOtherwise`, `judged.ts:114`). A **mark** is a row of `staled` (`tables.ts:91-110`).

## 1. The cause

- The hourly pass reads each calculation with every project in sight (`stalenessConsumer`, `calculations.ts:930`). A mark for a superseding table carries that supersession's own id. That figures read otherwise is marked under one name, `judged:` and the calculation's id (`JUDGED`, `:911`; `inputCauses`, `:1021`).
- Whom such a mark concerns isn't kept. It is asked at each read, by reading the figures anew with the call's sight (`causeSeen`, `:915-919`).
- So a mark made on the 5th by a letter of A is answered to Bo once an open letter makes *him* read otherwise, with the 5th as its day (`stalingSeen`, `:1099`; `staleSinceRun`, `:806`). While the first stands, no second is made (`marked.has`, `:964`), so whoever read the feed on from a later position is never told.
- And once nothing reads otherwise any more, `causeSeen` is false for all: those who were told by the mark lose it, and `obligations`, which knows readers by it (`MeasuredEvidence.stalings`; `measuredIn`, `obligations/src/whom.ts:61-70`), sends them to another list.

One name stands for two things that change apart: what the figures come to now, and who came to read them so.

## 2. The rule

> **That figures read otherwise is marked for a reading: the projects that a reader is in, of those that a paper bearing on these figures is limited to. The pass reads the figures once for each reading, and marks each that reads otherwise and has no mark. A mark concerns, for good, whoever has its reading. Whether it still stands is another question, and changes nothing of whom it concerns.**

These are item 1265's readings (`readingsBy`, `Told`), asked of figures instead of a duty. A supersession's mark stays as it is: it names a thing that is seen or not, for good.

## 3. Why not a mark for each paper or act, as the notice proposes

It was my first thought too. It fails for four reasons.

1. **Nothing says which paper it was.** The judgment weighs all that is held of a figure at once: which facts are states of one figure, in the order of their papers' dates; what each source says of how settled it is; whether an adjusted amount counts; what a member said to be one payment or two; what each table is of (`moneyCounted`, `states.ts:96-277`; `judgeFigures`, `judged.ts:42`). It answers what counts, not why. To name the cause, each of these ways would have to be told by hand, and each way added later. That is the row of patches that this is to end.
2. **Two things may do it only together:** a later figure, and a word that says it is final.
3. **A thing may undo it for some.** An open letter corrects the amount; a letter of A says that the first figure stands. Bo reads otherwise, Ann doesn't. A mark by the open letter would concern Ann, who sees that letter.
4. **An act may have no paper:** a fact withdrawn, a choice said.

A reading needs none of this. The judge is asked as a reader asks it, and answers for that reader.

## 4. Which projects make readings

`limitsOfFigures(state, whole, row)`, new: whom each paper is limited to (`limitedTo` of `substrate/time`) that **may** tell somebody something of the figures. It is wider than what one answer turned on, since a paper that decides nothing beside another may decide for whoever doesn't see that other. Read with the whole sight, for a calculation with something judged (`judgedHeld`):

- **of money facts:** each fact of the inputs; what these adjust, at any depth; every state of their figures, `others`, and each fact that an act in `said` names (`statesOf`, `StatesHeld`). Of each: its source (`sourceOf`), its attestations, and every standing said of it with a passage (`standingsPlaced`, which answers all of them);
- **of tables among states of the same:** the paper of every declaration of any table of the same vintage, and of every standing said of each. `datasets` answers today only what holds for a call, so this needs **one new read there**: `papersOfTable(datasets, table): readonly DocumentId[]`, internal, by no sight;
- **of cited figures:** nothing. They don't change.

The projects, and the readings they make, are `setsOf`'s of `obligations/src/whom.ts:131`: every choice of the first four, and all. It is some ten lines and pure. It moves to `substrate/obligation-forms`, with `APART_MAX`; `analysis` stands above that package and `obligations`, and gets one link more in its `package.json`. Projects that a standing mark names come first, so that a reading keeps its place.

A paper forgotten in this list does no harm but one: whoever sees it alone goes by the reading without it, and so is told too late or not at all. It never tells anybody a hidden thing.

## 5. The mark

`staled.supersession` keeps `judged:` and **the id of the staling itself** (`STALING_ID`). Whom it concerns stands in a new column `reading` (JSON, `null` in every other row): `{ among, set, joint, papers }`. `among` are the projects told apart as it was made, `set` those of them that its reader is in, and `joint` each limit of a paper to several, as in `Told`. `papers` are the limited and open papers of `limitsOfFigures` that weren't among those behind the calculation as it was made (part 8, 1).

**Whom it concerns** (`causeSeen` for `judged:`): a call that is, of `among`, in exactly `set`, and sees each of `papers`. With `sight.projects` `"all"` it is in all of them. No figure is read for it: a read costs less than now.

Another calculation that takes this one as an input takes over its marks by their names, as now (`inputCauses`, `:1018-1019`). The name leads to the row that says whom it concerns.

### The pass, for one calculation

1. `P` = the projects of its standing marks of this kind, then those of `limitsOfFigures`. The readings `R` of `P`, each with its sight.
2. For each `R`: the first input that it reads otherwise, or none (`judgedOtherwise`, as it is). Readings that come to one answer aren't put together: each has a row of its own, since each may end by itself.
3. A standing mark's **readers** are the `R` that it concerns: `R` and its `among` have exactly its `set` in common.
   - All its readers read otherwise: it stays.
   - Some don't: it lapses, and for each reader that does, and is concerned by no other standing mark, a new one is made.
4. Each `R` that reads otherwise and is concerned by no standing mark gets one.
5. **Where every `R` reads otherwise and none is marked,** one mark with `among: []` is made for all.

New marks are written before the lapses, as now (`:976`). So by `stalingSeen`'s own rule (what held to a call as the next was marked is one run) step 3 breaks nobody's run: they are told once, and with the day it began for them. Marks and lapses of supersessions go as now.

`inputCauses` loses its last line (`:1021`): the pass asks as above, and `movedFor` (`:1028`), which asks for one call between two passes, asks `judgedOtherwise` of that call directly. `isPassed` (`judged.ts:121-125`) stays, asked by the reading's sight.

## 6. What each is told

"Stale since" is what `staleSince` answers, once, and the day with it.

| What happens | Ann (A) | Bo | Carl (A, B) |
|---|---|---|---|
| 5th: a letter of A corrects the amount | the 5th | nothing | the 5th |
| 20th: an open letter corrects it too | nothing new | **the 20th** | nothing new |
| then the first is withdrawn | stale still, one run | stale still | stale still |
| then the open one too | no longer stale | no longer stale | no longer stale |
| what each was told before that | stays | stays | stays |
| 5th: an open letter; 20th: one of A | the 5th | the 5th | the 5th |
| 5th by A, 12th by B | the 5th | nothing | the 5th, once; who is in B alone: the 12th |
| 5th by an open letter; 9th a letter of A says that the old figure stands | the 5th; no longer from the 9th | the 5th, still | as Ann |
| 5th by A; 9th a letter of B says that the old figure stands | the 5th, one run (her mark is made anew under A and B) | nothing | no longer from the 9th |
| A's letter opened on the 25th | the 5th | the 25th | the 5th |
| the open letter of the 20th limited to A on the 25th | stale still | no longer; what rested on it isn't told him any more | stale still |
| two letters, neither enough alone, A's on the 5th, B's on the 9th | nothing | nothing | the 9th |
| Bo joins A | he goes by Ann's: the 5th, though it stands before his place in the feed, as with a duty's changes (item 1265) | | |

Neither infers the other's: each is answered what a record without the hidden papers would answer. The one exception was there before: a pass finds a change up to an hour late.

## 7. Who relies on it

- **`obligations`** goes by `stalings` as they are answered: `by` is opaque there (`measuredIn`), and "in" a key is whether the call is told it (`isInMeasured`, `whom.ts:64-70`), lapsed or not. With this, that is a lasting fact, as its own rule asks (the second reading of item 1265, finding 2). **No change there.** Ann keeps her "Overdue" once the correction is withdrawn, and Bo's is dated by the pass after the 20th.
- **`stalingsTold`** (`:1082-1092`) answers the scheduler's own call every cause, and `null` for one that concerns everybody (`isForAll`: with every project in sight, and with none). A mark with `among: []` is that. Where Ann was marked on the 5th and the rest on the 20th, no single mark concerns all, though all read otherwise now, and each would take one of `obligations`' four places. So one more line: where every reading of the standing marks' projects is concerned by one that stands, a `null` that stands is answered beside them. The test at `fence.cases.ts:247` has the like for tables ("`[[false, true]]`").
- **`staleSince`**: `slice/reevaluation/src/feeds.ts:93` and `slice/case-checks/src/late.ts:78` ask by a sight of their own, and get the day right for it.
- **`slice/question-reading/src/now.ts:430-441`** asks since when **by the whole sight**, and that day is raised beside a question. For whoever isn't in A it may be the day of A's letter. That is so today, with a hidden table too. Not looked into further. **Please look whom that day is told to.** If to members, it is a notice of that package.
- **`standingMark`** (`mark.ts`) goes by ids and lapses: right as it is.
- **`tellGone`** (`expunged.ts:203`) marks with `null`, for all: unchanged.

## 8. For the blind reader

1. **`papers` of a mark: needed?** Without it, once the open letter of the 20th is limited to A, Bo still has the mark of his reading, now lapsed. `obligations` would tell him "Overdue", then "met": true for him, and once told, but whoever joins the team later would see an "Overdue" that nothing open explains (8vc2p7). A table's supersession goes from him then (`supersessionSeen`), and so does a duty's change with its paper (p80hn5). With `papers` this does too. Its price: a paper behind the figures that had no part in it takes the mark along where it is limited, and the next pass marks anew. I would keep it.
2. **Is `P` whole?** Try each way in `moneyCounted` by which a hidden paper may move what counts, and see that part 4 names it. What two facts concern (`statesOf`: "what they concern, as the call sees it, events, entities and lines") may hide more: an event whose attestation is limited. I think that `factOf`'s `concerns`, events' attestations and lines' papers belong in the list.
3. **Rows at every pass?** A mark's reader is found by `among` and `set` alone, and by the same reading's sight that made it. After step 4 each reading that reads otherwise is concerned by one that stands, so a pass repeated makes none. `papers` must be asked in step 3 too, by the reading's sight, or a paper limited since would leave a reader without a mark for good.
4. **A calculation withheld** (wh3v52) from a reading that doesn't see one of its inputs: `toldNow` gives that input no digest, so it "reads otherwise". Such a reading must be left out before step 2: `calculationRow(state, sight, id) === null`. Today that can't show, since the read asks the same first.
5. **Words kept from a call** (`"all"`) play no part: the figures are read with them for every reading, as now.
6. **Past four projects**, who is in some of the later ones and not in all goes by the first four, and may be told late or not at all: item 1265's limit, said in its contract. To be said at `staleSince` too.

## 9. Storage, cost, old rows

- One column added to `staled` (`ALTER TABLE ... ADD COLUMN reading TEXT`, as `lapsed` was). In a team's copy put back it travels with the row.
- Rows: one for each reading that came to read otherwise, 17 at most at one time for one calculation; where nothing is limited, one, as now.
- Work: where `limitsOfFigures` is empty, one reading of the figures, as now, and the list itself. Else up to 17. So `STALENESS_BATCH` (100) counts readings of figures and not calculations, ending with the calculation that passes it, as `PART` does in `obligations`. `due` and the cursor stay.
- **A mark from before** (`judged:` and a calculation's id): the first pass lapses it and marks each reading anew, in this order. Until then, and for what it once told, `causeSeen` answers it as today. So for whoever reads otherwise the run goes on and nothing is told twice; whoever was told the wrong day keeps that day. No row is rewritten.

## 10. The contract, and size

- `analysis/contract.ts` (96,728 bytes of 100,000): `staleSince`, "marked stale after it, by a cause the call may see" becomes "by a cause that concerns the call: a table that it sees supersede an input, or that a reader in its projects came to read the figures otherwise", and the sentence of 8.6. About 250 bytes. No type, no codes; `edge/words` isn't touched.
- `datasets/contract.ts` (84,054 bytes): `papersOfTable`. Must act: `analysis` alone.
- `obligation-forms`: `setsOf`, `APART_MAX`, and the test whether a reader has a reading. `obligations` imports them from there.

| File | Lines |
|---|---|
| new `readings-of-figures.ts` (limits, readings, whom a mark concerns) | +130 |
| `calculations.ts` | +60 -35 |
| `tables.ts`, `mark.ts` | +8 -3 |
| `datasets` | +25 |
| `obligation-forms`, `obligations/src/whom.ts` | +20 -18 |
| tests: new `stale-for.cases.ts` | +200 |

**Cases:** rows 1 to 4, 7, 8, 9, 11 and 12 of part 6, each for Ann, Bo, Carl and who is in B, by `staleSince` from the start and from a later position, and by `occurrenceEvidence`' `stalings` for the scheduler's call; a pass repeated marks nothing; a calculation over a calculation; a mark from before. In `obligations`, one: the notice's own example, with "Overdue" once for each on their day. `fence.cases.ts` and `figures.cases.ts:311` keep every expectation.

**What it takes out:** `judgedOtherwise` as the answer to whom a mark concerns; and in `obligations` the one key that wasn't a lasting thing. Nothing is added there.
