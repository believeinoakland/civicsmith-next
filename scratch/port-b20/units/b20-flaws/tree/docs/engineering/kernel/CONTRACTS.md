# The kernel's contracts

This document is for approving the kernel's contracts as one set. The contracts are `packages/kernel/*/contract.ts`. The working notes behind them are in `docs/engineering/kernel/contracts/`.

## 1. What the kernel is, and what approving it means

The kernel is the eleven packages that every product package builds on. Grammar reads and writes the record's words. Store holds the database. Ops admits callers and runs acts. Record is the bundle and its one write path. Provenance holds where bytes came from. Authority, credentials and instance say who the members are, who is calling and which team this is. Dimension, work and scheduler are registries that the upper tiers fill.

The packages sit on five dependency levels, numbered 0 to 4. A package uses only packages on lower levels, so there is no cycle. Each level is built and tested before the next one starts. The foundations, the tier below, are already ported and merged (§6 item 207).

Approving the set means the eleven contracts merge as they stand. Code is then written to them, level by level. From then on a contract is a promise to the packages that use it. Any change to one goes to its users as a contract notice, and each user takes it before the tier above is ported. Adding an item is cheap. Changing or removing one already in use costs every user some work.

## 2. How they fit

| Level | Package | Kernel packages its contract uses | Foundations it uses |
|---|---|---|---|
| 0 | `grammar` | none | none |
| 1 | `store` | grammar | none |
| 2 | `ops` | grammar, store | none |
| 3 | `record` | grammar, store, ops | none |
| 3 | `authority` | grammar, store, ops | none |
| 3 | `instance` | grammar, store, ops | `jurisdictions` (profile ids) |
| 3 | `dimension` | grammar, store, ops | `civil-time` (validity) |
| 3 | `work` | grammar, ops | none |
| 3 | `scheduler` | grammar, store, ops | none |
| 4 | `credentials` | grammar, store, ops, authority | none (`signatures` when its code is written) |
| 4 | `provenance` | grammar, store, ops, record | none (`runtime-limits`, `formats-container` when its code is written) |

No package imports another on its own level. Each package declares exactly the packages its contract uses; a dependency its code needs later is declared with that code.

The composition root (`app/plane`, above the kernel) creates each kernel, binds every package and wires the seams at startup.

**A call entering through ops.** Every call, from the interface, the assistant, the scheduler or another package, is admitted the same way. Ops first asks the class resolver, which credentials registers, who is calling. The resolver gives a caller and one of five classes: a member's signed-in session, an AI credential, a stranger with nothing presented, the scheduler, or the operator's bearer token. Ops then asks the sight producer, which authority registers, what that caller may see. Sight lists the projects the caller has joined and the projects it sees only as a skeleton, and says whether it administers. Ops refuses every call until both seams are registered. It applies the fences next: the assistant never takes an authored act, and an attested act needs a member's own session. Then it checks the op's own list of classes. Last, it runs the handler in the scope that owns the op, with a context carrying caller, class and sight. Ops imports neither authority nor credentials, which removes the cycle the old code had (§6 item 203).

**A write.** The owning package opens a transaction on its own store handle and writes its own rows. It then calls record's `promote` with its hold, the open transaction and the call's context. Record joins that transaction with its own handle in the same scope. It runs the gate, made of its own checks and every check registered for that type. Then it writes the new version and a change-feed row. Provenance joins the same way to record a receipt. Everything commits together or not at all, and a write never spans two scopes.

**Registrations.** Upper packages plug into the kernel by registering with it, and the kernel never imports them. Record takes gate checks, audit checks, edge kinds and mechanical operations. Dimension takes relationship kinds and traversal reads. The scheduler takes consumers, each with its own phase and due. Work takes the member's and the assistant's routes. Ops takes handlers, dry runs and standing checks. The store takes the litigation-hold check, and record takes the reader of the producing team. The composition root holds each registry and binds each package once, so a package registers only under its own name. Nothing is registered after startup.

