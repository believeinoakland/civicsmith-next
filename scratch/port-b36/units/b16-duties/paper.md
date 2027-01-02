# What a duty comes to, told to each by what they see (item 1265)

On paper only, 30 December 2026, by reading `claude/sm-b15-noticed` (3cb30523e). Nothing was run and no code written. It goes on top of that branch and closes `nsqbx2hye` (its last case), `nggepjmh5` and `nnk499dd7`. Canon: 6t0dsw, m3nb22, 8vc2p7, ar2gpe, 5zj7n7, y3fgrd, c6qy4p, 0sqc31, kqg8pf, smaexf. Paths without a package are in `packages/substrate/obligations/src/`.

Words: **A** is a project, Ann is in it, Bo isn't. A **reading** is the projects that a member is in, of those that matter for one occurrence (`whom.ts`). **Rests on**: what a change can't be told without: the event that set the duty off with the paper of its day and of its status, what met it with the papers that date that, the calculation that counted.

## 1. The one rule

> **A recorded change is told to a call where (a) it is told to its reading, (b) the call sees all that it rests on, and (c) it is a change from the last one before it of which (a) and (b) hold. Each reading is derived whole by its own sight, and what it lacks is judged by the same (a), (b) and (c).**

Three functions, each the only place of its question:

| Function | Answers | Asked by |
|---|---|---|
| `goesBy(reader, row)` in `rests.ts` | (a) and (b). The reader is a call, or a reading with the sight it was derived by | the consumer, to find a reading's last change; every read; live deadlines |
| `isChange(before, now)` in `rests.ts` | (c), by state and ground (`takenBack`). It is today's `isLacking` (`transitions.ts:433`) moved, not a new test | the consumer; every read; `changeLimits` |
| `deriveOccurrence(…, sight)` in `occurrences.ts` | what the duty comes to for one sight, with what that rests on | the consumer once a reading; every page |

`transitionSight` (`rests.ts:392`) asks (a) and (b), looks back through the occurrence's rows to the last that `goesBy`, then asks (c). `transitionsOf`, `transitionsFor`, an occurrence's `transitions`, `stateKnownOn`, `changeSeen`, `overdueNoticed` and its position all go through it, so nothing else changes in them. `liveDeadlines` needs no (c): a row left out by (c) says the same state as the one before it. It goes by `goesBy` alone and makes no look back.

**The cause.** Where the look back passed over a row that was told to the call's reading and that it doesn't see now, the recorded cause may speak of that row ("source changed" of a match taken back). It is then worked out from the two rows left, by `causeOf`, which needs only what rows hold. Everywhere else the recorded cause stands (ar2gpe). A row passed over only because its days no longer stand where they were read (`daysStand`) doesn't count for this.

**`changeLimits` follows.** For each reading that the change is told to, the row before it is looked up with the whole sight. A reading for which (c) fails is dropped. To the limits are added those of what the row before rests on, but only a limit in which no project of that reading stands (one made since). So whoever would read a repeat is never named. Where nothing was limited since, the answer is as now.

**What it takes out**

| Goes | Where | Its place |
|---|---|---|
| `Standing`, `datesBy` and `by`: one derivation asked again in parts | `occurrences.ts:671-692`, `:727-800` | one straight derivation by one sight |
| `readerOf`, `liesFor` and the parts put together (`byAmount`, `openByMet`, `isByMatch`) | `transitions.ts:323-330`, `:380-431` | the derivation says itself what it rests on; the source's reader stays kept by projects, since it is costly |
| `metSeen` with a sight of its own, `isTheirs`, and the two together as `isLast` and `isOne` | `rests.ts:234`, `:347`; `transitions.ts`, `:844` | `goesBy` |
| `isLacking` in the consumer alone | `transitions.ts:433` | `isChange` |
| `periodSeen` as a reason to withhold | `rests.ts:204`, `:320` | part 4 |

**What stays, and why.** Readings by projects and `Rests.told`: one who was told keeps it when a paper is opened to them. Entries for a match that doesn't tell its limits; the evidence uses the same device. Rows apart by cause: a cause is each one's own. The wait of a second (`WAITING`): the table's key is obligation, occurrence, state and instant, and a plan names a change by it. `turnsOnStale`. `lateStands`, made wider in part 2.

**Rewrite or addition?** The inside of `recordPart` and `deriveOccurrence` is written anew; the readings, the table and the contract stand. As an addition, the trigger would be a fourth thing asked apart and joined again, round `by`: about 470 lines more and 130 fewer in `src/`, against 400 and 370. **The rewrite is chosen.**

Considered and refused: readings by the things seen, and not by projects. Opening a letter would take from Bo what he was told. Also refused: a list for each member (rows without bound), and letting a change rest on the match before it (read-3: an expunging would take it from everybody).

