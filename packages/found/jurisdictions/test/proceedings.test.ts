import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, forumKinds, get, recordsHelpCitations, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
// The shipped profile's facts show their sources not yet read again.
const unread: any = (b: any) => b === "NOT_YET_REREAD";

test("The first profile holds the four kinds of proceeding, each with a forum_kind, a sourced basis, and a forum of that kind", () => {
  const f: any = get(FIRST);
  assert.deepEqual(f.proceeding_kinds.map((k: any) => k.kind).sort(), ["appeal", "civil", "complaint", "writ"]);
  for (const k of f.proceeding_kinds) {
    assert.ok(forumKinds.includes(k.forum_kind), k.kind);
    assert.ok(k.label && unread(k.basis), `${k.kind}: ${k.basis}`);
    assert.ok(
      (f.forums || []).some((x: any) => x.forum_kind === k.forum_kind),
      `no forum for ${k.kind}`,
    );
  }
  assert.equal(f.proceeding_kinds.find((k: any) => k.kind === "complaint").forum_kind, "commission");
  for (const k of ["civil", "writ", "appeal"] as any[])
    assert.equal(f.proceeding_kinds.find((x: any) => x.kind === k).forum_kind, "court");
  assert.ok(validate(f).ok, JSON.stringify(validate(f).errors));
});

test("Every flow is for a kind of the profile, once, with ordered stages reached by event kinds and a citation", () => {
  const f: any = get(FIRST),
    kinds = new Set(f.proceeding_kinds.map((k: any) => k.kind));
  assert.ok(f.proceeding_flows.length >= 1);
  const seen = new Set<any>();
  for (const fl of f.proceeding_flows) {
    assert.ok(kinds.has(fl.kind) && !seen.has(fl.kind), fl.kind);
    seen.add(fl.kind);
    assert.ok(fl.citation && unread(fl.basis));
    assert.ok(fl.stages.length >= 2);
    for (const s of fl.stages) assert.ok(s.label && s.reached_by.length);
  }
  const bad: any = structuredClone(f);
  bad.proceeding_flows[0].kind = "nonesuch";
  assert.ok(validate(bad).errors.some((e: any) => e.code === "flow_invalid"));
});

test("The first profile's forums include the county's Superior Court and the body a complaint goes to; each once, with a basis", () => {
  const f: any = get(FIRST),
    labels = f.forums.map((x: any) => x.label);
  assert.ok(f.forums.some((x: any) => x.forum_kind === "court" && /Superior/.test(x.label) && /Alameda/.test(x.label)));
  assert.ok(f.forums.some((x: any) => x.forum_kind === "commission"));
  assert.equal(new Set(labels).size, labels.length);
  for (const x of f.forums) assert.ok(unread(x.basis), x.label);
  const c: any = combine([FIRST, FIRST]);
  assert.equal(c.view.proceeding_kinds.length, 4);
});

test("The first profile carries a records_help block read from the statute, valid, with every citation naming a section", () => {
  const h: any = get(FIRST).records_help;
  assert.ok(h, "records_help present");
  assert.equal(h.law, "California Public Records Act");
  assert.equal(h.days, 10);
  assert.equal(h.extra_days, 14);
  assert.equal(h.status, "researched");
  assert.ok(unread(h.basis));
  assert.ok(h.extension_reasons.length === 6);
  for (const r of h.extension_reasons) assert.match(r.citation, /§ 7922\.535\(c\)\(\d\)/);
  for (const k of recordsHelpCitations) assert.match(h.citations[k], /§/, k);
  assert.match(h.portal.url, /^https:\/\/oaklandca\.nextrequest\.com\/?$/);
  assert.equal(h.faster.citation, "Oakland Mun. Code § 2.20.230(A)");
  assert.ok(validate(get(FIRST)).ok);
  const broken: any = structuredClone(get(FIRST));
  delete broken.records_help.days;
  assert.ok(validate(broken).errors.some((e: any) => e.path === "records_help.days"));
  for (const [field, bad] of Object.entries({ from: "soon", days: 0, extra_days: "14", count: "working" })) {
    const p: any = structuredClone(get(FIRST));
    p.records_help.amended[field] = bad;
    assert.deepEqual(
      validate(p).errors.map((e: any) => e.path),
      [`records_help.amended.${field}`],
    );
  }
});

test("The first profile's block agrees with its records_response deadline and its records_laws entry", () => {
  const f: any = get(FIRST),
    h = f.records_help;
  const rule = f.deadlines.find((d: any) => d.rule === "records_response");
  assert.equal(h.days, rule.amount);
  assert.equal(h.extra_days, rule.extension.days);
  const { from, count, extension } = rule.amended;
  assert.deepEqual(
    [h.amended.from, h.amended.days, h.amended.count, h.amended.extra_days, h.amended.count],
    [from, rule.amended.amount ?? rule.amount, count, extension.days, extension.count],
  );
  assert.ok(f.records_laws.some((l: any) => l.name === h.law));
  const c: any = combine([FIRST, FIRST]);
  assert.deepEqual(c.view.records_help.days, 10);
});
