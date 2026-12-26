# six-plans: left for the next writer (after part 2 of 6, matters and the plan)

**Branch** claude/six-plans, pushed. Merged in: six-escalation (883e56d7), six-filings, origin/main, w13-case-preparation, six-success-records, w14-action-dates (all as of 26 Dec 17:30 UTC; the middle ones since main's slice/case-checks didn't fit the older ones). In compose.ts `registerDeterminations` now takes `determinationsForCases(successes)` whole (dt-1 is in).

**Built** (packages/slice/plans; read CLAUDE.md "How it is built" and the head of src/state.ts first):
tables.ts (all parts), rows.ts (PlanRows, typed), state.ts (state tables as data, positions, `today`), sight.ts (doorOf, planAt, Eyes, Withheld, seesMark, marksStanding, seesAct), words.ts (writtenAt, Writing), seen.ts, acting.ts (actOn), surface.ts (bundle type, beginPlan, move, tellRecord, PLAN_TEAM_TEXTS), expunge.ts (op and feed), readings.ts, answers.ts (types only), start.ts, values.ts (textOf, matterKey, conditionSpelled, bounds, everyItem for pages of another package).
Part 2: matters.ts (liveOf, judgeAbout, groundOf, offersOf, matterShown), done.ts (doneFor, standsOf, firstReached, lineBack), changing.ts (openRun, changeRun, planAfter, freeKeys), shown.ts (planShown, headOf, DIFFERENTLY), slots.ts.
Bound: PLANS_PACKAGE, PLANS_READINGS, the four id kinds, PLAN_TYPES, PLAN_TEAM_TEXTS, startPlans, PLANS_PAGE_MAX, PLAN_MAX, planAt, expungeFromPlan, plansExpungedUnderHold; openPlan, changePlan, planReader, planMarkable, mattersOutside. All else is declared still.

**How to go on**
- An op: its parser and handle in declare.ts (`act`, `look`, PARSE), its run in its part's file, one line `provide(...)` in start.ts. `python3 <this folder>/bind.py <item>...` binds items in contract.ts; add their imports by hand (`name as nameImpl`).
- An act on a plan: `actOn(state, ctx, { plan, seen?, prepare?, write, arms? })`. In `write`: `k.begin()`, `.write(slot, text)` or `.replace(...)`, rows, then `.done(did, { on, said, why })`; for a move of the plan also `move(...)` after `done`. `tellRecord` runs by itself. openPlan has no plan yet: `state.secret()`, then `state.transact` with `callRefused` + `gate` judged inside, `beginPlan`, matters, `.done("opened", ...)`, `tellRecord`.
- One act of several options (decideOptions): one act each, the first holds the reason, the others give the same `why`.
- Rows into an append-only table go by `appendTo` (state.ts); a statement can't add them, and an index on one can't name `write_order`.
- What an act says beside words is typed in `Said` (rows.ts); a new kind of fact goes there. `DECISIONS`, `SETTLED_BY`, `OPTION_MOVES` are in state.ts.
- Every act that answers a plan ends with `planAfter(state, ctx, plan)`. `planShown` still says `options: []`, `scenarios: []`, `checks: []`, `marks: []`, `closing: null`, and `with: null`/`next: null` for a pause and a rhythm: parts 3 (options), 4 (scenarios, checks), 5 (marks on no option), 6 (`with`, `next`, closing) each put theirs in, noting what is withheld on the `Withheld` it makes; `headOf(door, withheld)` comes last, since `suspectedAlone` turns on the whole.
- Asked of a matter: `groundOf`, `doneFor` (both wait, memoized for a door by `Eyes.once`), then `standsOf(about)`, `firstReached(about, reaches)`, `offersOf(infraction, about)`. Documenting is begun where `done` has a `drafted`. The types of answers.ts for these changed: `Done.at` is null for a draft; `untold` is {action, escalation}; `moves` instead of `reached`. firstReached has no test of its own: part 4's cases of a phase that waits on a matter show it (stopped, reopened, an earlier escalation).
- Part 6, closing: write the reason into any slot and give it as `why`, what would be done differently into the slot `DIFFERENTLY`; `freeKeys(tx, plan)`; then `move`.
- MATTER_KEY is written by `takeKey`, freed by `freeKeys`; its rebuild is part 5's `plansRebuild` (it is `derivedFrom`, so it must be named there), of open and paused plans' matters not taken off.
- PROMISES_MET has a column `adopted`: part 5 writes a row for EVERY matter of a plan it asks about (adopted 0 where none was), since `met` reads a matter with no row as not told.
- A matter whose norm the call may not see is left out whole (`Eyes.outcome`).
- Part 4 writes PhasesOf, JudgmentCounts (answers.ts). `PlansStart.whole` door: `wholeDoor`.
- Still to register in startPlans: the consumer (5), the producer of items (6).

