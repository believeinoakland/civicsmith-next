# `kernel/provenance`: blind verification

Verified against the canon entries the package implements and cites, `contract.ts`, the contracts of `kernel/store`, `kernel/ops`, `kernel/record` and `found/runtime-limits`, the four standards groups (8d8r8x, t0er24, sb2bzx, emxdxn), the decisions in `docs/engineering/kernel/contracts/g3-record-provenance.md`, and `src/` and `test/`. The porter's report was not read.

Checks run from `/home/user/wt/provenance`: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-provenance --force` passes (49 cases), and `npx biome check packages/kernel/provenance` is clean. Every `canon:` citation in the package matches its entry's current title. No `TODO`, old id or process text was found.

Edge cases were probed with extra workerd cases kept outside the worktree (`/tmp/claude-0/s/828311530157/scratchpad/probe/probe.cases.ts`). They confirmed these behaviours: a receipt and its raised row roll back with the caller's transaction; a hop put on the observation is ignored; `hostAlone: true` with other origins named comes out undetermined. Their other findings are cited below.

Severity: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means something is missing, untested, tested weakly, or unsettled between the canon and the contract. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1 (defect): the archive-depth bound and the container's chain are lost when the container's receipt cannot be read
- Where: `packages/kernel/provenance/src/receipts.ts:216-224, 246-253`; `packages/kernel/provenance/src/chain.ts:127-143`
- What is wrong: the depth of an unpacked capture is worked out only from the container's receipt that the caller can see (`containerChain`). For a container that is registered but has no receipt the caller can see, the chain is `null`, the depth goes back to 1, and three things follow:
  - the `container_too_deep` bound can be got round;
  - `fetched` becomes `false`;
  - the chain stops at the system's cut hop, with locator `sha256:<container>#path`. It no longer reaches the origin.
- Evidence: a probe nested containers L0 to L3 with receipts, as the package's own depth test does. It then registered L4 under a document with no receipt and cut L5 from L4. The cut was accepted with one hop. Its true nesting is beyond `boundOf("archive","depth")` = 3, which the package's own test refuses at the fourth level.
- Source: the contract's `recordReceipt` ("An unpacked capture's depth is bounded by `found/runtime-limits`' archive depth", `ContainerTooDeep`); `dxxr73`; `japjnn` (a chain runs from the team back to the origin).

### V2 (defect): the publication check reads the corpus while it declares that it reads no other scope
- Where: `packages/kernel/provenance/src/checks.ts:199-231` (`scopes: ["published"]`, `readsAcross: []`, line 212 reads `RECEIPTS` and line 214 reads `REGISTER`, both in the corpus)
- What is wrong: `publishedCheck` judges writes in the published scope. It reads provenance's corpus tables through provenance's own corpus handle, yet declares `readsAcross: []`. The record learns nothing of the read across scopes. The read works only because the test puts every scope in one Durable Object's SQLite.
- Evidence: `checks.cases.ts:174-199` passes with editions in the published scope and receipts in the corpus, all on one `Store`.
- Source: the record contract's `CheckSpec` ("the other scopes it reads across", `record/contract.ts:483-493`); `pxc401` (no package assumes the whole record is in one database); `p832q6`.

### V3 (defect, plausible): a direct capture's issuer is whoever served it, not the host
- Where: `packages/kernel/provenance/src/chain.ts:78-88`
- What is wrong: the determined issuer is `observed.servedBy`, and "alone" is read only from `hostAlone` and `otherOrigins`. It is never compared with the host the address names. A capture served by a CDN or another edge host is recorded as issued by that server.
- Evidence: the probe `direct("https://clerk.example.gov/x", "edge.cdn.example.net")` gave `{"status":"determined","issuer":"edge.cdn.example.net",...}`.
- Source: `3z3f4w` ("determined as the host only when the host alone supplied"); `1ar7x7` (provenance authority, who served the bytes, is a different question from content authority, who issued the document); the contract's `recordReceipt` ("the host, when the host alone supplied a direct capture").

### V4 (gap): the checks read provenance's tables beyond what the record gives them
- Where: `packages/kernel/provenance/src/checks.ts:126-129, 147, 176, 181, 212-214`
- What is wrong: each check's predicate reads the register, the parts and the receipts through the `Kernel` it closes over. The record's seam promises a predicate "which reads only what it is given", with the same input wherever it runs. As written, the gate's answer depends on rows outside the subject and the reader, and the audit and the gate can see different rows. The seam offers no reader of the register, so meeting both the record contract and item 197 needs a contract question or a recorded exception.
- Evidence: `record/contract.ts:483-485`; `register.cases.ts:181-207`, where the gate's finding depends on whether `registerBytes` ran before `promote` in the transaction.
- Source: the record contract's `CheckSpec`; `ta5ckm`.

