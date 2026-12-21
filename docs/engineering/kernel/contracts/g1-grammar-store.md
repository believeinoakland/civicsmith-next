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
- `Id<P>`, `Slug`, `parseSlug`, `parseId`, `composeId`: branded ids per kind, read in current or legacy form, and written.
- `AnnotationId`, `AnnotationIdParts`, `composeAnnotationId`, `parseAnnotationId`: annotation ids from bundle, instant and author.
- `ObjectTypeName`, `parseObjectTypeName`, `normalizeObjectType`: type names and their legacy spellings.
- `SchemaStamp`, `parseSchemaStamp`, `writeSchemaStamp`: `<type>@<version>`.
- `TeamSlug`, `parseTeamSlug`: the producing team's slug, with no default.
- `CoreFieldName`, `CORE_FIELDS`, `FIELD_ALIASES`: the core fields and their known aliases.
- `FrontMatterValue` (and its parts), `FrontMatterFields`, `FrontMatterFinding`, `FrontMatterFindingCode` (eleven codes), `ReadDocument`, `readDocument`, `writeDocument`: reading and writing front matter.
- `Heading`, `parseHeading`, `headingsIn`, `sectionOf`: literal headings and the one section slicer.

## `kernel/store` (gas6th)

**What it offers.** The database handle and a handle per package. The composition root opens the store over the runtime binding, with a clock and randomness. It then binds each package once with that package's declaration: name, one of the five scopes, tables, id kinds and dependencies. Binding runs the package's migrations and returns the package's handle. Through that handle a package reaches only its own tables and the exposures of the packages it depends on in its scope. Statements are SQLite, built with the `sql` tag: tables are interpolated as declarations or exposures, never written as text, and values are bound. The store offers:
- reads;
- transactions confined to one scope, each carrying an attribution;
- append-only tables, with keyed appends where a byte-identical re-send is a no-op;
- id allocation and the recording of ids chosen elsewhere;
- leases;
- expunging with tombstones;
- purge, confirmed by the store's name and guarded by a registered hold check.

Bundles, files, history's manifest, the write path, the gate and the store gate are `kernel/record`'s, built on these items. The old accessor's bundle reads (`readFile`, `bundleInfo`, `head`, `livePaths`) and counts (`registerCounts`) therefore go there. `getSetting`'s shared bag is not offered: each owner reads its own tables, or offers a read in its contract.

**Items.**
- `Clock`, `Randomness`: given at startup, never read directly.
- `Store`, `StoreName`, `parseStoreName`, `openStore`: the database handle.
- `Scope` and its five members (`HeadScope`, `CorpusScope`, `MeaningScope`, `ProjectScope`, `PublishedScope`).
- `PackageName`, `parsePackageName`, `TableName`, `ColumnName`, `MutableTable`, `AppendOnlyTable`, `WriteOrderColumn`, `PurgeClears`, `PurgeExempt`, `MigratingTable`, `Migration`, `TableDeclaration`, `declareTable`: a table as its owner declares it. Table and column names are made only by declaring.
- `Exposure<C>`, `declareExposure`: an exposed table, its columns and its reason, held as an item of the owner's contract.
- `PackageDeclaration<S>`, `PackageStore`, `ProjectScopes`, `BoundStore<S>`, `bindPackage`, `projectStore`: a package's handle, bound at startup with migrations run; a project-scoped package gets a handle that names no project, and opens one project's handle from it.
- `SqlValue`, `Row`, `Statement`, `sql`, `read`: statements that can name only reachable tables.
- `ComponentVersion`, `Actor`, `parseActor`, `Attribution`, `Transaction`, `transact`, `run`: single-scope transactions; every write is attributed.
- `append`: a keyed append to an append-only table; a different row under a held key is refused.
- `allocateId`, `recordId`: ids that are unique and never reissued; the ledger is the store's own, in the head.
- `Lease`, `acquireLease`, `releaseLease`: named, self-expiring holds on a bundle.
- `ExpungeGround` (four grounds), `Tombstone`, `expunge`, `tombstones`: expunging and what remains of it.
- `WholeStore`, `OneBundle`, `HoldCheck`, `registerHoldCheck`, `PurgeReport`, `purge`: purge of declared tables, refused under a hold or when the hold cannot be asked.

## How they fit

Grammar is level 0 and imports nothing. Store is level 1 and imports only grammar's types: `Branded`, `Outcome`, `Id`, `IdKind`, `Slug` and `Instant`. Above them:
- `kernel/ops` (level 2) builds the call context and admits callers. An `Actor` is made from the caller it resolves.
- `kernel/record` (level 3) holds bundles, files, history and its manifest in its own append-only tables. It allocates ids through the store, applies the producing team and the core fields through grammar, and expunges and cascades through the store.
- `kernel/instance` keeps the producing team as a one-row append-only table: a write-once value, since a different row under the held key is refused. `kernel/record` reads it through instance's contract.
- The package that owns litigation holds registers the purge's hold check.
- `app/plane` opens the store, binds every package in dependency order, and calls purge for the admitted act.

No foundation package is used.

## Decisions the contracts take

