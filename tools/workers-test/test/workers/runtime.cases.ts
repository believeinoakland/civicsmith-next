// Cases that show the runtime is the Workers runtime with Durable Object SQLite, and that cases are kept apart.

import assert from "node:assert/strict";
import { casesObject } from "../../cases.ts";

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
    "a case is given a file store that keeps what is put in it": async (_state, env) => {
      assert.equal(await env.BUCKET.head("a"), null);
      await env.BUCKET.put("a", "one");
      assert.equal(await (await env.BUCKET.get("a"))?.text(), "one");
    },
    "the runtime is workerd": () => {
      assert.equal(navigator.userAgent, "Cloudflare-Workers");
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
