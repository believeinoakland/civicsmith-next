# Kernel contracts, group 1: `kernel/grammar` and `kernel/store`

Levels 0 and 1 of the kernel. Contracts: `packages/kernel/grammar/contract.ts`, `packages/kernel/store/contract.ts`. No implementation.

## `kernel/grammar` (s4hrd8)

**What it offers.** The record's pure grammar. It has no state, no clock and no storage. It holds canonical JSON and the one hash. It reads and writes ids: an owner declares an id kind (prefix, form, legacy form, slug or none), and ids of different kinds are different types. It also reads and writes slugs, annotation ids (bundle, instant, author), instants, object type names (with the `focus`/`problem` → `inquiry` spelling), schema stamps and the team slug. It reads front matter under the restricted grammar, which reports coded findings and never refuses. It writes front matter in the canonical layout. It holds literal headings and the one section slicer. It is narrowed from the old `record-grammar` (137 names): machine identity, grades, type and heading tables, state machines, `checkBundle`, `isPublicHttpsLocator`, proposal labels and acceptance forms are not here.

**Items.**
- `Branded`, `Accepted`, `Refused`, `Outcome`: the shared shapes for distinct types and coded refusals.
- `JsonValue`, `canonicalJson`: canonical text of a JSON value.
- `Sha256Hex`, `Sha256Snapshot`, `sha256`, `Sha256Stream`, `startSha256`, `parseSha256`, `parseSha256Snapshot`: the one hash, whole, streamed, or resumed from a snapshot.
- `Instant`, `InstantPrecision`, `parseInstant`, `instantAt`, `compareInstants`: UTC instants in two precisions, compared as moments.
- `IdForm`, `IdKind`, `declareIdKind`: an owner's declaration of a kind of id.
- `Id<P>`, `Slug`, `ReadSlug`, `parseSlug`, `parseReadSlug`, `parseId`, `composeId`: branded ids per kind, read in current or legacy form, and written. A new slug is two to six words; a slug already written is read in the wider earlier form.
- `AnnotationId`, `AnnotationIdParts`, `composeAnnotationId`, `parseAnnotationId`: annotation ids from bundle, instant and author; the author's slug is read in the wider form.
- `ObjectTypeName`, `parseObjectTypeName`, `normalizeObjectType`: type names and their legacy spellings.
- `SchemaStamp`, `parseSchemaStamp`, `writeSchemaStamp`: `<type>@<version>`.
- `TeamSlug`, `parseTeamSlug`: the producing team's slug, with no default.
- `CoreFieldName`, `CORE_FIELDS`, `FIELD_ALIASES`: the core fields and their known aliases.
- `FrontMatterValue` (and its parts), `FrontMatterFields`, `FrontMatterFinding`, `FrontMatterFindingCode` (eleven codes), `ReadDocument`, `readDocument`, `writeDocument`: reading and writing front matter.
- `Heading`, `parseHeading`, `headingsIn`, `sectionOf`: literal headings and the one section slicer.

## `kernel/store` (gas6th)

**What it offers.** The database handle and a handle per package. The Worker's entry obtains the team's storage object through the store, with the location hint and the generation read from bindings. The composition root opens the store over the runtime binding, with a clock and randomness. It then binds each package once with that package's declaration: name, one of the five scopes, tables, id kinds and dependencies. Binding runs the package's migrations and returns the package's handle. `kernel/record` alone is bound in every scope, with one set of its tables in each. Through that handle a package reaches only its own tables and the exposures of the packages it depends on in its scope. Statements are SQLite, built with the `sql` tag: tables are interpolated as declarations or exposures, never written as text, and values are bound. The store offers:
- reads;
- transactions confined to one scope, each carrying an attribution, which another package's handle in the same scope may join by value;
- append-only tables, with keyed appends where a byte-identical re-send is a no-op;
- id allocation and the recording of ids chosen elsewhere;
- leases;
- the scheduler's memory, one value beside the alarm;
- expunging with tombstones;
- purge, confirmed by the store's name and guarded by a registered hold check.

