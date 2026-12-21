# kernel/store: blind verification

The code checked: `packages/kernel/store` on `claude/kernel-store` (commits 71f5ee1 and 910b913), against its contract, the canon entries in its `CLAUDE.md` and those cited in `contract.ts`, the contract of `kernel/grammar`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/kernel-store` passes (92 tests). `npx biome check packages/kernel/store` is clean. `canon stale packages/kernel/store` lists no stale citation, and all 36 distinct citations carry their entry's current title.

Probes: one cases file run in workerd through `tools/workers-test` (kept in the scratchpad, not in the package). Each finding below names the probe that shows it.

Severities: **defect** means the behaviour breaks a canon entry or a contract promise. **gap** means something is missing or untested, or the contract is silent where the canon speaks. **standard** means a departure from the coding, commenting, test or words-as-codes standards.

## Findings

### V1: defect. Statement text may name any table
`src/statements.ts:119` (`write`) and `src/statements.ts:180` (`execute`).

What is wrong: only the interpolated parts are checked. The template's literal text goes to the engine unexamined. A package can therefore name any table by text, including another package's private tables, the store's own `store__*` tables and `sqlite_master`. It can also send several statements in one template and create tables of its own.

Evidence:
- A stranger that depends on nothing reads `SELECT * FROM head__app_owner__notes` and gets the owner's private row, `{"id":"n1","body":"secret","bundle":"B1"}`.
- `sql\`SELECT 1; DELETE FROM head__app_owner__notes\`` through the stranger's transaction is accepted, and the owner's table is emptied.
- `SELECT name FROM sqlite_master` lists every table in the object.
- `CREATE TABLE free_table (x)` is accepted.

Source broken: mxqax7 ("nothing else can be named … a table is named only by its declaration or an exposure, never by text"), 5q5z28, f7yeyk, rzqj80. It also breaks the contract's `Statement` ("tables are named only by declarations and exposures, never by text") and `TableUnreachable`.

### V2: defect. The append-only guard can be lifted by any statement
`src/state.ts` (`PERMIT`, `withPermit`) and `src/bind.ts:95` (`guardAppendOnly`).

What is wrong: the guard triggers let a write through whenever a row exists in `store__permit`. That is an ordinary table, and any statement can write to it by text (see V1).

Evidence: in one transaction, `run(tx, sql\`INSERT INTO store__permit (held) VALUES (1)\`)` is followed by `run(tx, sql\`UPDATE ${entries} SET body = 'rewritten'\`)`. Both are accepted, and the history row reads `rewritten`.

Source broken: 5sa174, 28aawv, nnapet, and the contract's `AppendOnlyTable` ("never updated or deleted, save by purge and expunging").

### V3: defect. An owner can drop or reshape its append-only table, unattributed
`src/transactions.ts:117` (`run`) and `src/bind.ts:95`.

What is wrong: the guards cover INSERT, UPDATE and DELETE only. Schema statements are not covered.

Evidence:
- `run(tx, sql\`DROP TABLE ${entries}\`)` is accepted and the history table is gone.
- `ALTER TABLE ${entries} DROP COLUMN body` is accepted and the column's history is lost.
- Both report `rowsWritten` 0, so `root.wrote` stays false (`transactions.ts:126`). No commit row names the component or the actor.

Source broken: 5sa174, nnapet, m86wyg, and the contract's `AppendOnlyTable` and `TableAppendOnly`.

### V4: defect. `read` runs schema changes
`src/transactions.ts:30-40` (`read`).

What is wrong: a read is judged to have written only by `rowsWritten > 0`. A schema statement writes no rows, so it is committed.

Evidence: `read(owner, sql\`DROP TABLE ${notes}\`)` returns `{ok:true, value:[]}`, and the table no longer exists. A `DELETE` through `read` is refused correctly.

Source broken: the contract's `read` ("a statement that only reads").

### V5: defect. Migrations may rewrite or delete append-only rows, and a test asserts it
`src/bind.ts:146` (`migrateAll`: the whole migration runs under the permit) and `test/workers/binding.cases.ts:144`.

What is wrong: a migration step can UPDATE or DELETE history rows. The case "a migration may change an append-only table's rows, as no other statement may" asserts exactly that, under the citation `canon:5sa174`, which says the opposite.

Source broken: 5sa174 ("Nothing in it is modified or deleted, save by purge, and by expunging") and `contract.ts:176` (`AppendOnlyTable`). If a backfill of history rows is truly needed, the contract and the canon have to change first, by a contract notice and a question to the canon. It must not stay a silent departure.