## 3. The packages

### `kernel/grammar` (level 0)

The record's pure grammar, with no state, clock or storage. It writes canonical JSON and holds the one hash. Owners declare kinds of id, and each kind is its own type, so one cannot be passed for another. A new slug is two to six words; a slug already written is read in the wider old form. Front matter is read with findings, never refused, and written in one layout.

- `Outcome`, `Branded`: answers with coded refusals, and distinct types.
- `canonicalJson`, `sha256`: canonical text and the hash, whole or streamed.
- `Instant`: UTC instants, compared as moments.
- `declareIdKind`, `parseId`, `composeId`: ids by kind.
- `composeAnnotationId`: annotation ids from bundle, instant and author.
- `parseSchemaStamp`, `parseTeamSlug`: schema stamps and the producing team's slug.
- `readDocument`, `writeDocument`: front matter.
- `sectionOf`: the one section slicer.

### `kernel/store` (level 1)

The database, and a handle per package. Each package is bound once with its name, one of five scopes (head, corpus, meaning, project, published), its tables and its dependencies. Its handle reaches only its own tables and the exposures of packages it depends on in that scope. Statements are SQLite, naming tables only by their declarations. Every write is attributed.

- `bindPackage`, `declareTable`, `declareExposure`: a handle, its tables, exposed columns.
- `bindEveryScope`: record alone is kept in every scope.
- `projectStore`: one project's handle.
- `sql`, `transact`, `joinTransaction`: statements, and transactions in one scope, which another handle there may join.
- `append`: keyed appends to append-only tables.
- `allocateId`: ids never reissued.
- `acquireLease`: named, self-expiring holds.
- `acquireClaim`: a self-expiring claim on a key that is not a bundle.
- `schedulerMemory`: the scheduler's one value beside the alarm.
- `expunge`, `purge`, `registerHoldCheck`: removal, and what stops it.
- `nameExporter`, `exportTables`, `exportRows`, `exportTombstones`: the one reader of every declared table, by its export class.
- `openFiles`, `fileKey`, `putFile`, `readFile`: files by digest, captured and published apart.
- `obtainStorageObject`: finding the team's storage object.

### `kernel/ops` (level 2)

How an act is declared, who is asking, admission, dispatch and the door. Each package declares its own ops in its own contract: classes admitted, nature (look, propose or authored), an authored act's weight, what it applies to, its dry run and how its arguments are parsed. Declaring refuses an op that breaks a fence. There is no central table of ops.

- `CallerClass`, `Sight`, `CallContext`: five classes, what a caller sees, and the context only admission makes.
- `registerClassResolver`, `registerSightProducer`: the seams credentials and authority fill.
- `admitCaller`, `admitPackageCaller`: a context at the door, or for a package with its own credential.
- `declareOp`, `provideOp`: an act, and its handler, dry run and standing check.
- `call`, `dryRun`: using a dependency's op, or previewing it.
- `offered`, `needs`: what a class may do, and what each act would refuse on one object.
- `serve`: the door for the interface and the assistant.

### `kernel/record` (level 3)

The bundle and the one write path. An owning package declares each bundle type with every schema version it has had, its headings and its state machine. `promote` creates, revises, adds accretively or migrates. A revision over a stale base is kept as a branch and answered as diverged. The gate runs every registered check before anything is written. Reads apply the caller's sight.

- `bindRecordPackage`, `declareBundleType`: a package's hold and its types.
- `registerCheck`, `registerEdgeKind`, `registerAuditCheck`: the registration seam.
- `promote`, `judge`: the write, and the gate without writing.
- `changeState`: a transition with its reason.
- `deleteBundle`: gated deletion, every version kept.
- `annotate`, `addressAnnotation`: annotations inside their target.
- `cascade`, `recordReevaluation`: one-hop flags on dependents, cleared only by a recorded re-evaluation.
- `readBundle`, `bundleHistory`, `dependentsOf`: reads.
- `changesAfter`: the change feed.
- `auditPage`: the minimal audit.

