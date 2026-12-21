import assert from "node:assert/strict";
import { test } from "node:test";
import { type LineageEntry, parcelStanding, systemOf } from "../contract.ts";
import { A, HARBOR, JUNK, jurisdiction, LAKESHORE } from "./support.ts";

const H = jurisdiction(HARBOR);
const L = jurisdiction(LAKESHORE);
const lineage = new Map<string, readonly LineageEntry[]>([
  [
    "11-836-17-0",
    [
      { rollYear: 2016, children: ["11-836-41-0", "11-836-40-0"] },
      { rollYear: 2014, children: ["11-836-40-0", "11-836-39-0"] },
    ],
  ],
]);
const none = new Map<string, readonly LineageEntry[]>();

// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
test("a parcel on the current roll is current, before anything its lineage records", () => {
  assert.deepEqual(parcelStanding("10-787-33-0", { current: ["10-787-33-0"], lineage, vintages: ["current layer"] }), {
    standing: "current",
    vintagesSearched: ["current layer"],
  });
  assert.equal(parcelStanding("11-836-17-0", { current: ["11-836-17-0"], lineage, vintages: [] }).standing, "current");
});

// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
test("a parcel is retired only where the lineage records it: its earliest roll year, and every key it became once and sorted", () => {
  assert.deepEqual(parcelStanding("11-836-17-0", { current: [], lineage, vintages: ["lineage 2005..2026"] }), {
    standing: "retired",
    rollYear: 2014,
    children: ["11-836-39-0", "11-836-40-0", "11-836-41-0"],
    vintagesSearched: ["lineage 2005..2026"],
  });
  const one = new Map([["k", [{ rollYear: 2001, children: ["b", "a", "b"] }]]]);
  assert.deepEqual(parcelStanding("k", { current: [], lineage: one, vintages: [] }), {
    standing: "retired",
    rollYear: 2001,
    children: ["a", "b"],
    vintagesSearched: [],
  });
  assert.equal(
    parcelStanding("k", { current: [], lineage: new Map([["k", []]]), vintages: [] }).standing,
    "undetermined",
    "an empty record records nothing",
  );
});

// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
test("otherwise a parcel is undetermined between retired before the lineage and never a parcel, naming the vintages searched", () => {
  const vintages = ["current layer", "lineage 2005..2026"];
  const want = { standing: "undetermined", between: ["retired_before_lineage", "never_a_parcel"] };
  assert.deepEqual(parcelStanding("33-2130-35-0", { current: [], lineage, vintages }), {
    ...want,
    vintagesSearched: vintages,
  });
  assert.deepEqual(parcelStanding("33-2130-35-0", { current: [], lineage: none, vintages: [] }), {
    ...want,
    vintagesSearched: [],
  });
  assert.equal(parcelStanding("toString", { current: [], lineage: none, vintages: [] }).standing, "undetermined");
});

// canon:1xctnb — A system is the origin that publishes the identifier, never a host
// canon:zp2dm6 — Two publications of one source are one system
test("an address names the system at its host and path, and a republication is read as the origin it republishes", () => {
  const cases = [
    [A.legis, "harbor.legis", false, true],
    [A.legis2, "harbor.legis", false, true],
    [A.budget, "harbor.budget", false, true],
    [A.portal, "county.assessor", true, false],
    [A.county, "county.assessor", false, true],
    [A.auditor, "harbor.auditor", false, true],
  ] as const;
  for (const [addr, origin, republication, provenanceStated] of cases) {
    const s: any = systemOf(H, [addr]);
    assert.deepEqual(
      [s.origin, s.republication, s.provenanceStated, s.addresses, s.basis],
      [origin, republication, provenanceStated, [addr], "TEST"],
      addr,
    );
    assert.equal(typeof s.name, "string");
  }
  assert.equal(
    systemOf(H, ["HTTPS://API.LEGISVENDOR.TEST/v1/HARBOR/x"]).origin,
    "harbor.legis",
    "host case is ignored",
  );
  assert.deepEqual(systemOf(H, [A.otherclient]), {
    origin: null,
    why: "host_unknown",
    addresses: [A.otherclient],
    each: [{ address: A.otherclient, origin: null, why: "host_unknown" }],
  });
  assert.equal(systemOf(L, ["https://clerk.lakeshore.test/b/1"]).origin, "lake.clerk");
  assert.equal(systemOf(L, [A.legis]).origin, null, "another jurisdiction's view does not know these systems");
});

// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
test("an address whose host and path match systems of two origins names neither, whatever order the profiles list them in", () => {
  const two = (systems: object[]) => jurisdiction({ ...HARBOR, systems: [...systems, HARBOR.systems[1]] });
  const one = { origin: "one", name: "one", hosts: ["h.test"], path: { re: "^/a" }, basis: "TEST" };
  const other = { origin: "two", name: "two", hosts: ["h.test"], path: { re: "^/" }, basis: "TEST" };
  for (const j of [two([one, other]), two([other, one])]) {
    assert.equal((systemOf(j, ["https://h.test/a/x"]) as any).why, "origin_ambiguous");
    assert.equal(systemOf(j, ["https://h.test/b"]).origin, "two", "where only one origin matches, it names it");
  }
  const sameOrigin = two([one, { ...one, name: "one again", path: { re: "^/" } }]);
  assert.equal(systemOf(sameOrigin, ["https://h.test/a/x"]).origin, "one", "two entries of one origin name it");
});

// canon:1xctnb — A system is the origin that publishes the identifier, never a host
// canon:wwwc20 — A "no" always says which kind it is
test("a host serving many offices, an unmatched address and an unreadable one name no system, each saying which", () => {
  const why = (addr: string) => (systemOf(H, [addr]) as any).why;
  assert.equal(why(A.www), "mixed_host");
  assert.equal(why("https://nowhere.test/x"), "host_unknown");
  assert.equal(why("not a url"), "address_unreadable");
  assert.equal(systemOf(H, ["not a url"]).addresses[0], "not a url");
  assert.equal(systemOf(jurisdiction(), [A.legis]).origin, null);
  for (const j of JUNK)
    assert.equal(systemOf(j, [A.legis, A.www]).origin, null, "a view of the wrong shape knows no system");
});

// canon:a1xjp6 — Each end's system is read from where the record retrieved the capture, never from the caller
test("several addresses name a system only when every one names the same, and otherwise say which case", () => {
  const same = systemOf(H, [A.legis, A.legis2, A.legis]);
  assert.deepEqual([same.origin, same.addresses], ["harbor.legis", [A.legis, A.legis2]]);
  assert.equal(
    systemOf(H, [A.portal, A.county]).origin,
    "county.assessor",
    "a republication and its source are one system",
  );
  assert.deepEqual(systemOf(H, []), { origin: null, why: "no_addresses", addresses: [], each: [] });
  const differ: any = systemOf(H, [A.legis, A.budget]);
  assert.deepEqual(
    [differ.origin, differ.why, differ.each.map((e: any) => e.origin)],
    [null, "systems_differ", ["harbor.legis", "harbor.budget"]],
  );
  assert.equal((systemOf(H, [A.legis, A.www]) as any).why, "some_unknown");
  const all: any = systemOf(H, [A.www, "https://nowhere.test/"]);
  assert.deepEqual(
    [all.why, all.each.map((e: any) => e.why)],
    ["mixed_host", ["mixed_host", "host_unknown"]],
    "with none known, the first address's reason is the answer's",
  );
});
