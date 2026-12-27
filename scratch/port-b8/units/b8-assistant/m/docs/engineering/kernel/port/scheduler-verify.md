# kernel/scheduler: blind verification

Checked against the scheduler's contract, the canon entries it implements (q64nkj, 5mwm51, qwqfex and every key cited in `contract.ts`), the contracts of `kernel/store` and `kernel/ops`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-scheduler --force` passes (66 of 66). `npx biome check packages/kernel/scheduler` is clean. The `tools/workers-test` extension (an alarm handler) passes its own case (6 of 6), and the README has a line for it.

Probes ran as extra workerd cases in the session scratchpad (`probe.cases.ts`), over the package's own `test/workers/support.ts`. Results are quoted below.

## Findings

### V1: defect. A refused admission keeps the alarm firing at "now" for ever, and health calls it healthy
- Where: `packages/kernel/scheduler/src/firing.ts:141`, `:188` and `:191`.
- What is wrong: when the scheduler's own admission is refused, no consumer runs. The reconcile still weighs every wake, and a wake already past is set at `now`, so the alarm fires again at once, and again after that. Each such firing also writes `lastCompleted`, so `health` never reads as stalled and the watchdog's stall branch never acts.
- Evidence: probe P1 (`admits: false`, one consumer with due and wake a minute past, four firings 10 ms apart) gave `next` = [+0, +10, +20, +30] ms, with `lastCompleted` set to the last firing. The case that covers admission (`test/workers/firing.cases.ts:381`) uses a wake 60 s ahead, so it does not show this.
- Breaks: 18xbfb (an idle instance spends nothing), the intent of gcrkad (nothing may keep the alarm firing again and again), and hkxjfr (health as the operating signal: a firing that ran nothing is reported as completed).

### V2: defect. A consumer that is never due, or whose due throws, keeps the alarm firing when its wake is past
- Where: `packages/kernel/scheduler/src/alarm.ts:46` (weigh), with `src/firing.ts:50-63` and `:23-43`.
- What is wrong: a consumer is held only after it runs (`judgeHold`). Take a consumer whose wake is past but whose due is `null`, or whose due throws. It never runs, so it is never held, and its past wake goes into every reconcile. The alarm is then set at `now` at every firing.
- Evidence: probe P12 (due `null`, wake a minute past) gave `next` = [+0, +10, +20, +30] with 0 runs. Probe P12b (due throws) gave the same result.
- Breaks: hbms06 (an idle consumer cannot hold the alarm open), the purpose of gcrkad, and 18xbfb. No case covers either case.

