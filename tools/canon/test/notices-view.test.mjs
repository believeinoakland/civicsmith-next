// Notices in the viewer: grouped counts, one group's notices a page at a time, the package filter, and the
// migration that adds and backfills each notice's sender (migrations/0003-notice-sender.sql).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { D1Node, openLocal } from "../src/d1-node.js";
import { handle } from "../src/app.js";
import { owing } from "./owes.mjs";

const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const schema = file("../schema.sql");
const env = () => ({ DB: openLocal(":memory:", schema), SESSION_TOKEN: "s", BOB_TOKEN: "b" });
const call = async (e, method, path, { role = "architect", body, by = "t" } = {}) => {
  const res = await handle(new Request("http://x" + path, { method, headers: { authorization: "Bearer s", "x-canon-role": role, "x-canon-by": by }, body: body && JSON.stringify(body) }), e);
  const data = await res.json();
  if (res.status !== 200) throw new Error(JSON.stringify(data));
  return data;
};

// Two packages with code; a requirement change raises one notice on each, then a flaw and a contract change.
async function seeded() {
  const e = env();
  const k = (await call(e, "POST", "/api/fold", { body: owing({ reason: "r", ops: [
    { op: "add", ref: "g", kind: "group", title: "The work" },
    { op: "add", parent: "@g", kind: "property", title: "tier" },
    { op: "add", ref: "r", parent: "@g", kind: "requirement", title: "Editions are signed" },
    { op: "add", ref: "a", kind: "package", title: "`kernel/ops` — operations" },
    { op: "add", ref: "b", kind: "package", title: "`kernel/record` — the record" },
    { op: "prop", key: "@a", name: "tier", value: "1" },
    { op: "prop", key: "@b", name: "tier", value: "2" },
    { op: "link", src: "@a", rel: "implements", dst: "@g" },
    { op: "link", src: "@b", rel: "implements", dst: "@g" }] }), by: "arch-1" })).keys;
  await call(e, "POST", "/api/citations", { body: { citations: [
    { key: k.r, path: "packages/kernel/ops/a.ts", line: 1, package: k.a },
    { key: k.r, path: "packages/kernel/record/a.ts", line: 1, package: k.b }] } });
  const change = (await call(e, "POST", "/api/fold", { body: { reason: "reword", ops: [{ op: "edit", key: k.r, body: "Each edition is signed." }],
    owes: { [k.r]: [{ package: k.a, asks: "Sign each." }, { package: k.b, asks: "Show each signature." }] } }, by: "arch-1" })).applied;
  await call(e, "POST", "/api/notice", { role: "builder", body: { package: k.a, subject: "signEdition", kind: "flaw", detail: "unsigned accepted" } });
  await call(e, "POST", "/api/notice", { role: "builder", body: { package: k.a, subject: "CallContext", kind: "contract", detail: "before: a\nafter: b", packages: [k.b] } });
  return { e, k, change };
}

