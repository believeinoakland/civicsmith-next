# The blind reading of paper.md (item 1265)

By reading alone, 30 December 2026, of `claude/sm-b15-noticed` (3cb30523e). Nothing was run, no code written. Where this and `paper.md` differ, this holds. Paths without a package are in `packages/substrate/obligations/src/`.

## Verdict

**The rule is right. The rewrite isn't chosen: it is an addition to the present code.** Ready to build with the changes below.

1. The rewrite rests on "one straight derivation by one sight". There is none: a sight of projects can't say "in K" (a match that tells no limits) nor "in C" (a calculation). `MatchSight` (`occurrences.ts:532`) has to stay and gets a sister, so `by` stays under another name.
2. The day needs no fourth thing woven through `by`, which is what made the paper's addition look big (+470). `deriveOccurrence` is already whole for the trigger that it is given: **call it once for each different trigger that the readings have,** and leave its inside alone.
3. Three readers went through every row of read-3.md on this code. A rewrite makes each row a new claim. The addition leaves them, and is likelier right at the end.

## What stands of the paper

Rule (a), (b), (c). Part 2's outcomes; entries of a calculation among the projects; part 4; parts 5 and 6; its refusals; no column, table or migration. Walked through read-3's table, both bold rows and the cases asked for (two hidden matches in two projects, any order of taking back, opened again, joining and leaving, a project's reading, a firing repeated): nobody is told a hidden thing, with what follows mended.

## What must change

**A. (c) is a fold, by the last change *told*, not the last that passes (a) and (b).** Else "ended", (unseen), "outside", (unseen), "ended" tells "ended" twice. One function goes through an occurrence's rows, oldest first, and keeps the last told. The consumer takes a reading's last change from the same fold. That alone makes "a row at every pass" impossible, provided a reading passes (b) for its own row, which B and C secure.

**B. (b) for a reading asks only what readings are made of:** the event with its day, status and naming; the match with its dates; the calculation. Not the obligation, the source's item, the norm ids of a derivation, nor the period. A reading of no project may see none of these, and would get a row at every pass. The paper names the item alone. A call is asked all, as now.

**C. Part 4 is wider than the period.** `rests.ts:313-319` keeps a change in the same way where `force` is `null` for a law (a trigger with no day) and the answer names a norm the call can't see. Both are mended alike: where `rests.force === null` and an id or a clause isn't seen, the change is told with the call's own answer for the day of `as_of`, from the fields of the version that stood at `recorded_at` (`held.versions`). Only where `force` is *absent* (rows from before it was kept) does it withhold as now, since the state may rest on it.

**D. One kind of entry for a calculation, not two.** `{source, calculation}` means "it counts for whoever is in it" (seen, and not stale). It is asked of every call, one that sees all projects too (`ownOf` returns early for `"all"`, `whom.ts`). It is made where the whole sight and that of a member in no project differ in whether it counts or is seen, or where E says so. The paper's two entries miss one that is current to the whole and stale to who is outside: a paper of A can also undo a supersession (`datasets.ts:640-650`). An entry counts only while such a difference stands: once the calculation is open to all it counts for every reading, whatever old rows name.

**E. Open point 1: built now,** since `MeasuredEvidence` is opened by F anyway. Analysis answers `bySight: true` where a cause that stands is told by sight (`by !== null`, and none with `by === null`; `stalingsOf`, `calculations.ts:1057`). Some 8 lines. Without it, whoever is in A alone is told "overdue" beside a page that says "met". Cost: such a calculation takes one of the four places though all may read it alike.

**F. Arch's answer on calculations without a target replaces part 8's mend and its open point 3.** See below.

**G. A first change that says nothing is owed** ("outside" or "back") is left out only where a change told to the call's reading, and unseen now, came before it: the paper's test for the cause. Where what came before went with a purge, it stays as now.

**H. The window.** `instancesOf` (`occurrences.ts:338`) keeps an event out by the whole sight's day. An event trigger with a limited attestation is let through whatever its day; a reading whose own day lies outside the window has no occurrence, unless a change was told to it. All others are judged as now.

**I. `changeLimits`** adds the limits of the row before only where an earlier row still says the same state and ground: only there can a repeat be read. (pending, met, overdue) needs none. The paper's filter stands: only limits in which no project of that reading stands.

**J. Said too strongly in part 5:** "neither can infer the other's". What Bo is told and its causes are right, but a change may be dated by a later pass than its day. That is no worse than a late pass; say it so. Also: "never overdue" for a day that Bo doesn't know holds only for a due date counted from it. By a stated date it comes overdue, once.

## The two finds, checked

- **A target "not met" meets a duty: true.** `analysis/src/calculations.ts:857-877` answers no verdict; `countedOf` (`occurrences.ts:612`) takes the first current and dated one, at `:737`, and `metState` says "met". `stands-on.ts:88` and `ui/subjects/src/due-met.ts:120` choose in the same way. No page names evidence today.
- **A contract's end in a hidden paper keeps every change: true** (`rests.ts:204`, `:320`; expected so at `reads.cases.ts:147-164`). It never decides a state. `periodSeen` stays as the test of whether the recorded period may be shown.

## F. A calculation and a duty (Arch; items 1246 and 995)

| What a member named and accepted, current and dated | The duty |
|---|---|
| its limit is the duty's own rule, which binds, and is met | met, or met late, by its date |
| the same, not met | as without it: by its due date |
| no target; another rule's; doesn't bind; undetermined | **undetermined**, before the due day too, with its own reason |
| several | one that is met; else one that can't be judged; else none |
| the duty is to make or publish a calculation | nothing new: a member matches the event that shows it, and a match goes before evidence |

"Its own rule": the target's norm **and** path **and** body are the duty's source and obligor, each equal. Anything else can't be judged, which says less and nothing false.

| Where | What |
|---|---|
| `obligations/contract.ts:325` `EvidenceAsk` | `rule: {norm, path, body} \| null`, from the fields (a law's or a court's source) |
| `obligation-forms/contract.ts:80` `MeasuredEvidence` | `meets: boolean \| null`; `bySight?: true` |
| the same, `:359` `UndeterminedReason` | `measure_not_judged` |
| `analysis/src/calculations.ts:867-874` | `meets`, from the kept `target` and `threshold` against `ask.rule` |
| `occurrences.ts:612`, `:737-775`; `stands-on.ts:88` | `countedOf` chooses as above. One that can't be judged gives "undetermined", rests on it, and is no match. "nothingOwed" and an ended source stay before it |
| `transitions.ts:109` `causeOf` | "undetermined" by such evidence is `evidence_read` too |
| `edge/words/src/words/codes/substrate-obligations.ts:99` | "because what was worked out for it doesn't say whether it is enough" |
| `ui/subjects/src/due-met.ts:120` | names a calculation as what met it only where `meets` is true |

**Tests turned round.** In their made-up evidence, `meets: true` added and the expectation kept: `occurrences.cases.ts:400` (its "met" at `:427`), `transitions.cases.ts:895`, `slots.cases.ts:379`, `now-and-since.cases.ts:186` (for the type), and `acts.cases.ts:302` of datasets. In analysis, `slots.cases.ts:73` expects `meets: null`: it is a count with no target. No other case has a calculation meet a duty. **Size: about +60 -15 in code and contracts, +35 -10 in tests.**

A "met" recorded by a bare count stays as recorded; the next pass records "undetermined".

## Open point 2: `parted.cases.ts:335-402`

- `:347` (`inBoth`, after the purge): "pending, discharged, discharged" becomes **"pending, discharged"**. Right by the canon: `5zj7n7` records each *change* of state, and nothing between is left to be told; a second "discharged" shows that something was withheld (`arfayn`, `8vc2p7`). Its other day of ending is lost to the list, not to the page.
- `:353-372`: no state twice in a row. Unchanged.
- `:399`, `:402`: the second "discharged" is **another occurrence**, that of the meeting of 10 January (`:390`). (c) goes by occurrence. Unchanged; if it changes, the fold is wrong.

The paper's other three stand: `events.cases.ts:107` ("undetermined", in line with the page's `undated` at `:134`), `transitions.cases.ts:889` and `reads.cases.ts:164`.