### V3: defect. A late call that settles while a later firing runs is not taken, and the alarm may be deleted over it
- Where: `packages/kernel/scheduler/src/alarm.ts:133` (`armSettled` returns inside a firing), with `src/firing.ts:142` (`takeSettled` runs only at the start of a firing).
- What is wrong: a call that outlasted firing 1 can settle while firing 2 is running, after firing 2 has taken settled calls. Firing 2 neither takes nor reports it. Its settling arms nothing. Firing 2's reconcile then weighs its wake as if it had been taken, and may delete the alarm. The call's result, a throw included, stays untaken until unrelated work brings a firing. Its hold is not judged, and its `inFlight` entry stays in memory.
- Evidence: probe P2 (budget 30 ms; `a-slow` waits on a gate, and `b-other`'s run opens the gate and then fails `a-slow`). Firing 2 reported `ran: ["b-other"], threw: [], inFlight: [], next: null`, and the alarm was `null` afterwards. `a-slow`'s throw was never reported.
- Breaks: the contract on `fire` ("takes that call's result when it settles"), rbd7r8, and e30e18 (a throw is reported under its own name).

### V4: gap. Arming over a spent alarm leaves it spent
- Where: `packages/kernel/scheduler/src/alarm.ts:105`.
- What is wrong: `pullEarlier` keeps any alarm at or before the wanted instant, including one hours past that the platform no longer runs (the "spent" alarm of 8v5qqb). An act that creates work then returns the spent instant, and the instance does not wake for that work. Only a later `heal` or the watchdog recovers it.
- Evidence: probe P4 (alarm 7 h past; arm with a wake 1 s ahead) returned the alarm 7 h past.
- Breaks: 9pt351 (an act leaves the alarm armed at that consumer's wake, so an idle instance wakes for it). No case covers arming over a spent alarm.

### V5: gap. The re-entry case cannot fail
- Where: `packages/kernel/scheduler/test/workers/firing.cases.ts:413-435`.
- What is wrong: the case runs the firing twice. Every consumer runs twice (`again.ran` equals `first.ran`), but the rows are kept in a `Set`, which hides the second run. The case therefore proves nothing the scheduler does. A firing cut part-way and restarted (memory not yet kept) is not exercised. The only related case is the restart over a dead in-flight call (`budget.cases.ts:168`).
- Breaks: sb2bzx/2nzkzj (a test must prove the requirement it cites, here dvbx9r).

### V6: gap. "Records it" (3sp61h) and re-deriving from a damaged or older value (8eyzpk) are untested
- Where: `packages/kernel/scheduler/src/firing.ts:161` (`remembered.began`) and `src/memory.ts` (`rederive`). The related case is `test/workers/firing.cases.ts:217`.
- What is wrong: the case for 3sp61h checks only that each consumer is told the instant its work began; nothing shows that the instant is recorded. No case writes a damaged or older-shaped value into `schedulerMemory` and shows that a run still proceeds, which `rederive` promises to handle.
- Breaks: sb2bzx/2nzkzj (contract promises on `createScheduler` and `fire` need a test that proves them).

### V7: standard. A late call is left running with no `waitUntil`
- Where: `packages/kernel/scheduler/src/firing.ts:77` (`void running.then(...)`), and `:75` (`armSettled` kept only in `entry.armed`).
- What is wrong: a consumer's call that outlasts the budget continues after `fire` returns. Its promise is awaited only if a later firing in the same isolate takes it. Nothing hands it to `waitUntil`.
- Breaks: kr2j97 ("every promise is awaited or handed to `waitUntil`"). The port report raises this against rbd7r8 as an open question. Until architecture rules on it, it stands as a departure.

### V8: standard. The budget is enforced on the runtime's timer, not on the clock given
- Where: `packages/kernel/scheduler/src/time.ts:6-9` and `:20-36`, used at `src/firing.ts:164`.
- What is wrong: what is left of the budget is measured on the given `Clock`, but the wait on a call is the runtime's `setTimeout`, declared globally inside the package. Whether a call outlasts the budget therefore depends on real time, not on the clock passed in. A test that moves its clock cannot drive this path.
- Breaks: kr2j97 (code reads the clock only through interfaces it is given).

### V9: standard. A test proves what the compiler proves
- Where: `packages/kernel/scheduler/test/workers/registry.cases.ts:150-152` ("the grace is 250 milliseconds").
- What is wrong: `DUE_GRACE_MILLISECONDS` is typed as the literal `250`, so this assertion cannot fail. The grace is already proved by behaviour in `firing.cases.ts:13` (due at +250 runs, at +251 does not).
- Breaks: sb2bzx/2nzkzj.

## Nothing found

- No old ids, `TODO`/`FIXME`, process words or SQL in `src/`, `test/` or `contract.ts`.
- No module-level mutable state. Clock and randomness are not read directly in `src/` (no `Date.now`, `Math.random` or `console`).
- Every refusal code the contract lists has a case: `budget_malformed`, `scheduler_memory_held` (with `heldBy`), `scheduler_package_bound`, `consumer_name_malformed`, `consumer_name_taken` (with `heldBy`), `registry_closed` and `phase_malformed`.
- Covered by cases:
  - registry order by phase then name;
  - a throw not stopping the others;
  - the budget, with rotation and in-flight calls;
  - arming that never moves the alarm later;
  - start reconciling;
  - watchdog, heal and health.
- Citations have the `// canon:key — Title` form and sit above what they govern.