### `kernel/provenance` (level 4)

Where bytes came from and where they live. The register gives each byte sequence one home and refuses a second. A receipt records one arrival, and the system builds its chain of hops; a caller never supplies one. Content authority is the host where the host alone supplied the bytes. Otherwise it is undetermined and queued for a member. Weight is read as three parts side by side, never combined.

- `startProvenance`: registers its checks with record.
- `recordReceipt`, `receiptsOf`: arrivals and their chains.
- `registerBytes`, `homeOf`: one home per byte sequence.
- `partsHeld`: whether a capture held in parts is whole.
- `determineAuthority`, `undeterminedRaised`: a member's determination, and the queue the task inbox reads.
- `weightOf`: source authority, chain integrity, corroboration.

### `kernel/authority` (level 3)

Members, administrators, projects, and the sight every call carries. Every act and read is an op. Members join by a one-time invitation, the founder by the claim. Administrators are added by every existing administrator's endorsement and removed by majority vote. Projects are hidden unless a setting is given, and their owners invite, remove and vote. Authority never holds a password; credentials keeps them through a seam. Authority's contract is about a thousand lines, long against the standard's "one short file".

- `startAuthority`: its hold and the sight producer.
- `inviteMember`, `enroll`, `claim`: joining.
- `setCapabilities`, `deactivateMember`, `endorseAdministrator`: administration.
- `inviteThroughWebsite`, `inviteThroughJoinLink`: invitations by key or link.
- `createProject`, `setProjectSight`, `inviteToProject`, `rescueProject`: projects.
- `projectStanding`: the check every package asks before acting on a project.
- `memberFacts`, `roster`, `directory`, `projectHistory`: reads.
- `MEMBERS_EXPOSURE`: members' handles and active flags, for head-scope dependents.
- `contributeReader`: whether the call's caller holds contribute, given by the composition root to money, organisations and analysis.

### `kernel/credentials` (level 4)

Who a presented credential is, and the credentials themselves. It gives the composition root the class resolver, the password seam authority uses, and the scheduler's own credential. Every secret is kept as a digest and shown once. A credential from the environment that is blank or on the published-token list counts as not set.

- `startCredentials`: the resolver, the password seam, the scheduler's credential.
- `liveToken`: the test every environment credential passes.
- `signIn`, `signOut`, `changePassword`, `resetPassword`, `recover`: sessions and passwords.
- `registerOwnKey`, `keyStanding`: signing keys, and whether one would be accepted now.
- `mintAiCredential`, `openRun`, `closeRun`: AI credentials and their runs.

### `kernel/instance` (level 3)

Which team this instance is, which jurisdiction profiles it uses, the team's time zone and fiscal year, and what it reports about itself. The team is recorded once and never changed by an update.

- `installInstance`, `recordTeamAtClaim`, `recordTeam`, `producingTeam`: the install act, and the team, which the founder's claim records.
- `profiles`, `chooseProfiles`: the chosen profiles.
- `teamZone`, `setTeamZone`: the team's zone, or none.
- `teamFiscalYear`, `setTeamFiscalYear`, `teamFiscalYearReader`: the team's stated fiscal year, or none (the profiles' governs); the reader is given to money.
- `instanceReport`: each part's build and binding health.
- `teamReader`: the reader record is given.

### `kernel/dimension` (level 3)

What a dimension declares, and the shapes all dimensions share. Every fact carries a basis, possibly citing nothing, and a grade on one of three scales, or none for a hunch. Each dimension registers its record types, its relationship kinds and a read for traversal. Its relationship kinds are a closed list apart from record's edge kinds. The package holds no relationship and walks nothing.

- `Grade`, `Basis`, `Grounds`: capture (A to C), connection (A to D), testimony (always D, with its author).
- `bindDimensionPackage`, `registerDimension`: a hold, and what a dimension registers.
- `neighbours`: one owner's neighbours of one node under sight, refused whole if nonconforming.
- `ownerOf`: who owns a type or kind.