test("notice groups: one count per group, by each field, in a useful order, with names", async () => {
  const { e, k, change } = await seeded();
  const g = async (by, extra = "") => (await call(e, "GET", `/api/notices/groups?by=${by}${extra}`)).groups.map((x) => [x.value, x.count]);
  assert.deepEqual(await g("state"), [["open", 4]]);
  assert.deepEqual(await g("kind"), [["requirement", 2], ["contract", 1], ["flaw", 1]]);
  assert.deepEqual(await g("receiver"), [[k.a, 2], [k.b, 2]]);
  const day = new Date().toISOString().slice(0, 10);
  assert.deepEqual(await g("created"), [[day, 4]]);
  const senders = (await call(e, "GET", "/api/notices/groups?by=sender")).groups;
  assert.deepEqual(senders.map((x) => [x.value, x.count]).sort(), [[change, 2], [k.a, 2]].sort());
  const c = senders.find((x) => x.value === change);
  assert.equal(c.party, "change"); assert.equal(c.by, "arch-1"); assert.equal(c.reason, "reword");
  const p = (await call(e, "GET", "/api/notices/groups?by=receiver")).groups[0];
  assert.equal(p.label, "`kernel/ops` — operations"); assert.equal(p.tier, "1");
  const all = await call(e, "GET", "/api/notices/groups?by=kind");
  assert.equal(all.total, 4);
  // kernel/ops: its requirement, its flaw (sent and received, once), the contract notice it sent; kernel/record: two received
  assert.deepEqual(all.packages.map((x) => [x.key, x.tier, x.count]), [[k.a, "1", 3], [k.b, "2", 2]]);
  // the counts follow a state filter, and not the package choice
  await call(e, "POST", "/api/notices/take", { role: "builder", body: { package: k.b } });
  assert.deepEqual((await call(e, "GET", `/api/notices/groups?by=kind&state=open&involving=${k.b}`)).packages.map((x) => [x.key, x.count]), [[k.a, 2]]);
  assert.deepEqual((await call(e, "GET", `/api/notices/groups?by=kind&involving=${k.b}`)).packages.map((x) => [x.key, x.count]), [[k.a, 3], [k.b, 2]]);
  await assert.rejects(call(e, "GET", "/api/notices/groups?by=colour"), /group notices by/);
});

test("notice groups and pages honour the filters: a group's own, and a package as sender or receiver", async () => {
  const { e, k } = await seeded();
  // kernel/record: receives the requirement and the contract notice, sends nothing
  assert.deepEqual((await call(e, "GET", `/api/notices/groups?by=kind&involving=${k.b}`)).groups.map((x) => [x.value, x.count]), [["requirement", 1], ["contract", 1]]);
  // kernel/ops: receives the requirement and its flaw, sends the flaw and the contract notice
  assert.equal((await call(e, "GET", `/api/notices/groups?by=state&involving=${k.a}`)).total, 3);
  const page = await call(e, "GET", `/api/notices?limit=10&kind=contract&involving=${k.a}`);
  assert.equal(page.notices.length, 1);
  const [n] = page.notices;
  assert.equal(n.receiver.title, "`kernel/record` — the record");
  assert.equal(n.from.key, k.a); assert.equal(n.from.party, "package");
  assert.equal((await call(e, "GET", `/api/notices?limit=10&package=${k.b}&kind=requirement`)).notices[0].diff.after.body, "Each edition is signed.");
  assert.equal((await call(e, "GET", `/api/notices?limit=10&sender=`)).notices.length, 0);
  assert.equal((await call(e, "GET", `/api/notices?limit=10&state=done`)).notices.length, 0);
  // without a limit, the command's reads are as before
  assert.deepEqual((await call(e, "GET", "/api/notices")).map((r) => [r.package, r.notices]), [[k.a, 2], [k.b, 2]]);
  assert.equal((await call(e, "GET", "/api/notices?package=" + k.b)).length, 2);
});