## 2. The day and the status of the event that sets a duty off (`nggepjmh5`)

**Today.** The consumer reads the event with the whole sight (`instances.read`, `occurrences.ts:344`), so every row rests on the paper that governs the day there and the one of its status (`rests.governing`, `rests.status`). `triggerSeen` (`rests.ts:172-187`) keeps each row from whoever doesn't see these, and nothing else is recorded for them. Their page says "Overdue"; `overdueNoticed`, `transitionsOf`, `stateKnownOn` and `liveDeadlines` say nothing.

**After.** The limits of each attestation of the event, and of its status (`byEvent`, `transitions.ts:160`), make readings, as those of a match do. They stand first after the projects that earlier rows name, since all else hangs on the day. Each reading reads the event by its own sight: its day, its status, whether it names the one the duty waits on. The due day, the day the source is asked of, whether anything is owed, the state and the ground follow from that. A reading that doesn't see the event, or doesn't see it named, has no occurrence, and nothing is recorded for it.

Also: rows are apart by the event's day, its governing paper and its status paper. An event is gone through where its day lies in the window for any reading, not for the whole record alone.

`lateStands`, for whoever is in some of more than four projects: a state that says late is told them only where the day's paper, the match and the calculation that govern for them are those the row rests on. (Today it asks the match alone.)

A trigger source's item (a request) doesn't say whom it is limited to. It is read with the whole sight for every reading and, for a reading, not asked again in `goesBy`, or a row would be added at every pass. Whoever doesn't see the item has no occurrence on their page either, so telling them nothing is right.

## 3. Measured evidence (`nnk499dd7`)

**Today.** `evidenceFor` asks with the whole sight (`occurrences.ts:574`); "met" rests on the calculation; `restsSeen` keeps it from whoever can't see it (`rests.ts:306-311`); nothing else is recorded. A second fault of the same kind: a calculation is stale only to who sees what superseded its table. Where a hidden table made it stale, the consumer records "overdue" for all, and Bo is told "overdue" beside a page that says "met".

**After, with no change of `analysis` for it.** The notice asks `analysis` to say whom a calculation is limited to. That isn't needed: a match that can't tell its limits already makes readings by what it names, asked at the read, and a calculation can do the same.

- The source is asked twice where it answers anything: with the whole sight, and with that of a member in no project (`withSight(ctx, [])`). Only calculations that differ between the two make readings; one open to all makes none.
- One that only the whole sees stands among the projects as `{calculation}`: whoever sees it is "in" it. One that is stale to the whole and not to whoever is in no project, or is seen by the whole alone and stale, also stands as `{calculation, stale}`: whoever reads it as stale is in it.
- A reading counts a calculation where it sees it and doesn't read it as stale. `goesBy` asks a call by asking the source, and a reading by its entries.
- To ask the source at the read, `Told` keeps the row's own ask (`EvidenceAsk`) where an entry of a calculation stands in it: that row's own day and due date, never another reading's.
- `changeLimits` answers nobody for a change told by such an entry, as it does today for every change that rests on evidence.

Cost: each entry takes one of the four places, after all the projects. Whoever comes to see a calculation goes by what those who saw it were told, as with a project they join.

## 4. Found with them: a contract's period

The same cause, in no notice yet. A duty under a contract's clause that all see, where the clause that states the contract's end is in a paper of A: `periodSeen` keeps every change from Bo (`rests.ts:204-216`, `:320`), and a test expects it (`reads.cases.ts:147-164`). Yet his page shows the duty with that end withheld (`:146`), and the period decides no state: it only stands beside it (smaexf). **After:** the change is told, with the period as he reads it himself (`periodOf`), as is done for a norm (`own`). He never sees the hidden end. The builder raises it as a notice on `transitionsOf` first, and the same pull request closes it.

## 5. The cases

"All" is a paper seen by all; "A" one limited to A. D is the due day. "-" is nothing new.

