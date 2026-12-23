// Cases that show the runtime is the Workers runtime with Durable Object SQLite, and that cases are kept apart.

import assert from "node:assert/strict";
import { casesObject } from "../../cases.ts";
import { differing, holding, rebuilt } from "../../copies.ts";
import bytes from "./part.bin";
import answer from "./part.wasm";

// What each object does when its alarm fires, set by the case running in it.
const alarmed = new WeakMap<DurableObjectState, () => void>();

export const Cases = casesObject(
  {
    "storage is the object's own SQLite": (state) => {
      const sql = state.storage.sql;
      sql.exec("create table t (a integer)");
      sql.exec("insert into t values (?)", 7);
      assert.deepEqual(sql.exec("select a from t").toArray(), [{ a: 7 }]);
    },
    "a case sees no other case's storage": (state) => {
      const tables = state.storage.sql.exec("select name from sqlite_master where name = 't'").toArray();
      assert.deepEqual(tables, []);
    },
    "a case is given the namespace of the objects cases run in, and can call another of them": async (state, env) => {
      const other = env.CASES.get(env.CASES.idFromName("another"));
      assert.notEqual(other.id.toString(), state.id.toString());
      const names = await (other as unknown as { names(): Promise<string[]> }).names();
      assert.ok(names.includes("the runtime is workerd"));
    },
    "a case is given a bucket, which keeps the platform's own checks": async (_state, env) => {
      await env.FILES.put("a", "abc");
      assert.equal((await env.FILES.head("a"))?.size, 3);
      await assert.rejects(env.FILES.put("b", "abc", { sha256: "0".repeat(64) }), /\(10037\)$/);
      assert.equal(await env.FILES.head("b"), null);
    },
    "the runtime is workerd": () => {
      assert.equal(navigator.userAgent, "Cloudflare-Workers");
    },
    "what a table holds is told apart whatever the order, bytes included, and a rebuild is done to its end": (
      state,
    ) => {
      const { sql } = state.storage;
      sql.exec("create table corpus__slice_a__t (a, b)");
      sql.exec("create table store__t (a)");
      sql.exec("insert into corpus__slice_a__t values (1, x'00ff'), (2, null)");
      const held = holding(state);
      assert.deepEqual(held, { corpus__slice_a__t: ['{"a":1,"b":[0,255]}', '{"a":2,"b":null}'] });
      const table = { scope: "corpus", owner: "@civicsmith/slice-a", table: "t", exportClass: "exported", step: 1 };
      const rows = { "corpus/slice-a/t": held.corpus__slice_a__t ?? [] };
      const taken = { tables: [{ ...table, derivedFrom: [] }], rows: {}, markers: {}, floors: [], held: rows };
      sql.exec("delete from corpus__slice_a__t");
      sql.exec("insert into corpus__slice_a__t values (2, null), (1, x'00ff')");
      assert.deepEqual(differing(state, taken), []);
      sql.exec("update corpus__slice_a__t set b = x'00fe' where a = 1");
      assert.deepEqual(differing(state, taken), ["corpus/slice-a/t"]);
      const next = (after: string | null) => (after === "b" ? null : after === null ? "a" : "b");
      assert.equal(rebuilt({ owner: "a", rebuild: next }), 3);
      assert.throws(() => rebuilt({ owner: "a", rebuild: () => "a" }), /does not end/);
    },
    "a wasm file imported is the compiled module": () => {
      const { exports } = new WebAssembly.Instance(answer);
      assert.equal((exports.answer as () => number)(), 42);
    },
    "a data file imported is its bytes": () => {
      assert.deepEqual([...new Uint8Array(bytes)], [0, 255, 10, 13]);
    },
    "an object's alarm can be set, and fires the alarm handler given": async (state) => {
      const fired = new Promise<void>((resolve) => alarmed.set(state, resolve));
      await state.storage.setAlarm(Date.now() + 10);
      assert.equal(typeof (await state.storage.getAlarm()), "number");
      await fired;
      assert.equal(await state.storage.getAlarm(), null);
    },
  },
  async (state) => {
    alarmed.get(state)?.();
  },
);
