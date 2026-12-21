# `kernel/record`, FOLLOW-UPS.md items 1 to 4: blind verification

Branch `claude/kernel-record`, commits `e2eec27` and `36924e3`, against their merge base with `origin/main`. Read: the contract, `src/`, `test/`, the contracts of `kernel/grammar`, `kernel/store`, `kernel/ops` and `kernel/dimension` (`Basis`), the canon entries cited (`e7h6gf`, `cqpe2q`, `byg757`, `aef3q8`, `fn7snk`, `vydbpq`, `tnxf4b`, `0vn2hx`, `jppjc8`, `thagh6`, `aj9ta0`, `ta5ckm`, `ckmj2n`, `vkf4bz`, `343836`, `a7tmjt`), notice `neggb1tjp` on `3va2xz`, and the standards groups `8d8r8x`, `t0er24`, `sb2bzx`, `emxdxn`.

## Checks

- `pnpm turbo run typecheck test --filter=@civicsmith/kernel-record...`: 10 of 10 tasks pass.
- `pnpm exec biome check packages/kernel/record`: clean (39 files).
- Probes in workerd, kept in the scratchpad (`record-followups/probe.cases.ts`, `probe2.cases.ts`), run through `tools/workers-test` with no change to it:
  - P1: create a note, change its state, then `readPassage(cited = #1)` returns `newer: { version: "#2", holds: true }`. See V1.
  - P2: a team-wide hold cascades `date_moved` from a row. A case in PROJECT_A cites the row. The answer is `{ flagged: [], unreached: [], projectsRead: [] }`, so the case is neither flagged nor named. This is the limit the contract states. See V3.
  - P3: an operator lands an edge to a row out of ann's sight, and the scheduler audits. The resolver is given the scheduler's sight (`projects: "all"`), never `null`. See V4.
  - P4: a `cited` version of another bundle, a non-string `cited`, and a non-string id are refused `passage_unknown` and `id_unknown`, as they should be.
  - P5: `heldAndVisible` through a hold on a project answers a restricted team-wide bundle to ann and refuses it to bo, as it should.
  - P6: package B declares the prefix of row kind EVT, which `substrate-events` registered. The store refuses B (`prefix_taken`) but `bindRecordPackage` accepts it. This was already so before the change (the record does not check that a declaration was bound), so it is not raised.
- Taken correctly: registration closes after the first call served, for both new registrations. A refused cascade flags nothing. A restricted document is never shown to the passage reader. A deleted document or bundle is refused. A kept branch is refused as a cited version.

## Findings

### V1 (defect): `readPassage` reports a newer capture after any later version, including a state change or a re-evaluation
- **Where:** `packages/kernel/record/src/held.ts:139`; contract `packages/kernel/record/contract.ts:236-245` (`PassageRead`).
- **What:** `newer` is set whenever the live version differs from the cited one. A document bundle also gets a new version when its state changes or it is re-evaluated (`state_changed`, `reevaluated`; `write.ts:492-500`, `land` adds a `#seq+1` version for each), and when it is accreted or migrated. None of these is a newer capture of the document.
- **Evidence:** probe P1. After one `changeState` and no re-capture, `readPassage(..., first.version)` answers `newer: {"version":"NOTE-2026-0001#2","holds":true}`. norms' `PassageStanding.newerCaptureHolds` reads `null` as "none newer", so here it would show a newer capture that does not exist.
- **Breaks:** canon `0vn2hx` ("whether a newer capture of its document holds the passage"). Nothing in the contract or tests says that a non-capture version counts as newer.

### V2 (gap): the passage reader has no way to get the bytes it is said to judge
- **Where:** `packages/kernel/record/contract.ts:210-220` (`DocumentVersion`, `PassageReader`).
- **What:** the reader is synchronous and gets no context. It receives only file metadata (`HeldFile`: path, sha256, bytes), never text. The contract says it "judges bytes only". No contract item reads an earlier version's inline text: `readFile` reads only the live version, and `bundleHistory` returns facts. A large file's bytes are behind an asynchronous store, which a synchronous reader cannot await.
- **Evidence:** the only test reader is a map keyed by version. Nothing shows how `slice/content` could answer for a cited earlier version, except from its own copy keyed by digest.
- **Breaks:** FOLLOW-UPS item 2 ("one reader of a passage's sight ... also answers whether a later revision holds a given passage") is met in form only. Either the record gives the version's inline texts to the reader, or the contract states where the reader's bytes come from.

### V3 (gap): from a team-wide hold, the cascade silently misses dependents in a project scope, and no test covers that case
- **Where:** `packages/kernel/record/src/cascade.ts:119`, `src/edges.ts:22-58` (no project scope is read); contract `contract.ts:1340-1350`; test `test/workers/held.cases.ts:197`.
- **What:** the contract now states the limit: a dependent in another project's scope is "neither flagged nor named". `projectsRead: []` only says which scopes were read, not that any dependent was missed there. The owners of the new causes (`substrate/time`, a team-wide package) can never reach a project's findings that rest on a moved event. Nothing tells those dependents, so the event is silent for them. The test named "... and reads no project" has no dependent in a project scope, so this behaviour is untested.
- **Evidence:** probe P2. The case `CASE-2026-0001` in PROJECT_A cites the row. The answer is `{flagged:[],unreached:[],projectsRead:[]}`, and the case carries no flag.
- **Breaks:** canon `cqpe2q` ("every direct dependent") and `tnxf4b`/`e7h6gf` ("never silent") as they apply to `fn7snk`'s "every direct dependent of each moved event". The contract documents the limit honestly. The coordinator should know it is now load-bearing for time's `CascadeReach`, and a test (`sb2bzx`/`2nzkzj`: a promise the contract makes) should pin it.

