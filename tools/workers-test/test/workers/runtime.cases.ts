// Cases that show the runtime is the Workers runtime with Durable Object SQLite, and that cases are kept apart.

import assert from "node:assert/strict";
import { casesObject } from "../../cases.ts";
// A module exporting `add`, the sum of two i32s.
import add from "./add.wasm";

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
    "the runtime is workerd": () => {
      assert.equal(navigator.userAgent, "Cloudflare-Workers");
    },
    "a wasm file arrives as the module the platform compiled": () => {
      assert.ok(add instanceof WebAssembly.Module);
      const { exports } = new WebAssembly.Instance(add);
      assert.equal((exports.add as (a: number, b: number) => number)(2, 3), 5);
    },
    "a case is given a file store": async (_state, env) => {
      await env.FILES.put("runtime/a", "held");
      assert.equal(await (await env.FILES.get("runtime/a"))?.text(), "held");
      assert.equal(await env.FILES.get("runtime/b"), null);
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
