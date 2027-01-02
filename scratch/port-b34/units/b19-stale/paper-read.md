# The paper on n3d4cwks4, read blind (31 December 2026)

Code read in /home/user/read-joint-40 (10b83cbe1b) before the paper was opened; nothing was run. Paths are under packages/substrate/ unless they begin otherwise; `calc` is analysis/src/calculations.ts. **This governs over paper.md.** What isn't named here stands as the paper has it.

**READY TO BUILD, with the seven changes of part 1.** Both halves are built. The build starts once claude/br-joint-40 is on main, and Port has agreed to the lines in substrate/obligations.

## 1. What must change (each weighs)

### F1. Decision 3 is overruled in part: a mark names the papers of events and lines, with no list held
*What is wrong.* `causeSeen` and `seesMark` (calc:943, read-apart.ts:40) go by the papers named, whether the mark stands or has lapsed. With an event's paper unnamed, `markedStale` tells the instant for good to one who can't see that paper, one who joined later among them (slice/reevaluation/src/closed.ts:232, calculations.ts:63). That is worse than the notice's hour, and half A doesn't touch it. The package's own rule is the opposite: "once a paper of a mark is limited, whoever can't see it is told of that no longer" (analysis/contract.ts:1179; item 1280, 2). So it isn't "what every recorded change does".
*What to build,* in `judgedOtherwise`'s `papers()` (analysis/src/judged.ts:127), about 15 lines:
- Where the list it gives today comes out empty (no letter's word, no other state, no table), name instead what shows the events and lines that its facts concern. The facts are those already gathered there: the inputs' `moneyFacts`, `now.kept.beside`, and those waited for. Take `concerns` from `factOf(state.money, ctx, id, "all")`, which answers only what the call sees.
- Of an event (`EVT-`): of `eventAttestedOnce(state.time, id)`, the documents of the first attestation of which the call sees every document, and of no other. An event is hidden only once all its attestations are, so naming one is enough, and naming all would drop the mark needlessly. An attestation that rests on no document names nothing.
- Of a line (`LIN-`): of `state.lineSeenBy(id)`, its documents that the call sees, and its events as above. `null` names nothing.
- Keep only what `state.sees(ctx, …)` answers. `figuresMarked` asks `isConcerned` of the very reading that a mark is made for, so a paper which that reading can't see would drop the mark at once.
- judged.ts may import `eventAttestedOnce` from substrate/time. Import nothing from limits.ts.

Say in the comment on `ReadOtherwise` that where an act alone did it these are named too.
*Tradeoff, to be told in pr.md:* the maker may have seen such a paper already. If it is limited later, whoever can't see it is told of the staleness no more, and anew from the next pass if their figures still read otherwise. That is silence for up to an hour, and nothing hidden is told. Where a letter is named and an event had a part too, the event's paper stays unnamed. Marks made before this keep what they named.
*What stays of decision 3:* an "Overdue" once recorded. A mark that holds for everybody reaches obligations as `by: null` (`isForAll`, calc:1175), makes no key (`keyOf`, obligations/src/transitions.ts:277), and the change is told to all for good, whether its papers are named or not. That is told rightly at its time and never rewritten (`ar2gpe`, item 1280, 2), so it is no matter of this notice. Where a change was told to some alone, its key is the mark's own, and by F1 it goes with the paper.

### F2. A case would be signed over a calculation that is stale: `calculationForCase` goes on by the marks
*What is wrong.* slice/case-checks pins two things as a case is prepared: `standingMark`, and whether the status was stale (slice/case-checks/src/calculations.ts:142). Whether it moved since is then asked by `standingMark` alone (moved.ts:548). With half A, a case prepared while a mark stands undone pins "not stale". If the figures read otherwise again before the next pass, that pass lets the same mark stand (`stay`, read-apart.ts), so `standingMark` never moves, and nothing tells the case. Today "stale" is pinned in that hour, so the fault would be new.
*What to build:* in `calculationForCaseRun` (analysis/src/for-case.ts:40) the status is `stale` where a mark of the calculation itself **stands and concerns the call**, whether it is undone or not, or else as `movedFor` says. Give calc a small export for the first (`isMarkedFor(state, ctx, id)`: some staling not lapsed, with `by === null || causeSeen`). Nothing is needed for the marks of its inputs: one that comes to be taken over later moves `standingMark`.
*What stays:* what is kept for a case says "stale" for up to an hour too long, as today. slice/case-checks/src/late.ts:57-60 can then find "stale" with no line in the feed, and answers that it can't be told until the pass. Both are cautious, and the pass moves `standingMark`.
**Raise a flaw notice** on slice/case-checks (Port's; not to be changed here): moved.ts asks again by the mark alone, and should hold the pinned `stale` against the status now; then `calculationForCase` can go by the reading too. Tell its id in pr.md. The comment on `CalculationForCase` gets no word unless the bytes allow it; the code comment says it.

### F3. Half B must write each calculation's marks before it reads the one above it
The paper has "over the inputs beneath it first" and "in one transaction". The hourly `run` works out every mark first and writes after (calc:1005, 1042). Taken over so, a calculation above still reads its input's old stalings (`inputCauses`, calc:1092), and the lapse comes an hour late: the false "Overdue" stands. So `markedAnew(state, ctx, row)` works out **and writes** one calculation, in a `state.write` of its own, and `staleAgain` calls it from the lowest input up, each once. The hourly pass goes on as it does, with its own batch in one transaction, sharing the two pure parts: the working out of one row (with its count of readings), and the writing of marks and then lapses. Skip a calculation that is gone, and one marked by `null`, as `run` does.

### F4. Half B is asked for only what can count
In `readBy` (transitions.ts), `again` is called only for evidence with a staling that `stands`, with `when !== null` and `meets !== false`. Any other counts for nothing in `countedOf` and `entriesOf`. The occurrence is derived anew only if `again` was called. Keep the set of those asked for the whole of one `recordPart`: from after `await instancesOf` to the end of the transaction nothing waits, so no act comes between. Don't keep it longer. The source's name is in `Measured.source`; a source without the fourth argument is left as it is.

### F5. The page's `current` and `meets` come of one judgment
`occurrenceEvidence` (calc:887-892) asks `isLimitAlone` and then `statusSeen`. Each would judge the figures. Work out the standing marks for the call once, each with its answer (`null`, `"figures"`, `"limit"`), and take from that: not stale if none is left; doubted if there are some and all are "limit" now, and `meets !== false`; else stale. "Limit" goes by how it reads **now**, not by the mark's own `input`, for a mark made of figures may stand by the target alone by then. For a cause that is `null` or a supersession it is neither, so it is no doubt.
For the scheduler's whole call (class scheduler and every project) all of this goes by the marks, `isOfLimit` included, as today. A scheduler's call with some projects or none is a reading, and is judged.
An input calculation is asked by the row of the staling that `by` names. If that row is gone, or not found, the mark counts as standing: read no terms of a gone row.

### F6. The run since which it is stale
`stalingSeen` (calc:1196): `holding` stays all that concern the call; `standing` is the first that is not lapsed **and** not undone; an unlapsed one that is undone counts as lapsing now. The paper's `(one.lapsed ?? Infinity) >= since` does that. The early return at "every one lapsed" stays first, so an unmarked calculation costs nothing. Judge lazily, in the order marked, and keep the answers by marked calculation within the call: a mark by a table's supersession before them needs no judgment.

### F7. Tests and words that the paper left out
- analysis/test/workers/support.ts:792 fills the slot too, and must give the fourth argument, or new case 3 tests nothing.
- `pass(w)` in stale-for.cases.ts:203 fires every consumer that is due. New case 3 needs obligations' pass **without** analysis's hourly one. Reach it through an act on a duty, which makes obligations' pass due at once, less than an hour after analysis's last pass began. Walk that by hand first.
- New case 1 also asserts `markedStale` for Bo: none, before the pass and after it (F1). One more, small: a case's status in the undone hour stays "stale" (F2), within case 2.
- analysis/CLAUDE.md:36 ("settled as it is marked and never by how the figures read later") stays true of whom a mark concerns; line 42 is changed as the paper says.
- **Bytes.** `staleSince`'s comment from "The hourly pass that marks" to "was marked since" is 780 bytes and can be: "The hourly pass that marks lifts a mark too, where the table that superseded an input no longer does, or the figures read as before; a mark that figures read otherwise tells nobody to whom they read as before by then, nor whoever doesn't see each paper by which it was made. One undone and brought back before a pass isn't told again after a position between. With `of`, of that calculation alone. With the position to read after: the one given where nothing it may see was marked since." That is some 300 fewer, for the argument and `staleAgain`. At `standingMark` (1196) change nothing: the pass is still what moves it. Count before anything else is written, in both contracts; at most 100,000 bytes.

## 2. What was asked

**1. Decision 3:** see F1. `markedStale` was a breach that outlives the hour, and is mended for new marks. "Overdue" is no breach.
**2. "No caller keeps a position":** true. The only callers are slice/question-reading/src/now.ts:453 and slice/case-checks/src/late.ts:79; both begin at `null` at each call. slice/reevaluation polls `standingMark` and `markedStale`, and says so (feeds.ts:90). The paper's sentence in the contract is enough.
**3. Is half B worth it?** Yes. The notice asks for it, and half A alone can't do it: the pass judges by the whole record, and where the mark was for everybody no reading of project B exists in it, so asking each reading's evidence would still find one reading and tell Bea "Overdue". Weighed and dropped:
- marks made within the evidence read itself: no line in obligations, but a read that writes, and callers may ask it inside a transaction;
- putting off the change until the next pass: it needs the same question answered, and delays what is true for others;
- working out the marks without keeping them: a recorded change is told by the mark's id, which must be held.

The hour is also **less rare than the paper says**. The due date needn't pass in it: a duty long past due and met by the calculation comes overdue at obligations' first pass after a mark, so a mark undone between the two passes is enough. The two consumers have clocks of their own. It costs nothing where no evidence is marked.
**4. Cost, throwing, two answers:**
- *A list, the search, `staleSince`:* as the paper says. `calculationForCase` may judge twice, which is fine.
- *Recorded changes:* the paper names `whom.ts:66` alone. `restsSeen` (obligations/src/rests.ts:404) asks the source too, for every recorded change that rests on evidence, met ones included, and `lateStands` (349) for a reader in more projects than are told apart. So one judgment for each such change shown, while its calculation carries a standing mark. That about doubles what this read costs already. Doesn't weigh; build no memory for it.
- *The daily judging:* `outsiders` (transitions.ts:373) judges once more for each derivation, and only `calculation` is used of it. Doesn't weigh.
- *An export:* `exportRun` (calc:715) goes by A, and holds each input's fingerprint after it. The team's export reads no status.
- *Throws:* none found. `readOtherwise` is what `calculationForCase` asks for members already. The one danger is a gone input's row (F5).
- *Two answers:* in one call the feed, the status and the duty agree. `stalings` says `stands` beside `current: true` to a member's call; only the scheduler's whole call reads `stands`, so the clause in obligation-forms is enough. A slice's whole sight may differ from a member's for an hour, as today. `lateStands` uses `current` as A gives it, so "Overdue" goes an hour sooner for a reader for whom it was undone, which is right.
- *A limiting or an expunging:* each read is one stretch, and A asks the record as it is then. While an event's days are worked out again a target's norm reads as "no news" (otherwise.ts:27), so such a mark is silent for that moment. The pass does the same.
- *A copy put back:* marks and ids come with it, and A reads the figures as they are in the copy. *Old marks* without `reading`: their branch in `causeSeen` judges already; let the new function do it, so it isn't judged twice.

**5. More than was asked:** little.
- A table's supersession is lifted by B only as part of the same function. No case is written for it, and pr.md claims nothing of it.
- New case 6 (`staleSince` of one calculation) is one assertion within case 1, no case of its own.
- New case 4 is kept: it alone shows F3.
- No memory across calls, no count, no measurement.

## 3. The decisions

| | | |
|---|---|---|
| 1. Told only while it reads otherwise to that member | **Agreed**, but for a calculation taken for a case, which goes by the marks (F2) | A signed case must not miss that it is stale again |
| 2. The marks are asked again before a duty is judged | **Agreed**, by F3 and F4 | The notice asks it, and the false notice stays for good |
| 3. The papers of events and lines aren't kept | **Overruled for marks** (F1), agreed for a recorded "Overdue" | 15 lines end what the paper would leave for good; no list need be held |
| 4. Whom a mark concerns is settled as it is made | **Agreed** | Item 1280 |
| 5. The scheduler goes by marks | **Agreed**: its whole call alone (F5) | It speaks for all readings at once |
| 6. A table's supersession isn't asked at the read | **Agreed** | Nothing hidden is told by it |
| 7. `staleSince` of one calculation | **Agreed** | Else K × L judgments in `staleAt`; `staleAt` then needs no paging |

With these the notice closes whole. What pr.md tells as left: a case may call a calculation stale for up to an hour too long (the new notice of F2), marks made before keep the papers they named, and an "Overdue" already recorded stays.
