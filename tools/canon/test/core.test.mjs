import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { openLocal } from "../src/d1-node.js";
import * as core from "../src/core.js";
import { owing } from "./owes.mjs";

const schema = fileURLToPath(new URL("../schema.sql", import.meta.url));
const arch = { by: "test-session", role: "architect" };
const fold = (db, req, who) => core.fold(db, owing(req), who);
const fresh = () => openLocal(":memory:", schema);

async function seed(db) {
  const r = await fold(db, {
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
  await assert.rejects(fold(db, { reason: "x", ops: [{ ...add, title: "The publisher signs the edition" }] }, arch), /closely matches/);
  const ok = await fold(db, { reason: "x", distinct_from: [k.sign], ops: [{ ...add, title: "The publisher signs the edition again" }] }, arch);
  assert.ok(ok.applied);
});

test("structural refusals: unknown kind, undefined property, retire with children; a cited entry may be retired (§6 item 134)", async () => {
  const db = fresh();
  const k = await seed(db);
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "add", kind: "nonsense", title: "x" }] }, arch), /unknown kind/);
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "prop", key: k.sign, name: "colour", value: "red" }] }, arch), /not defined/);
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "retire", key: k.pub }] }, arch), /still has current entries/);
  await core.syncCitations(db, [{ key: k.sign, path: "packages/publication/sign.js", line: 3 }]);
  assert.ok((await fold(db, { reason: "x", ops: [{ op: "retire", key: k.sign }] }, arch)).applied);
  await assert.rejects(fold(db, { ops: [{ op: "retire", key: k.g }] }, arch), /needs a reason/);
});

test("builders do not fold, and no session can claim Bob's authority", async () => {
  const db = fresh();
  await seed(db);
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "add", kind: "group", title: "Elsewhere" }] }, { by: "b", role: "builder" }), /does not change the canon/);
  await assert.rejects(fold(db, { reason: "x", authority: "bob", ops: [{ op: "add", kind: "group", title: "Elsewhere" }] }, arch), /Bob's authority/);
});

test("a guarded branch holds a change for Bob's approval, which applies it with his authority", async () => {
  const db = fresh();
  const k = await seed(db);
  const g = await fold(db, { reason: "guard the foundation", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob guards it" }] }, arch);
  assert.ok(g.pending);
  await core.approve(db, g.pending);
  const r = await fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "DEC-24", note: "the ruling" }] }, arch);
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
  const e = await fold(db, { reason: "edit", ops: [{ op: "edit", key: k.sign, title: "The owner signs the edition" }, { op: "link", src: k.sign, rel: "see", dst: k.g }] }, arch);
  const b = await core.backOut(db, { change: e.applied, reason: "mistake" }, arch);
  assert.ok(b.applied);
  const s = await core.show(db, k.sign);
  assert.equal(s.title, "The publisher signs the edition");
  assert.equal(s.links.filter((l) => l.rel === "see").length, 0);
  const add = await fold(db, { reason: "new", ops: [{ op: "add", parent: k.pub, kind: "rule", title: "Editions are numbered" }] }, arch);
  await core.backOut(db, { change: add.applied, reason: "not wanted" }, arch);
  assert.equal((await core.getEntry(db, add.added[0].key)).status, "retired");
  assert.equal((await core.find(db, "numbered")).length, 0);
});

test("back-out is refused while a later change touches the same entries", async () => {
  const db = fresh();
  const k = await seed(db);
  const a = await fold(db, { reason: "a", ops: [{ op: "edit", key: k.g, why: "one" }] }, arch);
  await fold(db, { reason: "b", ops: [{ op: "edit", key: k.g, why: "two" }] }, arch);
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
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "move", key: k.w, parent: k.sign }] }, arch), /under itself/);
});