| What happens | Told to Ann | Told to Bo |
|---|---|---|
| **Match.** E (all) matched, D passes | met | met |
| E (A) matched, D passes | met | pending; overdue once |
| E (A) taken back before, at or after D | pending, or overdue | - (or his own overdue at D) |
| E (all) matched and taken back, **then limited to A** | pending, met, pending | pending, **not a second pending** |
| the same after D | overdue, met late, overdue; Noticed twice | overdue; Noticed once |
| the same, D between | pending, met, overdue (source changed) | pending, overdue, **cause: the day passed** |
| E (all) matched, limited to A while it stands, after D | pending, met | "met" goes; overdue at the next pass |
| E (A) opened to all | - | met |
| E under F, either taken back, any order | by E, then none | by F alone |
| **Day.** All papers of the day are open | one row to all, as today | the same row |
| the agenda (all) says 1 March, the letter (A) 9 March and governs | by 9 March | **by 1 March: pending, overdue once** |
| an open paper names the event and no day, the letter (A) dates it | by the letter | **undetermined; never overdue** |
| the letter states the same day | a row of hers | the same state in a row of his |
| the letter opened to all; the state differs, or doesn't | - | the new state; or - (his deadline goes by the new day) |
| the governing letter (all) limited to A later | as before | his rows go; then by the agenda, from that pass |
| the event known by A's papers alone | told | - ; his page has no occurrence |
| **Status.** Canceled, said by A alone | discharged | pending, overdue |
| put off, said by A alone | undetermined | by the day he knows |
| canceled by A, then on again by a paper of all | discharged, then as it stands | - |
| said by all | the same row to both | the same row |
| **Evidence.** Seen by all | met | met |
| rests on a table of A | met | **pending; overdue once** |
| open; superseded by a table of A | **overdue** (or pending) | met stays; not told overdue |
| a match and evidence | the match alone counts | by what he sees of the two |
| its paper limited to A later | as before | "met" goes; overdue at the next pass |
| stale to all since | overdue | the same row |
| **Projects.** Bo joins A | - | what A was told; it may stand before his place in Noticed |
| Bo leaves A | - | what those outside A were told; every reading is kept, whether anybody has it or not |
| a project's reading: a call in A alone | reads as {A} | in A and B as {A, B}; each has its rows |
| past four projects | a member of all: all | of some: by the first four; "late" only where it is so for them |

Neither can infer the other's from what they are told: each list is what a record without the hidden papers would tell, its causes too.

## 6. Storage and cost

- **No column, no table, no migration.** `Rests` gets nothing new; `Told.projects` may hold an entry of a calculation; `Told` may hold `ask`.
- **Rows:** one for each state that some reading comes to, by each different ground, match, day and calculation. At most 17 readings an occurrence (every choice of the first four entries, and all). Where nothing is limited there is one, as today. A letter of A that states the same day as the open agenda doubles the rows of that occurrence.
- **Work in a firing:** each reading is a whole derivation (an event, a due date, the matches, the evidence), up to 17 where there was one. So `PART` (200, `transitions.ts:71`) counts derivations and not instances: a firing stops at the first instance past 200, at most 16 more. `transitions` is read by those who answer an occurrence (three places), no longer in each derivation.
- **Work at a read:** an occurrence's rows are read once, by its index, and each judged once a call. A list of one occurrence costs what it does now. A page of Noticed reads the rows of each occurrence on it.
- **Waiting:** two rows of one state wait a second for each other, as today. After the release the first pass may need as many passes, a second apart, as an occurrence has different days.

**Rows recorded before.** Read as they are; nothing is rewritten or dated back.
- Resting on a day or a status that Bo doesn't see: kept from him as now. The first pass records what the duty comes to for him, dated by that pass: Noticed once, late.
- "Met" by a calculation that he doesn't see: the same.
- "Overdue" to all though a hidden table alone made the calculation stale: it stays, and "met" is recorded for him.
- Without `told`, with `ForceRests.to`, or `isTakenBack`: (a) and (b) read them as today. By (c) an old repeat goes from who would read it.
- A clause's: Bo sees them at once, each with its own date, and those overdue in Noticed.

## 7. The contract

`obligations/contract.ts`: 98,465 bytes of 100,000. No type and no code changes, so `edge/words` isn't touched. Comments, by shortening first (about 100 bytes more at the end):
- `transitionsOf`: "for an event, the event, the attestation that governed the when recorded, and its naming the trigger's entity" stays as what a change rests on. After it: "Each caller is told what the occurrence comes to by the day, the status, the match and the evidence that they see, each state once: one that says what the last change told them says is left out." The clause of the contract's period goes from the list; it is told "as they read it".
- `changeLimits`: "nor whoever would read it as the state they were told last".
- `OccurrenceEvidence`: "It answers by the call's own sight alone, and is asked as a member in no project too."

**Must act: none.** `slice/plans` asks `changeSeen` and `changeLimits`: a plan's day goes to fewer or the same, and a change that Bo never saw now has one of his own. `substrate/calendar` lists Bo's deadlines by his day. `slice/reevaluation` is told of the duty alone. `slice/understanding` derives at the read.

## 8. Does `substrate/analysis` say anything untrue without unit 5d?

**A wrong day: no.** It gives no day of a duty. `measuresOn` is a member's word (`analysis/src/calculations.ts:870`); the day a target is asked of is the period's last (`analysis/src/compute.ts:224-229`, `:567`).

