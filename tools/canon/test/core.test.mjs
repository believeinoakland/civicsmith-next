import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { openLocal } from "../src/d1-node.js";
import * as core from "../src/core.js";

const schema = fileURLToPath(new URL("../schema.sql", import.meta.url));
const arch = { by: "test-session", role: "architect" };
const fresh = () => openLocal(":memory:", schema);

async function seed(db) {
  const r = await core.fold(db, {
    reason: "seed",
    ops: [
      { op: "add", ref: "f", kind: "group", title: "Foundation", why: "Why Civicsmith is as it is" },
      { op: "add", ref: "p", parent: "@f", kind: "principle", title: "The machine looks, the member concludes" },
      { op: "add", ref: "c", kind: "group", title: "Common ground" },
      { op: "add", ref: "g", parent: "@c", kind: "rule", title: "A grade is earned, never set", why: "Strength is derived" },
      { op: "add", ref: "w", kind: "group", title: "The work" },
      { op: "add", ref: "pub", parent: "@w", kind: "group", title: "Publication and import", body: "Preamble: how a case is published." },
      { op: "add", ref: "sign", parent: "@pub", kind: "requirement", title: "The publisher signs the edition", why: "A signature commits the case" },
      { op: "add", ref: "tier", kind: "property", parent: "@f", title: "tier", why: "Which tier implements an entry" },
      { op: "link", src: "@g", rel: "applies_to", dst: "@w" },
      { op: "link", src: "@sign", rel: "serves", dst: "@p" },
      { op: "prop", key: "@pub", name: "tier", value: "slice" },
    ],
  }, arch);
  return r.keys;
}

test("keys are six characters and refs resolve within a fold", async () => {
  const db = fresh();
  const k = await seed(db);
  for (const key of Object.values(k)) assert.match(key, /^[0-9a-hjkmnp-tv-z]{6}$/);
  const top = await core.children(db, null);
  assert.deepEqual(top.map((e) => e.title), ["Common ground", "Foundation", "The work"]);
});

test("show carries path, preamble, inherited properties, overlays and reasons", async () => {
  const db = fresh();
  const k = await seed(db);
  const s = await core.show(db, k.sign);
  assert.deepEqual(s.path.map((x) => x.title), ["The work", "Publication and import"]);
  assert.equal(s.preamble.body, "Preamble: how a case is published.");
  assert.deepEqual(s.properties.tier, { value: "slice", from: k.pub });
  assert.deepEqual(s.overlays.map((o) => o.title), ["A grade is earned, never set"]);
  const y = await core.why(db, k.sign);
  assert.equal(y[0].title, "The machine looks, the member concludes");
});

test("find searches titles, reasons and bodies", async () => {
  const db = fresh();
  await seed(db);
  const r = await core.find(db, "signs edition");
  assert.equal(r[0].title, "The publisher signs the edition");
  assert.equal(r[0].path, "The work › Publication and import");
});

test("a near-duplicate is refused until named as distinct", async () => {
  const db = fresh();
  const k = await seed(db);
  const add = { op: "add", parent: k.pub, kind: "requirement", title: "The publisher signs each edition" };
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ ...add, title: "The publisher signs the edition" }] }, arch), /closely matches/);
  const ok = await core.fold(db, { reason: "x", distinct_from: [k.sign], ops: [{ ...add, title: "The publisher signs the edition again" }] }, arch);
  assert.ok(ok.applied);
});

test("structural refusals: unknown kind, undefined property, retire with children; a cited entry may be retired (§6 item 134)", async () => {
  const db = fresh();
  const k = await seed(db);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "add", kind: "nonsense", title: "x" }] }, arch), /unknown kind/);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "prop", key: k.sign, name: "colour", value: "red" }] }, arch), /not defined/);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "retire", key: k.pub }] }, arch), /still has current entries/);
  await core.syncCitations(db, [{ key: k.sign, path: "packages/publication/sign.js", line: 3 }]);
  assert.ok((await core.fold(db, { reason: "x", ops: [{ op: "retire", key: k.sign }] }, arch)).applied);
  await assert.rejects(core.fold(db, { ops: [{ op: "retire", key: k.g }] }, arch), /needs a reason/);
});