test("approving twice, as a double click does, reports the first approval and applies nothing again", async () => {
  const db = fresh();
  const k = await seed(db);
  const g = await fold(db, { reason: "guard", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob guards it" }] }, arch);
  await core.approve(db, g.pending);
  const r = await fold(db, { reason: "add under the guard", ops: [{ op: "add", parent: k.f, kind: "rule", title: "A rule under the foundation" }] }, arch);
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
  const g = await fold(db, { reason: "guard", ops: [{ op: "prop", key: k.f, name: "guarded", value: "bob", note: "Bob's branch" }] }, arch);
  await core.approve(db, g.pending);
  await assert.rejects(fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "x" }] }, arch), /give op 1 \(edit\) a "note"/);
  const r = await fold(db, { reason: "reword", ops: [{ op: "edit", key: k.p, why: "x", note: "the source says so" }] }, arch);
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
  await fold(db, { reason: "src", ops: [{ op: "source", key: k.p, document: "a.md", locator: "§1" }] }, arch);
  await assert.rejects(fold(db, { reason: "x", ops: [{ op: "unsource", key: k.p, document: "a.md", locator: "§2" }] }, arch), /has no source a\.md §2/);
  await fold(db, { reason: "wrong row", ops: [{ op: "unsource", key: k.p, document: "a.md", locator: "§1" }] }, arch);
  assert.equal((await core.sources(db, k.p)).length, 0);
  const h = await core.history(db, k.p);
  assert.equal(h.at(-1).op, "unsource");
  assert.match(h.at(-1).before, /a\.md/);
});

test("from: the entries recorded as coming from an old id, matched on every word (§6 item 185)", async () => {
  const db = fresh();
  const k = await seed(db);
  await fold(db, { reason: "s", ops: [
    { op: "source", key: k.sign, document: "civicsmith-copy:build/requirements/strength.md", locator: "R40 (projectBarSet)" },
    { op: "source", key: k.pub, document: "civicsmith-copy:build/requirements/inquiry.md", locator: "R40" }] }, arch);
  assert.deepEqual((await core.fromOld(db, "strength.md R40")).map((r) => r.key), [k.sign]);
  assert.equal((await core.fromOld(db, "R40")).length, 2);
  assert.equal((await core.fromOld(db, "R4_")).length, 0); // wildcards in the text are taken literally
  await assert.rejects(core.fromOld(db, "  "), /give an old id/);
});

// ---------- update notices (docs/engineering/NOTICES-DESIGN.md) ----------

// The seed, plus a package that implements Publication and import and has code citing the signing entry,
// and a second package with no code yet.
async function seedPackages(db) {
  const k = await seed(db);
  const r = await fold(db, { reason: "packages", ops: [
    { op: "add", ref: "pk", kind: "group", title: "Packages" },
    { op: "add", ref: "a", parent: "@pk", kind: "package", title: "`domain/publication` — publishing a case" },
    { op: "add", ref: "b", parent: "@pk", kind: "package", title: "`slice/reader` — reading a case" },
    { op: "link", src: "@a", rel: "implements", dst: k.pub },
    { op: "link", src: "@b", rel: "implements", dst: k.pub },
    { op: "prop", key: "@a", name: "tier", value: "1" },
    { op: "prop", key: "@b", name: "tier", value: "2" },
  ] }, arch);
  Object.assign(k, r.keys);
  await core.syncCitations(db, [
    { key: k.sign, path: "packages/domain/publication/src/sign.ts", line: 3, package: k.a },
    { key: k.g, path: "packages/domain/publication/src/grade.ts", line: 9, package: k.a },
    { key: k.g, path: "docs/notes.md", line: 1 },
  ]);
  return k;
}
const open = (db, pkg) => core.notices(db, { package: pkg });

test("notices: an edit, an entry added under an implemented group, a retirement and an implements link raise them", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const e = await fold(db, { reason: "reword", ops: [{ op: "edit", key: k.sign, body: "The publisher signs each edition." }], owes: { [k.sign]: [{ package: k.a, asks: "Sign each edition." }] } }, arch);
  let ns = await open(db, k.a);
  assert.deepEqual(ns.map((n) => [n.kind, n.subject, n.since]), [["requirement", k.sign, e.applied]]);
  const add = await fold(db, { reason: "new rule", ops: [{ op: "add", ref: "x", parent: k.pub, kind: "rule", title: "Editions are numbered" }], owes: { "@x": [{ package: "domain/publication", asks: "Number them." }] } }, arch);
  ns = await open(db, k.a);
  assert.equal(ns.find((n) => n.subject === add.keys.x).diff.before, null);
  await fold(db, { reason: "grades go", ops: [{ op: "retire", key: k.g }], owes: { [k.g]: [{ package: k.a, asks: "Act on it." }] } }, arch);
  ns = await open(db, k.a);
  assert.equal(ns.find((n) => n.subject === k.g).diff.after.status, "retired");
  await fold(db, { reason: "also common ground", ops: [{ op: "link", src: k.a, rel: "implements", dst: k.c }], owes: { [k.c]: [{ package: k.a, asks: "Act on it." }] } }, arch);
  assert.ok((await open(db, k.a)).some((n) => n.subject === k.c));
  assert.equal(ns.length + 1, (await open(db, k.a)).length);
});

