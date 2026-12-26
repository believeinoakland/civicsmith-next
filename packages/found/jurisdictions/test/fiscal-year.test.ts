import assert from "node:assert/strict";
import { test } from "node:test";
import { bodyLevel, combine, get, validate } from "./support.ts";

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

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("The first profile says of which level each year is: July's of the state and a county, and October's of a federal body, 31 U.S.C. § 1102; a city's or a district's is not said, and Oakland's own bodies have their Charter's", () => {
  const view: any = combine([get(FIRST) as any]).view;
  const of: any = (level: any) =>
    view.fiscal_year.find((f: any) => f.level === level || (f.body === "*" && f.bodies.includes(level)));
  for (const [level, year] of [
    ["state", ["07-01", "start"]],
    ["county", ["07-01", "start"]],
    ["city", undefined],
    ["federal", ["10-01", "end"]],
    ["district", undefined],
  ] as any[])
    assert.deepEqual(of(level) && [of(level).start, of(level).named_by], year, level);
  const city = [...view.counterparties, ...view.standard_sources].filter((e: any) => e.level === "city");
  for (const { body, issuer } of city)
    assert.equal(view.fiscal_year.find((f: any) => f.body === (body ?? issuer))?.start, "07-01", body ?? issuer);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("A level's year given by one profile for the level and by another for whoever is not named is one fact: kept once with both bases, or withheld with both values", () => {
  const p: any = { ...(get(FIRST) as any), fiscal_year: [(get(FIRST) as any).fiscal_year[0]] };
  p.fiscal_year[0].bodies = ["state", "district"];
  const { body: _, bodies: __, ...year } = p.fiscal_year[0];
  const beside: any = (start: string) =>
    combine([p, { ...p, id: "oakland-alameda-two", fiscal_year: [{ ...year, level: "district", start }] }]);
  const same = beside("07-01");
  assert.deepEqual(same.conflicts, []);
  assert.deepEqual(
    same.view.fiscal_year.map((f: any) => [f.level ?? f.bodies, f.start, f.bases.length]),
    [
      [["state"], "07-01", 1],
      ["district", "07-01", 2],
    ],
  );
  const apart = beside("10-01");
  assert.deepEqual(
    apart.conflicts.map((c: any) => [c.at, c.values.map((v: any) => v.value.start)]),
    [["fiscal_year[district]", ["07-01", "10-01"]]],
  );
  assert.deepEqual(
    apart.view.fiscal_year.map((f: any) => f.bodies),
    [["state"]],
  );
});

test("A year for whoever is not named says of which levels it is, and no level has two", () => {
  const faults: any = (change: any) => {
    const p: any = get(FIRST);
    change(p.fiscal_year);
    return validate(p).errors.map((e: any) => [e.path, e.code]);
  };
  const last: any = (get(FIRST) as any).fiscal_year.length - 1;
  for (const [change, fault] of [
    [(y: any) => delete y[0].bodies, ["fiscal_year[0].bodies", "value_invalid"]],
    [(y: any) => y[0].bodies.push("federal"), [`fiscal_year[${last}].level`, "fiscal_year_invalid"]],
    [(y: any) => Object.assign(y[last], { level: "realm" }), [`fiscal_year[${last}].level`, "level_unknown"]],
    [(y: any) => Object.assign(y[1], { bodies: ["city"] }), ["fiscal_year[1].bodies", "unknown_section"]],
  ] as any[])
    assert.deepEqual(faults(change), [fault]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("A body's level is the one its office or its sources give it, whatever its capitals, and null where none does or they differ", () => {
  const view: any = combine([get(FIRST) as any]).view;
  for (const [name, level] of [
    ["oakland city council", "city"],
    ["Alameda County", "county"],
    ["California State Controller's Office", "state"],
    ["United States Congress", "federal"],
    ["Nowhere Board", null],
  ] as any[])
    assert.equal(bodyLevel(view, name), level, name);
  view.counterparties.push({ role: "Clerk", body: "Alameda County", level: "city" });
  assert.equal(bodyLevel(view, "Alameda County"), null);
});

test("Every entry is researched, only the federal one read since shipped, and a body with no sourced year (the State Controller) has no entry of its own", () => {
  const p: any = get(FIRST);
  for (const f of p.fiscal_year) {
    assert.equal(f.status, "researched");
    if (f.level !== "federal") assert.equal(f.basis, "NOT_YET_REREAD");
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
  assert.equal(f.basis, "NOT_YET_REREAD");
  for (const body of [...CITY, "Alameda County Civil Grand Jury"] as any[])
    assert.equal(yearFor(view, body).body, body, "a named body keeps its own entry first");
});

test("Control: a profile with no fiscal year for * resolves none for an unnamed body", () => {
  const p: any = structuredClone(get(FIRST));
  p.fiscal_year = p.fiscal_year.filter((f: any) => f.body !== "*");
  assert.equal(validate(p).ok, true);
  assert.equal(yearFor(combine([p]).view, "*"), undefined);
});