**Tests:** test/plans.test.ts runs spine.cases.ts (2), test/matters.test.ts runs matters.cases.ts (7); all pass. family.ts starts action, holds, dates, filings, escalation; `absent(...)` for items, journal, watches still (tools/world-following). deeds.ts: a breach, determinations, cures, escalations, letters of actions. STAND-INS in world.ts, each replaced by the real op when bound: `reads` (readActionPlan: calls planShown), `started` (an option written and started, by rows: part 3), `marksOf` (stays: the world starts no kernel/authority). No walk of the state tables yet: the last writer's one test.

**Notices:** n8r7adkta met in code. Met in code by part 2 besides: nemag8xpe, and its share of n4tscx3jk and np8r8egk5. Read, for the parts: n4tscx3jk (plansResting 3), np8r8egk5 (3, 4), nxm14zc0f (3), n2t9pdhcp (5; sight and settling rule stand), ntyfccyqs (4), n81m164bb (3), nvj42kkrp (4, checks), nkg5p4ppm (4). n4y7ew6m4 is slice/plan-replies'. None closed: by the lander.

**Contract changes:** none but binding. Three points left, with wording, in docs/engineering/slices/port/owed/six-plans.md: "whose words" says search holds no words (it must: TeamText gets a bundle alone); "what is withheld" to name the norm; a plan's document holds about 900 KB of words.

**Decided, with the tradeoff:**
- Text sent back unchanged keeps its first act: expunging it empties all; the page names the older act.
- `checkpoint_judged` is no decision in the log; a return to undecided is (`option_decided`).
- Next routes: of the latest reply the call is given, a settled one too.
- A mark on a phase falls with a new layout whoever saw it, since it tells of what stands no more.
- Order of refusals: session, capability, plan_unknown for one unseen, position, closed, moved. (In actOn sight comes before all of them.)
- A plan of no project has no `opened`; strangers see none.

- Part 2's decisions, with tradeoffs: under "Decided" in six-plans.md (cures read along the line; offers never withdrawn; recognition only where all is seen; suspected again though the question was set aside; `undetermined` with any part of a determination withheld).
- Mended in the spine: `State.today` was always null (`localDay` takes an instant written to the second alone).

**Flaws for the session that finishes the others' branches** (on no main):
- packages/slice/escalation/contract.ts, `escalationHistory` (src/declare.ts:104 admits `interface` and `assistant` alone): nothing tells the scheduler's context, or a call for a member away, when an escalation came to a stage or state. So a phase waiting on a stage, or on stopped/ended, is `undetermined` to the consumer, and never marked opened (part 5), nor told in an item made for one away. Wanted: `EscalationListed.reached`, each stage and state with its instant, in order, at once; then `movesOf` of done.ts reads it and `firstReached` needs no change. MUST be there before this lands, or part 5's promise (`phase_opened`) fails for such phases.
- packages/slice/action-dates, `outwardActs(...).movedAfter`: lacks `expunged`, which `SlotMoved` of slice/case-checks on main asks; app/plane/src/dates.ts:30 doesn't compile for it.
- packages/slice/case-preparation/test/workers/world.ts:261: the stand-in of `DeterminationsForCases` lacks `restsOn` (new with claude/six-success-records).
Typecheck of those two fails here for nothing else; slice/plans compiles whole.

**Possible questions for Bob:** none.
