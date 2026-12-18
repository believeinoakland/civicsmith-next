import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { openLocal } from "../src/d1-node.js";
import { handle } from "../src/app.js";

const schema = fileURLToPath(new URL("../schema.sql", import.meta.url));
const env = () => ({ DB: openLocal(":memory:", schema), SESSION_TOKEN: "s", BOB_TOKEN: "b" });
const call = async (e, method, path, { token = "s", role = "architect", body } = {}) => {
  const res = await handle(new Request("http://x" + path, { method, headers: { authorization: "Bearer " + token, "x-canon-role": role, "x-canon-by": "t" }, body: body && JSON.stringify(body) }), e, "<html>viewer</html>");
  return { status: res.status, data: res.headers.get("content-type").includes("json") ? await res.json() : await res.text() };
};

test("the viewer page is served; the API needs a key", async () => {
  const e = env();
  assert.equal((await call(e, "GET", "/")).data, "<html>viewer</html>");
  assert.equal((await call(e, "GET", "/api/tree", { token: "wrong" })).status, 401);
  assert.deepEqual((await call(e, "GET", "/api/whoami", { token: "b" })).data, { role: "bob", by: "bob" });
});

test("a session cannot claim Bob's role, and only Bob approves", async () => {
  const e = env();
  assert.equal((await call(e, "GET", "/api/tree", { role: "bob" })).status, 401);
  const f = await call(e, "POST", "/api/fold", { body: { reason: "r", ops: [{ op: "add", ref: "a", kind: "group", title: "Foundation" }] } });
  const key = f.data.keys.a;
  await call(e, "POST", "/api/fold", { body: { reason: "g", ops: [{ op: "add", kind: "property", parent: key, title: "tier" }] } });
  const g = await call(e, "POST", "/api/fold", { body: { reason: "guard", ops: [{ op: "prop", key, name: "guarded", value: "bob", note: "Bob guards it" }] } });
  assert.ok(g.data.pending);
  assert.equal((await call(e, "POST", "/api/approve", { body: { id: g.data.pending } })).status, 400);
  assert.equal((await call(e, "POST", "/api/approve", { token: "b", body: { id: g.data.pending } })).data.authority, "bob");
});

test("a builder reads and asks but cannot fold", async () => {
  const e = env();
  const f = await call(e, "POST", "/api/fold", { body: { reason: "r", ops: [{ op: "add", ref: "a", kind: "group", title: "The work" }] } });
  const b = await call(e, "POST", "/api/fold", { role: "builder", body: { reason: "r", ops: [{ op: "add", kind: "group", title: "Other" }] } });
  assert.equal(b.status, 400);
  assert.ok((await call(e, "POST", "/api/ask", { role: "builder", body: { key: f.data.keys.a, text: "Is this right?" } })).data.asked);
  assert.equal((await call(e, "GET", "/api/show?key=" + f.data.keys.a, { role: "builder" })).data[0].open_questions, 1);
});