- **Contract items are `export declare` functions and constants, with types beside them.** The file compiles and is checked with no implementation, and each item's doc comment sits on the item a user imports. The builder later binds each declaration to `src/` without changing its signature.
- **The shared shapes `Branded` and `Outcome`/`Refused` live in grammar.** Grammar is the lowest kernel package and every package needs them. One definition keeps every refusal the same shape (`ok: false`, a `code`, the item's own detail fields).
- **`Instant` and its parsing are grammar's.** Front matter carries instants and annotation ids are made from one, so the grammar needs the written form. `found/civil-time` may offer instants too. If it does, one of the two should defer to the other when the foundation contract is written.
- **Id kinds are declared by their owners and registered at binding.** This replaces the old central `ID_TABLE`, because central lists are assembled from registrations. The store refuses a prefix that two packages declare.
- **A parsed id exposes no parts.** The whole id is the identity (`ytmtxf`), so there is no accessor for year, sequence or slug.
- **Statements are SQLite text built with a tag, and tables are interpolated as declarations — pending question `q1sg4hpjv` on `mxqax7`.** `mxqax7`'s title says no package issues SQL; its body says storage is reached only through the handle, and `9ev30d` says no layer hides SQLite. The contract does not settle that: it takes the tag shape and asks the canon. If the answer is that no package writes SQL text, `sql` is replaced by store items and the rest of the contract stands. The store refuses a statement naming a table its handle cannot reach, or a column an exposure does not promise. A migration names its table as every statement does: its statements are made from the table being changed (`MigratingTable`), which the store gives when it runs the migration.
- **Branded names have makers.** `parseStoreName` and `parsePackageName` make the names callers supply; table and column names are made only by `declareTable` and `declareExposure`, so no caller casts.
- **The project scope is opened per project.** Binding a project-scoped package returns `ProjectScopes`, which reaches no rows; `projectStore` opens the handle on one project's scope. While projects share a storage object that handle may reach other projects' rows, and the contract does not promise either way, so code keys its rows by project and reads only its own. Both a single object and a split by project (`vkf4bz`, `hsyvbz`, provisional) stay open with no consumer change (item 205).
- **Append-only tables carry a store-kept `write_order` column.** Reading in write order (`k297kf`) is ordering by it.
- **A transaction is not nested.** The work writes only through the transaction it is given; opening a second transaction on the same storage object while one is open is a defect and throws. There is no ambient joining.
- **Reads and transactions are synchronous, and purge is asynchronous.** A handle reaches only the storage object its call runs in, because ops routes a call to its owning scope (`b5zd75`). Purge may reach every scope. The contract promises no cross-scope sequence or acknowledgement: `9kj0jw` is provisional, and its recorded sequence is contracted only when scopes are adopted. `purge` does not cite it.
- **Append-only is a table mode the store enforces.** Updates and deletes on such a table are refused, and appends are keyed. One primitive serves history, annotations, deletion records, distributions, tombstones and write-once values.
- **Gated deletion is not a store item — pending question `qqtb29rnm` on `hh252g`.** It needs the cascade, which is above the store. The store provides the parts: an append-only deletion record and preserved history. Likewise the annotation rules under `yjdhg2` (question `qdpkgha1k`) and the producing-team rules under `fp2rre` (question `q4q940ptb`) need objects and state that the store and the grammar do not hold; where each is implemented is asked of the canon, not decided here.
- **Purge takes the database handle, and expunging takes a transaction on the owner's handle.** Who may call either is left to the act that calls them (`a7m7wx` is open). That expunging is a member's act and never a machine's is enforced at admission by `kernel/ops`, through caller classes. The store records the named actor.
- **A lawful demand's kind is checked against the jurisdiction profile by the caller.** The store cannot read the profile, which is instance's, above it.
- **Whether a rolled-back allocation's id may be issued again is not promised.** `d6fmy1` keeps "unchanged on refusal" only until the scopes are adopted. The contract promises uniqueness and no reissue, and nothing about reuse, so either rule can stand. The ledger is the store's own and kept in the head, never in the caller's scope; the transaction only ties an id to its creation. After a split the store can serve allocation from a block reserved from the head ahead of time, so the synchronous signature still holds. `allocateId` refuses a malformed year and a slug that does not match the kind, as grammar's writing of an id does.
- **A tombstone's `by` is an `Actor`.** The store cannot tell a member from a machine; that expunging is a member's act is enforced by `kernel/ops` at admission, and the doc comment names the member.
- **Each scope type has its own declaration and a doc comment.** This follows the rule that each code is declared on its own. The scope types cite the provisional scope entries, so a change to them reaches the right lines.

## Questions raised

- `qdvxm5xar` on `a7ncz0` (The id grammar): is "two to six words" a rule only for new slugs, or also for reading ids already written?
- `qtc3csja8` on `5kcpsb` (Writers, callers and leases): which of the group's rules the store enforces, and which belong to `kernel/ops` or `kernel/record`. The contract carries only attribution and leases.
- `q1sg4hpjv` on `mxqax7`: does a package writing SQLite text through the handle's `sql` tag meet "no package issues SQL", or must the store offer a query interface of its own?
- `qqtb29rnm` on `hh252g`: should gated deletion be implemented by `kernel/record`, with the store keeping expunging, tombstones, purge and holds?
- `qdpkgha1k` on `yjdhg2`: should the annotation rules be implemented by the package that owns annotations, with the store keeping the append-only primitives?
- `q4q940ptb` on `fp2rre`: should the producing-team rules be implemented by `kernel/instance` and `kernel/record`, with the grammar keeping the group's grammar rules?
