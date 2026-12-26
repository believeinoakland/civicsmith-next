import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda",
  TEST = "test-port-ellery";
const law: any = (p: any, name: any) => p.records_laws.find((l: any) => l.name === name);
const rule: any = (p: any, r: any) => p.deadlines.find((d: any) => d.rule === r);
const bad: any = (r: any, code: any, path: any) => r.errors.some((e: any) => e.code === code && e.path === path);

test("Each of the first profile's records laws names its first-request window; the federal law's is clause (A)(i)", () => {
  const p: any = get(FIRST);
  assert.equal(law(p, "California Public Records Act").response, "records_response");
  assert.equal(law(p, "Oakland Sunshine Ordinance").response, "immediate_disclosure");
  const foia: any = law(p, "Freedom of Information Act");
  assert.equal(foia.response, "foia_response");
  const win: any = rule(p, foia.response);
  assert.equal(win.applies_to, "federal_records_request");
  assert.equal(win.citation, "5 U.S.C. § 552(a)(6)(A)(i)", "a first request is clause (i)'s, never the appeal's (ii)");
  assert.equal(win.amount, 20);
  assert.equal(win.count, "business");
  assert.equal(validate(p).ok, true);
  assert.equal(validate(get(TEST)).ok, true, "the test profile supplies it too");
  assert.ok(law(get(TEST), "Freedom of Records Act (test)").response);
});

test("A response naming no deadline, or one that does not apply to a records request, is refused; control: a real rule is accepted", () => {
  const none: any = get(FIRST);
  law(none, "Freedom of Information Act").response = "no_such_rule";
  assert.ok(
    bad(
      validate(none),
      "value_invalid",
      `records_laws[${none.records_laws.findIndex((l: any) => l.name === "Freedom of Information Act")}].response`,
    ),
  );
  const other: any = get(FIRST);
  law(other, "Freedom of Information Act").response = "claim_presentation_other";
  assert.equal(validate(other).ok, false, "a rule that binds a claim is no records window");
  const states: any = get(FIRST);
  law(states, "Freedom of Information Act").response = "records_response";
  assert.equal(validate(states).ok, false, "nor is one of a request that doesn't name the law");
  const typed: any = get(FIRST);
  law(typed, "Freedom of Information Act").response = 7;
  assert.equal(validate(typed).ok, false);
  const ok: any = get(FIRST);
  law(ok, "Freedom of Information Act").response = "foia_appeal_response";
  assert.equal(validate(ok).ok, true, "control: any rule of a request that names the law is accepted");
});

test("The federal deadlines carry their labels; an empty label is refused; combine keeps a label and withholds a disagreement", () => {
  const p: any = get(FIRST);
  assert.equal(rule(p, "foia_response").label, "answer to a first request");
  assert.equal(rule(p, "foia_appeal_response").label, "decision on an appeal");
  const empty: any = get(FIRST);
  rule(empty, "foia_response").label = "";
  assert.ok(
    validate(empty).errors.some((e: any) => e.path.endsWith(".label")),
    "an empty label is refused at its field",
  );
  const view: any = combine([FIRST]).view;
  assert.equal(view.deadlines.find((d: any) => d.rule === "foia_response").label, "answer to a first request");
  assert.equal(view.records_laws.find((l: any) => l.name === "Freedom of Information Act").response, "foia_response");

  const a: any = get(FIRST),
    b = get(FIRST);
  b.id = "other-first";
  b.name = "other";
  b.covers = ["x"];
  rule(b, "foia_response").label = "reply to the first request";
  law(b, "Freedom of Information Act").response = "foia_appeal_response";
  const c: any = combine([a, b]);
  assert.equal(c.ok, true);
  assert.ok(
    c.conflicts.some((x: any) => /label/.test(x.at) || /foia_response/.test(x.at)),
    "a differing label is a conflict",
  );
  assert.ok(
    c.conflicts.some((x: any) => x.at === "records_laws[Freedom of Information Act].response"),
    "a differing window is a conflict",
  );
  assert.equal(
    c.view.records_laws.find((l: any) => l.name === "Freedom of Information Act").response,
    undefined,
    "neither is chosen",
  );
});
