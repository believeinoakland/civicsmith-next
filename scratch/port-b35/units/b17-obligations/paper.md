# The open flaws of substrate/obligations (nyrzdebv5, nhsc7w00f, n3nmrzcw6)

On paper only, 30 December 2026, by reading `claude/sm-b17-obligations` (cf96f9d8c, the head of 1298). Nothing was run, no code written. Paths without a package are in `packages/substrate/obligations/src/`. "The joint" is `claude/ui-action`, not on main today.

**A** is a project, Ann is in it, Bo isn't. A **reading** is the projects that a member is in, of those that matter for one occurrence (`whom.ts`).

## In short

| | Flaw | Mend | Contract | Blind reading |
|---|---|---|---|---|
| 1 | nyrzdebv5 (1): force asked at both ends | every day of `inForceTurns` between is asked; one like of it in `ended.ts`, one in `handle.ts` | none | the main part no; the two likes yes |
| 2 | nyrzdebv5 (2): an override that doesn't bind the obligor | it counts only where its norm binds them; not known leaves the duty standing | `substrate/norms`: one optional field | yes |
| 3 | nhsc7w00f: a change goes from everybody with a hidden paper | what a source said is kept in a row of its own, which alone goes | none in its types; one new table | yes |
| 4 | n3nmrzcw6: a day still to come meets a duty | what met it counts once its day has come | comments of `substrate/obligation-forms` | yes |

**Order: 1, 3 and 4 now, in one pull request. 2 after the joint is on main** (reasons in part 2). nyrzdebv5 is then parted: its (2) needs a notice of its own, so that (1) can close.

`obligations/contract.ts` has 98,869 of 100,000 bytes and needs no change by this paper. `norms/contract.ts` has 99,989, which is what part 2 has to reckon with. `obligation-forms/contract.ts` has 52,314.

---

## 1. Whether the source was in force over several days

**Cause.** `over` of `force.ts`, for an imprecise trigger or due date:
- It asks the first and the last day. Where the source is a whole text and both answer "in force" by the same version, it stops there (`isWhole`). The comment says that one version stands for one stretch of days. That is so of the version, and not of the answer: a second version that covers some days between makes these undetermined (9zvv73).
- Else it asks each day, up to 366 (`EACH_MAX`), and past that says "not known" though it could be told.
- `forceBehind` reads `laterVersions` on the two ends alone, so what an answer turned on in between is left out.

**The rule.**
> Over several days a source was in force, or wasn't, only where it is so on each of them. It is asked on the first, on the last, and on every day between on which `inForceTurns` says that the answer may turn. Where they differ, or one isn't known, it isn't known. A bound left open leaves it not known, as now.

One function, `daysAsked(state, ctx, source, days)`, gives these days; `over` and `forceBehind` both use it. The turns are read once for each `forceReader`, by the reader's own sight, and are never kept or shown. `isWhole` and `EACH_MAX` go. What is answered for "not known" stays as it is made today, from all the days asked: the first undetermined answer, else the versions named. A refusal of `inForceTurns` (`norm_unknown`, `portion_unknown`) gives no turns; `inForceOn` then answers undetermined on each day, as now.

**Two likes, by rule 10 of BUILDERS.md.**
- **`ended.ts`, `lastBefore`.** It looks for the last day in force by steps that double, and can step over a stretch. With a version of 2024 recorded before one that ended in 2020, the days between them read "past its end" (`amongVersions` answers by the one recorded last). The step can land there, the last day comes out as in 2020, `wentOn` then finds a version that started later, and the end isn't told: the duty stays "overdue" though its law had ended in 2024. Mend: go back from the due date through the turns of the source, and of each norm outside its instrument that superseded it; the last day is the one before the latest turn on which it was not over. The search by halves goes too.
- **`handle.ts`, `bindingReader`.** For an imprecise day it asks the earliest day alone, and leaves a duty out that came into force later in that month. The contract says "in force for that date or undetermined". Mend: `forceReader` over the band; left out only where the answer is no on every day.

**What a member sees change.** Beside such a duty, "it isn't known whether what it rests on was in force" where that was not said. It stands as before, overdue too (0f52ww). A band of more than a year that was "not known" may now be told. By the likes: some overdue duties read "the source ended on"; a person's page lists a duty that it had left out.