test("builders do not fold, and no session can claim Bob's authority", async () => {
  const db = fresh();
  await seed(db);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "add", kind: "group", title: "Elsewhere" }] }, { by: "b", role: "builder" }), /does not change the canon/);
  await assert.rejects(core.fold(db, { reason: "x", authority: "bob", ops: [{ op: "add", kind: "group", title: "Elsewhere" }] }, arch), /Bob's authority/);
});

test("a guarded branch holds a change for Bob's approval, which applies it with his authority", async () => {
  const db = fresh();
  const k = await seed(db);
  const g = await core.fold(db, { reason: "guard the foundation", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob guards it" }] }, arch);
  assert.ok(g.pending);
  await core.approve(db, g.pending);
  const r = await core.fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "DEC-24", note: "the ruling" }] }, arch);
  assert.ok(r.pending);
  assert.equal((await core.getEntry(db, k.p)).why, "");
  assert.equal((await core.pending(db)).length, 1);
  await core.approve(db, r.pending);
  assert.equal((await core.getEntry(db, k.p)).why, "DEC-24");
  const h = await core.history(db, k.p);
  assert.equal(h.at(-1).authority, "bob");
});

test("back-out restores the earlier state and records both changes", async () => {
  const db = fresh();
  const k = await seed(db);
  const e = await core.fold(db, { reason: "edit", ops: [{ op: "edit", key: k.sign, title: "The owner signs the edition" }, { op: "link", src: k.sign, rel: "see", dst: k.g }] }, arch);
  const b = await core.backOut(db, { change: e.applied, reason: "mistake" }, arch);
  assert.ok(b.applied);
  const s = await core.show(db, k.sign);
  assert.equal(s.title, "The publisher signs the edition");
  assert.equal(s.links.filter((l) => l.rel === "see").length, 0);
  const add = await core.fold(db, { reason: "new", ops: [{ op: "add", parent: k.pub, kind: "rule", title: "Editions are numbered" }] }, arch);
  await core.backOut(db, { change: add.applied, reason: "not wanted" }, arch);
  assert.equal((await core.getEntry(db, add.added[0].key)).status, "retired");
  assert.equal((await core.find(db, "numbered")).length, 0);
});

test("back-out is refused while a later change touches the same entries", async () => {
  const db = fresh();
  const k = await seed(db);
  const a = await core.fold(db, { reason: "a", ops: [{ op: "edit", key: k.g, why: "one" }] }, arch);
  await core.fold(db, { reason: "b", ops: [{ op: "edit", key: k.g, why: "two" }] }, arch);
  await assert.rejects(core.backOut(db, { change: a.applied, reason: "x" }, arch), /later changes/);
});

test("questions are asked by anyone and answered by architecture", async () => {
  const db = fresh();
  const k = await seed(db);
  const q = await core.ask(db, { key: k.sign, kind: "challenge", text: "Who signs when the owner is away?" }, { by: "bob", role: "bob" });
  assert.equal((await core.questions(db)).length, 1);
  await assert.rejects(core.answer(db, { id: q.asked, answer: "x" }, { by: "b", role: "builder" }), /architecture/);
  await core.answer(db, { id: q.asked, answer: "Any owner of the project.", folded: true }, arch);
  assert.equal((await core.questions(db)).length, 0);
});

test("a move cannot put an entry under itself", async () => {
  const db = fresh();
  const k = await seed(db);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "move", key: k.w, parent: k.sign }] }, arch), /under itself/);
});