### `kernel/work` (level 3)

How a package asks for work that ends in a proposal without knowing who does it. Every request goes to the member's route first. The assistant works only when a member starts a run and hands it over. The result returns through the door to the asking package's own proposing op, which holds it until a member acts. Accepting has one shape everywhere: as proposed, edited, or in the member's own words.

- `declareWorkKind`, `bindWorkPackage`: a kind of work and its receiving op.
- `registerRoute`, `askForWork`, `HandOver`: routes, requests, a member's hand-over.
- `Acceptance`, `judgeUptake`: the accepting shape, with own words where accepting vouches.
- `machineConnectionGrade`: the grade a machine-proposed connection may carry.

### `kernel/scheduler` (level 3)

The one alarm, its consumers, and the firing that runs them. Each owner registers its consumers at start, each with a name, a numbered phase, its own due and its work. Order is by phase, then name. The scheduler keeps no table, cadence or time zone.

- `registerConsumer`, `registry`: joining, and the ordered list.
- `start`, `arm`: reconciling at start; pulling the alarm earlier after an act.
- `fire`: due consumers in order, within a time budget.
- `watch`, `heal`, `health`: the watchdog, healing, the operating signal.

## 4. Decisions the contracts take

These are design choices no canon entry dictated. Choices that apply a delegated decision are in section 5.

**Across the kernel**
- Each contract compiles with no implementation, so code is later bound to it without changing a signature.
- Every refusal has one shape, defined in grammar.
- A refusal code from another package is carried as a branded foreign code. No package imports another just to name its refusals, and each package's own codes stay checked.
- One package declaration is bound by store, ops, record, dimension and the scheduler, so they cannot disagree on a package's scope or dependencies.
- No registry changes after startup; a change in one isolate would be lost in another.

**Grammar and store**
- A parsed id exposes no parts: the whole id is the identity.
- Table and column names exist only by declaration, so no caller writes one as text.
- A transaction is never nested, and joining one is explicit, never ambient.
- Append-only is a table mode the store enforces, one primitive for history, annotations, tombstones and write-once values.
- Ids are promised unique and never reissued; reuse after a rollback is not promised either way.

**Ops**
- The interface class is a member's own signed-in session, so the attested-act fence is a class rule.
- Fences are checked at declaration and again at admission: a bad declaration fails at startup, and the refusal holds regardless.
- Only an authored act carries a weight, with two flags beside its rung: never undone, and an effect outside the record.
- A set act acting item by item must answer one outcome per item, so no item drops out unsaid.
- Arguments enter through a parser each op provides; ops holds no schema language.
- A dry run is the owner's own function. Ops cannot see that it writes nothing, so the owner's tests must show it.
- A package may admit a caller from a credential it holds, as the scheduler does, and gains nothing beyond that credential.

**Record and provenance**
- Every write takes the caller's open transaction, the one shape that keeps owner's rows, checks and change-feed row in one commit.
- State machines are declared with each schema version. A binding transition is fired only by a member's own authored act.
- A stale base on a content write keeps the branch; on a state change it is refused.
- Gate checks are synchronous. Audit checks, which may ask whether bytes exist, are asynchronous, and the audit keeps no findings.
- Capture grades are intake's. Provenance offers the receipts and chains they are read from.
- The register is read through functions, not an exposed table, so the one-home rule holds and a holder the caller may not see stays hidden.

**Authority, credentials and instance**
- All three live in the head scope. Every act is an op, and so is every read from another scope.
- A member's actor is their handle; no separate member id is added.
- Inactive members are refused at sight, so deactivation ends access on the next call.
- Passwords cross to credentials before authority writes the member, so a failed enrollment leaves nothing behind.
- The project directory pages by project id, because an offset would disclose a count.
- Recovery gives one answer for any mismatch, so a stranger learns no handle.
- `keyStanding` judges the key, not the signature, which the signatures foundation verifies.
- Instance decides "administrator" from the call's sight, since it does not depend on authority.