**Relied on by.** `occurrencesOf`, `occurrenceAt`, `overdueNow`, `setAgainst`, `standsOn`, the consumer: all through `forceReader`, no change in them. `dutyEnded`, `dutiesEnded` and `normEnded` (slice/action-dates) go by `endReader`.

**Cases.** (a) A whole law in force at both ends of a month, a second version that covers a week of it: the duty stands, `undetermined`, both versions named, and `standsOn` names both. (b) The same with the portion overridden for that week. (c) Not in force at either end, in force between: the duty isn't dropped. (d) A band of two years in force throughout: told so. (e) The end in 2024 with the versions recorded in the other order. (f) `bindingReader` by a month.

---

## 2. An override by a norm that doesn't bind who owes

**Cause.** `inForceOn` (`held.ts:252`) hands on what `inForce` answers of the portion. `overriddenAt` of `substrate/norms` applies every standing override to everybody. `holdsBy` (`force.ts`) makes "overridden" a "no", and the occurrence is none. Nothing asks whether the overriding norm binds the obligor. So a police order that displaces a city policy also takes the library's duty away.

**The rule.**
> For a duty, a portion is overridden on a day only by a norm that binds the obligor on that day (`binds`). One that is known not to bind them (`benchmark`) is as none. Where that isn't known, it isn't known whether the source was in force: the answer is undetermined, by that override, and the duty stands with the doubt beside it.

| Overrides of the portion that displace it on the day | The source's answer for this duty |
|---|---|
| one that surely displaces it and binds | overridden, naming that one, though another was recorded first |
| else one that may displace it and binds, or that displaces it or may, and whose binding isn't known | undetermined, `overriddenBy` that one |
| else none that counts | what the norm answers without them, with its own reason and version |

This is asked in `inForceOn`, the one place, so `readObligation`, `powersOf`, `bindingReader` and every occurrence go by it. It takes the obligor beside the source; `ownReading` (`rests.ts`) gives that of the version that stood then. A power under a displaced portion is held by an office that the overriding norm doesn't bind, and undetermined where that isn't known.

**How "without them" is asked.** It can't be put together above. `versionInForce` is of the whole norm and loses a repeal of the portion alone; and "overridden" hides that the portion's own bounds may be undetermined. So `InForceAsk` of `substrate/norms` gets one optional field:

`readonly without?: (by: NormId) => boolean`, which leaves out each override by a norm of which it is true.

`overriddenAt` passes over these. `obligations` then asks at most three times, and only where the first answer is, or names, an override: as now; without those that don't bind; and without those of which that isn't known either. The last tells "overridden" from "not known". Some 15 lines here and 6 there. The comment and the field take about 190 bytes, and 11 are free, so the comments of `norms/contract.ts` have to give about 200 first. If `claude/sm-b17-low-flaws` or another unit opens that contract for nh6e832yy (portions within portions), the two belong in one change.

**To whom it is told.** Whether a norm binds can rest on a paper that some don't see. Then each reading is asked by its own sight, as now, provided that:
- `limitsBehind` (`whom.ts`) also finds, for each overriding norm, what `bindingTurnsOn` gives for the obligor: the document of each fact, the attestations of its events, the documents of the lines, and each law and each norm that leads to it by `follow`. What it misses is told to nobody.
- `forceBehind` names the same for the answer, "in force" too, wherever an override stands that isn't over: that it was put aside is then what the answer turned on.

**Over several days** `daysAsked` also takes `BindingTurnsOn.days` of each overriding norm, and the turns of each law that imposes it.

**Why after the joint.** Three things that this needs are there and not on main: the document of each fact, the days, and that a norm of a body binds its departments. Without the last, every city policy that overrides another would read "not known" for each department: such duties would come back, overdue with a doubt, and go again when the joint lands. Without the first, a paper of A could take a duty from Ann's reading or from Bo's and nobody would be told apart. Built before, it would be a mend with a known fault.
And norm-binding's own part of n98e54kzd (the days of each imposing law, and the day before each turn) should be there too, or a binding that stops for some days between is not seen. If it isn't, `daysAsked` takes the laws' turns itself, as above.

