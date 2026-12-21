# Kernel contracts, group 5: `kernel/dimension`, `kernel/work`, `kernel/scheduler`

Level 4, all three packages provisional. Contracts: `packages/kernel/{dimension,work,scheduler}/contract.ts`. No implementation.

## `kernel/dimension` (m3hdz1)

**What it offers.** What a dimension declares, and the shapes every dimension shares. Every fact carries `Grounds`: a `Basis` (the content it cites, which may be none, as for a connection a member asserts with no document) and a `Grade`, or no grade for a hunch. A grade is a letter of its scale or undetermined: the capture scale has A to C (`CaptureLetter`), the connection scale A to D. A dimension invents no scale; it chooses one of the two. `RELATIONSHIP_VOCABULARY` writes out the twelve edge kinds as codes. The composition root holds the registry, binds each dimension's package to it (`bindDimensionPackage`, from the same declaration the store binds), and gives `substrate/traverse` a reader (`dimensionsReader`) that registers nothing. Through its hold a dimension registers its declaration: its record types; its relationship kinds, each with a name, whether it is graded and its hub bound; and its read for traversal. Registration returns the kinds' `RelationshipKindName`s. A second owner of a type or a kind is refused. Through the reader, `neighbours` runs one owner's read for one node under the caller's sight, and refuses the whole answer if it breaks the read's promise. The package holds no relationship and walks nothing.