**Dimension, work and the scheduler**
- The scheduler needs no zone, calendar or instance: each due is its consumer's to compute.
- A phase is a number. A named list inside the scheduler would put knowledge of its consumers there.
- Claims on work are taken by each consumer's owner through the store's leases.
- A route uses the call's context only during the call, so later work cannot act on sight that has since narrowed.
- A receiving op is typed as one that proposes, so routing an authored act fails to compile.
- A grade's letter is tied to its scale in the type, so a capture D does not compile.

## 5. Decisions taken under Bob's delegation

These are already decided and recorded in harvest map §6. Each was decided under Bob's delegation of technical questions (item 208) and item 243's test, and each stays open for him to overturn.

**How questions are decided**
- 243: before a question goes to Bob, the session checks whether the canon, his rulings and the code already answer it.

**The kernel's shape**
- 203: ops owns the call's shapes; authority and credentials plug into it.
- 204: instance holds only which team and which profiles; installing the first administrator and arming the alarm are their owners' acts.
- 205: the store names the five scopes now, all in one storage object.
- 206: scheduler consumers register themselves with their own due and phase; one alarm, each registration naming its scope.

**Store and record**
- 211: record keeps bundle tables in every scope; a handle may join a transaction open in its scope.
- 212: two to six words binds a new slug; an id already written is read whatever its length.
- 213: each rule on writers, callers and leases goes to the package that can enforce it.
- 214: SQL through the handle's tag meets "no package issues SQL directly".
- 215: gated deletion is record's; the store keeps expunging, tombstones, purge and holds.
- 216: annotation rules are record's; the store keeps the append-only primitives.
- 217: producing-team rules are instance's and record's.
- 230: the scheduler's memory is one value beside the alarm, kept by the store.
- 237: the old storage-place module goes to the store, the published-token list to credentials.

**Callers, sight and credentials**
- 219: sight also lists the projects a caller sees only as a skeleton.
- 220: issuing and withdrawing a reset link is on an administrator's closed list.
- 227: the operator's bearer token is a fifth class; a probe's class is left open.
- 228: what an act needs is published per object from the act's own standing check.
- 229: the website key and join link reach ops in the stranger's class, checked by the invitation op.
- 249: the scheduler sees every project; a team AI credential sees only the team-wide record.
- 254: an act with no rung states one of four grounds.
- 255: no bearer token in a member's name reaches the ops, for now.

**Team settings and projects**
- 218: instance owns the team's time zone.
- 250: the founder sets the zone; afterward only administrators correct it.
- 221: a project's focus is kept by `slice/inquiry`, not authority.
- 251: joined participants holding contribute change a project's selection.

**Provenance and evidence**
- 246: a hop's confidence is its evidence and its binding, with no scale.
- 247: weight is three parts side by side, never combined, read by one function.
- 248: a cross-check against a differing posted copy is a member's recorded link, counted as corroboration.

**Dimensions, work and consumers**
- 231: the accepting act is one shape, offered by each receiving package.
- 232: what a dimension publishes to find is designed with `slice/find`.
- 233: a dimension's relationship kinds are a closed list apart from record's edge kinds.
- 234, 235, 236: the shared rules for dimensions, for scheduler consumers and for the assistant's work are implemented by the packages they bind.
- 256: asked-for work goes to a member first; the assistant works only in a run a member started.
- 257: a dimension's facts are graded on capture, connection and testimony.

**Foundations: signatures**
- 209: signature statements check only the line's shape; callers check ids through grammar.
- 244: installed copies only verify a release; the release signer never ships.
- 245: the recovery key stays trusted; "a second key" means a second release key.

**Foundations: jurisdictions and civil time**
- 210: no module-level memo in a foundation; profile combining gets a request-scoped one.
- 222: profiles combine by union; a fact they disagree on is withheld as undetermined.
- 252: a profile fact's basis is a dated reading of its source, or the entry recording its ruling.
- 253: a time rule is due for re-reading after 12 months and still applies once due.
- 223: `due` answers four basis kinds; the other side's stated deadline stays with an action's clocks.
- 224: EDTF seasons are read as the union of the northern bands until a southern profile exists.
- 225: where a source leaves an extension's start open, both readings count and the due is uncertain.
- 226: answers counted on a rule carry a trace; plain value operations stay bare.

