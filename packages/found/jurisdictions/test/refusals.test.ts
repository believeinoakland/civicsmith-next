import assert from "node:assert/strict";
import { test } from "node:test";
import { get, validate } from "./support.ts";

const TEST: any = "test-port-ellery";
const profile: any = () => get(TEST);
const errorAt: any = (r: any, code: any, end: any) =>
  r.errors.find((e: any) => e.code === code && e.path.endsWith(end));

test("A venue fact's amount names the units it may use; a well-formed amount is not refused", () => {
  const bad: any = profile();
  const k = bad.action_kinds.find((x: any) => x.venue);
  k.venue.facts = [
    {
      fact: "page_limit",
      value: "ten pages",
      amount: { amount: 0, units: "days" },
      citation: "Local rule 1",
      status: "researched",
      basis: "TEST",
    },
  ];
  const e: any = errorAt(validate(bad), "value_invalid", ".amount");
  assert.ok(e, "a zero amount is refused at its field");

  const good: any = profile();
  const g = good.action_kinds.find((x: any) => x.venue);
  g.venue.facts = [
    {
      fact: "page_limit",
      value: "ten pages",
      amount: { amount: 3, units: "days" },
      citation: "Local rule 1",
      status: "researched",
      basis: "TEST",
    },
  ];
  assert.equal(
    errorAt(validate(good), "value_invalid", ".amount"),
    undefined,
    "a positive amount in a unit is not refused",
  );
});

test("A bare-text template is refused at the template", () => {
  const bad: any = profile();
  bad.action_kinds.find((x: any) => x.template).template = "bare text";
  const e: any = errorAt(validate(bad), "template_unattributed", ".template");
  assert.ok(e, "bare text is refused as unattributed");

  assert.equal(validate(profile()).ok, true, "the test profile, with its attributed templates, is valid");
});

test("A template's sources need a citation each", () => {
  const none: any = profile();
  none.action_kinds.find((x: any) => x.template && typeof x.template === "object").template.sources = [];
  const empty: any = errorAt(validate(none), "value_invalid", ".template.sources");
  assert.ok(empty, "an empty list of sources is refused");

  const bare: any = profile();
  bare.action_kinds.find((x: any) => x.template && typeof x.template === "object").template.sources = [{}];
  const one: any = errorAt(validate(bare), "value_invalid", ".sources[0]");
  assert.ok(one, "a source with no citation is refused at its index");

  const good: any = profile();
  good.action_kinds.find((x: any) => x.template && typeof x.template === "object").template.sources = [
    { citation: "Code 1", basis: "TEST" },
  ];
  assert.equal(
    errorAt(validate(good), "value_invalid", ".sources"),
    undefined,
    "a source with its citation is not refused",
  );
  assert.equal(
    errorAt(validate(good), "value_invalid", ".sources[0]"),
    undefined,
    "a cited source is not refused at its index",
  );
});

test("A year listed twice is refused for all offices, for one closure list, and for one set of offices", () => {
  const twiceAll: any = profile();
  const base = twiceAll.holidays.find((h: any) => !h.list && !h.offices);
  twiceAll.holidays.push(structuredClone(base));
  const all: any = errorAt(validate(twiceAll), "holiday_invalid", ".year");
  assert.ok(all, "a year listed twice for all offices is refused");

  const twiceList: any = profile();
  const L = twiceList.holidays.find((h: any) => h.list);
  twiceList.holidays.push(structuredClone(L));
  const named: any = errorAt(validate(twiceList), "holiday_invalid", ".year");
  assert.ok(named, "a year listed twice for one closure list is refused");

  const twiceOffices: any = profile();
  const O = twiceOffices.holidays.find((h: any) => h.offices && !h.list);
  twiceOffices.holidays.push(structuredClone(O));
  const offices: any = errorAt(validate(twiceOffices), "holiday_invalid", ".year");
  assert.ok(offices, "a year listed twice for one set of offices is refused");

  assert.equal(
    errorAt(validate(profile()), "holiday_invalid", ".year"),
    undefined,
    "a year listed once is not refused",
  );
});

test("A demand's within names the units it may use; a well-formed within is not refused", () => {
  const bad: any = profile();
  bad.lawful_demands[0].within = { amount: 0, units: "days" };
  const e: any = errorAt(validate(bad), "demand_invalid", ".within");
  assert.ok(e, "a zero amount is refused at within");

  const good: any = profile();
  good.lawful_demands[0].within = { amount: 48, units: "hours" };
  assert.equal(
    errorAt(validate(good), "demand_invalid", ".within"),
    undefined,
    "a positive amount in a unit is not refused",
  );
});
