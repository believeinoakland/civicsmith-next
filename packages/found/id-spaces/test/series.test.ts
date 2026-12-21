import assert from "node:assert/strict";
import { test } from "node:test";
import { type Jurisdiction, recognizeSeries, type SeriesCitation } from "../contract.ts";
import { HARBOR, jurisdiction, LAKESHORE, SERIES, seriesProfile } from "./support.ts";

const H = jurisdiction(HARBOR);
const HS = jurisdiction(HARBOR, seriesProfile("test-series", SERIES));
const FIELDS = [
  "key",
  "series",
  "label",
  "kind",
  "issuer",
  "number",
  "normal",
  "portion",
  "edition",
  "start",
  "end",
  "basis",
  "profile",
];
const read = (c: SeriesCitation) => [c.key, c.series, c.number, c.normal, c.portion ?? null, c.edition ?? null];
const withSources = (sources: readonly object[], ...more: object[]) =>
  jurisdiction(HARBOR, seriesProfile("test-series", sources), ...more);

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("every citation of a series the profiles supply is found in reading order, with its entry's fields and offsets", () => {
  const text =
    "Under AI 4.12 §3 and DGO k-03, see SO 9196; BP 0410 and COC-7 apply; staffing per TSA 1710, 2020 edition and TSA 1221.";
  const r = recognizeSeries(HS, text);
  assert.equal(r.undetermined, undefined);
  assert.deepEqual(r.citations.map(read), [
    ["harbor", "ai", "4.12", "4.12", "3", null],
    ["harbor-pd", "dgo", "k-03", "K-03", null, null],
    ["harbor-pd", "so", "9196", "9196", null, null],
    ["harbor-usd", "bp", "0410", "BP 410", null, null],
    ["tidewater", "coc", "7", "7", null, null],
    ["tsa", "std", "1710", "1710", null, "2020"],
    ["tsa", "std", "1221", "1221", null, null],
  ]);
  assert.deepEqual(
    r.citations.map((c) => text.slice(c.start, c.end)),
    ["AI 4.12 §3", "DGO k-03", "SO 9196", "BP 0410", "COC-7", "TSA 1710, 2020 edition", "TSA 1221"],
  );
  for (const c of r.citations) {
    const e = SERIES.find((s) => s.key === c.key && s.series.key === c.series)!;
    assert.deepEqual(
      [c.label, c.kind, c.issuer, c.basis, c.profile],
      [e.series.label, e.kind, e.issuer, "TEST", "test-series"],
    );
    assert.deepEqual(
      Object.keys(c).filter((k) => !FIELDS.includes(k)),
      [],
    );
    assert.equal(
      c.normal.replace(/\D/g, "").replace(/^0+/, ""),
      c.number.replace(/\D/g, "").replace(/^0+/, ""),
      "no digit changed",
    );
  }
  assert.deepEqual(read(recognizeSeries(HS, "TSA 1710-2013").citations[0]!), [
    "tsa",
    "std",
    "1710",
    "1710",
    null,
    "2013",
  ]);
  assert.deepEqual(
    recognizeSeries(withSources(SERIES.slice(0, 1)), text).citations.map((c) => c.series),
    ["ai"],
    "only the series the profiles supply are read",
  );
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("each citation carries its series' source kind, so a contracts series is told from a policy's", () => {
  const r = recognizeSeries(HS, "Contract No. K01234 under AI 4.12 and TSA 1710");
  assert.deepEqual(
    r.citations.map((c) => [c.series, c.kind]),
    [
      ["k", "contract"],
      ["ai", "policy"],
      ["std", "standard"],
    ],
  );
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("an edition not written is never supplied, and overlapping readings of different families or numbers are listed, never chosen", () => {
  const plain = recognizeSeries(HS, "TSA 1710 governs; TSA 1710, 2020 edition is cited later.").citations;
  assert.equal(plain.length, 2);
  assert.ok(!("edition" in plain[0]!));
  assert.equal(plain[1]?.edition, "2020");
  assert.ok(!("edition" in recognizeSeries(HS, "AI 4.12").citations[0]!), "a policy carries no edition");
  const [ai] = SERIES;
  const rival = {
    ...ai,
    key: "tidewater",
    series: { key: "ai", label: "Tidewater Admin Item" },
    issuer: "Tidewater Corp",
    level: undefined,
    sector: "company",
  };
  delete (rival as any).level;
  const amb = recognizeSeries(withSources([ai!, rival]), "See AI 4.12 §3 and SO 9196.");
  assert.deepEqual(amb.citations, []);
  assert.deepEqual(amb.undetermined?.why, ["ambiguous"]);
  assert.deepEqual(
    amb.undetermined?.ambiguous.map((a) => [a.start, a.end, a.readings.map((x) => `${x.key}/${x.series}`)]),
    [[4, 14, ["harbor/ai", "tidewater/ai"]]],
  );
  const wide = { ...ai, key: "harbor2", cite: { re: "\\bAI\\s+(?<number>\\d{1,2})" } };
  const differ = recognizeSeries(withSources([ai!, wide]), "AI 4.12");
  assert.deepEqual(
    differ.undetermined?.ambiguous[0]?.readings.map((x) => x.number),
    ["4.12", "4"],
  );
  const twice = recognizeSeries(
    jurisdiction(seriesProfile("test-one", [ai!]), seriesProfile("test-two", [ai!])),
    "AI 4.12 §3",
  );
  assert.deepEqual(
    [twice.citations.length, twice.undetermined],
    [1, undefined],
    "one family and number read twice is one citation",
  );
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("a family the profiles disagree on is withheld and named, and one the view holds two ways or without a pattern is too", () => {
  const dgo = SERIES[1]!;
  const split = jurisdiction(
    HARBOR,
    seriesProfile("test-series", SERIES),
    seriesProfile("test-other", [{ ...dgo, cite: { re: "\\bGO\\s+(?<number>[A-Z]-\\d{1,2})" } }]),
  );
  assert.ok(split.conflicts.some((c) => c.at === "standard_sources[harbor-pd/dgo].cite"));
  const r = recognizeSeries(split, "DGO K-03 and SO 9196");
  assert.deepEqual(
    r.citations.map((c) => c.series),
    ["so"],
  );
  assert.deepEqual(r.undetermined?.why, ["family_withheld"]);
  assert.deepEqual(r.undetermined?.withheld, [{ key: "harbor-pd", series: "dgo" }]);
  const kept: Jurisdiction = { view: HS.view, conflicts: split.conflicts };
  assert.deepEqual(
    recognizeSeries(kept, "DGO K-03").citations,
    [],
    "a reported conflict is never read, even if the entry stays",
  );
  const so = SERIES[2]!;
  const twoWays: Jurisdiction = {
    view: { ...H.view, standard_sources: [so, { ...so, cite: { re: "\\bSpO\\s+(?<number>\\d{4})" } }] },
    conflicts: [],
  };
  assert.deepEqual(recognizeSeries(twoWays, "SO 9196").undetermined?.withheld, [{ key: "harbor-pd", series: "so" }]);
  const { cite: _, ...bare } = so;
  const noCite: Jurisdiction = { view: { ...H.view, standard_sources: [bare] }, conflicts: [] };
  assert.deepEqual(recognizeSeries(noCite, "SO 9196").undetermined?.withheld, [{ key: "harbor-pd", series: "so" }]);
  const level = jurisdiction(
    seriesProfile("test-one", [SERIES[0]!]),
    seriesProfile("test-two", [{ ...SERIES[0]!, level: "county" }]),
  );
  assert.ok(level.conflicts.some((c) => c.code === "standard_sources"));
  assert.deepEqual(
    [recognizeSeries(level, "AI 4.12").citations.length, recognizeSeries(level, "AI 4.12").undetermined],
    [1, undefined],
    "a source's level withheld withholds no family",
  );
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("an entry naming no key, whose pattern does not compile, or whose match's normal form reads empty, is named unreadable, never dropped", () => {
  const bad: Jurisdiction = {
    view: {
      ...H.view,
      standard_sources: [
        null,
        3,
        { series: 5 },
        { series: {}, key: "k" },
        { series: { key: "s" }, key: "k", cite: { re: "(" } },
        { series: { key: "z" }, key: "k", cite: { re: "" } },
        { series: { key: "n" }, key: "k", cite: { re: "(?<number>\\d+)" }, normal: [{ group: "missing" }] },
      ],
    },
    conflicts: [],
  };
  const r = recognizeSeries(bad, "s 12");
  assert.deepEqual(r.undetermined?.why, ["series_unreadable"]);
  assert.deepEqual(r.undetermined?.unreadable, [
    { key: "k", series: null },
    { key: "k", series: "s" },
    { key: "k", series: "n" },
  ]);
  assert.deepEqual(r.citations, [], "an empty match, or one whose normal form reads empty, is no citation");
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("with no series held the answer is undetermined, never 'cites nothing', and a reading names no force", () => {
  const statute: Jurisdiction = {
    view: { ...H.view, standard_sources: [{ source: "x", kind: "statute", cite: { re: "S (?<number>\\d+)" } }] },
    conflicts: [],
  };
  for (const j of [H, jurisdiction(), jurisdiction(LAKESHORE), statute]) {
    const r = recognizeSeries(j, "AI 4.12 §3, DGO K-03, SO 9196 and TSA 1710, 2020 edition");
    assert.deepEqual(r, {
      citations: [],
      undetermined: { why: ["no_series_held"], ambiguous: [], withheld: [], unreadable: [] },
    });
  }
  assert.deepEqual(
    recognizeSeries(HS, "Nothing here cites anything."),
    { citations: [] },
    "with series held, none found is a finding",
  );
  for (const c of recognizeSeries(HS, "AI 4.12 §3; TSA 1710, 2020 edition").citations)
    for (const k of ["force", "binding", "resolved", "version", "in_force", "held"]) assert.ok(!(k in c), k);
});

// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
test("every series comes from the profiles, and a long text is read whole", () => {
  const other = {
    source: "Lakeshore bylaws manual",
    kind: "policy",
    issuer: "Lakeshore Clerk",
    level: "city",
    key: "lake",
    series: { key: "man", label: "Manual item" },
    cite: { re: "\\bMAN\\s+(?<number>\\d+)" },
    basis: "TEST",
  };
  const lake = jurisdiction(LAKESHORE, seriesProfile("test-lake", [other]));
  assert.deepEqual(
    recognizeSeries(lake, "AI 4.12 §3, DGO K-03, SO 9196, MAN 12").citations.map((c) => [c.key, c.number]),
    [["lake", "12"]],
  );
  assert.deepEqual(recognizeSeries(HS, "MAN 12").citations, []);
  assert.equal(recognizeSeries(HS, "AI 4.12 ".repeat(5000)).citations.length, 5000);
  for (const t of ["", "AI 4.12 1 2 3", "x".repeat(100000), "\uD800 AI 4.12"])
    assert.ok(Array.isArray(recognizeSeries(HS, t).citations));
});