test("notices: none for a package not named, nor for title-only edits, sources or other links; a move raises one", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  await fold(db, { reason: "reword", ops: [{ op: "edit", key: k.sign, why: "A signature commits it" }] }, arch);
  assert.equal((await open(db, k.b)).length, 0);
  const db2 = fresh();
  const k2 = await seedPackages(db2);
  await fold(db2, { reason: "retitle", ops: [
    { op: "edit", key: k2.sign, title: "The publisher signs every edition" },
    { op: "source", key: k2.sign, document: "a.md" },
    { op: "link", src: k2.sign, rel: "see", dst: k2.g },
  ] }, arch);
  assert.equal((await open(db2, k2.a)).length, 0);
  // a move out of a group the package implements raises one, from the group it left
  const mv = await fold(db2, { reason: "move", ops: [{ op: "move", key: k2.sign, parent: k2.w }], owes: { [k2.sign]: [{ package: k2.a, asks: "Act on it." }] } }, arch);
  const moved = (await open(db2, k2.a)).find((x) => x.subject === k2.sign);
  assert.equal(moved.since, mv.applied);
  assert.equal(moved.diff.before.parent, k2.pub);
  await core.doneNotices(db2, { ids: [moved.id], by: "#0" });
  // a title edit alongside a change of substance raises one, whose diff shows both
  await fold(db2, { reason: "both", ops: [{ op: "edit", key: k2.g, title: "A grade is earned", body: "Derived only." }], owes: { [k2.g]: [{ package: k2.a, asks: "Act on it." }] } }, arch);
  const [n] = await open(db2, k2.a);
  assert.equal(n.diff.before.title, "A grade is earned, never set");
  assert.equal(n.diff.after.body, "Derived only.");
});

test("notices: one open notice per package and subject; a further change is added to its sources, and the diff spans both", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const one = await fold(db, { reason: "first", ops: [{ op: "edit", key: k.sign, why: "one" }], owes: { [k.sign]: [{ package: k.a, asks: "Do one." }] } }, arch);
  const two = await fold(db, { reason: "second", ops: [{ op: "edit", key: k.sign, why: "two" }], owes: { [k.sign]: [{ package: k.a, asks: "Do two." }] } }, arch);
  const ns = await open(db, k.a);
  assert.equal(ns.length, 1);
  assert.deepEqual(ns[0].sources, [one.applied, two.applied]);
  assert.equal(ns[0].detail, "Do one.\n\nDo two.");
  assert.equal(ns[0].diff.before.why, "A signature commits the case");
  assert.equal(ns[0].diff.after.why, "two");
  assert.deepEqual(ns[0].diff.changes, [{ id: one.applied, reason: "first" }, { id: two.applied, reason: "second" }]);
  assert.deepEqual(ns[0].diff.sites.map((s) => ({ ...s })), [{ path: "packages/domain/publication/src/sign.ts", line: 3, declaration: null }]);
});

test("notices: taken and done; a change after taking raises a new one; the count lists packages with their tier", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  await core.syncCitations(db, [
    { key: k.sign, path: "packages/domain/publication/src/sign.ts", line: 3, package: k.a },
    { key: k.sign, path: "packages/slice/reader/src/view.ts", line: 5, package: k.b },
  ]);
  await fold(db, { reason: "first", ops: [{ op: "edit", key: k.sign, why: "one" }], owes: { [k.sign]: [{ package: k.a, asks: "Do one." }, { package: k.b, asks: "Show it." }] } }, arch);
  assert.deepEqual((await core.notices(db)).map((r) => [r.package, r.tier, r.notices]), [[k.a, "1", 1], [k.b, "2", 1]]);
  const taken = await core.takeNotices(db, { package: k.a }, { by: "builder-1", role: "builder" });
  assert.equal(taken[0].state, "taken");
  assert.ok(taken[0].diff);
  assert.equal((await open(db, k.a)).length, 0);
  await fold(db, { reason: "second", ops: [{ op: "edit", key: k.sign, why: "two" }], owes: { [k.sign]: [{ package: k.a, asks: "Do two." }] } }, arch);
  const again = await open(db, k.a);
  assert.equal(again.length, 1);
  assert.equal(again[0].diff.before.why, "one");
  assert.equal((await core.doneNotices(db, { ids: [taken[0].id, again[0].id], by: "#41" })).done, 2);
  assert.equal((await core.notices(db, { package: k.a, state: "done" }))[0].pr, "#41");
  await assert.rejects(core.doneNotices(db, { ids: [taken[0].id], by: "#41" }), /no open or taken notice/);
  await assert.rejects(core.doneNotices(db, { ids: [again[0].id] }), /pull request/);
});