### V6: defect. A tombstone can carry content
`src/expunge.ts:92` (`expunge`).

What is wrong: the key may name any columns of the table, not just its declared key, and the tombstone keeps their values.

Evidence: `expunge(tx, notes, { body: "secret" }, …)` succeeds, and the listed tombstone holds `key: { body: "secret" }`.

Source broken: d5kpaf ("never the content") and 2fvj3r.

Fix: restrict an expunging key to the table's declared key columns. A mutable table may declare an empty key, so this needs either a key for every expungeable table or a refusal for tables without one. Either way it is a contract change, made by notice.

### V7: gap. Expunging reaches the published scope
`src/expunge.ts:79` and `contract.ts:598-610`.

What is wrong: nothing stops an expunging in the published scope, which holds past editions. The contract is silent on this.

Evidence: a package bound in `published` appends an edition row, then expunges it by `{bundle: "B1"}`. The call is accepted and leaves a tombstone.

Source broken: 7jqj2r ("Past published editions stand and a later edition states the correction"), 2tmbhk and 3a0xv6. Either the store refuses in the published scope, or the contract says that the caller guards it. A notice is needed either way.

### V8: gap. The platform's value-size limit is neither enforced nor tested
`src/engine.ts:56` (`isStorable`), `src/transactions.ts:183` (`append`) and `src/expunge.ts`.

What is wrong:
- Durable Object SQLite refuses a value over about 2 MB with SQLITE_TOOBIG. The old suite measured 2,098,176 bytes passing and 2,252,800 failing.
- The local workerd under `tools/workers-test` accepts 3,000,000-byte strings through both `run` and `append`, so no test can see the production refusal.
- In production, `append` would throw on such a value rather than return a code. `append` runs its INSERT through `state.exec`, outside the refusal mapping, so the same holds for `expunge` and the id ledger.
- No case tests the limit.

Source broken: 19f91f (an expected refusal is a code, never an exception) and gjgwft/2nzkzj (the old suite encoded this platform fact; it is no longer proved anywhere).

What is needed: a measured limit checked before binding, with its own code or `row_malformed`, and a test of it. Alternatively, the harness could be configured to the platform's limit.

### V9: gap. The id ledger is written in the caller's object and commit
`src/ids.ts:88` and `ids.ts:138`.

What is wrong: `allocateId` and `recordId` write `store__head__ids` and `store__head__counters` in the storage object and transaction of the caller's scope. Two things follow:
- An allocation in a corpus or project transaction is a write to the head inside another scope's commit.
- The ledger is "the head's" only while every scope shares one object.

Source broken: `contract.ts:485-489` ("kept in the head, never in the caller's scope"), pxc401, p832q6 and d6fmy1. This is harmless at level 1, but nothing in the contract or the tests marks the assumption.

### V10: gap. `read` reports an engine code the engine never gave
`src/transactions.ts:47`.

What is wrong: a read that wrote is refused with `engineCode: "SQLITE_READONLY"`, which the store made up. The contract says the detail "carries the engine's code".

Source broken: `contract.ts:387` (`StatementRefused`).

### V11: gap. Tests are weak where the store's guarantees are enforced
`test/workers/statements.cases.ts` and `transactions.cases.ts`.

What is wrong: the cases test only the attacks the design anticipated, which are interpolated tables and DML on append-only tables. Nothing tests:
- tables named by text, or multi-statement text (V1);
- writes to the permit (V2);
- schema statements on append-only tables, or through `read` (V3, V4);
- expunging by non-key columns, or in the published scope (V6, V7);
- the value-size limit (V8).

Separately, `binding.cases.ts:144` codifies V5.

Source broken: 2nzkzj, gjgwft and mxqax7 ("the store refuses a statement that names a table the handle cannot reach").

## Checked and found sound

- Joining a transaction is confined to the same store, scope and project.
- A nested `transact` throws.
- A refused read inside work leaves the work's earlier writes.
- Keyed append: `already_held` and `key_held` behave as promised, under column affinity.
- `write_order` follows write order.
- Ids are never reissued after a purge or a restart. A rollback re-offering an unused id is allowed by `contract.ts:488` and by d6fmy1's rule for level 1.
- Leases expire by the given clock, at the boundary too.
- Purge checks its confirmation by name and asks the hold check; tombstones survive purge.
- Migrations run forward only, and stored data ahead of the declared steps is refused.
- There is no module-level state. Clock and randomness are given. Every promise is awaited.
- No old ids, TODOs or old comments were brought, and nothing of bundles, files or the write path.
