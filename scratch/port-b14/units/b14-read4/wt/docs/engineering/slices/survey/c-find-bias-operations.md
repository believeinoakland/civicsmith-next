# Slices survey C: find, bias, operations

Written 22 December 2026 to prepare the contracts of `slice/find` (`gvtv4t`), `slice/bias` (`07eemd`) and `slice/operations` (`4ktzmr`). Read-only on the canon; no test was run. Sources: the canon by key; `docs/harvest/HARVEST-MAP.md` ("map", §6 items by number); specs 07, 09 and 10; the merged contracts under `packages/`; `docs/engineering/substrate/contracts/FOLLOW-UPS.md`; and the old repository ("old": `bio-plane/src`, file:line; "req": `build/requirements/<module>.md`, by R number). "(inference)" marks a reading of mine that no source states. Names of packages, slots and types that do not exist yet are proposals.

**In short.** The three packages are better as six. Find holds two different things (an index and a log of looks) that sit at opposite ends of the tier: the log is written by intake, the index reads intake. Operations likewise holds monitoring with sweeps, and following. Every upward dependency of the old modules is cut by one pattern, a slot the higher package fills. Search over a dimension is a typed read by its owner, never an index over its rows. Two seams must exist before the slices: find's read shape in `kernel/dimension`, and a feed registration seam in the kernel.

## 1. Dependencies

### 1.1 Proposed packages of this group

| Package | Holds | From (old lines) | Scope |
|---|---|---|---|
| `found/query` (new foundation) | the query grammar: string to tree, with warnings; pure | about 800 of `query.mjs`' 3,028 (`:1172-1990`) | none |
| `slice/looks` (new) | the one log of looks, the leads, the missing-row rules, the frontier | `observation-log` 3,128; `retrieval/frontier.mjs` 535 | corpus |
| `slice/find` | the text index, the search compiler, selections, browse, "find in this" | rest of `query.mjs` about 2,200; `retrieval` about 2,640; `retrieval-browse` 1,449 | corpus |
| `slice/bias` | bias sets, adoption, the lens, bias debt | `bias` 1,922 | meaning |
| `slice/operations` | named requests, sweeps, monitored addresses, the pause, the due slate | `monitoring` 4,262, less what moves up (§1.3); `link-sweep` 1,232 | corpus |
| `slice/following` (new) | follows, per-meeting captures, portal snapshots, the policy watch, watches and their end dates | `following` 2,359 | corpus |

Why each split is argued is in §2. If the coordinator keeps three packages, the seams stay as internal boundaries, except that `looks` cannot stay inside find without the cycle capture → find → acquisition → capture (§1.3 A).

### 1.2 What each must depend on

| Package | This tier | Substrate | Kernel | Foundations | Evidence |
|---|---|---|---|---|---|
| `looks` | none | none | grammar, store, ops, record, provenance, dimension (`SearchLevel`) | none | One append site (`cxrek2`); a row names captures and documents, judged through `heldAndVisible` and `homeOf` (`jkjtqp`; req observation-log R13). Old imports `extraction`, `provenance`, `membership` (`observation-log/index.mjs`): extraction's part inverts, since acquisition calls the append |
| `find` | looks, `intake/acquisition`, `slice/content` | entities; the other dimensions only through `kernel/dimension`'s registry | grammar, store, ops, record, dimension, provenance | query, passages, recognisers, civil-time, calc, jurisdictions, runtime-limits | Text units are acquisition's (`t4242x`, `taa7n6`; old `extraction/index.mjs:627-646`); the content arm is content's (`w5j55g`); "people" matches held aliases (`entities.namingDocuments`; req retrieval-browse R2); money and dates as read (old `retrieval-browse/findin.mjs:156-198`) |
| `bias` | none | entities | grammar, store, ops, record, authority, scheduler, instance (inference: the team's name in served data) | none | Subjects are registry entries (`8fbmdz`, `31pfem`); adoption is an administrator's or a project owner's (`y830vm`; req bias R11); the debt sweep is a scheduler consumer (spec 07) |
| `operations` | looks, `intake/capture`, `intake/acquisition` | none (inference) | grammar, store, ops, record, authority, scheduler, provenance, instance, work | recognisers (`assessChange`), html-capture (links of a listing page), formats, civil-time, jurisdictions, runtime-limits | Fetching is capture's (old `monitoring/index.mjs:2615`, `link-sweep/sweep.mjs:380`); a change is judged on readings, after the verdict (`2kmeh7`, `3mddxr`) |
| `following` | looks, `intake/capture`, `intake/acquisition`, operations (pause, claims) | entities, time, norms, policies, obligations | as operations | readers-civic, civil-time, jurisdictions | `importSourceRows`, `expectedMeetings` (time); policies held and their versions (old `following/index.mjs:924-1010` over `standards`); a tracked duty is a watch (`6qdt0r`; old `:1123`) |

None of the five asks `kernel/work` for work except bias (reading an outside policy into proposed statements, `r3byxf`) and operations (proposing a request or a sweep, `crkvxx`).

### 1.3 The cycles the old division would carry, and the cuts

Each cut is a slot in the lower package, filled once by the composition root, as items 270 and 272 did.

| # | Cycle | Evidence | Cut |
|---|---|---|---|
| A | capture and acquisition write looks; find reads their text and states | writers: req observation-log R5-R8, R31; reads: old `retrieval` reads `capture_text`, `readings`, `register` | `slice/looks` is its own package at the bottom of the tier. Capture and acquisition import it and append in their own corpus transaction |
| B | acquisition ⇄ find: the index changes in the write that changes the text (`88715r`), but find reads acquisition | old `extraction` owned `capture_text_fts`, `query.mjs:831-854` read it | acquisition declares `registerTextIndex(units, tx)`; find fills it with its own handle, joining the transaction (same scope, `fxd85v`) |
| C | find ⇄ inquiry: the `leg:` arm, strength fields, "cited" in the content arm, the project's selection, hit decorations | old registrations `registerField`, `registerLegGrades`, `registerSearchDecoration`, `registerProjectionDecoration` (called from `inquiry`, `strength`, `basis-versions`, `ai-runs`, `actions`); `inquiry` and `citation` call `selectionResolve` | find declares three slots: `registerFocusReader` (inquiry holds the selection, `8r795h`, `gceadn`), `registerArm` (a higher slice's arm), `registerDecoration`. Inquiry imports find for selections |
| D | find ⇄ following: browse filtered to watched or flagged | old `following/index.mjs:1585` registers with `retrieval.registerBrowseMarks` | find declares `registerMarks`; following fills it. Neither imports the other |
| E | looks ⇄ higher authorities: may this viewer read this run, sweep, step? | old `registerAuthority` filled by `capture-requests` and `steps`; `registerHiddenRunTail` by `ai-runs` | looks declares `registerAuthority(kind, reader)`; filled by the assistant (`run`), operations (`sweep`), following (`follow`), inquiry (`step`). An unfilled kind withholds its rows |
| F | operations ⇄ understanding, publication: the sources a live objective, a watched investigation or a published finding rests on (`n7m2m0`, `8gg67j`) | old `monitoring/index.mjs:1487` (`investigation.watchArrival`), `:1534`, `:3453` (`intent`), and `publication` | operations declares `registerRestingSources(name, read)` and `onSourceMoved(name, tell)` |
| G | operations ⇄ action: overdue marks, reminders, escalation (req monitoring R34, R35, R44, R50, R73) | old `:3270` (`actionClocks.pendingClocks`), `:3416` | Not cut but moved: these are action's own clocks. `slice/action` registers its own scheduler consumer |
| H | operations ⇄ import: the docket watch of an imported case (req monitoring R67, R68) | old `:2359-2428` | Moved: `slice/import` registers its own consumer, using capture's unattended door, which asks the pause (I) |
| I | capture ⇄ operations: the pause must stop every unattended fetch (`4ser98`, `v5vcb4`), wherever it starts | old `sweepHost().paused` shared by monitoring, sweep and following (req monitoring R65) | capture declares `registerUnattendedGate`; operations fills it. One place refuses, so H and following cannot forget it |
| J | following ⇄ action, assistant: a watch linked to a plan; the once-only question; the team's own deadlines beside a proceeding's | old `following/index.mjs:1106` (`actionPlans.planRead`), `:1203` (`planWork`), `:1361-1362` (`answers`), `:1674-1686` (`actions`, `actionClocks`) | following declares `registerPlanReader` (action fills: state, closing instant, matters, whether every promise is met) and `registerWatchKind` (the assistant fills `question`: read, keep until, stop). The two-lane proceeding read (req following R30) is composed by action, which reads time itself |
| K | operations, following ⇄ publication: a sweep stops when its project is closed (`d43k4p`) | old `link-sweep/sweep.mjs:292` (`projectStage`) | operations declares `registerProjectClosed`; publication fills it. A deactivated project is read from `kernel/authority` |
| L | bias ⇄ inquiry, assistant: work products carry debt (`psnfrw`) | old `bias.registerWorkProducts`, filled by `ai-runs` and `inquiry` (req bias R33, R40) | keep: `registerWorkProducts(kind, source)` |
| M | everything ⇄ the feed | the four old producer modules import upward and down | §3.3 |

