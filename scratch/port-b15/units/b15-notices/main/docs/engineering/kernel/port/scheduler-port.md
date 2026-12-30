# `kernel/scheduler`: port report

Mode REDESIGN (harvest map §4; decisions in `contracts/g5-dimension-work-scheduler.md`, §6 items 206, 230, 235, 249). Old module: `bio-plane/src/scheduler/index.mjs` with its tests in `bio-plane/test/m/scheduler`.

## What was ported

The one alarm and its registry, written fresh behind `contract.ts`; every declared item is bound from `src/`, no signature or doc comment changed.
- `src/registry.ts`: `SCHEDULER_PACKAGE`, `createScheduler`, `bindSchedulerPackage`, `parsePhase`, `registerConsumer`, `registry`.
- `src/firing.ts`: `fire` (rotation, budget, late calls, holding, outright reconcile).
- `src/alarm.ts`: `start`, `arm`, `watch`, `heal`, `health`, and the weighing of wakes they share.
- `src/memory.ts`: the remembered value (held, in flight, next, began, last completed, the watchdog's runs) re-derived from the store's `schedulerMemory` at every run and written back only when changed.
- Not brought: the 34-name fixed order, keys and answer fields, the built-in consumers and owners, daily/local-day logic, the rank (owners' now, `pnt2q9`, `n8zqgv`), probes, log lines, heartbeat pacing fields.

`tools/workers-test` (allowed to this porter): `casesObject` takes an optional alarm handler and its class always has `alarm()`, since workerd refuses `setAlarm` without one. One case added (`an object's alarm can be set, and fires the alarm handler given`) and a README line.

## Tests

Old: 185 tests. The 9 files whose tests prove behaviour through the scheduler's interface (alarm, held, held-ledger, invariants, r8-budget, r8-stale, spent, r9-visible, registry: 76 tests) were run on the old code first: `node --test` in `bio-plane/test/m/scheduler`, 76 of 76 pass.
- Kept and ported: 49 (alarm 11, held 4, held-ledger 3, invariants 2, r8-budget 9, r8-stale 3, spent 11, r9-visible 3, registry 3), merged into fewer cases where one case proves several.
- Dropped from those 9 files: 27. Answer fields and keys (R2 ×4, the drain's counts), `alarm()` wall clock, async due/wake (synchronous by contract) ×2, wrangler cron config, R19/R20 exports and place names, log lines, R33 duplicate control, heartbeat fields (`running_since`, `watchdog_seen`, slot vs ran, start vs end) ×5, probes R13 ×2, old fixed order R5 ×5, the in-firing lease (r9 #1: the contract now says an arming inside a firing changes nothing), arm re-setting a spent alarm (the contract: arming never moves the alarm later; `heal` and `watch` do it).
- Dropped whole files (109): consumers, copies, explore, files, g55-ingest, new-work, plane, producers, rank, t34, r7-pace: they test the old built-in consumers' owners, the rank and pacing fields, which are owners' or gone.
- Expectations that changed with the contract, not weakened: an alarm is never set in the past (an owed past wake arms at now); `start` sets the earliest wake outright, even later than a set alarm; `arm` with nothing wanted leaves the alarm.
- Added: 59 cases in workerd (`test/workers/`: registry 10, firing 20, budget 7, arming 13, watchdog 8, platform 1) and 1 Node test (`parsePhase`). Every item and every refusal code is covered: `budget_malformed`, `scheduler_memory_held` (with `heldBy`), `scheduler_package_bound`, `phase_malformed`, `consumer_name_malformed`, `consumer_name_taken` (with `heldBy`), `registry_closed`, and the firing's admission codes. The platform case runs on the real alarm with the real clock.

## Contract changes

None at the port. Two doc comments changed with the verification fixes; see Fixes.

## Decisions (technical, left open by the canon)

1. **The watchdog's cycle** (`8v5qqb`, "two cycles"): read from the watchdog's own runs, the longest interval between the last three; unknown, and so never stalled, until it has run twice. Holds no cadence of its own; one doubled call cannot shrink it. Tradeoff: a late run lengthens it, so a stall is seen later, never sooner.
2. **Spent**: an alarm more than 60 s past (the old module's measure of the platform's behaviour). `heal` and `watch` replace it, and since the verification fixes (V4) `arm` treats it as none set.
3. **Never set in the past**: every set is `max(wake, now)`, outside firings too, so the reported instant is the one set.
4. **Release points**: held consumers are released at `start`, by their own package's `arm`, and when their wake changes. `watch` and `heal` release none, so a stuck consumer cannot be retried every few seconds by requests.
5. **"Inside a firing"** is this instance's running firing; `arm`, `heal` and `watch` made then read and set no alarm and return `null` (`watch` records its run).
6. **Late calls**: the result of a call that outlasted a budget is reported (ran or threw) by the next firing after it settles, which does not start it again; its settling outside a firing pulls the alarm earlier so that firing comes. A remembered call this instance is not running died with its instance and is asked afresh.
7. **Rotation** is kept only when the budget left a due consumer unstarted (`budgetSpent`); otherwise the registry's order stands, which keeps phase order load-bearing.
8. **`FiringReport.held`** lists the consumers this firing held; `inFlight` every call still running at its end.
9. **Writes**: memory is written only when it changed; a firing always sets or deletes the alarm once.
10. **Timers**: the budget is measured on the given clock; waiting for it uses the runtime's `setTimeout`, declared in `src/time.ts` because the package compiles without runtime types.

## Questions

1. `kr2j97` (technical): "every promise is awaited or handed to `waitUntil`" against `rbd7r8` (a call outlasting the budget is not abandoned). The late call's promise is kept by the scheduler beyond the firing and awaited by the firing that takes it. Recommendation: read `rbd7r8` as the governed exception, and say so in `kr2j97`; followed meanwhile.
2. `8v5qqb` (technical): the watchdog's cycle is not stated; decision 1 reads it from the runs. Recommendation: keep it so, or let the composition root pass it to `createScheduler` if operators want it fixed.

## Notice

`nq7ffjm60` (the store's enforced rules) read: the scheduler issues no statement and declares no table, and uses only `schedulerMemory`, so nothing in it changes; it can be closed with this merge.

## Fixes

From the blind verification (`scheduler-verify.md`). 73 cases pass (72 in workerd, 1 in Node); the 8 new ones that test a defect fail on the code before the fixes.

- V1 fixed: a firing refused admission weighs only wakes still to come and does not set `lastCompleted`, so it cannot set the alarm at now again and again, health sees the stall, and the watchdog re-arms the owed work (18xbfb, hkxjfr). Case in `firing.cases.ts`.
- V2 fixed: in every reconcile a past wake wants what its consumer's due allows: nothing when the due is `null` or throws (idle, hbms06), the due when that is later, else the wake. Cases in `firing.cases.ts` (firing and start).
- V3 fixed: a firing takes settled late calls again before its reconcile, and a call that settles after that is armed for when the firing ends (`armUntaken`; the report's `next` is the alarm then set). Two cases in `budget.cases.ts`.
- V4 fixed: `arm` treats a spent alarm as none set (9pt351: an act leaves the alarm armed at the wake); a live alarm is still never moved later (wmgaph). Case in `arming.cases.ts`.
- V5 fixed: the re-entry case now counts each row's work and compares the alarm and the kept memory after a second firing; a new case cuts a firing at its reconcile (nothing kept or set) and shows the next start and firing leave one run's result.
- V6 fixed: a case reads the instant each consumer's work began from the kept memory (3sp61h); a case writes damaged and older-shaped values to the memory and shows the start and firing proceed (8eyzpk).
- V7 rejected: rbd7r8 requires a call outlasting the budget to be neither abandoned nor awaited by the firing; the scheduler keeps the promise (`state.late`), chains its settling to an arming, and the next firing takes it. The contract gives the scheduler no `waitUntil`, and a storage object stays alive with its pending work. Already an open question on kr2j97 (port report Questions 1).
- V8 rejected: the store's `Clock` (the interface given) offers only `now()`; every instant the scheduler reads comes from it. The wait is a timer bounding a real call, which the platform limits in real time, so it cannot run on a clock a test moves by hand; the budget cases do not depend on load, since calls that outlast it wait on gates.
- V9 fixed: the case asserting the literal constant is removed; the grace is proved by behaviour (`firing.cases.ts`, due at +250 runs, +251 does not).

Contract changes (doc comments only, no signature): `arm` now says a spent alarm is treated as none set (V4); `fire` says a firing refused admission sets the alarm only to a wake still to come and does not count as completed (V1). No other package's contract uses `arm` or `fire`.