## What its readers lose

`ui/subjects` and `slice/reevaluation` nothing: the one derives by its own sight, the other is told of the duty alone. The feed tells once a pass, as now. `overdueNoticed`: a position that names a repeat left out since is refused, and the reader begins from `null`, which its contract says already. `slice/plans`: a plan's day that hangs on such a repeat goes; the first "overdue" is there to hang on. Past four entries: "late" is told only where day, match and calculation are the ones that govern for them, so they may miss a change, as ruled; the day's projects now take places first.

## Build this, in this order

1. **After 3cb30523e and `claude/ui-action` are on main,** take main in. Raise the notices for part 4 with C (`transitionsOf`) and for F (`occurrenceEvidence`).
2. **F.** Contracts, `countedOf`, analysis, words, the page. `obligations/contract.ts` is at 98,465 of 100,000 bytes: shorten first.
3. **`rests.ts`:** today's `transitionSight` becomes `changeSight`, one row by (a) and (b), with C. A new `transitionSight` keeps its signature: it reads the occurrence's rows once a call and folds them (A, G, the cause worked out anew). `isChange` is `isLacking` moved. `liveDeadlinesRead` uses `changeSight`. Then I, and `lateStands` with the day's paper and the calculation.
4. **`whom.ts`:** entries of a calculation (D), `ask` kept in `Told` with them; `limitsTold` answers `null` for them, as for K.
5. **`transitions.ts`:** limits of the trigger's attestations and status (`byEvent`, `:160`) first after the earlier rows' projects. For each reading its trigger, by its projects among those; `deriveOccurrence` once for each different trigger, **with that reading's sight,** since a due date anchored on the event reads the event again (`calendar/src/due.ts:240`). Only the evidence is asked with the whole sight and chosen by entries, by one more argument that is the call's own sight elsewhere. A reading's trigger, `rests`, `calledOff`, key and `daysFrom` come from its own derivation. Rows are apart by the day, its paper and the status's too. H. `PART` counts derivations; the last instance gone through is where the next firing goes on.
6. **Last change of a reading:** the fold with B, by the very sight it was derived with.
7. **Read the new cases against the code,** then `seen.test.ts` first and alone; then each changed package once.

**Tests:** the paper's four, and in the same cases: no row added by a second pass for a duty whose own paper is A's (B); a law with no day and a hidden later norm (C); a calculation current in A and stale outside (D); in analysis one table of the verdicts of F.

**Size, a guess:** about +620 -190; in `src/` +370 -130. The paper's rewrite with F and E would be some +760 -440.

## Raised apart, not built here

**A due date counted on a hidden line between offices.** The whole sight's calendar walk (`calendar/src/due.ts:130`) may take the closed days of an office above that Bo can't see, and the recorded due date is told to him. It is so on main, with or without this unit, and calendar must first say which line it went by. The builder reads `substrate/organisations`' sight of a line, then raises it as a flaw on `transitionsOf`.

## Whose

**Arch's:** the ruling's number and the fold of F at `kqg8pf`, whose text doesn't yet say what a calculation must show; and to confirm one reading of his answer, that a bare figure makes the duty undetermined before its due day too. **Bob's:** nothing.
