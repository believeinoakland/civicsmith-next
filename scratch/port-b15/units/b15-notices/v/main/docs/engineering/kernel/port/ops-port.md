# Port report: `kernel/ops` (level 2)

Mode REDESIGN from the old `bio-plane/src/{op-capabilities,op-declarations,admission,answer-envelope,store-door,store-request,control-plane}`, RESHAPE for `op-grades` (an op's weight is declared beside the op, in `declareOp`). Branch `claude/kernel-ops`.

## What was ported

- `src/declare.ts`: `declareOp` (the name and target-kind grammar, an empty class list, the assistant's and the attested act's fences), `describeOp`; the handle carries its parser privately.
- `src/kernel.ts`: `createOps`, the one resolver and one producer, `admitCaller`, `admitPackageCaller` (codes as foreign), `bindOpsPackage`; contexts frozen, their sight copied.
- `src/dispatch.ts`: `provideOp`; admission (assistant's fence, attested fence, then the class list); dispatch with an authored op's receipt; `call`, `dryRun`, `offered`, `needs`.
- `src/door.ts`: `serve`, reading every part of a request as `unknown`, own properties only.
- Lessons kept from the old code: admission stops at the first refusal and runs nothing; the class is asked of how the caller arrived, never of a list of classes to refuse; a refusal names the class; an op in two owners' rows is refused naming the holder. Not brought: the central tables (`OPS`, `NEEDS`, session sets, `RUNGS`), capabilities, namespaces, request windows and rate limits, the security tally, refusal rows and words, HTTP statuses, store relays and silences, the affordances (wave 7).

## Tests

Old tests shown passing on the old code: `admission/admission.test`, `admission/invariants.test`, `op-declarations/declared.test`, `op-grades/register.test`, `op-grades/ladder.test`, `answer-envelope/envelope.test`, `store-door/dispatch.test`: 69 of 69 (`node --import ./test/platform-sqlite.mjs --test`).

- **Kept and ported (6 of 1,435):** admission R9 (a class the op does not list is refused, named, nothing runs), R10 (the assistant refused a write), R12 (the operator refused a governance act by name; a session passes), R5–R12 (one order, stopping at the first refusal), its "a class added tomorrow is refused too" (the attested fence asks `!== interface`); op-declarations R80 (a malformed declaration refused), R81 (an op in two owners refused naming the holder).
- **Dropped (1,429):** control-plane (709) and store-request (117): whole-product walks and recipes of other packages' ops; op-declarations' and op-grades' hand tables, families, freezing, words and their agreement checks (406); answer-envelope (52) and store-door (61): HTTP envelopes, statuses, check rows, translations, relays and store silences (the edge's or gone); admission's sessions, capabilities, namespaces, windows, tally and AI credential rows (75; credentials' and authority's now); op-capabilities (9), the `NEEDS` table (authority's).
- **Assertions changed on purpose (never weakened):** a thrown handler is a defect that reaches the caller as thrown (19f91f), not answered `PLANE_INTERNAL_ERROR`; mapping a throw to the edge's answer is `app/plane`'s.
- **Added:** 47 tests in Node (declare 9, admission 8, dispatch 19, door 11) and 4 cases in workerd (`test/workers/door.cases.ts`, a real store: an authored op writes through its owner's own handle and answers its receipt; an admission refusal, a dry run, `needs` and a standing-check refusal write nothing). Every contract item and every refusal code of ops is tested. 52 pass with the suite wrapper. Mutation checks: removing each fence, the dependency check or `offered`'s filter fails at least one test.
- `tools/workers-test` was not extended: one object per case and no alarm suffice.

## Contract changes (for the coordinator's notice; no signature changed)

1. `serve`'s doc comment: a malformed request is refused before its credential is read; the class is admitted before the arguments are parsed. Reason: the earlier text put parsing before admission, which would run an op's parser for a caller it refuses and tell that caller its argument rules. Users: `app/plane`, `slice/assistant`.

## Decisions taken in building (technical, for the coordinator to fold under item 208)

- **A context, a hold, a kernel or an op handle not made by ops is a defect and throws** (`TypeError`). The kernel keeps a `WeakSet` of the contexts it made, so a context from another kernel or a spread copy is caught at the first use. Cost: a package must pass the context on as it is, which the contract already says.
- **`session_required` also when an interface context carries no session.** The fence reads "not a person's own signed-in session"; a resolver bug that drops the session then fails closed.
- **Fence refusals name the class too** (`assistant_fenced`, `session_required` carry `refusedClass`, as `class_refused` does). Cheap, and the edge can word all three by class.
- **Order of admission:** `not_a_dependency`, `op_unprovided`, the assistant's fence, the attested fence, the class list; `dry_run_absent` after admission. At the door: `door_malformed`, the resolver's and producer's codes, `op_unknown`, admission, `dry_run_absent`, the parser's code.
- **A package's own ops are not reachable through its own `call`**: the contract names dependencies only. A package runs its own handler directly.
- **"In its owner's scope"**: a handler is provided through its owner's hold and closes over its owner's own store handle, so dispatching to the handler is dispatching to the owner's scope; ops binds no store and keeps no scope. A split would route here; nothing outside changes.
- **The receipt's instant is written to the millisecond**, read from the kernel's clock after the handler answers.
- **`offered` and `needs` list ops in order of name** (code units); `needs` runs standing checks one at a time.
- **A target id at the door is any non-empty string**; the owner's standing check answers an id it cannot find. The kind is checked against the kind grammar.
- **Refusal details are copied to the contract's shape**: an op's refusal keeps only its code and `items`; a resolver's or producer's keeps only its code.

## Questions (following the recommendation meanwhile)

1. `rzqj80` (technical): may a package reach its own ops through `call` (for a receipt and admission), or only its dependencies'? Recommend dependencies only, as the contract says; a package's own handler is in reach without the kernel.
2. `qsmmrd` / `y34vs4` (technical): ops cannot see that an op admitting the stranger's or scheduler's class takes only a selector; declaration states it, owners' tests hold it. Recommend leaving it to the owners' tests, as the contract says, with no declaration flag.

## Notice

`nex2z163w` (the store's enforced rules) is taken: ops writes no statements and declares no tables; its workerd fixtures follow the rules (one statement per `sql`, tables only interpolated, rows changed only inside `transact`).

## Fixes

From the blind verifier's report (`ops-verify.md`).

- **V1 fixed.** Registration closes at the first admission: a later `bindOpsPackage` or `provideOp` is a defect and throws (kr2j97; a kernel kept for the isolate's life must not change between requests); four tests that provided after admitting were reordered, none weakened.
- **V2 fixed in part.** An item-wise answer must be a list of `{ item, outcome }` (else a defect, thrown), and each item's refusal is cut to its code, as a whole refusal is. Rejected: tying the items to the set given, since ops never sees the set (the arguments are the owner's type), so that is the owner's promise, held by its tests as the dry run's is.
- **V3 fixed.** Admission throws on a sight whose skeleton shares a project with `projects`, or is not empty when `projects` is every project: the producer's defect (ckmj2n, the contract's `Sight`).
- **V4 fixed in part.** Added a workerd case with the owner bound in the corpus scope, reached by the door and by a dependent's `call`, writing through its own corpus handle. Rejected keeping the scope in the hold: ops binds no store, and the handler closes over the handle the store bound from the same declaration, so there is nothing ops could route (b5zd75 is provisional; a split would route here).
- **V5 fixed.** Test: the resolver's, the producer's and the parser's refusals reach the door's answer as their code alone, whatever detail they carry (the contract's `DoorAnswer`; 86wenk).
- **V6 fixed.** Test: a class no op names yet (`member_token`) is refused by the attested fence and by every class list (ync1qf, kh3511).
- **V7 fixed in part.** An authored op declared without its weight is a defect and throws (15d877), rather than being published with none. Rejected for unknown classes and application modes: declarations are typed code in contracts, never outside input, and the compiler refuses both (2nzkzj).
- **V8 fixed.** The "Ported from" comments are removed (253mer, pz5jfw); the test under the one that overclaimed now has its claim proved by V6's test.
- **V9 fixed.** The test was removed: its claim is a type the compiler checks (2nzkzj); c9w4tj is now proved at run time by V2's tests.

Contract changes (doc comments only, no signature changed): `Sight` (a sight that breaks its promises is a defect; admission throws), `ItemOutcome` (each reaches the caller as its item and value or code alone; another shape throws), `declareOp` (an authored op without its weight throws), `bindOpsPackage` and `provideOp` (after the first admission, a defect that throws). Users of the changed items: `kernel/authority` (`Sight`, `provideOp`), `kernel/credentials` and `kernel/instance` (`provideOp`). No union of codes changed.

Tests: 58 pass with the suite wrapper (52 in Node, 5 cases in workerd).