test("notices: a session raises a flaw on its package and a contract change on the packages that use it", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const b = { by: "builder-1", role: "builder" };
  await core.raiseNotice(db, { package: k.a, subject: "signEdition", kind: "flaw", detail: "It accepts an unsigned edition." }, b);
  await core.raiseNotice(db, { package: k.a, subject: "signEdition", kind: "flaw", detail: "And a stale one." }, b);
  const [f] = await open(db, k.a);
  assert.equal(f.kind, "flaw");
  assert.equal(f.sources.length, 2);
  assert.equal(f.detail, "It accepts an unsigned edition.\n\nAnd a stale one.");
  const c = await core.raiseNotice(db, { package: k.a, subject: "Edition", kind: "contract", detail: "before: {n}\nafter: {n, signed}", packages: [k.b] }, b);
  assert.deepEqual(c.raised, [k.b]);
  const [u] = await open(db, k.b);
  assert.match(u.detail, /^In the contract of .*:\nbefore/);
  await assert.rejects(core.raiseNotice(db, { package: k.a, subject: "Edition", kind: "contract", detail: "x" }, b), /names the packages/);
  await assert.rejects(core.raiseNotice(db, { package: k.a, subject: "x", kind: "requirement", detail: "x" }, b), /flaw or a contract/);
  await assert.rejects(core.raiseNotice(db, { package: k.sign, subject: "x", kind: "flaw", detail: "x" }, b), /no current package/);
});

test("notices: a back-out raises them, and so does Bob's approval of a held change", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const e = await fold(db, { reason: "reword", ops: [{ op: "edit", key: k.sign, why: "changed" }], owes: { [k.sign]: [{ package: k.a, asks: "Act on it." }] } }, arch);
  const [n] = await open(db, k.a);
  await core.doneNotices(db, { ids: [n.id], by: "#1" });
  const b = await core.backOut(db, { change: e.applied, reason: "mistake" }, arch);
  const [m] = await open(db, k.a);
  assert.equal(m.since, b.applied);
  assert.deepEqual([m.diff.before.why, m.diff.after.why], ["changed", "A signature commits the case"]);
  await core.doneNotices(db, { ids: [m.id], by: "#2" });
  const g = await fold(db, { reason: "guard", ops: [{ op: "prop", key: k.w, name: "guarded", value: "bob", note: "Bob's branch" }] }, arch);
  await core.approve(db, g.pending);
  const r = await fold(db, { reason: "Bob's ruling", ops: [{ op: "edit", key: k.sign, standing: "provisional", note: "pending a ruling" }], owes: { [k.sign]: [{ package: k.a, asks: "Act on it." }] } }, arch);
  assert.equal((await open(db, k.a)).length, 0);
  await core.approve(db, r.pending);
  const [p] = await open(db, k.a);
  assert.equal(p.since, r.pending);
  assert.deepEqual([p.diff.before.standing, p.diff.after.standing], ["settled", "provisional"]);
});

