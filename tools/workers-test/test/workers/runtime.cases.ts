// Cases that show the runtime is the Workers runtime with Durable Object SQLite, and that cases are kept apart.

import assert from "node:assert/strict";
import { casesObject } from "../../cases.ts";

export const Cases = casesObject({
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
});
