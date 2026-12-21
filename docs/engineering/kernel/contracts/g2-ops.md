# Kernel contracts, group 2: `kernel/ops`

Level 2 of the kernel. Contract: `packages/kernel/ops/contract.ts`. No implementation.

## `kernel/ops` (b1cjnn)

**What it offers.** How a package declares an act, who is asking, admission and dispatch, and the door. Ops owns the four caller classes, the shape of sight and the call context (caller, class, sight), as harvest map §6 item 203 rules. A context is made only by `admitCaller` (the composition root's entries, the door among them) or `admitPackageCaller` (a package presenting a credential it holds, as the scheduler does): the class resolver, which `kernel/credentials` registers, names the caller and its class from the presented credential; the sight producer, which `kernel/authority` registers, gives its sight. Ops imports neither, and refuses every call while either is unregistered. Each package declares its own ops in its contract with `declareOp`: owner, name, the classes admitted, nature (look, propose or authored), an authored op's weight (rung or ground, never undone, effect outside the record), what it applies to (one target or a set in an application mode), whether it has a dry run, and the parser its arguments enter by. Declaring refuses an op that breaks a fence. At startup each package is bound once (`bindOpsPackage`, given the same declaration the store binds) and provides its handlers (`provideOp`). Admission applies the assistant's fence and the attested act's fence first, then the op's class list. Dispatch runs the handler in its owner's scope and stamps an authored op's receipt with the caller and the clock. `call` and `dryRun` serve packages, which reach only the ops of the packages they declared as dependencies. `offered` publishes what a caller's class may do. `serve` is the door the interface and the assistant both come through, by the same admission as a package's call. There is no central table of ops, no capability table and no rate limiting here.

**Items.**
- `InterfaceClass`, `AssistantClass`, `StrangerClass`, `SchedulerClass`, `CallerClass`: the four classes a caller reaches the ops as.
- `AllProjects`, `Sight`: the projects a caller sees (or every project) and whether it administers.
- `CallContext`: caller, class and sight, made only by admission and passed on with the call.
- `ForeignCode`: a refusal code of another contract, branded, carried without importing it.
- `ResolvedCaller`, `ClassResolver`, `SightProducer`: the seam credentials and authority plug into.
- `Ops<R, P>`, `createOps`: the ops kernel, held by the composition root, given the clock, typed by the resolver's and producer's codes.
- `registerClassResolver`, `registerSightProducer` (`resolver_registered`, `producer_registered`): one of each.
- `admitCaller` (`admission_unready`, or the resolver's or producer's codes, typed): the head's step, making the context.
- `admitPackageCaller` (`admission_unready`, or their codes as foreign codes): the same step for a package presenting a credential it holds.
- `OpName`, `Nature` (`LookNature`, `ProposeNature`, `AuthoredNature`): an op's name and what it does.
- `Rung`, `RungOrGround`, `Weight`: an authored op's published weight.
- `OneTarget`, `ApplicationMode`, `Applies`, `ItemModes`, `ItemOutcome`, `AnswerFor`: what an op applies to, and the item-by-item answer of a set act.
- `OpSpec`, `OpDescription`, `Op`: a declaration, its published description, and the op's typed handle.
- `declareOp` (`op_name_malformed`, `classes_empty`, `assistant_cannot_author`, `attested_needs_session`), `describeOp`.
- `PackageOps`, `bindOpsPackage` (`package_bound`): a package's hold, bound once from the store's `PackageDeclaration`.
- `OffendingItems`, `WouldRefuse`, `Handler`, `DryRun`: what an owner provides; a dry run foresees refusals with their items.
- `provideOp` (`op_not_owned`, `op_name_taken`, `dry_run_mismatch`): registering a handler and its dry run.
- `Receipt`, `Answer`: an authored op answers what was written, by whom and when.
- `AdmissionCode` (`op_unprovided`, `assistant_fenced`, `session_required`, `class_refused`), `NotADependency`.
- `call`, `dryRun` (`dry_run_absent`): a package calling a dependency's op, or previewing it.
- `offered`: the ops a context's class would be admitted to, with what each publishes.
- `DoorRequest`, `DoorAnswer`, `serve` (`door_malformed`, `op_unknown`): the door.

## How it fits

Below: `kernel/grammar` gives `Branded`, `Outcome`, `Id`, `Instant` and `JsonValue`; `kernel/store` gives `Actor` (the caller and a receipt's `by`), `Clock`, `PackageName` and `PackageDeclaration` (whose scope an op is dispatched to and whose dependency list bounds which ops a package may call). Ops writes nothing to storage, so it binds no store handle.

Above: every package that declares ops imports this contract and declares its ops as items of its own contract, so a caller holds the op's handle (rzqj80). `kernel/credentials` provides the `ClassResolver` and `kernel/authority` the `SightProducer`; the composition root (`app/plane`) registers both, binds every package and provides every handler before the first call. `kernel/record` and every scope apply `CallContext.sight` in their own statements and record the context's caller as the actor of a write. The scheduler makes its context with `admitPackageCaller` through its own hold, from its own credential, by the same resolver and producer as any other caller; it does not import credentials or authority, so their refusal codes reach it as foreign codes. `slice/assistant` reaches the record only through the door or `call` under the assistant's class, so keep-away and reading limits stay in the ops it may reach.

## Decisions the contract takes

- **The interface class is a person's own signed-in session.** r615w4 names the classes but not how a session is told from a machine credential. Reading "interface" as the session lets the attested fence (9exrp4) be a class rule, with no separate delivery field in the context. The operator and probe are left to a question (below).
- **Every authored op declares its rung or its ground.** 15d877 (settled) has every act that changes the record carry a rung or state the ground on which it has none, so ops has no "not yet assigned" rung. bw2r6f (an unassigned rung is treated as reasoned) then never arises from a declared op; if a surface meets an act with no published weight, it is the edge's to apply bw2r6f.
- **Fences are checked twice: at declaration and at admission.** `declareOp` refuses an authored op that admits the assistant and an attested op that admits a class other than the interface; admission refuses the same with its own codes (`assistant_fenced`, `session_required`) before the class list. A declaration error then shows at startup, and the refusal still holds whatever a declaration says (kh3511).
- **The custodial fence (qaqjbf) is not a declaration flag.** The operator's bearer token may still do some custodial acts (hsk2aa), so "custodial" cannot mean "session only". The assistant is kept out of custodial acts because they are authored, and the class lists carry the rest.
- **Natures are look, propose and authored.** These are y3drm9's and r615w4's terms. Only an authored op carries a weight. A look or a proposal changes no record state (fz5105), so 15d877 does not reach it.
- **Weight publishes two flags beside the rung.** `neverUndone` and `effectOutside` are the facts jzwjqt and 1952m5 make a surface act on whatever the rung. They are flags because the words that describe an effect are the edge's.
- **Set acts declare their application mode, and item-wise modes answer one outcome per item.** In proceed-and-report and item-by-item modes, `declareOp`'s type requires the answer to be a list of `ItemOutcome`, so no item can drop out unsaid (c9w4tj). Refusals carry the offending items (bva8mf), and so does each refusal a dry run foresees (`WouldRefuse`), so the preview beat shows what it will refuse, item by item, before the act runs (33xz5s).
- **Arguments enter by a parser the declaration gives.** z4kz1j has data from outside checked against the op's declaration and its type derived from it. A parse function does both and keeps ops free of a schema language. The parser's codes are the op's own codes.
- **Answers are JSON.** Every op is reachable through the door (4j877t), so an answer must survive it. `call` gives the same values to packages.
- **A dry run is a separate function the owner provides.** It performs the real checks, writes nothing (26aehp, ne7r9a) and returns the refusals it foresees, each with its offending items. Ops cannot see an owner's writes, so it cannot enforce that promise; the owner's tests must hold it to it.
- **Resolver and producer are registered on the ops kernel, by the composition root.** Ops cannot tell authority or credentials from any other package without importing them, and a registration through a package's own hold would let any package register.
- **A package may admit a caller from a credential it holds.** The scheduler calls on its own alarm and holds only its `PackageOps`, so `admitPackageCaller` makes a context through that hold by the same resolver and producer. A package gains nothing it could not already do: the context is still what the presented credential resolves to.
- **One package declaration, given to both the store and ops.** `bindOpsPackage` takes the store's `PackageDeclaration` rather than restating name, scope and dependencies, so ops cannot dispatch to a different scope or allow different dependencies than the store binds (rzqj80: the kernel binds each package's access to its identity). Ops reads only its name, scope and `dependsOn`.
- **The resolver is asynchronous and the producer synchronous.** Resolving a credential may need asynchronous cryptography (a password or key check). Sight is read from the head through the store, whose reads are synchronous. Handlers are asynchronous, because some ops await (a purge, a fetch).
- **A refusal another contract declares is carried as `ForeignCode`, a branded string.** b1cjnn has one answer shape carry refusals without importing their packages. Branding keeps ops' own codes listed and checked in every union that also carries foreign ones (a plain `string` would collapse them, against xh1y8s and 19f91f). `call` keeps each op's codes typed through its handle. `Ops<R, P>` keeps the resolver's and producer's codes typed for the composition root, in `admitCaller` and in the door's answer. Only two places carry foreign codes: an op's own code at the door (the op is found by name at run time), and the resolver's or producer's codes in `admitPackageCaller`. The edge's words map is typed over each contract's declared codes, not over the door's answer, so a code without words still fails to compile.
- **A project's id is `Id<string>` in `Sight`.** No contract yet declares the project id's kind (`kernel/store`'s `projectStore` takes `Id<string>` too). When the owner of projects declares it, `Sight.projects` and `projectStore` narrow to it together; until then any kind is accepted, which z4kz1j's distinct id types will close.
- **Routing to the head, then to the owning scope, is admission then dispatch.** b5zd75 and m167ak are provisional. The contract promises the order (context first, handler in its owner's declared scope) and nothing about objects or hops.
- **Left out.** The old capability table (`NEEDS`) is authority's, asked by handlers through its contract. Request windows and rate limits, the security tally, namespaces and headers are not in any entry ops implements. Ballots, ceremony and the path's steps are their owners'.

## Questions raised

- q4y8mshw0, r615w4: which class the operator's bearer token and a probe reach the ops as. Recommended: an operator class of its own.
- qxy6ngda5, r615w4: which class a bearer token carried in a member's name reaches the ops as. qaqjbf refuses it every custodial act and 9exrp4 every attested act, and none of the four classes fits it. Recommended: a class of its own, admitted to no custodial and no attested op. Until answered, no such token resolves to the interface class.
- qe57h6jkc, 15d877: what grounds an act may state for carrying no rung. Until answered, ops takes a lower-case code the declaring package states.
- qqb26r151, 26aehp: what form "what each act needs" takes when published for a caller and an object. Until answered, ops offers only the dry run and the class-level `offered` list.

Dependency changes: none. Ops uses only `kernel/grammar` and `kernel/store`, both already declared, and no foundation package.