### V4 (gap): `RowResolver`'s `null` sight is never passed, and the contract says the audit passes it
- **Where:** `packages/kernel/record/contract.ts:388-395`; `src/row-kinds.ts:13-20`; `src/audit.ts:97,131` (the audit passes `ctx.sight`); `src/write.ts:258`.
- **What:** the contract says the resolver is given `null` for "the record's own read, as the audit makes it". The port report's decision 2 says the same. But `auditPage` runs under a context and passes its sight. No caller of `rowSeen` (`cascade`, `heldAndVisible`, `ownContext` from `promote`/`changeState`/`auditPage`) ever passes `null`. The `null` branch is dead, and its promise is false.
- **Evidence:** probe P3. During a scheduler audit, the resolver was called only with `{"projects":"all",...}`. The audit test (`held.cases.ts`, "an edge to a row resolves ...") lands only rows every caller sees, so it could not tell the two apart.
- **Breaks:** `xh1y8s` (a contract item's doc says what it takes); `ta5ckm` is cited for a reason that does not hold.

### V5 (gap): the contract says `Basis.cites` resolves through row kinds, but only an edge in a bundle's front matter is checked
- **Where:** `packages/kernel/record/contract.ts:400-405` (`registerRowKind` doc: "a fact's citation in `kernel/dimension`'s `Basis.cites`, which a bundle holds as an edge").
- **What:** the gate resolves a row only as the target of an edge in a bundle's `references`. `kernel/dimension`'s `Basis` (`packages/kernel/dimension/contract.ts:75-78`) is "the bundles of content it cites", and nothing makes a fact's basis an edge of a bundle. A citation held in a row-held fact (for example, a money fact or an analysis leg citing a calculation) never reaches the record's gate.
- **Breaks:** FOLLOW-UPS item 3 ("a leg citing a row is unverified by the gate" is its stated limit). This is met only where the citing fact is a bundle. The contract claims more than the code checks. Either the claim narrows, or the users of `Basis` are told that they must hold `cites` as bundle edges.

### V6 (gap): `cascade`'s answer type was changed in place, but the task asked for additive changes
- **Where:** `packages/kernel/record/contract.ts:1363-1368` (`Outcome<Cascaded, BundleUnknown>`, was `Outcome<readonly Id<string>[], BundleUnknown>`).
- **What:** this breaks the contract's type. No package outside `kernel/record` calls `cascade` today (checked by grep over `packages/`), and the port report flags it. Still, it is the one non-additive change, so the coordinator should decide on it explicitly and raise a notice to `substrate/time`.
- **Breaks:** the task's "each is additive to the contract".

### V7 (gap): some new behaviour is untested or tested weakly
- **Where:** `packages/kernel/record/test/workers/held.cases.ts`.
- **What:**
  - `unreached` leaving out a restricted dependent in another scope that the caller may not see (`cascade.ts:51`) is untested.
  - `readPassage` through a hold opened on a project, for a document in that project's scope, is untested (only `heldAndVisible` covers project holds).
  - `newer` after a version that is not a capture is untested (V1).
  - The audit's resolution of a row out of the writer's sight is untested (V4).
  - `registerRowKind`/`registerPassageReader` given a non-function (`TypeError`) is untested. This is minor, because the type forbids it.
- **Breaks:** `2nzkzj` / `gjgwft` (a promise the contract makes is proved by a test).

### V8 (standard): contract docs name refusal codes in an item's own doc comment
- **Where:** `packages/kernel/record/contract.ts:228` (`registerPassageReader`: "every `readPassage` is refused with `passages_unreadable`"), `contract.ts:1356` (`cascade`: "refused with `bundle_unknown`").
- **What:** the codes are listed in the types, and their meanings belong on each code's own declaration. Before this change, `cascade`'s doc said only "or refuses".
- **Breaks:** `xh1y8s`.

### V9 (standard): a test header carries a process reference, and two reflowed doc comments are left unwrapped
- **Where:** `packages/kernel/record/test/workers/held.cases.ts:1` ("(FOLLOW-UPS.md items 1 to 4)"); `contract.ts:94` (178 characters) and `src/own-checks.ts:25` (209 characters). Those two lines were rewritten in this change past the 120-character width that the rest of each comment keeps.
- **Breaks:** `253mer` (a comment never carries process); `vg78jc` (one formatter's width, kept by hand in comments).

## Not found

- No old ids, `TODO`s or foreign SQL were brought across.
- No mutable module-level state: the new slots live on the `Kernel` the composition root holds.
- No promise is left unawaited: both new callbacks are synchronous by type.
- The clock is read only through `kernel.clock`.
- Every new citation's title matches its canon entry.
- Notice `neggb1tjp` needs no code change. Its checks pass.
