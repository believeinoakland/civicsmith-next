# six-plans: left for the next writer (after part 5 of 6, what a reply changes)

**Branch** claude/six-plans, pushed. Merged in: six-escalation (883e56d7), six-filings, origin/main, w13-case-preparation, six-success-records, w14-action-dates (all as of 26 Dec 17:30 UTC). In compose.ts `registerDeterminations` takes `determinationsForCases(successes)` whole (dt-1 is in).

**Built** (packages/slice/plans; read CLAUDE.md "How it is built" and the head of src/state.ts first: they name every file and fact). Parts 1 and 2: the spine, matters, a plan opened and changed. Part 3: options.ts (judgeStates, writeRun, adoptInto, judgeOption, decideRun), option-dates.ts (dateNow, dateShown, certainDay, remindOf, dropReminder, remindRun), option-shown.ts (optionShown, serving, supportOf, marksOn, preparationShown), starting.ts (judgeStart, beforeRun, startRun), proposals.ts (optionSeen, adoptedProposal, plansResting), compared.ts (the baseline of an option).
Part 4: phases.ts (laidOf, waitFor, standing, phasesOf, waitsOnHiddenCure), laying.ts (layRun, asideRun, judgeRun), scenario-shown.ts, checks.ts (checksOf), noteScenario and startCompared in compared.ts. `PhaseHeld.since` is gone: the layouts tell it.
Part 5: consumer.ts (its table of work at the head), marks.ts (markPlan, plansMarks, settleReviewed, repliesThatMarked), reached.ts (plansReached), promises.ts, rebuild.ts, moveReminders in option-dates.ts, marksGiven in sight.ts; compared.ts keeps a digest for each date and each matter.
Still declared: closePlan, "keeping it going", "reading it", planWhole, PLAN_ITEMS.

**How to go on**
- An op: its parser and handle in declare.ts (`act`, `look`, PARSE), its run in its part's file, one line `provide(...)` in start.ts. declare.ts may take no value of state.ts (a circle at load). `python3 <this folder>/bind.py <item>...` binds items in contract.ts; add their imports by hand (`name as nameImpl`). `t.sh <test file>...` here formats, type-checks and runs test files, printing failures alone.
- An act on a plan: `actOn(state, ctx, { plan, seen?, overStale?, prepare?, write, arms? })`; within another package's transaction `actWithin(joinTransaction(open, store), ...)`. `Working` has `door` too. In `write`: `k.begin()`, `.write(slot, text)` or `.replace(...)`, rows, then `.done(did, { on, said, why })`; a move of the plan by `move(...)` after `done`. `tellRecord` runs by itself.
- Rows into an append-only table go by `appendTo` (state.ts); an index on one can't name `write_order`.
- What an act says beside words is typed in `Said` (rows.ts).
- An act that answers the plan ends with `planAfter`; `planShown` still says `closing: null`, and `with: null`/`next: null` for a pause, a rhythm and a checkpoint (scenario-shown.ts): part 6 (`with`, `next`, closing) puts its own in, noting what is withheld on the `Withheld` it makes; `checksOf(door, withheld)` and `headOf` come last.
- Inside a transaction ask `doneNow`, `infractionOf`, `offeredNow` (at once); outside, `groundOf`, `doneFor` (wait, once for a door), then `standsOf(about)`, `firstReached(about, reaches)`, `offersOf`. firstReached is shown by the cases of scenarios.
- An act given no reading of the plan (`seen`) goes by `actAdding` (acting.ts), whose refusals have no `plan_moved`: prepareOption, takeUpItem, commentOnPlan, saveReport, too.
- A phase: `await phasesOf(door, scenario)` gives each `PhaseStood` (answers.ts): `started`, `on`, `due`, `judged`, `turnedOn`, `unseen`, `untold`. `due` is `null` while the scenario is set aside. Inside a transaction: `standing(door, scenario, waited)` by a `waitFor(...)` asked in `prepare`.
- `recordReview`: `actOn({ plan, seen, overStale: true, write })`; in `write`, after `done("reviewed", ...)`, `if (stillSo) settleReviewed(tx, door, act)` of marks.ts; and its NOTE row. `reviews` of world.ts stands in for it: put the op there.
- A row missing in `baseline` (an option's `support`, a phase's) is work for the consumer, which notes it and marks nothing. Whoever makes such work, or a reminder of an option already started, says `arms: true` to `actOn`.
- `State.asOf()` is the present to the second: what `substrate/obligations` takes as `asOf` (it refuses milliseconds).
- Part 6: a checkpoint is due where `due !== null && due <= today && judged === null`, ahead where only `due` is later. The day's key holds the condition (`conditionSpelled`). `seesAct` hides the judgment of a phase that a hidden cure started.
- Part 6: an item of preparation is listed by an act that writes its words into the slot `NEEDED` (option-shown.ts), and `preparationShown` answers it. A reminder ends where `doorOf` gives none or `opened`; one still to move isn't shown where `dateNow(...).clock?.reminder` is set. Closing: write the reason into any slot and give it as `why`, what would be done differently into the slot `DIFFERENTLY`; `freeKeys(tx, plan)`; then `move`. `remindOf` refuses a closed plan already; no case shows it yet, nor that a reminder is taken off there.
- Still to register in startPlans: the producer of items. `PlansStart.whole` door: `wholeDoor`; eyes `wholeEyes(eyes)`.

