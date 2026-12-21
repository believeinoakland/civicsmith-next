import assert from "node:assert/strict";
import { test } from "node:test";
import * as contract from "../contract.ts";
import { combine, get, validate, walkFacts } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const due = (fact: unknown): any => contract.rereadDue(fact as contract.JsonValue);

// canon:rvfa3c — A time rule is due for re-reading 12 months after its source was last read, or earlier on a researcher's date
test("A time rule falls due 12 months after its earliest dated reading, or on an earlier confirm-by date", () => {
  assert.deepEqual(due({ basis: "2026-03-15 Cal. Gov. Code § 7922.535" }), { due: "on", date: "2027-03-15" });
  assert.deepEqual(
    due({ basis: "2024-02-29 page" }),
    { due: "on", date: "2025-02-28" },
    "a leap day falls to the 28th",
  );
  assert.deepEqual(due({ basis: "2026-05-01 a; 2026-04-30 b" }), { due: "on", date: "2027-04-30" }, "the earliest");
  assert.deepEqual(due({ basis: "2026-05-01 a; entry 372vkk" }), { due: "on", date: "2027-05-01" });
  assert.deepEqual(due({ basis: "2026-05-01 a", confirm_by: "2026-11-01" }), { due: "on", date: "2026-11-01" });
  assert.deepEqual(due({ basis: "2026-05-01 a", confirm_by: "2028-01-01" }), { due: "on", date: "2027-05-01" });
});

// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
test("A fact with no dated reading is due at once; one resting only on rulings is due only on its confirm-by date", () => {
  for (const f of [
    { basis: "NOT_YET_REREAD" },
    { basis: "NOT_YET_REREAD", confirm_by: "2030-01-01" },
    { basis: "UNMEASURED" },
    { basis: "TEST" },
    { basis: "M-24" },
    {},
    null,
    "2026-05-01 a",
  ])
    assert.deepEqual(due(f), { due: "now" }, JSON.stringify(f));
  assert.deepEqual(due({ basis: "entry 9vk4q9" }), { due: "none" });
  assert.deepEqual(due({ basis: "entry 9vk4q9", confirm_by: "2027-01-01" }), { due: "on", date: "2027-01-01" });
  assert.equal(contract.notYetReread, "NOT_YET_REREAD");
});

test("A view's fact is due when the earliest of the profiles that gave it is due", () => {
  const bases = (...b: any[]) => ({ basis: b[0].basis, bases: b.map((x, i) => ({ profile: `p${i}`, ...x })) });
  assert.deepEqual(due(bases({ basis: "2026-05-01 a" }, { basis: "2026-02-01 b" })), { due: "on", date: "2027-02-01" });
  assert.deepEqual(due(bases({ basis: "2026-05-01 a" }, { basis: "2026-05-01 a", confirm_by: "2026-12-01" })), {
    due: "on",
    date: "2026-12-01",
  });
  assert.deepEqual(due(bases({ basis: "2026-05-01 a" }, { basis: "NOT_YET_REREAD" })), { due: "now" });
  assert.deepEqual(due(bases({ basis: "entry 372vkk" }, { basis: "2026-05-01 a" })), { due: "on", date: "2027-05-01" });
});

test("The first profile's time rules are due at once: none of its sources has been read again since it was shipped", () => {
  const v: any = combine([FIRST]).view;
  assert.ok(v.deadlines.length);
  for (const d of v.deadlines) assert.deepEqual(due(d), { due: "now" }, d.rule);
  const demand = v.lawful_demands.find((d: any) => d.kind === "official_home_contact");
  assert.deepEqual([demand.status, demand.basis, due(demand)], ["ruled", "entry 9vk4q9", { due: "none" }]);
});

// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("No shipped profile keeps a basis naming the old repository's records", () => {
  for (const id of [FIRST, TEST]) {
    const p: any = get(id);
    walkFacts(p, (fact: any, path: any) =>
      assert.ok(!/(?:^|[;,] ?)(?:M-|D-|DEC-|K)\d/.test(String(fact.basis)), `${id} ${path}: ${fact.basis}`),
    );
  }
});

test("A time rule may name a date to confirm by, a calendar date; elsewhere it is an unknown field", () => {
  const t: any = get(TEST);
  t.deadlines[0].confirm_by = "2027-01-01";
  assert.deepEqual(validate(t), { ok: true, errors: [] });
  for (const bad of ["2027-02-30", "soon", 20270101, null]) {
    const b: any = get(TEST);
    b.deadlines[0].confirm_by = bad;
    assert.deepEqual(validate(b).errors, [{ path: "deadlines[0].confirm_by", code: "value_invalid" }], String(bad));
  }
  const s: any = get(TEST);
  s.search_terms[0].confirm_by = "2027-01-01";
  assert.deepEqual(validate(s).errors, [{ path: "search_terms[0].confirm_by", code: "unknown_section" }]);
  // A calendar fact is no time rule: its zone, holidays and hours take no confirm-by date, valid or not.
  for (const bad of ["2027-01-01", "soon"]) {
    const z: any = get(TEST);
    z.time_zone.confirm_by = bad;
    z.holidays[0].confirm_by = bad;
    assert.deepEqual(validate(z).errors, [
      { path: "time_zone.confirm_by", code: "unknown_section" },
      { path: "holidays[0].confirm_by", code: "unknown_section" },
    ]);
  }
});

test("Combine keeps every giver's confirm-by date in the bases, and a differing date is never a conflict", () => {
  const a: any = get(TEST);
  const b: any = get(TEST);
  b.id = "port-ellery-copy";
  b.deadlines[0].confirm_by = "2027-01-01";
  const c: any = combine([a, b]);
  assert.deepEqual(c.conflicts, []);
  const d = c.view.deadlines.find(
    (x: any) => x.rule === a.deadlines[0].rule && x.applies_to === a.deadlines[0].applies_to,
  );
  assert.deepEqual(d.bases, [
    { profile: a.id, basis: "TEST" },
    { profile: b.id, basis: "TEST", confirm_by: "2027-01-01" },
  ]);
  assert.deepEqual(due(d), { due: "now" }, "TEST dates no reading");
});