test("approving twice, as a double click does, reports the first approval and applies nothing again", async () => {
  const db = fresh();
  const k = await seed(db);
  const g = await core.fold(db, { reason: "guard", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob guards it" }] }, arch);
  await core.approve(db, g.pending);
  const r = await core.fold(db, { reason: "add under the guard", ops: [{ op: "add", parent: k.f, kind: "rule", title: "A rule under the foundation" }] }, arch);
  const [a, b] = await Promise.all([core.approve(db, r.pending), core.approve(db, r.pending)]);
  assert.equal(a.applied, r.pending);
  assert.equal(b.applied, r.pending);
  assert.ok(a.already || b.already);
  assert.equal((await core.find(db, "rule under the foundation")).length, 1);
  assert.equal((await core.approve(db, r.pending)).already, true);
});

test("a change waiting for Bob gives each change to an existing entry its own reason, and its session can withdraw it", async () => {
  const db = fresh();
  const k = await seed(db);
  const g = await core.fold(db, { reason: "guard", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob's branch" }] }, arch);
  await core.approve(db, g.pending);
  await assert.rejects(core.fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "x" }] }, arch), /give op 1 \(edit\) a "note"/);
  const r = await core.fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "x", note: "the source says so" }] }, arch);
  assert.ok(r.pending);
  assert.equal((await core.withdraw(db, { id: r.pending, reason: "replaced" }, arch)).withdrawn, r.pending);
  assert.equal((await core.pending(db)).length, 0);
  await assert.rejects(core.withdraw(db, { id: r.pending, reason: "again" }, arch), /no pending change/);
  await assert.rejects(core.withdraw(db, { id: "cx", reason: "r" }, { by: "b", role: "builder" }), /does not change the canon/);
});

test("an answered question is marked applied, naming the change", async () => {
  const db = fresh();
  const k = await seed(db);
  const q = await core.ask(db, { key: k.p, kind: "challenge", text: "which side?" }, arch);
  await assert.rejects(core.applied(db, { id: q.asked, change: "c1" }, arch), /no answered question/);
  await core.answer(db, { id: q.asked, answer: "As recommended." }, { by: "bob", role: "bob" });
  await core.applied(db, { id: q.asked, change: "c1" }, arch);
  const [f] = await core.questions(db, "folded");
  assert.match(f.answer, /As recommended\.\n\n\(Applied by .*, change c1\.\)/);
});

test("a source row recorded in error is removed, and the record keeps it", async () => {
  const db = fresh();
  const k = await seed(db);
  await core.fold(db, { reason: "src", ops: [{ op: "source", key: k.p, document: "a.md", locator: "§1" }] }, arch);
  await assert.rejects(core.fold(db, { reason: "x", ops: [{ op: "unsource", key: k.p, document: "a.md", locator: "§2" }] }, arch), /has no source a\.md §2/);
  await core.fold(db, { reason: "wrong row", ops: [{ op: "unsource", key: k.p, document: "a.md", locator: "§1" }] }, arch);
  assert.equal((await core.sources(db, k.p)).length, 0);
  const h = await core.history(db, k.p);
  assert.equal(h.at(-1).op, "unsource");
  assert.match(h.at(-1).before, /a\.md/);
});

test("from: the entries recorded as coming from an old id, matched on every word (§6 item 185)", async () => {
  const db = fresh();
  const k = await seed(db);
  await core.fold(db, { reason: "s", ops: [
    { op: "source", key: k.sign, document: "civicsmith-copy:build/requirements/strength.md", locator: "R40 (projectBarSet)" },
    { op: "source", key: k.pub, document: "civicsmith-copy:build/requirements/inquiry.md", locator: "R40" }] }, arch);
  assert.deepEqual((await core.fromOld(db, "strength.md R40")).map((r) => r.key), [k.sign]);
  assert.equal((await core.fromOld(db, "R40")).length, 2);
  assert.equal((await core.fromOld(db, "R4_")).length, 0); // wildcards in the text are taken literally
  await assert.rejects(core.fromOld(db, "  "), /give an old id/);
});