**Tests:** plans (2 cases), matters (7), options (7), scenarios (6), replies (6), shapes (each look the assistant may call): all pass; run the whole package only at the end. family.ts starts action, holds, dates, filings, escalation; `absent(...)` for items, journal, watches still (tools/world-following). STAND-INS in world.ts: `reads` (readActionPlan), `reviews` (recordReview), `marksOf` (stays). `started`, `writes`, `decides`, `starting` go through the real ops. No walk of the state tables yet: the last writer's one test.

**Notices:** met in code: n8r7adkta, nemag8xpe, nxm14zc0f; ntyfccyqs, nvj42kkrp, nkg5p4ppm, np8r8egk5 (whole now); their share of n4tscx3jk (plansResting is in; only the root's registering is left) and n81m164bb (adoptOption is slice/plan-replies'). n2t9pdhcp (part 5). n4y7ew6m4 is slice/plan-replies'. None closed: by the lander.

**Contract changes:** none but binding. Four points left (new: `repliesThatMarked` answers an empty page to a position it never gave), with wording, in docs/engineering/slices/port/owed/six-plans.md. A new dependency: substrate/organisations (`holderAt`, for `OptionTo.heldBy`), by its op alone, so nothing more is given at the start; the root starts it before.

**Decided, with the tradeoff** (all under "Decided" in six-plans.md; these are not there):
- Text sent back unchanged keeps its first act: expunging it empties all; the page names the older act.
- `checkpoint_judged` is no decision in the log; a return to undecided is (`option_decided`).
- Next routes: of the latest reply the call is given, a settled one too.
- A mark on a phase falls with a new layout whoever saw it, since it tells of what stands no more.
- Order of refusals: session, capability, plan_unknown for one unseen, position, closed, moved. (In actOn sight comes before all of them.)
- A plan of no project has no `opened`; strangers see none.
- An option's summary may hold more than one line; a date's words are bounded as a note is.

**Flaws for the session that finishes the others' branches** (on no main):
- packages/slice/escalation/contract.ts, `escalationHistory` (src/declare.ts:104 admits `interface` and `assistant` alone): nothing tells the scheduler's context, or a call for a member away, when an escalation came to a stage or state. So a phase waiting on a stage, or on stopped/ended, is `undetermined` to the consumer, and never marked opened (part 5), nor told in an item made for one away. Wanted: `EscalationListed.reached`, each stage and state with its instant, in order, at once; then `movesOf` of done.ts reads it and `firstReached` needs no change. MUST be there before this lands, or part 5's promise (`phase_opened`) fails for such phases.
- packages/slice/action-dates, `outwardActs(...).movedAfter`: lacks `expunged`, which `SlotMoved` of slice/case-checks on main asks; app/plane/src/dates.ts:30 doesn't compile for it.
- packages/slice/case-preparation/test/workers/world.ts:261: the stand-in of `DeterminationsForCases` lacks `restsOn` (new with claude/six-success-records).

- On main, its notice raised (nkx9tt3h6, 26 Dec, on `occurrencesOf`; the package's key is k7jj2s): substrate/obligations offers the occurrences of a duty by an op for members and the assistant alone, so a phase that waits on a duty's FIRST occurrence is `undetermined` to the consumer and never marked opened. A phase that names its occurrence reads well (`occurrenceAt`). Wanted: a function for a call of any class; then `readFrom` of phases.ts calls it. Needed before part 5's promise holds for such phases.

**Possible questions for Bob:** none.