**Foundations: limits, platform and formats**
- 237, 240: memory, request, write-batch, clock and CPU figures become measured Platform facts.
- 238: the inline figure only bounds reading in the Worker; larger files are read in the background.
- 239: a published megabyte is 2^20 bytes.
- 258: JSON and XML count as text, at 100 MB.
- 241: ZIP archives are opened on capture.
- 242: OpenDocument packages are recognized strictly.
- 259: a macro project is read for names only and never run.

## 6. What is left open

Nothing here waits for a decision. The canon has no open question. This section lists what the contracts deliberately make no promise about yet, so that nothing is hidden; each item says what it is, why it can wait, and when it comes back.

**Left open on purpose, because a later package settles it**
- *Who may permanently remove material* (purging a member's act on lawful grounds, deleting a bundle with its reason; `a7m7wx`). The store and record provide the mechanics. Who may call them is decided by whichever package offers the act, when that act is written.
- *What a document signed under the wrong team can become* (`eq3v1d`). Record never rewrites a document's team, so nothing is lost while this stays open. It is decided with the import of other teams' documents.
- *The full audit* (`fhybxm`): the periodic pass that checks the record is consistent, for example that every file a record names is present. The beta gets the minimal pass (item 197); the full design comes later inside record.
- *Re-evaluation beyond one step* (`pvmedw`, `3w3fb6`). When something a finding rests on changes, the findings directly on it are flagged for a member to re-check. Whether re-checking happens automatically, and how far it reaches, is decided with the understanding slice.
- *Splitting storage* (`x5344y`, `vkf4bz`, `hsyvbz`, `9kj0jw`). Today the record is one database. The contracts already name the five storage areas a split would use, so a later split changes no package outside the store.
- *How a call travels once storage is split* (`b5zd75`, `m167ak`). The contract promises only the order: who is asking is settled first, then the call goes to the area that owns the data.
- *The operator's health probe* (its caller class). No probe exists until the test environment reaches the kernel; it gets none of the operator's powers meanwhile.
- *Where a task that names a project is stored* (`qxqtgv`). Provenance offers the list of documents awaiting a member's judgment; the task inbox decides where its tasks live when it is written.
- Seven more belong wholly to packages above the kernel and are decided when those are written: an invitation sent while a request to join is open (`ca9hzs`), how wide a project's default focus is (`h0wn1x`), a hidden project's earliest-look date (`kj10z9`), which capability the provenance acts need (`8arjxb`), extracting only what a dimension asks for (`vdpzs8`), whether a new version is a machine suggestion (`vdg7nx`), and how often calibration reruns (`1engdy`).

**Small gaps in the contracts, each a later addition announced to its users**
- A claim on work can lock only a record, by its id. A consumer that must claim something else will need the lease widened.
- Ops and the store refer to a project by a plain id, because the project's own id type belongs to authority, above them.
- The kernel's grammar defines moments in time, and the civil-time foundation may too. One should be made to use the other.
- Provenance needs a limit on how deeply archives nest, which the formats foundation does not yet offer.

## 7. What was checked, and what was not

**Checked.** Each group's contracts were written against their canon entries, the survey and the coding standards. Each group was then read blind against its entries and the standards, and the faults found were fixed. Every question raised has been decided and applied. All eleven contracts typecheck, and Biome passes.

**Not checked.** No implementation exists, so no behavior has been tested. The contracts have not met real callers: no product package is written against them yet. The foundation contracts they rely on have merged. The startup wiring is a described order, which the end-to-end package will prove. Two promises rest on each owner's tests, because ops cannot check them: that a dry run writes nothing, and that a standing check matches what its handler refuses.
