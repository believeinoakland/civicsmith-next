# kernel/ops: blind verification

The code checked: `packages/kernel/ops` on `claude/kernel-ops` (commit e49e508). It was checked against its contract, the canon entries in its `CLAUDE.md` and those cited in `contract.ts`, the contracts of `kernel/grammar` and `kernel/store`, `docs/engineering/kernel/contracts/g2-ops.md`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-ops` passes: 52 tests, 4 of them workerd cases. `npx biome check packages/kernel/ops` is clean. `canon stale packages/kernel/ops` lists no stale citation.

Probes: two `node:test` scripts in the scratchpad, run against `contract.ts` and not kept in the package. Each finding below says what its probe showed.

Severities: **defect** means the behaviour breaks a canon entry or a contract promise. **gap** means something is missing or untested, or the contract is silent where the canon or the task speaks. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

What holds, from probes and reading:
- Admission is refused with `admission_unready` until both seams are registered, and neither seam is asked before then.
- Each of the five classes is checked against an op's class list.
- The assistant is fenced from authored acts, both at declaration and at admission.
- An attested act from any class but the interface, or from an interface caller without a session, is refused with `session_required`. This covers the operator's token.
- Declaring an op that breaks a fence fails when it is declared.
- The door refuses a malformed request before it reads the credential. It admits the class before it parses the arguments, and drops the detail of the resolver's, the producer's and the parser's refusals.
- A class the code does not know (a resolver that returns `member_token`) fails closed.
- No promise is lost, and the clock is passed in. Nothing in `src/` is mutable at module level.
- No old ids, `TODO`s or SQL were found in `src/`.

## Findings

### V1: gap. Registration is never closed: ops and packages can be added after the first call
`src/dispatch.ts:36` (`provideOp`) and `src/kernel.ts:142` (`bindOpsPackage`).

What is wrong: the contract says `provideOp` is "called once per op at startup, before the first call", and `bindOpsPackage` "at startup". Nothing enforces either, and no refusal code exists for a late registration. A package holding its `PackageOps` can register new ops while requests are being served. A kernel that the composition root keeps for the isolate's life then changes between requests.

Evidence: a probe serves a call through the door, then provides a new op (`{"ok":true,"value":true}`) and binds a new package (`ok: true`). No test covers registration after the first call.

Source: the contract's `provideOp` and `bindOpsPackage` ("at startup, before the first call"); kr2j97 (no state between requests).

### V2: gap. A set act's item-wise answer passes through unchecked, refusal detail included
`src/dispatch.ts:103` (`dispatch`), `src/door.ts:72` (`serve`); tests `test/dispatch.test.ts:165-186` and `test/declare.test.ts:110-124`.

What is wrong:
- A top-level refusal is cut down to its code and items. The "and with nothing else" test proves this, with `stray: 1`.
- An item's refusal inside a proceed-and-report or item-by-item answer is passed on whole. Any field a handler adds (a count, a project's id) reaches the door's caller.
- An answer that is not a list at all is accepted for an item-wise op.
- Nothing ties the answer's items to the set the op was given, so an item that silently drops out goes unnoticed.
- The c9w4tj test only shows the handler's list coming back unchanged. The c9w4tj test in `declare.test.ts` proves only what the compiler proves.

Evidence:
- A handler of an `item_by_item` op returns `[{item:"N-1", outcome:{ok:false, code:"hidden", count:3, project:"SECRET"}}]`. The door answers `count` and `project` unchanged.
- A `proceed_and_report` handler that returns `"not a list"` is answered `{"ok":true,"value":"not a list"}`.

Source: c9w4tj (a refused item never silently drops out); bva8mf; the contract's `ItemOutcome` ("gives one for every item of the set it was given") and `DoorAnswer` (refusals carry "the offending items where the op names them and the class", nothing more); 2nzkzj, for the declare test.

### V3: gap. Sight's invariants are not checked when the context is made
`src/kernel.ts:74` (`frozenSight`), called from `src/kernel.ts:59` (`admit`).

What is wrong: the contract's `Sight` says `skeleton` shares no project with `projects`, and is empty when `projects` is every project. `frozenSight` copies whatever the producer gives. A context that breaks the invariant is made and vouched for, and every scope downstream trusts it. No test gives a producer a malformed sight.

Evidence: a producer that returns `{projects:"all", skeleton:["P1"]}` is admitted (`ok: true`). So is one that returns `{projects:["P1"], skeleton:["P1"]}`.

Source: the contract's `Sight`; ckmj2n and 220rgy (sight computed once at the head and carried with the call).

### V4: gap. The declaration's scope is discarded; dispatch "in its owner's scope" is neither enforced nor tested
`src/kernel.ts:88-92` (the `Hold` constructor keeps only `name` and `dependsOn`).

What is wrong: `bindOpsPackage` promises that "the ops are dispatched to the declaration's scope". `call` promises that it "runs the op's handler in its owner's scope". The hold drops `declaration.scope`. `dispatch` calls whatever closure the owner provided, so the scope is wherever that closure's store handle points. Every test and every workerd case binds its packages in `head`, so a handler running in another scope would go unnoticed.

Evidence: reading `Hold` and `dispatch`. There is no case with a package bound outside `head`.

Source: the contract's `bindOpsPackage` and `call`; b5zd75 and m167ak.

### V5: gap. The door's "discloses nothing beyond its code" is untested for the seams' and the parser's refusals
`test/door.test.ts:128-155`.

What is wrong: the code drops the detail of the resolver's, the producer's and the parser's refusals (`src/kernel.ts:59-70`, `src/door.ts:66`). The test resolver, producer and parser never return any detail, though, so this is unproven. A change that spread `...resolved` into the refusal would pass every test.

Evidence: a probe resolver returning `{ok:false, code:"credential_unknown", count:7, exists:true}` is answered `{"ok":false,"code":"credential_unknown"}`. That is correct, but only the probe shows it. A parser returning `{code:"bad", hint:"x"}` is answered `{"ok":false,"code":"bad"}`, which no test shows either.

Source: the contract's `DoorAnswer`; 86wenk ("what that one cannot see answers it as absent"); 2nzkzj (a contract promise needs its test).

### V6: gap. "A class added later meets the fences too" is claimed but not tested
`src/dispatch.ts:63-78` (`admitClass`, doc comment); `test/dispatch.test.ts:249-267`.

What is wrong: `admitClass`'s doc comment, and the comment above the attested-op test, both say that a class added later is refused by the fences too. That test only goes through the five known classes. ync1qf expects a member-token class to be added later "without changing any op that exists".

Evidence: a probe resolver that returns class `member_token` is refused `class_refused` on a look and `session_required` on an attested op. The behaviour is right, but it is untested.

Source: ync1qf; kh3511; 2nzkzj.

### V7: gap. A declaration's weight, classes and application mode are not checked at run time
`src/declare.ts:81` (`declareOp`).

What is wrong: an authored op declared with no `weight` gets `weight: null` and is accepted. Every authored op must carry a rung or a ground. Unknown classes (`member_token`) and unknown `applies` values (`sideways`) are accepted as well. The types prevent all of these in typed code. The check of names and kinds at run time shows the implementation does not lean on types alone, though, and these other fields go unchecked.

Evidence: probe. `declareOp({... nature:"authored"}` with no weight) gives `ok: true`. `classes:["interface","member_token"], applies:"sideways"` gives `ok: true`.

Source: 15d877 (every act that changes the record carries a rung or states a ground); the contract's `OpDescription` (`weight` is `null` only for a look or a proposal).

### V8: standard. Ported tests carry old test names, old codes and process comments
- `test/declare.test.ts:57`
- `test/dispatch.test.ts:78`, `:188`, `:206`, `:232`, `:249`, `:269`

What is wrong: each of these is a `// Ported from <old module>'s "<old test name>"` line. They carry process history (porting), the names of old modules and tests, and old codes and op names: `403 CLASS_FORBIDDEN`, `AI_BEYOND_TASK_SCOPE`, `adminendorse, adminremove or membercaps`. The comment at `:249` also claims something the test below it does not show (see V6).

Source: 253mer (never process, never old ids); pz5jfw (ported code is recommented, never lifted with its old comments); the porting skill's "Never brought" list.

### V9: standard. A test proves what the compiler proves
`test/declare.test.ts:110-124` ("a set act in an item-wise mode is declared with an answer of one outcome per item").

What is wrong: at run time the test asserts only that `applies` is published, which the first test of the file already proves. The claim in its name (an answer of one outcome per item) is a type constraint, and the compiler checks it. It cites c9w4tj but proves nothing about it at run time.

Source: 2nzkzj; c5whws (the name says what it shows).
