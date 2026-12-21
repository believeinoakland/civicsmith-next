import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
const CITY: any = ["Finance Department", "Oakland City Council", "Office Of The City Auditor"];

test("The first profile's city and county bodies keep a July 1 fiscal year named by its start, written FY2025-26", () => {
  const p: any = get(FIRST);
  assert.equal(validate(p).ok, true);
  const c: any = combine([p]);
  assert.equal(c.ok, true);
  for (const body of [...CITY, "Alameda County Civil Grand Jury"] as any[]) {
    const f = c.view.fiscal_year.find((x: any) => x.body === body);
    assert.ok(f, body);
    assert.equal(f.start, "07-01");
    assert.equal(f.named_by, "start");

    assert.equal(f.label.replace("{start}", "2025").replace("{end2}", "26"), "FY2025-26");
  }
});

test("Every entry is researched with a dated basis, and a body with no sourced year (the State Controller) has no entry of its own", () => {
  const p: any = get(FIRST);
  for (const f of p.fiscal_year) {
    assert.equal(f.status, "researched");
    assert.match(f.basis, /^2026-10-2[25] /);
  }
  const view: any = combine([p]).view;
  assert.equal(
    view.fiscal_year.some((f: any) => f.body === "California State Controller's Office"),
    false,
    "control: no year of its own is guessed for an unsourced body",
  );
});

const yearFor: any = (view: any, body: any) =>
  view.fiscal_year.find((f: any) => f.body === body) || view.fiscal_year.find((f: any) => f.body === "*");

test("The first profile states the fiscal year for body * (the City's: July 1, named by its start, Charter section 800)", () => {
  const p: any = get(FIRST);
  assert.equal(validate(p).ok, true);
  const view: any = combine([p]).view;
  const f: any = yearFor(view, "*");
  assert.ok(f, "an unnamed body resolves to a fiscal year");
  assert.equal(f.body, "*");
  assert.equal(f.start, "07-01");
  assert.equal(f.named_by, "start");
  assert.equal(f.label.replace("{start}", "2025").replace("{end2}", "26"), "FY2025-26");
  assert.equal(f.status, "researched");
  assert.match(f.basis, /^2026-10-25 oakland-charter-s800/);
  for (const body of [...CITY, "Alameda County Civil Grand Jury"] as any[])
    assert.equal(yearFor(view, body).body, body, "a named body keeps its own entry first");
});

test("Control: a profile with no fiscal year for * resolves none for an unnamed body", () => {
  const p: any = structuredClone(get(FIRST));
  p.fiscal_year = p.fiscal_year.filter((f: any) => f.body !== "*");
  assert.equal(validate(p).ok, true);
  assert.equal(yearFor(combine([p]).view, "*"), undefined);
});