**A false "not met" or "missed": no.** `targetReading` (`compute.ts:535-581`) says met or not met only where the target binds, and undetermined else.

**A false "met": yes, one, that no page can bring about today.** `occurrenceEvidence` (`calculations.ts:857-877`) gives each accepted calculation that names an occurrence, whatever it found, and `countedOf` (`occurrences.ts:612`, used at `:737`) reads the first current and dated one as what met the duty. So a calculation whose own target reads "not met" makes the duty "met", in the state and in Noticed. No page names one as evidence: `ui/subjects/src/calculation-forms.ts:244` sends none and `:497` passes on what an earlier one had; `analysis/src/above.ts:65` sends none. Only `createCalculation` called directly does it.

It isn't what `nk11dd1v5` tells (the screens and words of a duty's table), and doesn't wait for 5d. **So 5d may wait; this is mended here:** a calculation of kind `target` is answered with `when: null`, "matches nothing", unless its reading is that the target binds and is met. The duty then stands by its due date, the calculation still listed beside it. Nothing says "missed", since only Civicsmith's own finding may. Six lines, and a sentence at `occurrenceEvidence` in the contract (96,675 bytes). To be raised as a flaw notice there.

## 9. Size

| File | Lines |
|---|---|
| `occurrences.ts` | +90 -125 |
| `transitions.ts` | +130 -150 |
| `rests.ts` | +115 -75 |
| `whom.ts` (entries of a calculation, `ask`) | +60 -15 |
| `occurrence-at.ts`, `overdue-now.ts`, `force.ts` | +10 -5 |
| `analysis/src/calculations.ts` | +8 -2 |
| both contracts, comments | +14 -12 |
| `CLAUDE.md`, `like-cases-duties.md` | +12 -12 |
| tests: new `seen.cases.ts` and `seen.test.ts`; one case in a new `evidence.cases.ts` of analysis | +210 |
| test support (evidence limited to a project), old expectations | +30 -25 |

About 680 added and 420 taken out; 415 and 370 of these in `src/`. These are guesses from reading.

**Tests,** in the new files, run first and by themselves:
1. The case raised last: three duties of the table (before D, after D, D between), for Ann, Bo and a call in A alone, with Noticed, causes and `changeLimits`.
2. The day and the status: agenda and letter; canceled by A alone; the letter opened. A pass repeated adds nothing.
3. Evidence: resting on A's table; stale by A's table; limited later. A pass repeated adds nothing.
4. In analysis: a target not met doesn't meet a duty.

**Old expectations that change:** `events.cases.ts:107` (Bo gets "undetermined", a row and no Noticed), `transitions.cases.ts:889` (its evidence is kept from Bo by name, which no real source does: by project, and he is told what comes without it), `reads.cases.ts:164` (part 4). **To be read before the run:** `parted.cases.ts:335-402`, where a purge leaves "discharged, discharged": by (c) the second goes where the ground is the same.

## 10. Where `claude/ui-action` meets this

- **analysis:** `contract.ts` (`AnalysisStart.lineSeenBy`, the comment on a target), `src/state.ts`, `src/stated.ts`, the tests' support. Not `src/calculations.ts`. No line is shared. Its new tests' world needs `lineSeenBy`, so the new case there is written after it is merged.
- **obligations:** a title in a comment of `src/fields.ts`, and one in `acts.cases.ts`. Nothing here touches either.
- **In meaning:** a target then rests on more papers (a reliance, a line of an office, an office outside), so more calculations are hidden from some. Part 3 asks each by the call's sight and needs no list of these. Naming the limits in `analysis`, as the notice proposes, would have had to follow that change.

Take `origin/main` in after it lands, before anything runs.

## 11. For the blind reader

1. **Rows at every pass.** A reading's last row must be judged by the very sight that it was derived with. Look at the trigger source's item, entries of a match and of a calculation, and the widest reading (the whole sight).
2. **Can hidden papers of two projects hide a difference in evidence?** A calculation stale to the whole and to whoever is in no project makes no reading. It may be current to someone in A alone, where A's paper says that the old figure stands and B's says that it doesn't. They would be told "overdue" beside "met". To close it, `analysis` would answer that a calculation reads otherwise by who asks (one optional field, some 12 lines, two contracts). I found no way without that. **Decide whether it is built now;** by rule 7 of BUILDERS.md I would.
3. **A calculation with no target,** as a count of none, still meets a duty once a member names it and accepts it. The canon (kqg8pf) lets it. Whether only a target may meet one is a question for Arch before a page names evidence, not for this paper.
4. **A cause worked out at the read** (part 1): is it ever another than the recorded one for somebody from whom nothing is hidden? By reading, no.
5. **The status of an event that Bo sees by no attestation** is none for him, and he reads the event as on. That is as his page has it.