### V5 (gap): an observation's names are not checked, so an empty issuer can be recorded as determined
- Where: `packages/kernel/provenance/src/chain.ts:84-87, 101-108, 171-178`; `packages/kernel/provenance/src/receipts.ts:232-253`
- What is wrong: `recordReceipt` accepts an empty or blank `servedBy`, `archive` or `publisher`, and an empty address. With `hostAlone: true`, a blank `servedBy` records a determined authority whose issuer is blank, and a hop whose `who` is blank. Only `publishedCheck` catches this, much later. The member's path refuses the same thing (`determine_malformed`, "name an empty issuer").
- Evidence: the code path. `checks.cases.ts:189-198` shows a blank `servedBy` gets past capture.
- Source: `svqks2` (a determined authority names its basis); `r6x1v0`; `z4kz1j` (data is checked where it enters).

### V6 (gap): a refused start leaves provenance's checks in the catalog
- Where: `packages/kernel/provenance/src/start.ts:236-250`
- What is wrong: the three checks are registered before the op is provided. If `provideOp` refuses (`op_not_owned`, `op_name_taken`), `startProvenance` returns a refusal, but the checks stay registered with closures over a handle that was never returned. A corrected retry is then refused with `check_unregistered` / `check_taken`.
- Evidence: `checks.cases.ts:207-232` covers only the first refusal. The retry follows from the code and from `checks.cases.ts:201-205`.
- Source: the contract's `startProvenance` (returns the handle, or refuses); `19f91f` (a refusal is an expected outcome and does not leave half-done state).

### V7 (gap, plausible): corroboration counts the capture's own record and its own issuer
- Where: `packages/kernel/provenance/src/weight.ts:60-77`
- What is wrong: `corroborationOf` does not leave out the weighed capture's own home document, its content or its issuer. An edge to the capture's own document is counted as one distinct content and one distinct authority. A record from the same issuer as the subject counts as an independent authority.
- Evidence: the probe weighed a capture with one confirmed edge to its own document and got `{"distinctContent":1,"distinctAuthorities":1,"unresolved":0}`. In `authority.cases.ts:199-227` the subject is from `clerk.example.gov` and `distinctAuthorities` is 2, `clerk.example.gov` included.
- Source: `1p9veb` (corroboration is between *independent* records); `djefh7`.

### V8 (gap): whether a capture in parts reassembles to its whole hash is not checked
- Where: `packages/kernel/provenance/src/register.ts:32-40, 126-156`
- What is wrong: `partsHeld` answers `sound` when each part matches its own digest and size, even if the parts together are not the whole. No size of the whole is recorded, so not even the sum of the parts' sizes can be compared. The task asked that a capture be whole only when its parts reassemble to the whole hash. The canon leaves this open (`kjq2q6`), and the contract promises only "every part present and verified".
- Evidence: the probe registered the whole `sha256("the real whole")` with one part, `sha256("unrelated")`, and `partsHeld` answered `{"parts":"sound"}`.
- Source: `5e2cyt` (sound when every part is present and verified); `kjq2q6` (open). Record this with the open entry rather than treat it as settled.

### V9 (gap): a revision with a different parts list is silently answered as a revision
- Where: `packages/kernel/provenance/src/register.ts:71-86`
- What is wrong: once parts are recorded, a later `registerBytes` under the same document with a different parts list answers `{ registered: "revision" }` and drops the new list without saying so. Bytes first registered whole (register row `parts = 0`) gain a parts list at a later revision, and the register row's `parts` column then disagrees with the parts table.
- Evidence: the probe registered whole bytes, then a revision with one part. The answer was `revision`, and afterwards `partsHeld` answered `missing` for bytes registered as whole.
- Source: `tm1shf` (a home is fixed by the first registration); `e7qaa1` (what cannot be established is stated, never repaired by guess).

### V10 (gap, plausible): a receipt may name a document that is not the capture's home, or a capture that is not registered
- Where: `packages/kernel/provenance/src/receipts.ts:241-250`
- What is wrong: `recordReceipt` checks only that the caller can see the document. It does not check that the capture is registered or that the document is its home. A capture homed at document A can get a receipt "belonging to" document B. That receipt then counts in `weightOf`, `awaitingDetermination` and determinations under (capture, B).
- Evidence: the probe called `receive(w, digest("home a"), b.document, direct())` and got `ok: true`.
- Source: `jar177` (a capture has one home); `pspvfz` (provenance is kept per document). The contract does not state the rule either way, so it should be settled.