The old edges `following → reevaluation` and `monitoring → reevaluation` need no slot: a changed source is an accretion of the document's bundle, which the change feed and `kernel/record`'s cascade already report (`j2vacr`, `aef3q8`).

### 1.4 Levels within the tier (inference; the coordinator joins the groups)

| Level | This group | Beside it, for this order to hold |
|---|---|---|
| 0 | `looks`, `bias` | none |
| 1 | | `intake/capture` (looks) |
| 2 | none | `intake/acquisition` (capture, looks); `slice/content` |
| 3 | `find`, `operations` | |
| 4 | `following` | `slice/inquiry` (find, bias) |
| above | | understanding, publication, import, assistant, action |

Consumers of this group outside it: inquiry, publication, import and the assistant read bias (old `biasManifest`, `statementInForce`); inquiry, publication, the assistant and action read selections and search; publication reads looks for the case's statement of what was searched (`e38jqt`).

## 2. Per package

### 2.1 `slice/looks` (split from `gvtv4t`)

- **Canon.** Groups `wcsg6g` The observation log, `xfzksc` Absence and looks, `s6qpzj` The frontier, all settled; the log's part of `7njwwk`. The package entry must be added and these implements links moved from find (`pdj829` whole today). Open: `6b17e4`, `qfja78`, `6wqsfr`, `40jnx4`, `2frjyx`, `dwbk5b`, `yg89h5`; answers proposed in §7.
- **Why a package of its own.** (1) Cycle A. (2) Different lifetimes and guarantees: append-only authority against a rebuildable index (`j617gs`, `4nrjbb`). (3) Four settled groups of doctrine against a search engine. (4) 3,660 old lines alone.
- **Ops.** Record a lead (interface); share it with a project, with a reason (the author alone); record a look made on a lead (interface); read a lead; list leads one may read; read the frontier at a level (interface, assistant). No op records a member's search (`x2ecqv`).
- **Offered to packages.** `append(looks, tx, row)`, the one append site, joining the caller's corpus transaction; a second form by message id for a caller in another scope (T3). `latest`, `byAuthority`, `verification` ("last verified", "unreachable since", `de8atk`), `missingCause` (`t3e882`, `ny4mmn`), the content-axis state of a capture, and the tallies through sight. Closed vocabularies: states, authority kinds, subject kinds, conditions, bounds.
- **Slots.** `registerAuthority` (E); `onLookAnswered` (inquiry's steps: data looked for and found later, `txwjk4`).
- **Scheduler, change feed, feed.** No consumer. It reads no change feed at level 1. No feed item of its own: later-found items are inquiry's.
- **Scope: corpus (T2).** `8612nt` (provisional, 19 December) makes the log a read model in the head. Against that: `6f95mq` says the head "is small and must be fast", the log grows with capture, and `2frjyx` keeps the one append site standing until a design is adopted. In the corpus, looks at documents and content, the bulk, commit with the act they record.
- **Tables.** Log (append-only); leads; lead shares; the log's opening instant (T4). Purge clears them only whole (`5d3t3q`), so the log's declaration names no bundle column.
- **Old surface others used.** `observe` (monitoring, link-sweep, capture-requests, ai-runs), `rowVisible`, `byAuthority`, `leadRead`, `onLookAnswered` (steps), the readers behind retrieval's frontier.
- **Dropped.** The run-log fold and its migration; the condition vocabulary's network-notice kinds, which their owner registers; served sentences (they become codes).

### 2.2 `slice/find` gvtv4t (settled)

- **Canon.** `pdj829` less what §2.1 takes: `9tr6f2` The query language, `pk6684` Full-text search, `afksm5` Four levels, `y00stt` Three axes, `7njwwk` Visibility, `fvnxka` What the store is; and `ejktdf`, `kqqm58`, `sj96jq` (focus). `e38jqt` What a case says was searched should be implemented by publication, which computes it over looks (spec 09, "Not placed by the map"). Provisional: `ne30sk`, `6ay3kf`, `kqqm58`, `r36beb`. Open: `h231mb`, `e4pp29`, `h0wn1x`, `0qey3p`.
- **Ops** (interface and assistant unless said): search; count; the vocabulary (`5besgf`); browse (`r36beb`); find in this; hold a selection, read it, list one's own, release it; the state of one capture's reading. The index check and the rebuild are the operator's. All are `look` except the selection acts, which are "own settings" with no rung (inference).
- **Typed reads.** `resolveSelection` for inquiry, publication and assistant (old callers: `inquiry`, `citation`, `ratification`, `calculations`).
- **Slots.** Filled: acquisition's `registerTextIndex` (B). Declared: `registerFocusReader`, `registerArm`, `registerDecoration` (C), `registerMarks` (D).
- **Change feed.** Find projects record bundles into its index of the team's own text (questions, actions, plans, cases, norms) and of documents' fields. See T5.
- **Scheduler.** `selection-sweep` (expired leases, `22rztf`); `find-projection` (catching the index up when nobody searches). So find implements `5mwm51` and `d9hd76` (item 235).
- **Scope: corpus** (`kgdkx4`; `sp4px8`). Tables: passage units and their FTS index; the bundle index and its fields; projection positions per scope; selections and items. All derived except selections, which are leases.
- **Dropped.** `registerActionFacts` and the six action columns (action answers through its arm); the projected norm, money and event fields of req query-language R28 (the dimensions answer, §3.1); `op=image`, `op=file`, `op=list` and `op=index` (old whole-bundle reads; reading a document is content's and acquisition's); the `groupby` facet form; `projectionPlan` and `projectionClear`; `answers`' `runSaved`; the module order.
- **Split.** About 6,300 lines even after §2.1. The pure grammar goes to `found/query`, because `kernel/dimension`'s ask must name parsed terms and cannot import a slice (§3.1). "Find in this" (`findin.mjs` 852) is the next seam if the package passes the size the coordinator accepts; its matchers (`:63-230`, about 170 lines) are pure and fit `found/recognisers`.

### 2.3 `slice/bias` 07eemd (settled)

- **Canon.** Implements `zf5w1f` Hunches and declared bias whole. That is too wide: hunches and hunch debt (`dnrjc0`, `dadj9w`, `mha29n`, `2t8z0b`) are inquiry's (the leg) and publication's (the refusal, `h3n85m`); the acknowledgment and the printed lens (`8wh3r9`) are publication's. Proposed links: bias keeps `bmqhqh`, `azxsn7`, `bj7mj6`, `531gqc`, `qsgpsp`; add `dnrjc0` and `dadj9w` to `slice/inquiry`, `dadj9w` and `8wh3r9` to `slice/publication` (T14). Open: `hztfsv`, `vy5v42`, `tjpk6c`, `31gaf3`, `3ez2qf`, `9anazd`, `63bwdx`, `x5wbap`.
- **Registers.** One bundle type, the bias set, with the machine of `8ja166` (draft, proposed, adopted, retired; "adopted" and "retired" bind, so a member fires them); checks at the gate for structure, subject, citation, verdict, bar and residue (`1rexzr`, `8fbmdz`, `g5c4mg`, `v3j2jh`, `9ntqgt`, `663dzs`). `kernel/work`: proposing statements from an outside policy (`r3byxf`).
- **Ops.** Create and revise a set; move its state; adopt for the team (administrator) or a project (its owner), with a reason (`8fjfcz`, `m97ce0`); read the lens; read one statement's standing (`6k525y`); read an outside policy into a proposal; offer the team's description as opening text (`r225dx`); read and resolve a debt, with a reason (`tqsw90`). The assistant's class reaches only the looks and the proposal (`tm2t8x`, `kyqjd5`).
- **Typed reads.** `lensFor(ctx, project | null)`: the effective set, manifest, fingerprint, violations, interactions, new subjects and pins on proposals, synchronous so publication can stamp it (`py1hj7`); `statementInForce`; `debtsOf(work product)`; `debtsRaised` for the feed.
- **Slots.** `registerWorkProducts` (inquiry, assistant); `discharge(rerun)` called by the assistant at a run's close (`p45szj`).
- **Scheduler.** `bias-debt`: compares each work product's recorded lens with the one in force while the lens inputs differ from the last complete sweep's (`thxehm`; old `bias/index.mjs:850`). Add `5mwm51`, `d9hd76`.
- **Scope: meaning (T6).** Team-scoped records that may name a project (spec 07). Entities, whose registry judges every subject, is in meaning, and so are the questions whose findings carry debts. Tables: statements in force (derived), adoptions, debts, settlements (append-only), sweep position. Old five.
- **Not in the first contract.** Override by effect and strictest wins (`53hnbc`, `cr56x4`) wait, as `31gaf3` says; evidence accruing to statements (`63bwdx`); regrade and rerun (`tool/case-checker`, `slice/import`).
- **Split.** None. 1,922 lines, one scope.

### 2.4 `slice/operations` 4ktzmr (settled)

- **Canon.** `b4pppj` less Following (`a5aw7m`), Watches (`wmskb9`), and less `c074ee` and `p8qng3`, which `ui/feed` already implements; and `5mwm51`, `d9hd76`. It should also implement `np3x50` Monitoring contracts' scheduling rules (`3ws79s`, `fbs21p`, `79x0sj`, `j323sj`), which only acquisition reaches today through `ewcafk`. Open: `5kyz6b`, `rgr3qn`, `2fjbrk`, `z67wfz`, `mncz7x`, `pvcbj7`.
- **Registers.** Two bundle types, the named request and the sweep, each a team-scoped record naming a project as its focus (`c68ta4`), in place of the old file `data/gathering.json` inside a project's bundle. The sweep's machine: unratified, ratified, out of force. Ratifying binds, so a member fires it, and a check admits only an owner of its project (`s58bp3`); any change to a ratified sweep by an owner ratifies it again; leaving force is open to the instance (`0fbxqg`). Bounded fields and linear-time terms are checks at the gate (`tc3xdf`, `1080ds`).
- **Ops.** Write a named request; add or change a sweep; ratify it; take it out of force; ask that a document be monitored, or not (`0k5j2t`); set an address's own frequency (project owner, `fbs21p`) or end date (`068rfb`); check a source now; pause and resume (administrator); read watched addresses, requests, sweeps and their runs; export the due slate (`4ser98`). All acts are the interface's class. The assistant only proposes (`crkvxx`).
- **Offered.** `watchedAddresses(ctx)`; `flaggedSources` and `sweepConditions` for the feed; the claims and epochs following shares (inference: a small helper; it may move to `kernel/scheduler` if a third package wants it, `c4p7nt`).
- **Slots.** Declared: `registerRestingSources`, `onSourceMoved` (F), `registerProjectClosed` (K). Filled: capture's unattended gate (I), looks' `registerAuthority("sweep")`.
- **Scheduler.** `monitoring-cadence`, `named-requests`, `gathering-sweep`, `archive-fallback`. Order beyond a batch follows `pnt2q9` and `n8zqgv`.
- **Scope: corpus (T7).** What it writes beside is captures and looks; what it is keyed by is an address. Tables: address state (last check, streak, contract read), address frequency and end dates (append-only), requests' and sweeps' derived rows, runs, what a sweep has filed, claims, the pause.
- **What the canon drops or changes.** The `daemon` block of the gathering file; the credentials and "configured" tests; Drive shell listing stays only as the general remedy of `x9n757`; docket and deadline work moves up (G, H).

### 2.5 `slice/following` (split from `4ktzmr`)

- **Canon.** `a5aw7m` and `wmskb9`, settled; open `32zv2z`. Implements `5mwm51`, `d9hd76`.
- **Why split.** It reads five dimensions; monitoring and sweeps read none. It has two upward seams of its own (J). The whole of operations is 7,853 old lines, and requirements put both halves near the old 4,000-line mark (req monitoring, "Size"). Seam: following calls capture as operations does, and shares only the pause and the claims.
- **Ops.** Follow a body for a period, a register, a register's query for one named identifier (`wy6nt9`), a portal's dataset, a policy portal (`b3kt11`); end a follow; set its end date; refresh a gated register by the member's own act (`r449qm`); name the body of a per-meeting document; link a watch to its plan (`d3dtqn`); answer the once-only question (`xjs68v`); mark an item watched, privately (`25nyjs`); flag an item for a second look; list follows with why any is not read (`mz962p`); compare two snapshots of a portal.
- **Fills.** Time's `registerFollowReader` (§3.2); looks' `registerAuthority("follow")`; find's `registerMarks`.
- **Scheduler.** `following`: bodies, registers, portals, policies weekly (`v4vvtc`), meetings by their notice period.
- **Tables.** Old twelve: follows, reads, ends, per-meeting links and captures, snapshots and parts, policy versions, watch links, answers, marks, second looks.
- **Handing on.** Legislative rows go to `time.importSourceRows`; a changed policy goes to the norms core as a newer capture of the document (`e7asd4`), never as an edit; a matter's changed record is a new version of its address.

## 3. Slots, and changes needed below

### 3.1 Find's read shape for `kernel/dimension` (item 232)

**The choice.** `rr33zf` (settled) says traversal and search "start with read functions through each owner's contract, and are measured only if a problem shows". So a dimension answers a typed read at search time; find keeps no copy of a dimension's rows. That also keeps sight where it is judged today, in the owner, which every blind check found to be the hard part, and it needs no change feed for row-held facts, which `kernel/record` does not have. *Tradeoff:* a word search over money, events and lines is a bounded scan by its owner until measured, against an index that would hold hidden facts under a second sight path.

Declared beside `neighbours`, additive and optional:

```ts
export type FindTerms = /* found/query's positive words, phrases and prefixes, already parsed */;
export type FindField = { readonly name: string; readonly holds: "text" | "date" | "number" | "grade" | "id" | "closed";
                          readonly values?: readonly string[]; readonly sortable: boolean };
export type FindAsk = {
  readonly types: readonly ObjectTypeName[] | null;       // the owner's record types, or all
  readonly terms: FindTerms | null;                       // matched against the words the owner shows
  readonly entities: readonly Id<string>[] | null;        // records concerning any of these
  readonly documents: readonly Id<string>[] | null;       // records resting on any of these
  readonly fields: readonly FieldCondition[];             // on the declared fields only
  readonly on: { readonly from: string; readonly to: string } | null;   // inclusive local days
  readonly order: { readonly field: string; readonly descending: boolean } | null;
  readonly after: FindCursor | null;
  readonly limit: number };
export type FindItem = {
  readonly record: Id<string>; readonly type: ObjectTypeName;
  readonly shown: readonly FindPart[];                    // codes and values, never sentences
  readonly concerns: readonly Id<string>[];
  readonly cites: readonly CitedPassage[];                // what it rests on, as this caller may see it
  readonly grounds: Grounds; readonly valid: Validity | null; readonly undeterminedAt: boolean };
export type FindPage = { readonly items: readonly FindItem[]; readonly next: FindCursor | null;
                         readonly scanned: "whole" | "bounded" };
export type FindDeclaration = { readonly fields: readonly FindField[]; readonly find: FindRead;
                                readonly count: CountRead; readonly recordedAt: RecordedAtRead | null };
```

Rules the registry judges, as it judges a `neighbours` answer:

- An item is of a type the owner declared and was asked for; none twice; the page within its limit; grounds as `grounds` already promises.
- **Sight.** The owner applies the context's sight. A record resting on anything unseen is withheld whole (`dszjns`, `gkb9v6`), never blanked, and never counted. A cursor is opaque and tells nothing of what was passed over (`8vc2p7`).
- **Counts.** `count` answers `{ n, bounded }` over the same records, through the same sight. A bounded count is said to be one (`13fwm1`).
- **Undetermined.** A record whose field is undetermined is matched by no value and is answered with the condition as undetermined, not left out silently (`8ghvb1`, `zxxqde`).
- **`recordedAt`**: takes passages of one document, answers which of the owner's records cite the same or a narrower passage (`extentCovers`), with who recorded each. This is "Find in this"' "who already recorded it" (old `RECORDED_BY_MODULES`: events, standards, money, people; money's `factsFromPassage` is it already).

Every dimension gains the declaration, by a notice after the kernel's change: money, time, organisations, obligations, contracts, ties, analysis, and the norms core for its four layers. Entities is not a dimension (item 273): find reads it by its contract. Until a dimension declares it, a search says the kind was not searched, by name.

**How one search is put together** (answers `h231mb` for the first version, T8). Results come in lanes, each in its own order: passages, the team's own text, content cited, and one lane per dimension type. No order is merged across lanes, no total is summed, and relevance exists only inside a text lane. A query joining lanes ("passages of documents that concern this office") runs the selective arm first and passes document ids on, bounded and stated. Within the corpus the one-statement search stands.

### 3.2 Slots to fill from FOLLOW-UPS' table

| Slot | Filler | Finding |
|---|---|---|
| `registerFollowReader` (time) | `slice/following` | `(ctx, body, from, to) => Outcome<boolean, ForeignCode>`. True only when one or more unended follows cover every day asked; an ended follow covers the days up to its end. It answers from recorded follows, whoever made them, since `importSourceRows` runs in the scheduler's class; asked in a member's class it answers through that member's sight. A register followed for a proceeding (req following R29) passes the proceeding as `body`: `importSourceRows` asks only that the entity is held, not its kind (`time/src/import.ts:110`), so this works, though its contract speaks only of a body |
| `registerTextOriginCheck` `member_account` (policies) | **not find: `slice/content`** (T1) | FOLLOW-UPS and `policies/contract.ts:127` name find, "which holds members' observations". Find holds *looks* and leads. A member's account of what they heard is authored content, evidence at D (`zqz560`), under "Content: the unit the record points at", which `2kkwjm` implements; in the old code it was `provenance` R28 (`standards` R52 read `register.authored`). The log's word "observation" (`n3gt5b`) misled |
| time's `registerTimelineSource`, obligations' `registerTriggerSource` | none here | No package of this group fills them |

### 3.3 The feed: what must exist first

`ui/feed` (`epwtsj`) is an edge and slices may not import it, so "each slice registers its own feed items" needs a seam below the slices. None exists: the substrate offers bare reads (`overdueNoticed`, `overdueRaised`, `undeterminedRaised`), "read by the slice that shows Noticed".

**Proposal: a small kernel package, `kernel/notice`** (kind registry and types, no table), shaped like `kernel/work`:

- A **kind**: a stable name, its one class of three (`csg1xb`, `r8ep1r`), whether it can be set aside (`dn2z24`), its resolving op or the ops it offers (`z23afj`, `aaf77f`, `mfwwz0`). One catalog (`h2ks1f`), made by registration.
- An **item** (`mx7hf5`): a stable key, kind, subject, the project or question it bears on or none, summary and detail as codes with values, basis with its derivation or "cannot show" (`mb132s`), when raised or undetermined, deadline, and to whom it is addressed.
- A **producer**: `(ctx, after, limit) => Outcome<Page, ForeignCode>`, applying the caller's sight itself; an item on an unseen subject is absent and uncounted (`2bsz3c`).
- `ui/feed` holds the registry's reader, and keeps what is a member's or a project's: mutes, snoozes, set-asides, homes and grouping, the bell. A producer that fails is named and never reads as "none" (`b0c12k`). A kind is typed and registered at startup, so an unregistered one cannot arise at run time, which answers `8dfj47`.

*Tradeoff:* one more kernel package, against (a) putting the types in `ui/feed` and having the composition root adapt every slice's reads, which leaves the item's promises untested where they are made, or (b) widening `kernel/scheduler`, which is not about members. The package must merge before the first slice contract that lists items. It is not `kernel/record`'s change feed, and its name should not say "feed".

What this group registers:

| Producer | Items (class) |
|---|---|
| bias | a debt owed on a work product (To do; addressed to its member and the project's owners, `e25vqf`) |
| operations | source modified; source removed (Noticed); source moved (Status, inference); an unmonitored source proposed for monitoring (To do); recheck due; archive fallback eligible; source unreachable, and apart from it held by our own pacing; the five sweep conditions (Status, `qq843j`) |
| following | a held policy's changed copy (Noticed, `ksnvxc`); an item one watches changed (Noticed); keep or stop a watch (To do, asked once) |
| looks, find | none |

From `tasks` a slice needs nothing: the inbox reads `provenance.undeterminedRaised`. What it must know is that a To-do addressed to an expertise or unassigned is a form of the item's addressee (`0rc6yv`, `9thqks`), so the item type needs that field from the start.

### 3.4 Other changes needed below

| # | Package | Change | Why |
|---|---|---|---|
| 1 | `kernel/dimension` | §3.1's declaration; `findIn(reader, ctx, owner, ask)` and `countIn`, judged | item 232 |
| 2 | new `found/query` | the grammar and the parsed terms | §3.1 names them below the kernel |
| 3 | new `kernel/notice` | §3.3 | every slice |
| 4 | `kernel/record` | a **projector's reader**: the change feed and bundle reads of a named scope, and of each project's, given by the composition root. `changesForProjection` answers only the hold's own scope (`record/contract.ts:1475-1490`), so a find in the corpus cannot index a question (meaning) or a draft (project) | `pksm4g` |
| 5 | `kernel/provenance` | the receipt names what directed the fetch (a request, sweep, follow or run, and the member behind it), shown only to a caller who may see that act. `Receipt` has no such field today | `y1p6hn`; `dn5xhj` "the capture says … on that member's behalf"; `5cnh6y` |
| 6 | `intake/capture` (its contract) | the unattended door: takes the standing intent, the member it presents as, one address, a redirect scope (`vvbs2x`) and the last capture held; answers a new capture (held), the same bytes, a governed hold with when to retry, moved, gone, or refused. Also reachability with fallback eligibility, the count still held for one sweep (`4r17eb`, `null` when unreadable), and a notice when a verdict releases a capture | §5, B1 |
| 7 | `intake/acquisition` (its contract) | `registerTextIndex`; the reading of a capture as `assessChange` takes it; a content type's monitoring contract | §1.3 B; `edrfst` |
| 8 | `kernel/authority` | a typed read of a project's owners and of whether a caller administers, for a package acting in the scheduler's class. `participants` is an op for a member's session only (`authority/contract.ts:1139`) | debts' and sweeps' addressees; `s58bp3` |
| 9 | `substrate/norms` or `policies` | a read of held policies whose text rests on a capture, in id order, for the scheduler (`normsOfKinds` lists the norms; the capture's public address then comes from provenance) (inference: it may already suffice) | `7fvqxm` |

Item 292 and 301 name a package, `slice/projects`, that the canon does not list. This group needs nothing from it: the selection is inquiry's (`8r795h`). The coordinator should settle whether it exists.

## 4. Protections, and where each is enforced

| What | Rule | Where |
|---|---|---|
| A search never shows a hidden row, nor moves a total, order, facet, snippet or cursor | `2s3313`, `2bgt64`, `6ay3kf`, `8vc2p7` | find: one gate value inside every statement, over the index's own columns for project and restriction; a statement without it throws. Relevance computed over visible rows only. Test: create and revise a hidden bundle, compare every byte of an outsider's answer |
| A restriction released, or a participant removed, takes effect at once | `w62e6h` | The index stores the restriction, but sight is judged at read. A **stale** index can leak: a bundle restricted after it was indexed. `kernel/record` restricts only at creation, so none can arise; keep that assumption in the contract |
| A snippet is of the row the gate passed | `dszjns` | find: text for a snippet is read only for hits on the page |
| Facet values name nothing unseen | `m3nb22` | find: counted through the gate; a value with only hidden rows is absent, not zero |
| "Not found" in a project's focus never discloses the selection of a hidden project | `fycvfs`, `67za9c` | find asks the focus reader with the caller's context; a project unseen answers as an id naming nothing |
| A selection is read only by its owner, re-judged at each use | `wfdzn6`, `7k1ch7` | find: unknown, expired and another's answer alike (the old code told another's apart, req retrieval R19: **change**) |
| A look naming an unseen document, run, sweep or project is absent | `jkjtqp`, `nyx5qk` | looks: the gate applies **before** the latest look per subject is chosen, or a hidden look changes which row is "latest" |
| A lead reaches its author and those it was shared with; administrators have no standing by role | `cntv9f`, `1ddnn4` | looks, in the statement, not after it |
| A machine's "present" naming nothing is indeterminate; a governed look takes no definite state | `xsbbax`, `d42v49`, `m8ym60` | looks, at the one append site |
| No member's search is recorded | `x2ecqv` | No op writes one; find uses only looks' reads, never its append |
| The assistant searches with its member's sight | `r615w4`, `7rnmsg` | `kernel/ops`; keep-from-AI material must also be left out of its search hits: the assistant's read op applies it (its survey) |
| A project's lens, sets and adoptions | `67za9c`, `bws1me` | bias: a set made for a project is created `restrictedTo` it; a debt is read only by one who may read the work product; one who sees the project sees its whole lens |
| No machine adopts, ratifies, starts monitoring, plants a request or links a watch | `kyqjd5`, `s58bp3`, `0k5j2t`, `crkvxx`, `d3dtqn` | authored ops of the interface's class, and again as binding transitions at the record's gate |
| A hidden project's sweep or request | `c68ta4`, `5cnh6y` | operations: created `restrictedTo` its project (T9). The document it brings in is shared; which sweep brought it is shown only to one who may see the sweep. Otherwise the provenance of a shared document names a hidden project |
| Who watches an address | `mwn6jz`, `25nyjs` | operations answers another project's reliance as "relied on", naming none; a watch mark is read by its member only, and "watched-changed" items must be addressed, never listed |
| No fetch by parameter; allowlists hold through redirects | `rsmtt6`, `dmsfv8`, `vvbs2x` | the scheduled entry takes no address; capture's door checks each redirect against the scope |
| A paid or signed-in source is never read unattended | `r449qm`, `7zxj55` | capture's unattended door accepts no credential |
| Text from outside is data | `tc3xdf`, `gvzy32` | bounded grammar at the gate; the exported slate quotes every field |
| The public door never reaches any of these | `7xc2hd`, `w68hrt` | no op of this group lists the stranger's class |

## 5. What the platform limits force

- **Bound values.** workerd refuses a statement binding more than about 100 values; the old code cut id lists at 64 (`retrieval/schema.mjs`, `SELECTION_ID_CHUNK`; `a4vs5c`). Pass id lists as one JSON value read with `json_each`, within the store's limit on one value.
- **Compound terms.** Five in one statement; the old compiler chained at four (`query.mjs:2066`). A query needing more is refused with the reason (`3qjs2b`).
- **The gate is a predicate, not a sub-query:** 283 ms against 5 ms at 20,000 bundles (`STORAGE-ASSESSMENT.md:51`). Facets rebuilt the scope six times for the same 283 ms (`query.mjs:2571`): compute the scope once.
- **Snippets** cost about 65 ms for 2,000 matches when cut for every match (`query.mjs:2506`): cut them for the page only.
- **Full-text index.** `kernel/store` admits a virtual table and its shadow tables in a migration (`store/src/bind.ts:132-145`) but nothing uses one yet. An exposure is read through a view, and I doubt `MATCH` works through one (inference), one more reason the index is find's own and not an exposed table of acquisition's. The old external-content table failed on a bare `DELETE` with `SQLITE_CORRUPT_VTAB` (`extraction/index.mjs:627`).
- **Text stored once** (`jaejh5`, provisional). With bodies in R2 the index is contentless and `snippet()` is unavailable; the text of a page's hits is then read by digest. Decide with acquisition's contract; find's contract should promise a snippet, not how.
- **One write holds the object's other requests** (`9pdsr5`); a firing has a time budget and CPU may end it at once (`hvkc0q`). So every tick claims before it acts, is bounded (old: 50 addresses, 50 follows, 5 sweeps, 200 reads of one body), and records completion last (`18rb1g`).
- **Search in the background** (`w0w9vr`) is accepted but has no answer shape (`e4pp29`). Nothing at level 1 needs it: leave it out and add it.

## 6. Mode, and the tests worth carrying

| Module | Map | Here | Why |
|---|---|---|---|
| `observation-log` | RESHAPE | **RESHAPE**, to `slice/looks` | The vocabulary, refusals and missing-row rules stand; writers invert into callers |
| `retrieval/frontier.mjs` | (in retrieval) | **RESHAPE**, to looks | Its arms over readings, references and entities become reads of their owners |
| `query-language` | RESHAPE | grammar **LIFT** to `found/query`; compiler **RESHAPE** | The parser touches no table (`:1172-1990`); the vocabulary and arms change shape |
| `retrieval` | REBUILD | **REBUILD** | Reads 22 foreign tables |
| `retrieval-browse` | RESHAPE | **RESHAPE**; its matchers **LIFT** to `found/recognisers`, their words to the shared list (item 306 (b)) | |
| `bias` | RESHAPE | **RESHAPE** | Reads no foreign table but `bundles` |
| `monitoring` | DEFER | **REBUILD** (12 of its seams move or invert) | The gathering file becomes records; a check becomes two steps around the verdict (B1) |
| `following` | DEFER | **RESHAPE** | Follows and snapshots stand; watches change their readers |
| `link-sweep` | DEFER | **RESHAPE**; `sweep-match.mjs` (265) **LIFT** | The linear-time term matcher is pure |
| `tasks`, `queue` | DEFER, RESHAPE | unchanged, `ui/feed`; `queuestate.mjs`' catalog informs `kernel/notice` | |

DEFER meant "not in the first spine" and is spent; wave M precedes the beta.

**Tests worth carrying, in outline** (read, not run):
- looks: every refusal at the append site; the three causes of a missing row in order, with the one-sided levels; the fence before the grouping; a lead beyond reach changing no byte.
- query: the grammar corpus, unknown fields as warnings, `NEAR`, value bytes never in statement text, never throwing.
- find: the hidden-row invariance suite (order, totals, facets, snippets); widening of an empty "all of" reading; stable paging; selection drift, expiry and re-judging; the tally over the other arms only (`gvmfpz`); a unit cut and saying so.
- browse and find in this: the matchers' tables of money, date and requirement phrases; table columns as one result; "nothing here" only when every capture was read.
- bias: verdict and threshold phrase tables; each illegal move; re-pin on promotion keeping adopter and time; one fingerprint whatever the page; lock violations; the three settlements; an idempotent sweep.
- operations: baseline choice; a shell never "unchanged"; removal only after 24 hours; moved; claims across a cut run; the pause; the ratification fence; one hop, scope on redirects, budget, backlog unreadable as over; anomaly and silence.
- following: covered periods; meetings from recurrences against observed meetings; snapshot diffs by key with undetermined rows; person query refused by name alone; policy watch ends only on supersession or withdrawal; a relied-on watch not offered.

## 7. Questions

### Technical (the coordinator decides)

- **T1. Who fills `member_account`?** §3.2. Recommend `slice/content`, over the receipt's `witness_account` or `in_person` class and the authored content; correct FOLLOW-UPS and the comment in `policies/contract.ts`.
- **T2. The log's scope.** Recommend corpus, amending `8612nt` for the log (the members' feed is untouched) and answering `2frjyx`. *Tradeoff:* looks from meaning arrive a moment after their act (T3), against every capture's look being a separate commit.
- **T3. Looks made in another scope** (a resolution attempt, a derivation of connections, both meaning-level, `arfq6z`). No substrate package reports an attempt that matched nothing: `entities.resolve` answers it to the caller, and `resolutionsChangedAfter` lists only changes. Recommend that acquisition, which calls `resolve` with a reading's references, appends those looks from the answer; and that ties and entities offer nothing new. For derivations, looks reads as "derived" from ties' connections and says "undetermined" where none is held. *Tradeoff:* a derivation that found no pair is not recorded, against a new feed in ties. Revisit if a case's statement needs it (`ch27vq` says it covers only captures at that level).
- **T4. `kj10z9`: may a hidden project's run move the earliest-look date?** The entry says "routed to Bob and not ruled", but the later settled `jxz31e` gives every viewer one date, and `m3nb22` says a hidden project leaves an outsider's answers unchanged. Both hold if the date is the instant the log was opened, recorded at installation: no run moves it. Recommend that, and closing `kj10z9`. A record whose history predates its log (an old one brought over) keeps the cause "before looks were recorded".
- **T5. The index of the team's own text.** `88715r` (settled) wants the index changed in the write itself; `pksm4g` (provisional) wants anything gathered across scopes fed by the change feed. Recommend: passages in the write (B); bundles from other scopes by projection, with a catch-up before each search runs, bounded, and an answer that says how far behind the index is when the bound bites. At level 1 a member then always finds what they just wrote.
- **T6. Bias's scope: meaning.** *Alternative:* head, as a team setting; rejected, since a set is a bundle with statements about entities. A project's adoption is a row keyed by project in the meaning scope, as item 273 did for switches.
- **T7. Operations' and following's scope: corpus.** Spec 10 leaves it undecided. *Alternative:* meaning, beside norms and time; rejected because each tick commits a capture's look and an address's state together. Following reads meaning only by contract.
- **T8. `h231mb` for the first version:** lanes, no merged order (§3.1). *Tradeoff:* a member scans several short lists instead of one, against an order that would mix unlike things and could not be explained.
- **T9. `qxqtgv` for this group:** who sees a team-scoped record that names a project. Recommend `restrictedTo` that project, always, discoverable or not, since a project's interest is its own (`fycvfs`), and released by nobody. Obligations and analysis were given their own reading; the coordinator may want one rule for all.
- **T10. A widened search and the log.** `ec0aqr` (provisional) says the record of the look says a member widened; `x2ecqv`, resting on Bob's K1492 of 5 October 2026, says a member's search is not logged. Spec 09's recency table closes it: the *answer* states the widening; the log states it only for a look with an authority. Fold `ec0aqr` so.
- **T11. The default focus** (`h0wn1x`, `kqqm58`): the project's selection, exactly, with the count found outside it not shown but the step offered. To be tuned in use. The answer names which it searched.
- **T12. Looks' small open entries.** `qfja78`: a partial look names what was obtained when something was. `6wqsfr`: acquisition knows whether a reader is registered, so the look carries the condition "no reader". `40jnx4`: a member's assessment of how a document arrived is provenance's, not a look. `6b17e4`: still not needed; monitoring looks again by cadence, not by state. `dwbk5b`, `yg89h5`: leave, stated as limits.
- **T13. `0qey3p`: what a document awaiting its verdict reads.** Recommend a sixth bucket in the tally, "held, awaiting a verdict", since it is neither unread by choice nor undetermined. Capture answers it; browse lists such a document to one who may see it, with its state and no text.
- **T14. Move the implements links** of `zf5w1f` and `pdj829` as §2 says, and add entries for the new packages.
- **T15. Bias's open entries.** `tjpk6c` (who sets a lock): a lock is a field of a statement; it takes force only by the team's adoption, which administrators do (`y830vm`), so no separate power is needed. `3ez2qf` (which lens a question's own conclusion was made under): by `wggwty` a lens is the team's statements plus a project's; work outside any project has the team's alone, and `gqpn6w` puts every other conclusion in a project. `9anazd`: two mechanisms; one is about a lens, the other about dates. `hztfsv`: no contract in this group turns on it.
- **T16. Operations' open entries.** `5kyz6b` (staging, expunging, or both): both now exist, the hold before a verdict and the store's `expunge`; the entry can close. `pvcbj7`: closed by spec 10's readings table and `fxff9d`: standing intent names what is read and when. `rgr3qn` (the instance re-capturing a shell baseline by itself): recommend no; the item offers the member the one act. `2fjbrk`: the internal names are the members' words, `noticed`, `to_do`, `status`. `z67wfz`: decided per kind at registration; §3.3's table is this group's answer. `32zv2z`, `mncz7x`: leave.
- **T17. The two old requirements a member would notice changing.** Another member's selection answers as absent (it had its own refusal); monitoring is asked of a document by an op and held as operations' record, not written into the document's front matter as `monitoring.enabled`. Neither changes what a member can do.
- **T18. `kernel/notice` and `found/query`** are new packages below: §3.1, §3.3.

### For Bob

- **B1 (for Bob). Whose act is a fetch when no active member stands behind it?** Two of his rulings meet. On 6 October 2026 (K1727, "D8: as recommended"; `7fvqxm`) every policy the team holds is watched "with no member's act". On 21 December 2026 (item 287, his words: "these acts behave and present as the actions of the user, including the user agent") a fetch presents as the member behind it, carrying that member's own browser identification, never a composed one (`dn5xhj`, `m3nvka`); the team's own identification was withdrawn. A sweep has the same gap after the member who ratified it leaves the team: K1094 keeps it running when its ratifier stops being an *owner*, and says nothing of one who has left. I checked `b4pppj`, the fetching rules, items 285-291, K1094, K1727 and spec 10; none answers it.
  - *Option 1 (recommended):* a policy's watch presents as the member whose act brought that policy into the record. When the member behind a watch or a sweep leaves the team, it pauses, says so, and any member (for a sweep, an owner of its project) takes it over in one act. Every fetch then has a real person behind it. *Cost:* a watch can stand still until someone notices the item in their queue.
  - *Option 2:* it passes by itself to another active member (a project owner, else an administrator). Nothing stops. *Cost:* a site is told a person is asking who never chose to.

I found no other question for Bob. `kj10z9` is worded as his, but T4 dissolves it. `vy5v42` (a scrutiny statement naming a private person) is ruled, with its trigger stated.

## 8. Build risks

1. **A check of a watched address is no longer one step.** The old tick fetched, digested, compared and assessed in one call. Now a changed copy is held until its verdict, and nothing beyond its identity hash is computed before then (`2kmeh7`, provisional; `81qzj2`, settled). So: bytes equal to the last capture settle at once (except a shell, `k02as2`); differing bytes are recorded as a look with the new capture, and the assessment, the flag and any "Noticed" item follow the release. How long that waits is itself open (`hdw49z`). The same split runs through sweeps (candidates are read from a listing page that must first be released), follows and portal snapshots. This is the largest underestimate in the group: every run needs a resumable second half.
2. **Fourteen packages take a notice** for the find declaration, and each writes a read whose sight must be blind-checked. The count is the likelier leak than the list.
3. **Projection across scopes** is the first real consumer of the change feed. Deletion, release, purge and expunging must each reach the index, or a removed text stays searchable; purge by bundle must find the index row.
4. **Relevance over visible rows** is a statement of our own, not the engine's rank (old `query.mjs:1964`, eight terms at most). It is the subtlest code to lift.
5. **The frontier at the meaning level** read six foreign tables. Its owners' reads do not all exist (T3), so the first version answers less than the old one and must say which subjects it did not consider.
6. **Watches** (§2.5) rest on action and the assistant, which come last. The slots must refuse honestly until filled: a plan's watch cannot be linked, and the once-only question is never raised.
7. **Records in place of a file.** Named requests and sweeps lived inside a project bundle's `data/gathering.json`, with sight, history and ratification read from that bundle. Each of the three must be re-proved for a record of its own.
8. **Legislative reads** page through up to 200 fetches for one body and resume (old `following/index.mjs:724-828`); a person's pace per host (`padczr`) may make a first read last days. The follow must say how far it has read.

## What I did not read

The old test files were listed and their subjects noted, not read through. Of the old source I read schemas, imports, call sites and signatures, not whole bodies: `monitoring/index.mjs` (3,561 lines), `following/index.mjs`, `retrieval/index.mjs`, `query.mjs`' compiler and the frontier were read in part. Requirements were read with long entries cut, and `queue-producers`, `machinery-producers`, `notice-producers` and `tasks` only for this group's items. `build/rulings-product/` was listed, not read. Specs 07, 09 and 10 were read for their architecture, old-code and corrections parts; their rules were read as canon entries. In `packages/`, I read whole only `kernel/dimension` and most of `scheduler` and `work`; the rest by the parts cited. I did not check `found/jurisdictions` for a body's notice period. Scratch files: `/tmp/claude-0/s/207604073042/scratchpad/survey-c`.