**What a member sees change.** The library's duty is there, pending or overdue. Where it isn't known whether the order binds, the duty is there with the doubt. The page says for that reason only "it isn't known whether it was in force" (`whyUntold`, `ui/subjects/src/due-working.ts:337`). It should name the other rule and say what is missing: one phrase in `edge/words`, "Another rule took its place, and it isn't known whether that rule binds this office", and its test in `whyUntold`.

**Relied on by.** Nothing changes for others who ask `inForce`; the field is optional. `slice/norm-answers` has the same flaw (nhqchj493 (2), Port's) and its own way (`displacing`). `substrate/analysis` (`compute.ts:271` and `:595`) judges a threshold by `inForce` in the same way and asks no binding of what overrides it: **to be raised on analysis**, not mended here.

**Two tests turn.** `force.cases.ts:83` and `powers.cases.ts:381` override by an order that nothing shows to bind the office. Each gets the adoption that binds it, and keeps what it expects.

**Cases.** (a) Overridden by an order that binds the board: none, as now. (b) By one that a record shows the library to be outside: the duty stands, "in force", no doubt. (c) By one of which nothing is recorded: stands, undetermined, naming the order; overdue once it is due. (d) Two overrides, the first not binding, the second binding: overridden by the second. (e) (b) with the portion repealed by itself since: not in force, by the repeal. (f) The record that the library is outside is a paper of A: Ann's duty stands without doubt, Bo's with it, each told once. (g) An adoption of the order that starts in the middle of an imprecise trigger: not known. (h) A power by (b) and by (c). In `substrate/norms`: `without`, with two versions and with a portion's own end.

---

## 3. A change taken from everybody with a paper that some didn't see

**Cause.** `recordPart` (`transitions.ts`, `record`) writes one row for all readings that come to one state. It records the answer of the source as those have it who see the most (`told.at(-1)`), and `daysFrom` (`behind.ts`) puts the documents that this answer cites into the row's `documents`, among those that its trigger's day was read from. Two things then go by that one list and don't tell them apart:
- `daysStand` (`rests.ts`): once one of these is deleted, the row counts for nobody;
- `datedBy` and `takeVersions` (`expunged.ts`): the row is expunged, and the next pass records the state anew.

Yet such a state doesn't rest on that answer. "In force" and "not known" give the same state (0f52ww). Only "owed no more" does (`back`, `ended`).

**The notice's mend, and what it leaves.** It would record the answer of whoever sees the least, with the documents of that answer. That is small (some 15 lines, as `Rests.own` does for a contract's period). It leaves two holes:
1. A paper that was open as the change was recorded, was limited to A afterwards (72kdx3) and is then expunged: Bo's "Overdue" goes and comes again all the same. That is the ordinary way of a paper received in confidence.
2. The recorded answer would be shown to nobody any more wherever the readings differ: each would be told what they read of the source today. What was known on the day is lost for Ann, who saw all of it (y3fgrd, ar2gpe).

**The rule.**
> A recorded change goes with a document only where its state, or the day that it tells, was read there. What its source was read to say beside it is a thing of its own: it goes with the documents that it was read in, the change stays where it was in the order, and whoever sees it is told their own answer.

**How.** What was recorded can't be rewritten in place, and written anew it would come last in the order, be read again after every position, and be noticed twice. So the two are kept apart from the start:

| | Table `transition`, as now | New table `source_said` |
|---|---|---|
| Key | obligation, occurrence, state, instant | the same |
| Holds | the state, cause, trigger, the derivation without the source's answer, what it rests on | the source's answer, the end and its last day, `documents` |
| `documents` | those of the trigger's day or item; and, for a change that says that nothing is owed, those that say so | those that the answer cites (the second half of `daysFrom`) |
| Goes with | its own documents | its own documents |

- **Read** (`restsSeen`): the answer recorded, where its row is there, its documents stand, and the call sees all that it turned on; else the call's own, as now. That is one more reason for "own", and no new way. `daysStand` keeps its form and means the change alone.
- **Expunging**: a row of `source_said` that cites the document goes, with a mark for whoever could see it (`keepChangeNote`, tnxf4b). The change stays. Nothing is told to the feed and no pass is marked due, since no state changed. Of a duty adopted from the document's text, the row is written again without its places, which now touches no order.
- **A change that owes nothing** goes with the documents that say so, as now, since without them it isn't so.
- **Rows of before** hold the answer in the derivation, and are read and expunged as they are now.
- `takeRecorded`, `heldOf`, `placedIn`, `obligationsExpungedUnderHold` and `readings.ts` name the new table wherever they name `transition`.
- `limitsOf` counts a row's `documents` as limits. It then no longer counts those of an answer that limits nobody, as its own comment says already.