### V11 (gap): the receipt's same-commit promise is untested
- Where: `packages/kernel/provenance/test/workers/receipts.cases.ts` (no case)
- What is wrong: no case shows that a receipt and its raised row are undone when the caller's transaction is refused after `recordReceipt` succeeded. The refused-capture case (`receipts.cases.ts:339-358`) refuses inside `recordReceipt` itself, before anything is written. The code is correct (a probe confirmed it), but the contract's promise that the raised row is written "in the same transaction" has no test.
- Source: the contract's `recordReceipt` and `undeterminedRaised`; `y0cd3w`; `2nzkzj` (a contract promise is proved by a test).

### V12 (gap): the case of a host plus other named origins is untested
- Where: `packages/kernel/provenance/src/chain.ts:80`; `packages/kernel/provenance/test/workers/receipts.cases.ts:64-121`
- What is wrong: the condition `&& observed.otherOrigins.length === 0` is never exercised. A case where `hostAlone: true` and other origins are named would fail to notice if the condition were removed. The probe confirmed the current behaviour.
- Source: `3z3f4w`; `2nzkzj`.

### V13 (gap): hiding from a caller who may not see is untested, and as wired cannot be reached
- Where: `packages/kernel/provenance/src/kernel.ts:173-198`; `packages/kernel/provenance/src/register.ts:89-99, 118`; the sight clauses in `receipts.ts`, `weight.ts` and `determine.ts`; `test/workers/*.cases.ts`
- What is wrong: provenance's hold is bound in the corpus, where every bundle is team-wide (`project` is `null`). Four things follow:
  - `homeOf`'s `{ home: "held", document: null }` branch cannot be reached through the contract;
  - `home_held` without a holder is reached only through a deleted home;
  - the sight filters on receipts never exclude a row;
  - no case shows a holder hidden from a caller who may not see it.

  Every case uses `project: null`.
- Evidence: a search for `document: null`, `PRJ` or `project` in the cases finds only `project: null`.
- Source: `ep3cxn` ("names the holder only to someone who may see it"); the contract's `Homed` and `HomeHeld`; `2nzkzj`.

### V14 (gap): a refusal code of the publication check is never tested
- Where: `packages/kernel/provenance/src/checks.ts:224-226, 240-256`
- What is wrong: `authority_unstated` is never produced by any case. `route_unrecorded` is tested only for bytes registered with no receipt (line 213), never for a receipt whose chain is empty (line 220). Both paths can be reached only through damaged rows, and nothing shows they work.
- Source: `r6x1v0`; `2nzkzj`.

### V15 (standard): a test writes past the store into its private tables
- Where: `packages/kernel/provenance/test/workers/register.cases.ts:167-176`
- What is wrong: the case inserts into `store__permit` and into the register's physical table by name, bypassing the store's handle. That depends on the store's private workings.
- Source: `z0v3vz` (another package's state is set up only through its contract); `mxqax7`.

### V16 (standard): comments restate the canon
- Where: `packages/kernel/provenance/src/register.ts:46-49`; `packages/kernel/provenance/src/tables.ts:41-42`; `packages/kernel/provenance/src/chain.ts:60-63`; `packages/kernel/provenance/src/checks.ts:131-132`
- What is wrong: these comments repeat what `tm1shf`, `e7qaa1`, `h8jrre` and `3z3f4w` say ("a home is never repaired by guess; a purge of the home takes its row, and the bytes then register afresh"; "The authority is the host only for a direct capture the host alone supplied"), where the citation directly below already carries that meaning.
- Source: `7e3qd3`; `253mer`.

### V17 (standard): rows are decoded inconsistently, and a helper is duplicated
- Where: `packages/kernel/provenance/src/receipts.ts:364-371`; `packages/kernel/provenance/src/determine.ts:270`; `packages/kernel/provenance/src/tables.ts:17-20` and `packages/kernel/provenance/src/kernel.ts:201-204`
- What is wrong:
  - `undeterminedRaised` decodes its rows with `String()` and `Number()` coercion, whereas `rows.ts` has checked readers that throw on a damaged row.
  - Determinations store `other_origins` with `JSON.stringify`, while every other JSON column uses `canonicalJson`.
  - `must` is defined twice, once throwing `TypeError` and once `Error`.
- Source: `8d8r8x` (coding standard: one way per thing, defects throw).
