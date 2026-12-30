# `kernel/work`: blind verification

Checked against `y3drm9`, `p4f8rw`, `k45v2e` and the entries cited in `contract.ts` and `src/` (`72p2gr`, `3c03sk`, `b386fv`, `eg4sh8`, `f5jk3n`, `66ts9h`, `kr2j97`, with `ex1kd2`, `fdx1z9` and `dsw1m7`), the contracts of `kernel/grammar` and `kernel/ops`, the decisions in `docs/engineering/kernel/contracts/g5-dimension-work-scheduler.md` (items 231, 236, 256), and the standards groups `8d8r8x`, `t0er24`, `sb2bzx` and `emxdxn`.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-work` passes (24 tests), and `npx biome check packages/kernel/work` is clean. There are no TODOs, old ids, foreign SQL or old comments. No mutable module-level state, no unawaited promise, and no direct clock or randomness. An authored receiver fails to compile and is refused at run time (it throws). Every request goes to the member's route first. The assistant is reached only through the hand-over, which admits only the interface's class. Every refusal code in the contract is tested.

Probes are in `/tmp/claude-0/s/828311530157/scratchpad/probe.test.ts`.

## Findings

### V1: gap. `src/kernel.ts:77-86`: the hand-over passes any request to the assistant unchecked
`#handOver` checks only the context's class, then gives `request` to `assistant.take` as it is. It does not check that the request is one work makes: the id is not parsed with `parseWorkRequestId`, the kind is not checked as bound, and the receiver is not checked to be that kind's receiving op. Evidence: the probe handed over `{ id: "nope", kind: "unbound_kind", receiver: "some_authored_op", … }` through a real hand-over. The result was `{ ok: true }` and the assistant took it.
Source: the contract says `HandOver` is "how a member hands a request the member's route keeps" and that `askForWork` is the only maker of a request. The decisions say "the assistant's `take` is reached in no other way". `p4f8rw` says only work that produces proposals is routed. Work can check the id's form and that the kind and receiver match without keeping any request. No test covers this.

### V2: gap. `src/kernel.ts:64-67` (with `41-42`, `58-61`): registration is closed only by a request that reaches a member's route
`#closed` is set after the `route_absent` check. A request refused for lack of a member's route therefore leaves the kernel open. Evidence: after such a request, `registerRoute(work, memberRoute)` and `bindWorkPackage(work, "other", [])` were both accepted. The flag is also per isolate, so an isolate's kernel stays open until its first request. No test covers the closing after a request the member's route refuses (the flag is set before `take`).
Source: `contract.ts:5` ("keeps no state that changes after startup"), the `registerRoute` and `bindWorkPackage` docs ("at startup"), and the decisions' "No registry changes after startup" (`kr2j97`).

### V3: gap. `src/kernel.ts:34-38, 91`: an asking package's hold exposes the work kernel and the assistant's route
`Hold.kernel` is a public property. On `Kernel`, `packages`, `kindOwners`, `member`, `assistant` and `handOver` are public and mutable (only `#randomness` and `#closed` are private). Evidence: through its hold, an asking package reached `hold.kernel.assistant.take` directly, which bypasses the member's hand-over. It also set `hold.kernel.assistant = null`, and the kernel changed.
Source: `WorkKernel` is "held by the composition root alone". `HandOver` is "the only way a request reaches the assistant's route" (`72p2gr`). This takes a cast, which `rzqj80` bans by lint. Private (`#`) fields would make the boundary hold at run time as well.

### V4: gap. `src/grade.ts:15`: a `reading` that is not a boolean grades as A
`reading ? B : A` treats `undefined` as "not a reading". Evidence: `machineConnectionGrade("source_link", undefined)` returns `{ grade: "A" }`. A wrong value past the types errs upward. Compare `declareWorkKind`, which throws on a `vouches` that is not a boolean (`src/kinds.ts:61`).
Source: `f5jk3n` ("A reading the machine proposes is never A") and `dsw1m7` ("never set above what the basis earns").

### V5: gap. `src/uptake.ts:16-18`: an edited or own-words uptake without content passes
Only `uptake` is read. Evidence: `judgeUptake(vouchingKind, { uptake: "own_words" })` returns accepted, so a member would vouch with no words written. The types prevent this, but an accepting op that misparses would get past the one check every accepting act asks for.
Source: `eg4sh8` and `b386fv` (the record keeps how it was taken up). `Edited` and `OwnWords` carry `content` in the contract.

### V6: gap. `src/kinds.ts:59-63`: the receiver's classes are not checked
`declareWorkKind` checks the receiver's nature but not its `classes`. A receiver that admits only `interface` is accepted (probe). The result of a request handed to the assistant can then never reach it through the door: the refusal comes only at delivery, long after the hand-over succeeded.
Source: the contract (lines 2-5 and the `Proposed` doc) has the route that does the work send the result "as its own caller", whoever did it. The contract does not state this check, so the fixer may instead record it as a note on the contract.

### V7: standard. `src/kernel.ts:64, 70, 164`: the route's code is cast, not typed
`Kernel.ask` returns `Outcome<WorkRequestId, string>`. `askForWork` then casts `made.code as RouteAbsent | ForeignCode`, so the compiler no longer checks that only `route_absent` or a route's `ForeignCode` reaches the asker.
Source: `z4kz1j` (strict types, codes checked by the compiler) and `xh1y8s` (codes listed once, in the type).

### V8: standard. `src/grade.ts:9`: the comment restates the canon
"A reading the source links is capped at B; the machine never mints D." restates `f5jk3n`, which is cited directly below it.
Source: `7e3qd3` and `253mer`.

### V9: standard. `contract.ts:211`: a package-wide entry is cited on one item
`y3drm9`, the package's own entry, is listed in `CLAUDE.md` and is also cited on `Acceptance`.
Source: `s6cae3` (entries that govern the whole package are cited once, in `CLAUDE.md`).

### V10: standard. `test/grade.test.ts:6-15`: the hunch case does not cite `66ts9h`
`src/grade.ts:11` cites `66ts9h` for the ungraded hunch, and both tests assert the hunch. Neither test cites it.
Source: `c5whws` and `jjnbmj` (a test cites the requirement it proves).