Bundles, files, history's manifest, the write path, the gate and the store gate are `kernel/record`'s, built on these items. The old accessor's bundle reads (`readFile`, `bundleInfo`, `head`, `livePaths`) and counts (`registerCounts`) therefore go there. `getSetting`'s shared bag is not offered: each owner reads its own tables, or offers a read in its contract.

**Items.**
- `Clock`, `Randomness`: given at startup, never read directly.
- `Store`, `StoreName`, `parseStoreName`, `openStore`: the database handle.
- `LocationHint`, `LOCATION_HINTS`, `StoragePlace`, `storagePlace`, `StorageObjectStub`, `obtainStorageObject`: where the team's storage object is, and obtaining it with its hint and generation (the old `store-place.mjs`).
- `Scope` and its five members (`HeadScope`, `CorpusScope`, `MeaningScope`, `ProjectScope`, `PublishedScope`).
- `PackageName`, `parsePackageName`, `TableName`, `ColumnName`, `MutableTable`, `AppendOnlyTable`, `WriteOrderColumn`, `PurgeClears`, `PurgeExempt`, `MigratingTable`, `Migration`, `TableDeclaration`, `declareTable`: a table as its owner declares it. Table and column names are made only by declaring.
- `Exposure<C>`, `declareExposure`: an exposed table, its columns and its reason, held as an item of the owner's contract.
- `PackageDeclaration<S>`, `PackageStore`, `ProjectScopes`, `BoundStore<S>`, `bindPackage`, `projectStore`: a package's handle, bound at startup with migrations run; a project-scoped package gets a handle that names no project, and opens one project's handle from it.
- `EveryScopeDeclaration`, `EveryScopeStores`, `bindEveryScope`: the one package kept in every scope, bound once with a handle per scope.
- `SqlValue`, `Row`, `Statement`, `sql`, `read`: statements that can name only reachable tables.
- `ComponentVersion`, `Actor`, `parseActor`, `Attribution`, `Transaction`, `transact`, `joinTransaction`, `run`: single-scope transactions; every write is attributed; another package's handle in the same scope joins an open transaction by value.
- `append`: a keyed append to an append-only table; a different row under a held key is refused.
- `allocateId`, `recordId`: ids that are unique and never reissued; the ledger is the store's own, in the head.
- `Lease`, `acquireLease`, `releaseLease`: named, self-expiring holds on a bundle.
- `SchedulerMemory`, `schedulerMemory`: the one value beside the alarm that the scheduler re-derives its state from.
- `ExpungeGround` (four grounds), `Tombstone`, `expunge`, `tombstones`: expunging and what remains of it.
- `WholeStore`, `OneBundle`, `HoldCheck`, `registerHoldCheck`, `PurgeReport`, `purge`: purge of declared tables, refused under a hold or when the hold cannot be asked.

## How they fit

Grammar is level 0 and imports nothing. Store is level 1 and imports only grammar's types: `Branded`, `Outcome`, `Id`, `IdKind`, `Slug` and `Instant`. Above them:
- `kernel/ops` (level 2) builds the call context and admits callers. An `Actor` is made from the caller it resolves.
- `kernel/record` (level 3) holds bundles, files, history and its manifest in its own append-only tables, one set in each scope (`bindEveryScope`). Its writes join the owner's open transaction, as provenance's do, so they land in the owner's commit. It allocates ids through the store, applies the producing team and the core fields through grammar, and expunges and cascades through the store.
- `kernel/instance` keeps the producing team as a one-row append-only table: a write-once value, since a different row under the held key is refused. `kernel/record` reads it through a `TeamReader` the composition root registers with it (`registerTeamReader`, item 217), so record does not import instance.
- The package that owns litigation holds registers the purge's hold check.
- `kernel/scheduler` takes its memory from its own handle with `schedulerMemory`, and keeps no table.
- `app/plane` opens the store, binds every package in dependency order, and calls purge for the admitted act. Its Worker entry routes each request to the storage object `obtainStorageObject` gives.

No foundation package is used.

## Decisions the contracts take