test("owes: a fold that leaves an entry out is refused whole, with the places to look at; the packages not named are kept with it", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const site = (pkg, line) => ({ key: k.sign, path: `packages/x/${line}.ts`, line, package: pkg, declaration: "f" });
  await core.syncCitations(db, [...[1, 2, 3, 4].map((n) => site(k.a, n)), { ...site(k.b, 5), key: k.g }]);
  const ops = [{ op: "edit", key: k.sign, body: "x" }, { op: "add", parent: k.w, kind: "rule", title: "Nobody cites this" }, { op: "edit", key: k.g, title: "Only retitled" }];
  const refused = await core.fold(db, { reason: "r", ops }, arch).then(() => null, (e) => e);
  assert.match(refused.message, /nothing was applied/);
  assert.deepEqual(refused.details, {
    [`${k.sign} The publisher signs the edition`]: [`domain/publication implements ${k.pub}; cites it in 4: packages/x/1.ts:1, packages/x/2.ts:2, packages/x/3.ts:3, ...`, `slice/reader implements ${k.pub}`],
    "op 2 (give it a ref) Nobody cites this": [],
  });
  assert.equal((await core.getEntry(db, k.sign)).body, "");
  const said = (list, more) => core.fold(db, { reason: "r", ops: [ops[0]], owes: { [k.sign]: list, ...more } }, arch);
  await assert.rejects(said([{ package: "slice/readers", asks: "x" }]), /no current package slice\/readers/);
  await assert.rejects(said([{ package: k.a }]), /say in a sentence/);
  await assert.rejects(said([{ package: k.a, asks: "x" }, { package: "domain/publication", asks: "y" }]), /named twice/);
  await assert.rejects(said([], { [k.g]: [] }), /doesn't change/);
  const done = await said([{ package: "slice/reader", asks: "Show who signed." }]);
  assert.deepEqual([(await open(db, k.a)).length, (await open(db, k.b))[0].detail], [0, "Show who signed."]);
  const shown = await core.change(db, done.applied);
  assert.deepEqual(shown.notices, [{ key: k.sign, title: "The publisher signs the edition", named: [{ package: k.b, asks: "Show who signed.", name: "slice/reader" }], looked_at: [{ package: k.a, name: "domain/publication" }] }]);
  // ci raises nothing for a package that the change looked at
  const merged = { source: "merge m", departed_at: "2026-01-01T00:00:00Z", cited: [{ package: k.a, key: k.sign }] };
  const { raised } = await core.merged(db, merged);
  assert.ok(raised.length && raised.every((n) => !n.changes.includes(done.applied)));
});

test("owes: a notice already open for a package not named stays as it is; a back-out goes to the named and to who acted", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  const edit = (body, owes) => core.fold(db, { reason: "r", ops: [{ op: "edit", key: k.sign, body }], owes: { [k.sign]: owes } }, arch);
  await edit("one", [{ package: k.a, asks: "Do one." }]);
  const before = await open(db, k.a);
  const two = await edit("two", [{ package: k.b, asks: "Do two." }]);
  assert.deepEqual((await open(db, k.a)).map((n) => [n.id, n.sources, n.detail]), before.map((n) => [n.id, n.sources, n.detail]));
  // the package not named goes by the second change all the same, and closes its notice of it
  await db.prepare("UPDATE notice SET sources = json_insert(sources, '$[#]', ?) WHERE id = ?").bind(two.applied, before[0].id).run();
  await core.doneNotices(db, { ids: [before[0].id, (await open(db, k.b))[0].id], by: "#1" });
  await core.backOut(db, { change: two.applied, reason: "mistake" }, arch);
  assert.match((await open(db, k.b))[0].detail, /is undone\. It had asked: Do two\.$/);
  assert.match((await open(db, k.a))[0].detail, /of which this package had a notice, is undone\.$/);
  // a package that the change had asked nothing, and that has no notice of it, is told nothing of its undoing
  const three = await edit("three", []);
  await core.doneNotices(db, { ids: [(await open(db, k.a))[0].id], by: "#2" });
  const back = await core.backOut(db, { change: three.applied, reason: "mistake" }, arch);
  assert.equal((await open(db, k.a)).length, 0);
  assert.deepEqual((await core.change(db, back.applied)).notices[0].looked_at, [{ package: k.a, name: "domain/publication" }]);
});

test("owes: a change that waited for Bob since before folds had it tells every package that cites the entry", async () => {
  const db = fresh();
  const k = await seedPackages(db);
  await db.prepare(`INSERT INTO change (id, at, by, role, authority, reason, state, ops) VALUES ('c0000000a', '2026-12-31', 't', 'architect', 'delegated', 'r', 'pending', ?)`)
    .bind(JSON.stringify({ reason: "r", ops: [{ op: "edit", key: k.sign, body: "x" }] })).run();
  await core.approve(db, "c0000000a");
  assert.equal((await open(db, k.a)).length, 1);
  assert.equal((await core.change(db, "c0000000a")).notices, null);
});
