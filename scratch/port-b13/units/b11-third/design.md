# n398sbkkq: a recorded change for every reading of a source's end

Read at main 1dcf72f57 and claude/sm-b11-plans 37d430d5e; nothing run, sizes estimated.

## How often, and what harm
- It takes documents about the end of one law or order limited to **two different projects**, telling different things, and a member of one project alone. With one project there are only two readings, and both are recorded. So it is very rare.
- The member does hear of the overdue duty: `slice/understanding` reads `overdueNow`, derived in their own sight. `overdueNoticed` has no reader yet.
- What is wrong: their recorded changes contradict what they read (the hint, `8vc2p7`); `liveDeadlines` keeps or loses a deadline wrongly; a duty that comes overdue again isn't told as new (`timesEnded` counts recorded changes, `6t0dsw`); and in `slice/plans` a phase that waits for "overdue" never starts for them.

## The three ways

| | 1. A line for each reading | 2. Derived at each read, only what was told kept | 3. Left as recorded, hint taken away |
|---|---|---|---|
| Stores | in the row's `rests`: the projects, and which sets of them it is told to | a row for each member and occurrence, written by a read | nothing |
| Rows, n limited documents | at most 2 for an occurrence at a firing, as today, whatever n is: readings differ, states don't (below) | members × occurrences | none |
| What was told, source corrected | kept | kept, but only if they had looked | judged anew at each read |
| What was told, access changed | they get the history of the reading they now have | kept, though they may no longer see why | judged anew |
| Document deleted or expunged | as today: an "owed no more" that names it goes, the next firing records again; others stay with whoever saw it | needs a cascade of its own | as today |
| Purged (withheld from all) | a change told to some only, resting on it, is told to nobody, as today | same, over every member's rows | as today |
| Old rows | read by their old mark | none hold who was told | none |
| Cost | below | a derivation of every duty at each look, against `rw0sg1`; a look that writes | a derivation for each parted row |
| Size | about even in `src` | 250+ lines and a table | 40 to 60 |
| Contract | comments only | `overdueNoticed`, `transitionsOf`, `stateKnownOn` | what `transitionsOf` promises |

**2 falls**: "as known on that day" (`y3fgrd`, `3w3fb6`) can't be derived later, and `5zj7n7` wants each change recorded. **3 falls**: hiding a contradicting row leaves a gap that hints as much, and the missing "overdue" has no instant and no position. One more line, "as if it hadn't ended", judged at read, fails too: where the due day passes before their document gives the duty back, the overdue row lies before their position, and they are never noticed.

## Recommended: 1, by projects, one row for each state
The honest weighing: for its rarity alone the flaw wouldn't earn a larger mend. But this one *replaces* the machinery that 1196 and those before it built for the same case (`to`, `parted`, `whole`, `leadsTo`, `givesIt`, most of `isToldOf`), at about the same size, and no smaller mend takes the harm away. It isn't urgent: after claude/sm-b11-plans, as a pull request of its own.

**The key is the projects, not the documents.** A reader's reading is the set S of the projects limiting those documents that they are in; a sight knows no limit by holder.

At a firing, for each occurrence with a word on its source (`recordPart`):
1. *Projects*: those that any document that might tell of the source's end is limited to, in the sight of the whole record, and those named in the occurrence's earlier rows. `forceBehind` is too narrow: it gives only what the answer turned on, and the first project's attestation governs nothing for the whole record. So: every attestation of the events, every relation, every norm of `endingNorms` with its `normDocuments`.
2. *Readings*: every subset of up to four projects, 16 at most, and all of them together. Past four, whoever doesn't see all is taken by the first four in id order: they may be told less than they see, never more. No project (nearly always): one reading, where today there are two.
3. For each reading: what the source says (`forceReader` with that sight) and the last change told to it. `isLacking` as now.
4. Those lacking are grouped by state reached. What stands is the same for all readings, so there are two groups at most: `discharged` and that. (Not in force and ended are both `discharged`: the second waits for the next firing, as today.) One row for each group. "Owed no more" is written by its smallest reading, any other state by its largest; its cause is by the smallest.
5. The row keeps `told: { projects, sets }`, left out where every reading was lacking.

At a read a change is theirs where `sets` holds S ∩ `projects`. A project counts as theirs only if no document's limit names it beside one kept away from them (`Sight.keptAway`, AI runs), so `told` also keeps such joint limits. What they are told *of the source* beside the change stays as now. Earlier rows are no longer replayed.

**Kept or not.** A correction of the source no longer changes who was told, so positions of `transitionsOf` and `overdueNoticed` hold. A change of access still does: one who joins a project gets its history, and a position naming a row no longer theirs is refused as today. That is `p80hn5`, not the flaw.

**Rows and cost.** Each of n documents that turns the end for somebody makes at most two rows, and the due day's passing two: about 2n + 2 for an occurrence, not 2^n. With no limited document a firing reads the source once less than today and looks once more, and wider, at what lies behind it; with k projects it reads 2^k times for each distinct day. `BUDGET_MS` is looked at only between obligations: the worst case is 200 occurrences with four projects.

**Old rows.** No table changes, so no migration step, and nothing is rewritten (`ar2gpe`). Without `told`: `to: "seers"` or `"others"` is judged by `forceSeen` as today; any other is told to all, `parted` ones too, so that a member who had kept their own reading may see one old change more. The first firing then records what a reading lacks, the missing "overdue" included, once.

**Size.** `src`: about 100 lines out, 100 to 120 in. Tests: about 90.

**Others.** No type, code or signature changes; the comment of `transitionsOf` does. `slice/plans` and `slice/understanding`: right without a change, through `transitionsFor` and an occurrence's `transitions`. `slice/action-dates` and `slice/case-checks` read occurrences as derived: untouched. `obligationsChangedAfter` still tells once for an occurrence and firing, so `slice/reevaluation` is untouched too. Run the tests of understanding, reevaluation and calendar.

## Cases (`parted.cases.ts`; each must fail first, but for 4 and 5)
Readers: in A, in B, in neither, in both.
1. All read an end; A's document gives the duty back, B's ends it again, the due day passes. A: overdue, live, noticed once. The other three: discharged, no deadline, no notice.
2. All read it as standing; A's document ends it, B's gives it back; the due day passes. A: discharged, no notice. The others: overdue once.
3. After 1, a public document ends it for all: A still has "overdue" in their list, then "discharged", and their old position is answered.
4. Rows written with `to` and `parted` as today (`writing`): told as before; one firing adds A's missing "overdue", a second adds nothing.
5. After 1, A's document is purged: no reader is told what rested on it.

The walks there now and in `force.cases.ts` should hold unchanged, the deletions of two projects' documents among them.

## Where it meets claude/sm-b11-plans
- Its `limitsOf` counts `force`, `parted` and `whole`, and answers "nobody" for `to: "others"`. With `told` the row says it outright: where every larger set evaluated is told too, the limits are the smallest sets, multiplied out ({A} or {B} gives `[[A, B]]`; {A, B} together gives `[[A], [B]]`); else "nobody", which `changeLimits` allows. About 15 lines become 10; old rows keep its present code.
- `changeSeen` needs nothing.
- The two overlap in `rests.ts` alone (imports, `limitsOf`); it touches neither `recordPart` nor `force.ts`. Merge plans first, and change `limitsOf` in this one's pull request. An unchanged `limitsOf` would find no mark on a new row and name everybody as let in, so the two must never stand on main without that change.
