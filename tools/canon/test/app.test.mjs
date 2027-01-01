import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { openLocal } from "../src/d1-node.js";
import { handle } from "../src/app.js";
import { owing } from "./owes.mjs";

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
  const f = await call(e, "POST", "/api/fold", { body: owing({ reason: "r", ops: [{ op: "add", ref: "a", kind: "group", title: "Foundation" }] }) });
  const key = f.data.keys.a;
  await call(e, "POST", "/api/fold", { body: owing({ reason: "g", ops: [{ op: "add", kind: "property", parent: key, title: "tier" }] }) });
  const g = await call(e, "POST", "/api/fold", { body: owing({ reason: "guard", ops: [{ op: "prop", key, name: "guarded", value: "bob", note: "Bob guards it" }] }) });
  assert.ok(g.data.pending);
  assert.equal((await call(e, "POST", "/api/approve", { body: { id: g.data.pending } })).status, 400);
  assert.equal((await call(e, "POST", "/api/approve", { token: "b", body: { id: g.data.pending } })).data.authority, "bob");
});

test("a builder reads and asks but cannot fold", async () => {
  const e = env();
  const f = await call(e, "POST", "/api/fold", { body: owing({ reason: "r", ops: [{ op: "add", ref: "a", kind: "group", title: "The work" }] }) });
  const b = await call(e, "POST", "/api/fold", { role: "builder", body: owing({ reason: "r", ops: [{ op: "add", kind: "group", title: "Other" }] }) });
  assert.equal(b.status, 400);
  assert.ok((await call(e, "POST", "/api/ask", { role: "builder", body: { key: f.data.keys.a, text: "Is this right?" } })).data.asked);
  assert.equal((await call(e, "GET", "/api/show?key=" + f.data.keys.a, { role: "builder" })).data[0].open_questions, 1);
});

test("notices over the API: raised by a fold, listed with counts and diffs, taken, and closed", async () => {
  const e = env();
  const f = await call(e, "POST", "/api/fold", { body: owing({ reason: "r", ops: [
    { op: "add", ref: "g", kind: "group", title: "The work" },
    { op: "add", ref: "r", parent: "@g", kind: "requirement", title: "Editions are signed" },
    { op: "add", ref: "p", kind: "package", title: "`domain/publication` — publishing" },
    { op: "link", src: "@p", rel: "implements", dst: "@g" }] }) });
  const k = f.data.keys;
  assert.deepEqual((await call(e, "GET", "/api/packages")).data.map((p) => p.key), [k.p]);
  await call(e, "POST", "/api/citations", { body: { citations: [{ key: k.r, path: "packages/domain/publication/a.ts", line: 1, package: k.p }] } });
  await call(e, "POST", "/api/fold", { body: owing({ reason: "reword", ops: [{ op: "edit", key: k.r, body: "Each edition is signed." }], owes: { [k.r]: [{ package: k.p, asks: "Sign each." }] } }) });
  assert.deepEqual((await call(e, "GET", "/api/notices", { role: "builder" })).data.map((r) => [r.package, r.notices]), [[k.p, 1]]);
  const [n] = (await call(e, "GET", "/api/notices?package=" + k.p, { role: "builder" })).data;
  assert.equal(n.diff.after.body, "Each edition is signed.");
  assert.equal((await call(e, "POST", "/api/notice", { role: "builder", body: { package: k.p, subject: "sign", kind: "flaw", detail: "unsigned accepted" } })).status, 200);
  const taken = (await call(e, "POST", "/api/notices/take", { role: "builder", body: { package: k.p } })).data;
  assert.equal(taken.length, 2);
  assert.equal((await call(e, "POST", "/api/notices/done", { role: "builder", body: { ids: taken.map((t) => t.id), by: "#7" } })).data.done, 2);
  assert.equal((await call(e, "GET", "/api/stamp")).data.notices, 0);
});

test("the viewer page is never cached and carries its version, which the stamp reports", async () => {
  const e = env();
  const page = (html) => handle(new Request("http://x/"), e, html);
  const res = await page("<script>const V = \"__VIEWER_VERSION__\";</script>");
  assert.equal(res.headers.get("cache-control"), "no-cache");
  const v = /const V = "([^"]+)"/.exec(await res.text())[1];
  assert.notEqual(v, "__VIEWER_VERSION__");
  const stamp = await (await handle(new Request("http://x/api/stamp", { headers: { authorization: "Bearer s", "x-canon-role": "architect", "x-canon-by": "t" } }), e, "<script>const V = \"__VIEWER_VERSION__\";</script>")).json();
  assert.equal(stamp.viewer, v);
  const other = await (await handle(new Request("http://x/api/stamp", { headers: { authorization: "Bearer s", "x-canon-role": "architect", "x-canon-by": "t" } }), e, "<p>another page</p>")).json();
  assert.notEqual(other.viewer, v);
});