**The like of it among changes that say that nothing is owed.** One row may be told to A and to B, by a paper of each, and holds the documents of the first alone. If A's is expunged, B's "discharged" goes with it and is told again. Mend: a reading joins a row only where all documents of that row are among those that its own answer turned on; else it has a row of its own, a second later (`WAITING`). The smallest come first, as now.

**A flaw that this also ends, found here.** `takeVersions` takes all recorded changes of a duty adopted from an expunged text and writes them again, without their places. They then stand last in the order (`write_order`), so `overdueNoticed` gives each "overdue" of them once more after a position that names another duty's, and `transitionsOf` of all duties, asked by a day, can end before it reaches them. By this part only the answers are written again. **To be raised on `overdueNoticed`,** and closed by this unit.

**What a member sees change.** Bo: nothing goes and nothing comes twice. Ann: her "Overdue" stays too, where it went and came again an hour later; the reason beside it is then her own reading without that paper, with the note that something went. This goes further than the notice asks, for the same reason: she was told of one lapse, and there was one (6t0dsw).

**Relied on by.** `transitionsOf`, `stateKnownOn`, `changeSeen`, `overdueNoticed`: the same form. `changeLimits` (slice/plans) names fewer limits where only the answer was read in a limited paper. `slice/reevaluation` hears from the feed as states change, and no longer when only the paper of an answer goes; that the law reads otherwise is told by the feed of `substrate/norms`, as for any correction of it today. **The reader should check that no reader of the feed counts on the first.**

**Cases** (new file `test/workers/source-said.cases.ts`): (a) the notice's: Bo and Ann, before the hold, under a hold and after it; the position of `overdueNoticed` gives nothing more. (b) The paper open, limited afterwards, then expunged. (c) Papers of A and of B in two answers. (d) "Ended" told to A and to B by a paper of each, one expunged: it goes from that one alone. (e) The trigger's own day in the expunged paper: goes and is recorded anew, as now. (f) A duty adopted from the text: nothing is noticed again. (g) A file that gave way, for (a). (h) A contract's period in a limited clause. `resting.cases.ts:303` and `:464` should stand as they are: their dated changes go by the trigger's day.

**Size, a guess:** +150 -60 in `src/`, one table with its migration, one reading. **The other choice** is the notice's own mend, +15, with hole 1 raised as a notice and hole 2 taken. I recommend the table: hole 1 is the flaw itself by another way.

---

## 4. What met a duty before it happened

**Cause.** `metState` (`occurrences.ts`) holds the day of what met a duty against the due date alone. `datesBy` hands it the day of the governing match or of the calculation that counts, and nobody asks whether that day has come by `asOf`.

**The rule.**
> What met a duty counts from the day on which it surely happened. While its first moment lies after the instant asked of, the duty stands as though nothing had met it, and what was matched is kept and shown beside it. While that instant lies within the days that it may have been on, and the last of these is still to come, it isn't known whether it has happened: undetermined, `match_undated`.

| The day of the match or the calculation, at the instant asked | The duty |
|---|---|
| its first moment is still to come | as without it: pending; overdue once it is due |
| it is today, known to the day | counts |
| "in February", asked on the 10th | undetermined (`match_undated`) |
| its last day is today or past | counts: met, or met late, by the due date, as now |
| a match with no day | undetermined, as now |
| a match to an exception | discharged, as now |

- "Today" is the local day of the instant (`dayOf`), and a time of day is held against the instant itself.
- **The match still governs.** One that it corrected doesn't come back, as with a match taken back (nee22w). Measured evidence does count meanwhile, since nothing has met the duty yet.
- **A calculation** whose day is still to come is passed over before `countedOf` chooses, so that it hides none that counts, nor makes a duty undetermined that is overdue without it.
- **A payment** is dated by the event that it concerns, and goes by the table. One dated by its accounting period alone counts from the period's first day where every fact of it says that the money has gone (`MoneyFact.phase` "actual", `stage` "paid" or "collected"): the period then says when it is booked. Any other goes by the table, so it is not known before the period's end.
- It is asked of `asOf`, and not of the withdrawal's instant: what was done after a withdrawal still says that it was met, as now.