test("a group's notices come newest first, a page at a time, with a cursor to the next", async () => {
  const { e } = await seeded();
  // same-moment notices are ordered by id, so make the times distinct and known
  e.DB.db.exec("UPDATE notice SET at = '2026-12-0' || (rowid) || 'T10:00:00.000Z'");
  const ids = e.DB.db.prepare("SELECT id FROM notice ORDER BY at DESC").all().map((r) => r.id);
  const seen = [];
  let cursor = null, pages = 0;
  do {
    const p = await call(e, "GET", "/api/notices?limit=3" + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
    seen.push(...p.notices.map((n) => n.id)); cursor = p.next; pages++;
  } while (cursor);
  assert.deepEqual(seen, ids);
  assert.equal(pages, 2);
  const days = (await call(e, "GET", "/api/notices/groups?by=created")).groups.map((g) => g.value);
  assert.deepEqual(days, [...days].sort().reverse());
  assert.equal((await call(e, "GET", `/api/notices?limit=10&day=${days[0]}`)).notices.length, 1);
  assert.equal((await call(e, "GET", "/api/notices?limit=-5")).notices.length, 1); // a limit is at least one
});

test("a group's notices come oldest first when asked, paged the other way", async () => {
  const { e } = await seeded();
  e.DB.db.exec("UPDATE notice SET at = '2026-12-0' || (rowid) || 'T10:00:00.000Z'");
  const ids = e.DB.db.prepare("SELECT id FROM notice ORDER BY at ASC").all().map((r) => r.id);
  const seen = [];
  let cursor = null;
  do {
    const p = await call(e, "GET", "/api/notices?limit=3&order=oldest" + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
    seen.push(...p.notices.map((n) => n.id)); cursor = p.next;
  } while (cursor);
  assert.deepEqual(seen, ids);
});

test("new notices record their sender: the change for a requirement, the package for a flaw or a contract", async () => {
  const { e, k, change } = await seeded();
  const rows = e.DB.db.prepare("SELECT kind, package, sender FROM notice").all().map((r) => [r.kind, r.package, r.sender].join(" ")).sort();
  assert.deepEqual(rows, [["contract", k.b, k.a], ["flaw", k.a, k.a], ["requirement", k.a, change], ["requirement", k.b, change]].map((r) => r.join(" ")).sort());
});

test("migration 0003 adds the sender to an existing database and backfills what the rows show", async () => {
  const old = readFileSync(schema, "utf8").replace(/,\n\s*sender\s+TEXT[^\n]*\n[^\n]*\n/, "\n").replace(/CREATE INDEX IF NOT EXISTS notice_(at|sender)[^\n]*\n/g, "");
  assert.doesNotMatch(old, /sender/);
  const db = new D1Node(":memory:");
  db.db.exec(old);
  db.db.exec(`INSERT INTO entry (key, kind, title) VALUES ('pkgaaa', 'package', '\`kernel/ops\` — operations'), ('pkgbbb', 'package', '\`kernel/record\` — the record');
    INSERT INTO change (id, at, by, role, authority, reason, state, ops) VALUES ('c1', '2026-12-01', 'arch', 'architect', 'delegated', 'r', 'applied', '{}');
    INSERT INTO notice (id, package, kind, subject, since, sources, detail, state, at) VALUES
      ('n1', 'pkgbbb', 'requirement', 'rrrrrr', 'c1', '["c1"]', '', 'open', '2026-12-01'),
      ('n2', 'pkgbbb', 'requirement', 'ssssss', 'c-gone', '["c-gone"]', '', 'open', '2026-12-01'),
      ('n3', 'pkgaaa', 'flaw', 'sign', 'report by b 2026', '[]', 'unsigned', 'taken', '2026-12-02'),
      ('n4', 'pkgbbb', 'contract', 'CallContext', 'report by b 2026', '[]', 'In the contract of pkgaaa:' || char(10) || 'before', 'open', '2026-12-03'),
      ('n5', 'pkgbbb', 'contract', 'kernel/ops.call', 'merge abc', '[]', 'In the contract of \`kernel/ops\` — operations, changed by merge abc.', 'done', '2026-12-04'),
      ('n6', 'pkgbbb', 'contract', 'x', 'merge abc', '[]', 'In the contract of somebody else, changed.', 'open', '2026-12-05');`);
  db.db.exec(readFileSync(file("../migrations/0003-notice-sender.sql"), "utf8"));
  const got = Object.fromEntries(db.db.prepare("SELECT id, sender FROM notice").all().map((r) => [r.id, r.sender]));
  assert.deepEqual(got, { n1: "c1", n2: null, n3: "pkgaaa", n4: "pkgaaa", n5: "pkgaaa", n6: null });
  const groups = (await handle(new Request("http://x/api/notices/groups?by=sender", { headers: { authorization: "Bearer s" } }), { DB: db, SESSION_TOKEN: "s" }).then((r) => r.json())).groups;
  assert.deepEqual(groups.find((g) => g.value === "").label, "unknown");
  assert.equal(groups.find((g) => g.value === "").count, 2);
});