**Items.**
- `VocabularyKind`, `RELATIONSHIP_VOCABULARY`: the twelve kinds as codes.
- `GradeLetter`, `CaptureLetter`, `CaptureScale`, `ConnectionScale`, `EvidenceScale`, `Grade`, `Basis`, `Grounds`.
- `RelationshipKindName`, `RelationshipKind`, `RegisteredKind`, `RelationshipId`, `Relationship`, `NeighboursCursor`, `NeighboursAsk`, `NeighboursPage`, `NEIGHBOURS_PAGE_MAX` (1000), `NeighboursRead`, `DimensionDeclaration`.
- `Dimensions`, `createDimensions`.
- `DimensionHold`, `bindDimensionPackage` (`dimension_package_bound`).
- `DimensionsReader`, `dimensionsReader`.
- `registerDimension` (`dimension_registered`, `dimension_empty`, `kind_name_malformed`, `kind_taken`, `read_mismatch`, `hub_bound_malformed`).
- `DimensionEntry`, `dimensions`, `ownerOf`.
- `neighbours` (`owner_unknown`, `ask_malformed`, `answer_nonconforming`, or the owner's code).

## `kernel/work` (y3drm9)

**What it offers.** How a package asks for work that ends in a proposal without knowing who does it. A package declares each kind of work it asks for (`declareWorkKind<Q, P>`, both JSON since the proposal crosses the door). A declaration names the kind, names the asking package's own op that receives the result (typed as an op that proposes, so an authored act can never be routed), and says whether accepting the proposal would make a member vouch for a statement. The composition root alone holds the work kernel: at startup it binds each asking package with its kinds (`bindWorkPackage`, which gives the package its `WorkHold`) and registers the routes the interface and the assistant offer (`registerRoute`). `askForWork` hands a request (what is asked and the bundle it concerns), with the asking call's context, to one registered route and answers with the request's id and the route's kind. The route uses the context only during that call, to record whom it works for; it keeps the request as plain data, does the work in calls of its own, and sends a `Proposed` result to the receiving op through the door, as its own caller. The member's route is always present; the assistant's refuses work while the team's durable setting has the assistant disabled. The receiving op holds the result apart until a member acts. The accepting act has one shape everywhere: `Acceptance` with an `Uptake` (as proposed, edited, own words). `judgeUptake` refuses any uptake other than own words for a kind that vouches. `machineConnectionGrade` gives the grade a machine-proposed connection carries (A, B, C flagged for confirmation, or a hunch; never D, and never A for a reading). Work holds no table.

**Items.**
- `WorkKernel`, `createWork`.
- `WorkRequestId`, `parseWorkRequestId` (`work_request_id_malformed`), `Proposed`.
- `WorkKindName`, `WorkKind`, `declareWorkKind` (`work_kind_malformed`).
- `WorkHold`, `bindWorkPackage` (`work_package_bound`, `work_kind_not_owned`, `work_kind_taken`).
- `MemberRoute`, `AssistantRoute`, `RouteKind`, `WorkRequest`, `Route`, `registerRoute` (`route_registered`).
- `askForWork` (`kind_not_asked`, `route_absent`, or the route's code).
- `AsProposed`, `Edited`, `OwnWords`, `Uptake`, `Acceptance`, `judgeUptake` (`own_words_required`).
- `SourceLink`, `SharedIdentifier`, `SharedNameOrDate`, `Ungrounded`, `LinkEstablished`, `MachineConnectionGrade`, `machineConnectionGrade`.

## `kernel/scheduler` (q64nkj)

**What it offers.** The one alarm, the registry its consumers join, and the firing that runs them, as item 206 rules. The composition root creates the scheduler with its ops hold, the credential it is admitted by, the clock, the runtime's alarm (`AlarmHost`), its memory (`SchedulerMemory`) and a firing's time budget. The root then binds each package to it. Each owner registers its own consumers at start (`registerConsumer`). A consumer states a name, a `Phase`, a wake, a due (an instant, every firing, or not due), the work to run (given the scheduler's call context and the instant its work began), and whether it holds itself. Each registration names its package's scope. The registry is ordered by phase, then name, and closes at `start`. `start` reconciles from durable state, and `arm` pulls the alarm earlier after an act creates work. `fire` runs the due consumers in order within the budget: it never starts a call still in flight, reports a consumer that throws, holds one whose wake is stuck in the past (leaving its wake out of every reconcile until it is released when its wake changes, at an arming outside a firing, or at a start), and then sets the alarm outright; it returns a `FiringReport`. `watch` is the watchdog, `heal` heals the alarm on a request, and `health` is the operating signal. The scheduler keeps no table and holds no cadence, due or zone.

**Items.**
- `AlarmHost`, `SchedulerMemory`.
- `SCHEDULER_PACKAGE`, `Scheduler`, `createScheduler` (`budget_malformed`).
- `SchedulerHold`, `bindSchedulerPackage` (`scheduler_package_bound`).
- `ConsumerName`, `Phase`, `parsePhase` (`phase_malformed`), `EveryFiring`, `DUE_GRACE_MILLISECONDS` (250), `ConsumerRun`, `ConsumerSpec`.
- `registerConsumer` (`consumer_name_malformed`, `consumer_name_taken`, `registry_closed`).
- `ConsumerDescription`, `registry`.
- `start`, `arm`.
- `FiringReport`, `fire`.
- `WatchReport`, `watch`, `heal`, `Health`, `health`.

## How they fit

**Below.** `kernel/grammar` supplies `Branded`, `Outcome`, `Id`, `Instant`, `JsonValue` and `ObjectTypeName`. `kernel/store` supplies `PackageName` and `PackageDeclaration` (used by dimension and scheduler), and `Scope`, `HeadScope` and `Clock` (used by the scheduler). `kernel/ops` supplies `CallContext`, `ForeignCode`, `Op`, `OpDescription` and `OpName` (used by work), and `PackageOps` and `AdmissionUnready` (used by the scheduler). The scheduler makes its call context through `admitPackageCaller` from the credential `kernel/credentials` gives the composition root. Dimension also imports `Validity` from `found/civil-time`, which the foundation's contract must keep (see below); the moment a neighbours read is asked at is grammar's `Instant`, not civil-time's `When`.

**Across.** None of the three imports another.

**Above.**
- The dimension packages (`substrate/*`) register their bundle types with `kernel/record` first and then their dimension through their `DimensionHold`; `substrate/traverse` walks through `neighbours` with the reader.
- A package that asks for looking (find, pursue, extract, check) declares its work kinds and receiving propose ops; `ui/*` offers the member route and the assistant package its route, which the composition root registers.
- Every consumer's owner registers through its scheduler hold and calls `arm` after an act that creates work.
- `app/plane` creates the three kernels and holds them alone, binds each package to each (the dimension and scheduler holds from the package's declaration, the work hold from its name and kinds), registers the work routes, gives traversal the dimensions reader and the scheduler its credential, and calls `start`; it then calls `fire` on the alarm, `watch` from the one fixed-interval trigger, and `heal` on requests.

## Decisions the contracts take

- **The scheduler needs no zone, calendar or instance.** Item 206 and `cfey59` give every due to its consumer, so the old daily consumers' local day becomes their owners' to compute. The scheduler uses nothing of `kernel/instance`, `found/civil-time` or `found/jurisdictions`.
- **The scope of a registration is the registering package's.** A package has exactly one scope (`x5344y`), so `registerConsumer` takes it from the hold rather than as a field the caller could get wrong; `registry` shows it.
- **A phase is a whole number.** Ordering needs only a number, and a closed list of named phases inside the scheduler would put knowledge of its consumers there. Name breaks ties (`v685eg`).
- **Due is an instant, every firing, or not due.** The grace in `cmsynw` is measured against a due instant, so the consumer gives the instant and the scheduler applies the grace. Every firing covers the consumers `fgp5z2` says are always due.
- **Registration closes at `start`.** `v685eg` says consumers register once, at start; closing the registry keeps the order fixed for every firing after.
- **The firing's budget is given at creation.** No entry gives its size; it is the scheduler's own, not a consumer's cadence (`xpmx3r`), so the composition root states it.
- **The scheduler's runtime pieces are interfaces the composition root gives.** These are the alarm and its memory. Only the root reaches the runtime's bindings, and the memory's home is asked (below).
- **Consumers' wake and due are synchronous; their work is asynchronous.** The store's reads are synchronous, so an owner's durable state answers at once; work may reach the network.
- **The scheduler declares a head-scope package with no tables** (`SCHEDULER_PACKAGE`). Ops binds packages by declaration, and `hjt309` gives it no table.
- **Claims are taken through the store's leases by the consumer's owner** (`amzw46`, `6zg5ny`), not by the scheduler. The scheduler only tells each consumer when its work began. See "Changes other contracts may need" on the store's lease key.
- **The three registries bind alike.** Each kernel is held by the composition root alone, which binds each package to it at startup and hands the package a hold, so a package registers only under its own name (`rzqj80`). Dimension and scheduler bind from the package's declaration, the value the store and ops bind. Work binds from the package's name and its kinds, each kind's receiving op checked to be that package's, because work does not depend on the store; its routes are registered by the composition root. Traversal reads dimensions through a reader that cannot register.
- **No registry changes after startup.** A route is never withdrawn; the assistant's route reads the team's durable setting at each request and refuses work while the assistant is disabled. A withdrawal at request time would live in one isolate's memory and be lost or differ between isolates (`kr2j97`, `6vd4ys`). `y3drm9`'s "registers its route when a team enables it" is met by the route taking work only while enabled.
- **A route is given the asking call's context for that call only.** `take(ctx, request)` lets the route record whom it works for; the request it keeps is plain data. Keeping a `CallContext` past its call would let later work act on sight that has since narrowed.
- **Work holds no table and keeps no request.** The route that takes a request keeps it (the interface's inbox, the assistant's run). Work therefore needs no store handle, and its package has no store dependency.
- **The result returns through the door, not through work.** Ops lets a package call only its dependencies' ops, and work depends on no asking package. So the route submits the result to the receiving op as its own caller, and the receiving op learns from its call context's class whether the work was a member's or the assistant's (`0xnnfv`'s labeling is then structural).
- **A receiving op is typed as one that proposes.** `Op<…, "propose">` makes routing an authored act a compile error, with no runtime refusal needed.
- **Work names packages by ops' `OpDescription["owner"]`.** That type is the store's `PackageName`, reached through ops, because work does not depend on the store.
- **`createWork` takes randomness as a structural interface** (`fill(bytes)`), the store's `Randomness` shape, for the same reason.
- **What is asked and the proposal are JSON.** The proposal crosses the door, which carries JSON. What is asked appears in no argument of `declareWorkKind`, so the declaring package states both types (`declareWorkKind<Q, P>`); the receiving op's answer and codes are left open in the signature, so only the two are stated.
- **`machineConnectionGrade` is in work** because item 196 keeps `f5jk3n` here. Its letters are local codes, because work does not depend on dimension.
- **Grade and basis live in dimension.** Grammar's contract declined grades, and `tx0bf8` and `3h8fv8` belong to the dimensions' shared rules, which this package implements.
- **A grade's letter is its scale's.** The capture scale has no D (`8399w9`, `9yta5c`); the connection scale has A to D (`gngw25`). The type ties the letter to the scale, so a capture D does not compile.
- **A basis may cite nothing.** A connection graded D rests on a member's stated basis with no document (`9yta5c`), and a hunch may rest on nothing captured; `3h8fv8` requires a basis, not a cited bundle. The basis is the bundles cited, possibly none.
- **A relationship kind is named here, not as a record `EdgeKind`.** Whether a dimension's kinds are the record's edge kinds or a second closed list is asked (`qazrn3h6y`). `RelationshipKindName` is made by `registerDimension` and serves either answer: under the first, registration can also require the name to be a registered edge kind without any type changing. The kinds are not checked against the vocabulary's twelve until it is answered. A relationship's id is its own branded `RelationshipId`.
- **Each kind states its own hub bound** (`n3kccs`). The old code had a per-kind bound (a member's vote, 4000) beside a default. The kind's owner knows its sets.
- **A neighbours read is asked at an `Instant`.** Civil-time's `When` accepts an unparsed string and its contract is still being written; grammar's `Instant` is parsed and stable.
- **A neighbours read is synchronous and judged at the interface** (as the old registry did), and a nonconforming answer is refused whole. `rw0sg1` keeps reads off slow paths, and an owner reads its own handles synchronously.
- **The vocabulary is offered as codes.** Meanings are words, bound at the edge (`19f91f`); the record holds each kind's meaning at its registration.

Left out, with their owners (each pending the questions on the implements links below; no link is moved here):
- From the old surface: walk bounds other than the page (depth, nodes, time; `substrate/traverse`'s), `derivedId` (the deriving package's), `isRecordId` (grammar's `parseId`), and member-facing words.
- From `p3t6zb`, the rules that bind what each dimension does with its own facts, which no kernel item can keep: `twx33c` (profile data with citations), `p80hn5` (a fact follows its document's visibility; `neighbours` passes the call's sight, the owner's read applies it), `vf1wqe` and `ab57jr` (what the machine may do, and labelling its words), `25zm7h` (targeted extraction; `vdpzs8` is open), `3xddsj` (periodic work on the one alarm, which the scheduler's contract offers), `71c2yn` (shared packs), `93ykcq`, `681wem` and `6ema10` (signals and rankings). The contract holds `3h8fv8`, `tx0bf8`, `3ztqd4` and `rw0sg1`. Asked: `q7v6m2we1`.
- From `k45v2e`: `t9nges`, `2qck6y` and `w82k0g` belong to the packages that grade readings and build findings; `c3k9hv` and `4dhsem` to the assistant; `0xnnfv` is kept where work is shown (the receiving op learns the class from its call context). The contract holds `3c03sk`, `b386fv`, `eg4sh8` and `f5jk3n`; `vdg7nx` is open. Asked: `qr1g70akf`.
- From `5mwm51` and `d9hd76`: the rules every consumer's owner keeps in its own work (`18rb1g`, `rmtktn`, `amzw46`, `c4p7nt`, `jcha8j`, `t6kyg6`, `6vd4ys`, `f354y7`, `3n1hvc`, `pnt2q9`, `n8zqgv`, `153d8a`, `153tbg`), not scheduler items; `1engdy` is open. Asked: `q0sndfgy5`.
- `aqe6nw` (each clock's cost stated with it) is the owner's documentation, in words; it is not in the registration.

## Questions raised

- `qzy32rffg`, on `hjt309`: where the scheduler keeps what it remembers between firings, given it keeps no table and storage is reached only through the store's handle. The contract takes a `SchedulerMemory` the composition root gives, which serves either answer.
- `qy06bmpjb`, on `y3drm9`: which route takes a request while both are registered, and whether the asker may name one. The contract says which route took a request and promises nothing about the choice.
- `qyna55b20`, on `b386fv`: whether the one accepting act is one op in work or one shape every receiving package's accepting op takes. The contract offers the shape and the own-words check, and no op.
- `q3rrr6hm8`, on `m3hdz1`: what a dimension publishes to find, and in what shape. The contract offers only the traversal read.
- `qhhgdt4ey`, on `tx0bf8`: which closed list of scales a dimension's facts are graded on. The contract offers capture and connection.
- `qazrn3h6y`, on `m3hdz1`: whether a dimension's relationship kinds are the record's edge kinds, among the vocabulary's twelve, or a second closed list. The contract names kinds with its own `RelationshipKindName`, which serves either answer, and does not check them against the twelve. (The question's text still describes the earlier shape, an edge kind; this shape supersedes it.)
- `q7v6m2we1`, on `p3t6zb`: whether the Shared rules that bind each dimension are implemented by each dimension package too, or reach them through `kernel/dimension`'s key list.
- `q0sndfgy5`, on `5mwm51`: the same for the scheduling rules that bind each consumer's owner.
- `qr1g70akf`, on `k45v2e`: the same for the rules that bind the assistant and the packages that grade readings and build findings.

## Dependency changes to make

- `kernel/scheduler`: drop `kernel/instance`, `found/civil-time` and `found/jurisdictions`. Its contract uses none of them.
- `kernel/work`: drop `kernel/record`. Its contract uses nothing of it.
- `kernel/dimension`: keeps `found/civil-time` for `Validity`, which civil-time's contract must keep stable. `kernel/ops` is used (`CallContext`, `ForeignCode`), and so is `kernel/store` (`PackageName`, `PackageDeclaration`). `kernel/record` is no longer used; keep it declared until `qazrn3h6y` is answered (the first answer would use `EdgeKind` again), then drop it if the second is chosen.

## Changes other contracts may need

- `kernel/store`: its lease is keyed by a bundle's id. A consumer whose claim is on work that is not a bundle (`c4p7nt`, `amzw46`) would need the lease key widened. No consumer's contract needs it yet; raise it as a contract notice on the store when one does.
- `found/civil-time`: dimension relies on `Validity` staying as it is.