One function, `hasCome(state, when, asOf)`, answers "no", "not known" or "yes". Four places take the match's being there for its counting, and must ask it:

| Where | What goes wrong else |
|---|---|
| `occurrences.ts`, `datesBy` | the flaw |
| `overdue-now.ts:154`, which passes over every occurrence that is matched | a duty matched to a day to come is overdue on its page and missing from what stands overdue |
| `rests.ts`, `lateStands` | who is in more than four projects isn't told "overdue" |
| `stands-on.ts`, the match or else the evidence | what the state does rest on isn't named |

`matchRemoved` tells of what went of the evidence, too, while the match doesn't count.

**Recorded changes.** While it is to come, the change rests on no match, so it is told to all alike and tells nobody that there is one. On the day, "met" is recorded with the cause `matched`, within the hour that a pass takes. A "met" recorded too soon stays as recorded, and "pending" or "overdue" follows it.

**What a member sees change.** Such a duty reads "Pending" or "Overdue" and names what it was matched to. The page heads that with "What met it" (`due-met.ts`, `metBy`). Where the state is pending or overdue beside a match, it should be "Matched to something still to come": one phrase in `edge/words` and one line in `ui/subjects`. No new field is needed: only such a match stands beside these two states.

**Contract.** No type changes. In `obligation-forms`, the comments of `Match` and of `Occurrence` say the rule, and that of `UndeterminedReason` that `match_undated` covers days not all past. `matchOccurrence` refuses nothing new: a meeting may be matched before it is held, and its day may still move.

**Relied on by.** `slice/plans`, `slice/understanding` ("Noticed"), `slice/reevaluation` and `substrate/like-cases` go by the state, and I found none in `ui`, `slice` or `substrate` that takes `match` for "met" (searched by name). The builder looks through each `matchOccurrence` in the tests of the seven other packages that call it (ui/subjects, substrate/datasets, and in slice/: plans, case-evidence, understanding, question-reading, case-checks), for an event after the clock; I haven't.

**Cases** (new file `test/workers/ahead.cases.ts`): (a) the notice's: pending on 10 February; met on the 20th, cause `matched`; recorded so. (b) Due before the event: overdue on the page, in `overdueNow` and in the feed once; then met late. (c) An event today. (d) "In February" on the 10th and on 1 March. (e) A match to come beside a calculation that meets it. (f) A calculation to come beside one that isn't judged, and alone after the due date. (g) The event put off, then given a day. (h) It corrects an earlier match: that one doesn't come back. (i) Read as of a past instant. (j) Ann's match to come in A: Bo and Ann are told the same, until it comes.

---

## Which parts need the blind reading

**Plain mends:** part 1 without its two likes. It adds a doubt that the record holds already, by each call's own sight, and changes no contract. The page's phrases in parts 2 and 4 are read with the code.

**To be read blind:** the two likes of part 1 (a duty may read as owed no more; a person's page lists more), and parts 2, 3 and 4 whole.

## Open points for the reader

1. **Payments** (part 4). Beside this, `matchOccurrence` takes any money fact for a payment, and nothing in `src/` asks its phase: a figure that was only proposed or adopted, or money encumbered, makes a duty to pay "met" once its period is over. That is another flaw, on `matchOccurrence`. **To be raised;** I would mend it in this unit if the reader agrees: such a fact leaves the duty not known, since it doesn't say that the money went.
2. **"Not known" before the due day** (part 4, "in February" asked on the 10th): undetermined, or pending? Undetermined says that it may be met already.
3. **The table or the small mend** (part 3).
4. **Ann keeps her "Overdue"** (part 3): does anything count on its going?
5. **Part 2 waits for the joint:** is there a part of it that is right without? I found none.

## Nothing here is Bob's

For Arch: the rules of parts 2 and 4 are new readings of `q8750j` with `m2h4y2`, and of `nee22w` with `kqg8pf`. Their texts say neither yet, so each needs a ruling's number and a fold.

nw2fjvpk8 (a contract's end in a hidden paper), still open, looks mended in this base by `Rests.own`. Whoever closes notices should look; I didn't go through its cases.