- **Contract items are `export declare` functions and constants, with types beside them.** The file compiles and is checked with no implementation, and each item's doc comment sits on the item a user imports. The builder later binds each declaration to `src/` without changing its signature.
- **The shared shapes `Branded` and `Outcome`/`Refused` live in grammar.** Grammar is the lowest kernel package and every package needs them. One definition keeps every refusal the same shape (`ok: false`, a `code`, the item's own detail fields).
- **`Instant` and its parsing are grammar's.** Front matter carries instants and annotation ids are made from one, so the grammar needs the written form. `found/civil-time` may offer instants too. If it does, one of the two should defer to the other when the foundation contract is written.
- **Id kinds are declared by their owners and registered at binding.** This replaces the old central `ID_TABLE`, because central lists are assembled from registrations. The store refuses a prefix that two packages declare.
- **A parsed id exposes no parts.** The whole id is the identity (`ytmtxf`), so there is no accessor for year, sequence or slug.
- **Statements are SQLite text built with a tag, and tables are interpolated as declarations — decided under item 214 (question `q1sg4hpjv` on `mxqax7`).** A package writing SQLite text through the handle's `sql` tag meets `mxqax7`, whose title now reads "No package issues SQL directly; storage is reached only through the store's handle". The store offers no query interface of its own, which would be the engine-neutral layer `9ev30d` rules out. The store refuses a statement naming a table its handle cannot reach, or a column an exposure does not promise. A migration names its table as every statement does: its statements are made from the table being changed (`MigratingTable`), which the store gives when it runs the migration.
- **Branded names have makers.** `parseStoreName` and `parsePackageName` make the names callers supply; table and column names are made only by `declareTable` and `declareExposure`, so no caller casts.
- **The project scope is opened per project.** Binding a project-scoped package returns `ProjectScopes`, which reaches no rows; `projectStore` opens the handle on one project's scope. While projects share a storage object that handle may reach other projects' rows, and the contract does not promise either way, so code keys its rows by project and reads only its own. Both a single object and a split by project (`vkf4bz`, `hsyvbz`, provisional) stay open with no consumer change (item 205).
- **Append-only tables carry a store-kept `write_order` column.** Reading in write order (`k297kf`) is ordering by it.
- **A transaction is not nested.** The work writes only through the transaction it is given; opening a second transaction on the same storage object while one is open is a defect and throws. Another package's handle in the same scope (for a project scope, on the same project) may join the open transaction by value, with `joinTransaction` — decided under item 211 (question `qbs0eg289` on `qhey1v`), entry `fxd85v`. That explicit join is the one exception; nothing joins ambiently, and a handle in another scope joining is a defect.
- **Reads and transactions are synchronous, and purge is asynchronous.** A handle reaches only the storage object its call runs in, because ops routes a call to its owning scope (`b5zd75`). Purge may reach every scope. The contract promises no cross-scope sequence or acknowledgement: `9kj0jw` is provisional, and its recorded sequence is contracted only when scopes are adopted. `purge` does not cite it.
- **Append-only is a table mode the store enforces.** Updates and deletes on such a table are refused, and appends are keyed. One primitive serves history, annotations, deletion records, distributions, tombstones and write-once values.
- **Gated deletion is not a store item — decided under item 215 (question `qqtb29rnm` on `hh252g`).** `kernel/record` implements gated deletion (`y4j8sg`, `vts0jw`); the store keeps the accretive store, expunging, tombstones, purge and holds, and its link to the group is replaced by links to those entries. Likewise the annotation rules under `yjdhg2` go to `kernel/record` and `kernel/provenance`, the store keeping the append-only primitives (item 216, question `qdpkgha1k`), and the producing-team rules under `fp2rre` go to `kernel/instance` and `kernel/record`, the grammar keeping the front-matter grammar (item 217, question `q4q940ptb`). Neither contract changes for these; the key lists in both CLAUDE.md files are regenerated.
- **A new slug is two to six words; an id already written is read whatever its slug's length — decided under item 212 (question `qdvxm5xar` on `a7ncz0`).** `parseSlug`, and so `composeId` and the store's allocation, hold to two to six words. `parseId` reads the slug in the wider earlier form, and `ReadSlug` with `parseReadSlug` carries that form; an annotation's author is read as one, so existing one-word authors stay valid. A package that mints slugs from words fits its derivation to two to six words.
- **The store implements only the rules of Writers, callers and leases it can enforce — decided under item 213 (question `qtc3csja8` on `5kcpsb`).** The store keeps `m86wyg` (attribution) and the lease rules `f0tttn` and `6zg5ny`; `kernel/record` keeps `vvzh0h`, `ja743p` and `4pjs1g`; `kernel/ops` keeps `y34vs4` and `qsmmrd`. The contract does not change.
- **`kernel/record` is the one package bound in every scope — decided under item 211.** `bindEveryScope` binds its one table declaration in each scope and returns a handle per scope; a second package asking is refused. Every other package lives in one scope (`x5344y`).
- **The scheduler's memory is one value beside the alarm, kept by the store — decided under item 230 (question `qzy32rffg` on `hjt309`).** `schedulerMemory` gives it through the scheduler's own handle (`thky7q`), so storage is still reached only through the store's handle. It is no table and no statement. Its read and write are asynchronous, as the runtime keeps such a value; the shape is the one `kernel/scheduler`'s contract already used, which that contract now takes from the store. The first package to ask holds it.
- **Obtaining the team's storage object is the store's — decided under item 237 (question `qwewxrk2m` on `w8ehv1`).** The old `store-place.mjs` comes here: `storagePlace` reads the location hint and the generation from bindings, and `obtainStorageObject` obtains the object at its place for the Worker's entry. A hint is never a jurisdiction (`0gq1va`). How a jurisdiction setting reaches the object is not this item's.
- **Purge takes the database handle, and expunging takes a transaction on the owner's handle.** Who may call either is left to the act that calls them (`a7m7wx` is open). That expunging is a member's act and never a machine's is enforced at admission by `kernel/ops`, through caller classes. The store records the named actor.
- **A lawful demand's kind is checked against the jurisdiction profile by the caller.** The store cannot read the profile, which is instance's, above it.
- **Whether a rolled-back allocation's id may be issued again is not promised.** `d6fmy1` keeps "unchanged on refusal" only until the scopes are adopted. The contract promises uniqueness and no reissue, and nothing about reuse, so either rule can stand. The ledger is the store's own and kept in the head, never in the caller's scope; the transaction only ties an id to its creation. After a split the store can serve allocation from a block reserved from the head ahead of time, so the synchronous signature still holds. `allocateId` refuses a malformed year and a slug that does not match the kind, as grammar's writing of an id does.
- **A tombstone's `by` is an `Actor`.** The store cannot tell a member from a machine; that expunging is a member's act is enforced by `kernel/ops` at admission, and the doc comment names the member.
- **Each scope type has its own declaration and a doc comment.** This follows the rule that each code is declared on its own. The scope types cite the provisional scope entries, so a change to them reaches the right lines.

## Questions raised

All decided under Bob's delegation (harvest map §6 item 208); none of this group's questions is open for Bob.

- `qdvxm5xar` on `a7ncz0` (The id grammar): is "two to six words" a rule only for new slugs, or also for reading ids already written? Decided under item 212.
- `qtc3csja8` on `5kcpsb` (Writers, callers and leases): which of the group's rules the store enforces, and which belong to `kernel/ops` or `kernel/record`. The contract carries only attribution and leases. Decided under item 213.
- `q1sg4hpjv` on `mxqax7`: does a package writing SQLite text through the handle's `sql` tag meet "no package issues SQL", or must the store offer a query interface of its own? Decided under item 214.
- `qqtb29rnm` on `hh252g`: should gated deletion be implemented by `kernel/record`, with the store keeping expunging, tombstones, purge and holds? Decided under item 215.
- `qdpkgha1k` on `yjdhg2`: should the annotation rules be implemented by the package that owns annotations, with the store keeping the append-only primitives? Decided under item 216.
- `q4q940ptb` on `fp2rre`: should the producing-team rules be implemented by `kernel/instance` and `kernel/record`, with the grammar keeping the group's grammar rules? Decided under item 217.
- Raised in other groups and decided with store changes: `qbs0eg289` on `qhey1v` (item 211, the join and `bindEveryScope`), `qzy32rffg` on `hjt309` (item 230, `schedulerMemory`), `qwewxrk2m` on `w8ehv1` (item 237, `storagePlace` and `obtainStorageObject`).
