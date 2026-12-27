# The kernel: a survey before its contracts are written

Written 20 December 2026 for the port's first tier above the foundations (harvest map §6 items 125, 199-202). Read-only on the canon. Sources: `docs/harvest/HARVEST-MAP.md` (cited "map" with line), the canon by key, `docs/specs/*.md` by file and line, and the old repository's `bio-plane/src` (cited "old"). Old surface counts come from a scan of every `import ... from` in `bio-plane/src` (tests excluded), counting importing **modules**, not files; method counts on accessor objects (`recordOf(ctx).transact`) are a regex scan and approximate. "(inference)" marks a reading of mine that no source states.

## 1. Dependency levels inside the kernel

The rule now allows same-tier dependencies without a cycle, gated by level (`pg6v0z`, item 202). The current division, carried over from the old code, would create three cycles; §1.2 proposes cuts, and the levels in §1.3 assume them.

### 1.1 What each package must depend on, and why

| Package | Kernel deps | Foundation deps | Evidence |
|---|---|---|---|
| `grammar` | none | none (the hash is its own; old `record-grammar/sha256.mjs`) | `s4hrd8`: "Everything builds on it"; old `record-grammar` imports only `setup-words` (old scan) |
| `store` | grammar | none | `gas6th` owns id allocation and history, which use the id grammar `9d70sm` (inference); old `record-core` imports only `record-grammar` |
| `ops` | grammar, store | none | `b5zd75`: routes a call to the head then to the owning scope (store's scopes, `x5344y`); answer shape is canonical JSON (inference) |
| `record` | grammar, store, ops | `found/signatures` | writes through the store (item 202's own example); records the delivering credential's class (`pnz6j9`) and applies sight (`ckmj2n`), both carried in ops' call context (cut A); old `promotion` imports `sshsig.mjs` (`signatures`) |
| `authority` | grammar, store, ops | `found/jurisdictions` | declares its acts as ops (`4j877t`) and produces sight (`220rgy`); old `project-roster` imports `jurisdictions.combine` |
| `instance` | grammar, store, ops | `found/jurisdictions`, `found/signatures` (inference: release notice) | holds which team and which profiles (`vkm3zt`); old `setup.mjs` imports `jurisdictions`, `sshsig` |
| `credentials` | grammar, store, ops, authority | `found/signatures` | a session and an AI credential act for a member and see no more (`86wenk`, `15nf6d`); old `credentials` imports `membership` |
| `provenance` | grammar, store, ops, record | `found/runtime-limits` (old `read-bounds`), `found/formats-container` (old `ooxml` constant) | adds the register check through record's seam (item 197, `7fkkct` see `we5tkh`); old `provenance` imports `promotion` |
| `dimension` | grammar, record | `found/civil-time` | a dimension writes through `kernel/record` and its one-owner rule is "a check at the record's gate" (`m3hdz1`, `3ztqd4`); old `connection-grammar` imports `civil-time` (`validAt`, `compare`) |
| `work` | ops, record (inference) | none | packages declare which ops look or propose (`y3drm9`), held by ops (`r615w4`); a proposal is taken up by one accepting act (`b386fv`) |
| `scheduler` | store, ops, instance | `found/civil-time`, `found/jurisdictions` | the scheduler is a class of caller reaching `kernel/ops` (map 365-367, fig. 5); claims expire (`amzw46`, store's leases `6zg5ny`); old `scheduler` reads the zone from `jurisdiction_profiles` setting (old `scheduler/index.mjs:190-195`) |

No kernel package needs `edge/words`: packages return codes (map 456; `p762cz`).

### 1.2 Cycles the current division would create, and proposed cuts

**A. `ops` against `authority` and `credentials` (and every package that declares ops).** `ops` admits a call by who is asking and what they may see (`r615w4`, `m167ak`), so it needs authority's sight and credentials' caller class; but authority, credentials, provenance and instance each declare ops (old exports `projectRosterOps`, `credentialsOps`, `INSTANCE_SETUP_OPS`), so they need ops' declaration types. Old code avoided it only by a central table (`op-capabilities`, map 786) and an `answer-envelope` that imports 88 modules (map 789). Cut (proposed): ops sits low and owns the declaration types, the caller classes (`r615w4` names four), and the call context's shape (caller, class, sight); authority registers the sight producer and credentials the credential-to-class resolver through a seam in ops. Ops then imports neither. The alternative is to split ops in two packages. Question 1.

**B. `record` against `authority`.** Old `promotion` imports `membership` (`viewerPredicate`, `listenerRefusal`, `CUSTODIAL_CHECKS`) and `project-roster`. Carried over, record would sit above authority while authority's acts are recorded. Cut: the sight value travels with the call (`220rgy`) and each scope applies it (`ckmj2n`); with its shape in ops (cut A), record needs no import of authority. Refusals on custodial acts are admission rules (`kh3511`, `qaqjbf`; spec 03:388, item 53).

**C. `instance` against `authority`, `credentials` and `scheduler`.** Old `setup.mjs` imports `membership`, `credentials`, `scheduler` (and 25 modules in all, map 785), while `scheduler` and `project-roster` read the instance's choices as store settings (`team_time_zone`, `jurisdiction_profiles`). Cut (proposed): `instance` holds only which team and which profiles, as the first spine needs (map 785; spec 15:380), and is read by the others; bootstrapping the first administrator and arming the alarm move to `app/plane` or to each package's own install act. Question 2.

**Not a cycle:** `record` and `dimension`. The gate rejects an edge kind not registered (`8cyw13`), but registration runs the other way: dimension registers its kinds and checks through record's seam (`3va2xz`). Record never imports dimension. Likewise `provenance` (item 197). The producing team (`xvg0vd`) is "one recorded value per instance, written once" by the store; `instance` writes it, `store` never imports `instance`.

### 1.3 Levels

| Level | Packages |
|---|---|
| 0 | `grammar` |
| 1 | `store` |
| 2 | `ops` |
| 3 | `record`, `authority`, `instance` |
| 4 | `credentials`, `provenance`, `dimension`, `work`, `scheduler` |

Without cut A, `ops` rises to level 5 and every package that declares an op sits in a cycle with it.

## 2. Per package

Each lists: the entries it implements (`canon keys`), one line each, groups summarised with their size; the specs' "In the new architecture" lines; the old surface; settled, provisional and open.

### `kernel/grammar` s4hrd8 (settled)
- **Provides.** `9d70sm` Identity (9): canonical id assigned at creation, unique, never reissued, whole id is identity, slug frozen, annotation id by instant and author, interrupted creation completes at same id, the id grammar `a7ncz0`. `fp2rre` Front matter and the producing team (11): core fields exactly, canonical exclusive field names, schema stamp, literal headings per type, store's producing team governs (`xvg0vd`), replay keeps bytes, no default team (`vp9bes`), wrong-team documents not rewritten. Plus canonical JSON and the one hash (`s4hrd8` text).
- **Specs.** 03:384 (narrow it before anything builds on it).
- **Old surface** (`record-grammar`, map 585): 121 modules import 137 distinct names. Top: `isMachineIdentity` 72, `parseFrontmatter` 49, `normalizeType` 38, `sha256HexSync` 37, `canonicalJson` 33, `createSha256` 32, `BASIS_GRADES` 23, `MACHINE_CLASS_PREFIX` 22, `idPattern` 20, `proposalLabel` 14.
- **Open.** `eq3v1d` what a document signed under a wrong team can become; `6nbat8` cross-instance addressing (content hash the candidate). Design: four of the top ten old names are not grammar by its entry: machine identity belongs to the caller classes (ops/credentials; map 335), grades to whoever computes them, type lists (`OBJECT_TYPES`, `HEADINGS`, `STATES`) become registrations (map 457). Narrowing is the contract's main work.

### `kernel/store` gas6th (settled package; two provisional entries)
- **Provides.** `5q5z28` tables private by default, exposure justified; `f7yeyk` exposure declared in owner's contract, columns then interface; `egtn5n` (provisional) exposed only within its scope; `x5344y` (provisional) every package declares one scope (head, corpus, meaning, project, published), handles by scope; `pxc401` no package assumes one database; `hh252g` Expunging (12): accretive store, gated deletion with reason and cascade, expunging a named member's act on four grounds leaving a tombstone, purge only declared tables, litigation hold; `yjdhg2` History (12): append-only, refuse a held history key, annotations never edited, distributed copies immutable; `5kcpsb` Writers, callers and leases (10): write names producing component version, mechanical write changes only declared fields, guarantees enforced by what the store controls, only an authenticated member's act writes state (`y34vs4`), leases named and self-expiring. Also `mxqax7` (see): no package issues SQL.
- **Specs.** 03:385; map 442-447 (store cannot assume one database; handle scoped).
- **Old surface** (`record-core`, map 625): 99 modules import 113 names, almost all through `recordOf` 96 and `stampInstant` 56. Methods on the accessor (89 modules): `transact` 62, `declareTable` 40, `readFile` 34, `declarePurge` 34, `getSetting` 29, `bundleInfo` 27, `allocId` 26, `head` 22, `registerCounts` 18, `livePaths` 16. Raw reads: `bundles` by 66 modules, `files` by 18 (map 625).
- **Open.** `a7m7wx` who may purge or make a gated deletion; whether scopes are named now (Question 3); `getSetting` as a shared key-value bag (29 modules) must become owners' reads (inference).

### `kernel/ops` b1cjnn (settled; `b5zd75` provisional)
- **Provides.** `r615w4` op declares caller classes, assistant reaches only look/propose; `4j877t` every capability an op, two clients; `7rnmsg` every AI call through the assistant's seam, its reads through its class's ops; `kh3511` assistant's fences as admission rules; `b5zd75` (provisional) route to head then owning scope; `z0zmbm` What the assistant may never do (12): never concludes, accepts, writes a reason, chooses the question, captures, travels on a member's token, infers a cause, explores a person alone, reads kept-away material; `9g9sc0` Acts and their weight (54): four beats, pre-flight, rung ladder, friction matches weight, path to publication, application modes.
- **Specs.** 01:399, 02:453, 03:388, 07:376, 08:385, 09:330, 11:261, 12:444, 13:491, 14:285 (scheduler a caller class, nothing more said), 16:598.
- **Old surface** (eight modules, map 776-805): little is imported elsewhere; the coupling runs inward. `op-declarations` 8 importers (`OPS` 7, `NEEDS` 3); `admission` 4 (`callerViewer` 2, `admit`, `classify`); `answer-envelope` 5 (`storeSilent` 4, `doAnswer` 3, `json` 3); `op-grades` 3 (`RUNGS` 3); `store-door`, `store-request`, `control-plane`, `op-capabilities` 1 each. Inward: `answer-envelope` imports 88 modules, `store-door` 20, `control-plane` 34.
- **Open.** `6ewnwd` what "Outward" meant; `62qgg7` the path's steps (publication's to state). Design: where the call context's shape lives (cut A, Question 1); the pre-flight (`affordances`) is redesigned in wave 7 (map 777), so 9g9sc0's pre-flight items can be declared now and served later (inference).

### `kernel/record` 3va2xz (settled package; `mmkrhr`, `g38qjw`, `qhey1v` provisional)
- **Provides.** `ppw3we` The one write path (12): every change through it, lands whole, stale base refused, accretive adds need no base, real instant, digest of stored bytes; `nczn54` The bundle (8): state surface, JSON payloads, typed edges, lifecycle in front matter; `8vh6f6` Edges (9): kind, target, status, note, target resolves, required edges exist; `n8p526` State (12): legal transitions, append-only state history, retirement refused under a live edge; `8hr41m` Mechanical Verification Law (11, with `a2d3jk` invariant set and check catalog 7): one check codebase, checks versioned, catalog added to never changed; `e7h6gf` The cascade (8): one hop, flag cleared by recorded re-evaluation; `we5tkh` Audit (3); `g38qjw` change feed from the first version; `qhey1v` commit and outbox, not a product-wide transaction; `mmkrhr` exposed table written only by owner.
- **Specs.** 03:386; 08:387 (re-evaluation fed by the change feed); 13:490 (case checks register, not imported).
- **Old surface** (`promotion`, map 630): 48 modules import 17 names, nearly all `promotionOf` 44. Methods (30 modules): `registerStep` 24, `promote` 17, `fact` 6, `onCommitted` 3, `registerFact` 3.
- **Open.** `fhybxm` audit pass undesigned (item 197: minimal pass in the beta, full pass in this contract); `pvmedw` automatic re-evaluation and depth; `gysf4f` inquiry and bias machines unwritten (their slices', inference). Design: how the gate's registration seam is ordered and versioned (`9dh0gq`, `w090xd`).

### `kernel/authority` xr1qja (settled; `220rgy` and four entries provisional)
- **Provides.** `gncaj8` Members and their roles (9 groups, ~72 entries): four capabilities, cover and handle, expertise, administrators and their removal, invitations, website key and join link, `dv6jwe` who delivers an act (shared with credentials); `47j3vc` Projects as a focus (10 groups, ~69): creating, deactivation and forks, discoverable or hidden, ownership, participation, requests to join, what a non-seer is told, the focus as a selection by reference; `4v51mg` Sight, confidentiality and the fence (13): shared evidence, a count is a disclosure, ids carry no count, confidential sources supported (`ter1tt`); `220rgy` sight as a value that travels with the call.
- **Specs.** 01:397; 09:332; 17b:373 (narrowest-visibility rules, the writer's reading).
- **Old surface** (`membership` 100 modules, `member-roster` 5, `project-roster` 15; map 624-627). Names: `membershipOf` 86, `viewerPredicate` 61, `listenerRefusal` 41, `noSuchProject` 26, `MODULE_ORDER` 21, `notAnAdmin` 20. Methods (61 modules): `inSight` 37, `existenceAct` 21, `isAdministrator` 19, `projectAuthority` 17, `memberFacts` 16, `positionalMember` 15, `sight` 13, `isProjectOwner` 12. `project-roster`: `projectRosterOf` 12.
- **Provisional/open.** `b8ek7r` handle fixed for the time being; `qq5bb0`, `q57y69`, `ec0aqr`; open `ca9hzs` invitation during an open request, `h0wn1x` width of the default focus (to be tried, not decided on paper), `kj10z9` a hidden project's run and the earliest-look date, `8arjxb` capability for the provenance and calibration acts (provisionally contribute). Design: sight is small (`ckmj2n`: participations and admin), so `viewerPredicate`'s 61 users become the sight value plus each owner's SQL.

### `kernel/credentials` a2h1hd (settled)
- **Provides.** `dv6jwe` Who delivers an act (11, with `d49agd` attested acts 4): delivering credential decides when the record changes, no operator token delivers an authored act, an AI credential refused every custodial act, a machine act recorded as its class; `12hc13` An AI credential's reach and its runs (6): sees no more than its principal, a run driven and closed only by it, names its context. Sessions, passwords, signer keys (`a2h1hd` text).
- **Specs.** 01:398 ("AI credentials and the security tally later"); 11:264 (AI credentials here, not in authority).
- **Old surface** (map 629): 17 modules; `credentialsOf` 13, `AI_GRANT_TTL_SECONDS` 2. Methods (5 modules): `groupKeySwitches` 2, `accountReferenceState` 2, `aiRunCredentialMint`, `aiCredentialLook`. The machine test `isMachineIdentity` (72 modules, in grammar today) is this package's and ops' concern (map 335).
- **Open.** Whether AI credentials enter this contract now or later (`a2h1hd` says they are its; 01:398 says later). Not blocking: an additive contract item later (inference).

### `kernel/instance` vkm3zt (settled)
- **Provides.** `skk2f5` The sovereign instance (9): a team installs its own instance, no central record; it holds its own record and bytes under its own credentials; keeps itself current unattended and tells the truth; reports builds and binding health; what it is made of (`c80kf8`).
- **Specs.** 15:380 (first spine needs identity and profile choice only).
- **Old surface** (`setup.mjs`, `setup-fleet.mjs`; map 785): 5 modules; ops exports and `instanceSetupOf` 2. Readers of its choices go through store settings instead (`jurisdiction_profiles`, `team_time_zone`).
- **Open.** `0hq402` web-archive interchange and custody at scale. Placement: cut C, Question 2.

### `kernel/provenance` 7fkkct (settled)
- **Provides.** `0ccn8m` The register (8): keyed by bytes, one home, second home refused by name, parts never called absent, undetermined with reason; `jmx7ar` chain, custody, corroboration (9): system builds the hops, original evidence and custody, weight is authority plus chain plus corroboration, corroboration an edge; `zs27f9` Evidence and provenance (14, with `vqqsxs` authority of a captured document 12).
- **Specs.** 02:450 (register and captured addresses: function or exposure, decided when reached).
- **Old surface** (map 637): 43 modules; `provenanceOf` 38, `DOORBELL_VIA` 3, `UPLOAD_VIA` 2, `partsHeld` 2. Methods (13 modules): `homeOf` 5, `onReceipt` 2, `captureGrade`, `versionChain`. Raw reads: `register` by 35 modules, `captured_locators` by 19 (map 637).
- **Open.** `mz5naw` duplicate in different bytes; `kjq2q6` parts reassembling to the whole hash; `qxqtgv` where a task naming a project is stored. Design: function or declared exposure for `register` and `captured_locators` on the four grounds (map 300-313; engineering judgement, Bob 17 December, not his to rule each).

### `kernel/dimension` m3hdz1 (provisional)
- **Provides.** `8cyw13` closed edge vocabulary, kinds registered by reviewed packages; `x3ec1n` the twelve kinds and meanings; `p3t6zb` Shared rules (15): every fact a basis and a grade, no invented scale, one owner checked at the gate, machine looks and member declares, targeted extraction, nothing slows everyday reads, periodic work on the one alarm, signals versus facts.
- **Specs.** 03:387; 06:300; 09 (typed reads for find); 17a:279 and each 17b-17g "Contract" line; 17f:332 (analysis declared here, the writer's reading); 17g:288 (shared shape below norms and contracts).
- **Old surface** (`connection-grammar`, map 589): 18 modules, 16 names: `BOUNDS` 13, `defaultRegistry` 8, `derivedId` 7, `LOWEST_GRADE` 7, `isRecordId` 6, `registerOwner` 5.
- **Open.** `vdpzs8` targeted extraction against derivation at admission. Provisional: the whole contract is the map's proposal (map 279, 466); the closed vocabulary itself is settled (items 101-104). Where the grade scale lives (`tx0bf8`: no dimension invents one) must be fixed here or in grammar.

### `kernel/work` y3drm9 (provisional)
- **Provides.** `p4f8rw` a package asks for looking, a member or the assistant does it, a member's act decides; `k45v2e` How the assistant's work reaches the record (12): one accepting act, own words where vouching, machine work labelled, machine-proposed connection carries only the earned grade (`f5jk3n`, kept here by item 196), OCR text undetermined until measured, machine row part of a finding only when cited, proposal ratio published.
- **Specs.** 02:453, 04:325, 06:302, 08:386, 08a:217, 09:331, 11:262, 13:491, 16:597, 17a-17g (each: proposing is looking; adopting is authored, never routed).
- **Old surface.** None: "the old tree has no router" (map 204). Nearest is `steps`, which records who did a step (map 335). 92 files import the identity test (map 329).
- **Open.** `vdg7nx` whether `new-version` is a machine suggestion. Edge cases "settled when its contract and the assistant's are written" (`y3drm9`); the assistant is a later wave, so this contract is written against a route registry with only the member route present (inference).

### `kernel/scheduler` q64nkj (provisional)
- **Provides.** `qwqfex` The one alarm (4 groups, 42): alarm and registry, reconciling and arming, a firing, a consumer's order, cost and display; `5mwm51` Recovery from interruption (12): completion marker last, consequences before the record, self-expiring claims, re-derive from state, ask each consumer's wake afresh, overlapping runs normal.
- **Specs.** 07:378, 10:318, 14:284-285, 17a:283, 17c:273, 17d:249 (consumers; several unplaced).
- **Old surface** (map 769): 5 modules; `schedulerOf` 5; methods `register` 3, `arm` 2, `onAlarm`, `watch`, `heal`. Inward it imports 28 consumers.
- **Open.** `ef105m` one alarm or one per object; `4ec1yr` every consumer registers and how order is kept; `cfey59` consumers with no due of their own ("needs a ruling"); `1engdy` recalibration cadence. Questions 4 and 5.

## 3. Foundation packages the kernel needs

| Foundation | Used by | Wave | What (old) |
|---|---|---|---|
| `found/signatures` | record, credentials, instance | 0 | `verifySshsig` (old `promotion`, `setup.mjs`), signer keys |
| `found/jurisdictions` | authority, instance, scheduler | 0 | `combine`, `governingZone`, `list`, `isLocale` |
| `found/civil-time` | dimension, scheduler | 0 | `validAt`, `compare`, `localDay`, `dayRange` |
| `found/runtime-limits` | provenance (inference: others that bound reads) | 0 | `boundOf` (old `read-bounds.mjs`) |
| `found/formats-container` | provenance | 0 | one constant, `ARCHIVE_DEPTH_MAX` (inference: may move to provenance) |

All five are wave 0, "foundations that need nothing" (map 554), in LIFT mode. They are the tier below, so items 200 and 202 already put their port (tests passing, no open notice) before the kernel's. Their contracts must exist before the kernel's are final, because every use names a contract item (`rzqj80`); but only the few items above are needed, so the kernel's contract writing can start in parallel and cite them by name, with the foundation contracts merged first (inference). Grammar's hash needs no foundation.

## 4. Proposed grouping for contract writing

1. **Grammar and store** (levels 0-1): ids, canonical JSON, front matter, hash; the handle per package and scope, migrations, transactions, history, purge and expunging, leases. One writer: the store's handle is built from grammar's ids.
2. **Ops** (level 2): declaration types, caller classes, the call context with sight's shape, admission with registered resolvers, dispatch head-then-scope, answer shape and refusal codes, the assistant's fences. Alone: every later contract declares through it.
3. **Record and provenance** (levels 3-4): bundle, write path, gate and its registration seam, edges, state, cascade, change feed and outbox, audit; register, receipts, chain, and the register check through the seam (item 197). Designed together because the seam's first two clients are here.
4. **Authority, credentials and instance** (levels 3-4): members, projects, sight's production, the fence; sessions, signer keys, credential classes; which team and which profiles. Designed together because they share the "who is asking" path into ops.
5. **Dimension, work and scheduler** (level 4, all provisional): what a dimension declares and registers; work requests and routes; the alarm and its consumers. Each is a registry other tiers fill; one writer keeps the three registration patterns alike.

## 5. Questions only Bob can answer

1. **How to cut the cycle between `kernel/ops` and the packages that declare ops (§1.2 A).** (a) Keep eleven packages: ops owns declarations, caller classes and the call context's shape, and authority and credentials register the sight producer and credential resolver with it. (b) Split ops into a declaration package at level 1 and an admission-and-dispatch package at the top of the kernel. Recommend (a): no change to the package list, and it follows the registration pattern items 197 and `3va2xz` already use; (b) adds a twelfth package and a second contract every package must import.
2. **What `kernel/instance` owns (§1.2 C).** (a) Only which team and which profiles, read by authority and the scheduler; installing the first administrator and arming the alarm go to `app/plane` or the owners' own install acts. (b) Instance composes installation and depends on authority, credentials and the scheduler, and their reads of its choices become values passed in at startup. Recommend (a): it matches "identity and profile choice only" (map 785) and keeps instance at level 3.
3. **Does `kernel/store`'s contract name the five scopes now?** `x5344y` is provisional and the five scopes are `SPLIT-DESIGN.md`'s proposal (map 405). (a) Name head, corpus, meaning, project and published in the contract, all mapped to one object at level 1. (b) Declare a scope as an opaque name with one scope until the split is designed. Recommend (a): every package declares its scope once from its first commit (`pxc401`), and changing the enumeration later is a contract change on every package.
4. **How the scheduler's consumers register and keep their order** (`4ec1yr`, `cfey59`, "needs a ruling"). (a) Every consumer registers and states its own due and its place by a declared phase; a consumer without a due must state one. (b) Keep the fixed ordered registry with later parts registering into it, and let the scheduler hold a daily due for consumers with none. Recommend (a): `q64nkj` already says consumers register and it imports none of them, and the canon's own rule gives every cadence to its owner.
5. **One alarm, or one per storage object** (`ef105m`). (a) Write the contract for one alarm, with each registration naming its scope so a later split needs no consumer change. (b) Design one alarm per object now, with the head holding what is due. Recommend (a): the one alarm stands until the proposal is accepted, and level 1 has one object.
