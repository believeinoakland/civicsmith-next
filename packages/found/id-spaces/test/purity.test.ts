import assert from "node:assert/strict";
import { test } from "node:test";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import {
  type Jurisdiction,
  judgePair,
  type LineageEntry,
  parcelStanding,
  reach,
  recognize,
  recognizeSeries,
  spaces,
  systemOf,
} from "../contract.ts";
import { A, DISSENT, HARBOR, jurisdiction, LAKESHORE, SERIES, SPACE_NAMES, seriesProfile } from "./support.ts";

const deepFreeze = <T>(o: T): T => {
  if (o && typeof o === "object" && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
};

const run = (j: Jurisdiction) =>
  JSON.stringify([
    spaces(j),
    SPACE_NAMES.map((sp) =>
      ["87551", "Resolution No. 59916", "C329142", "1003439A", "3100", "011-0836-017-00", "W-10001", "LS-9"].map((v) =>
        recognize(j, sp, v),
      ),
    ),
    [1, 13035, 80000].map((n) => [reach(j, n, null), reach(j, n, "ordinance"), reach(j, n, "bylaw")]),
    parcelStanding("11-836-17-0", {
      current: [],
      lineage: new Map<string, readonly LineageEntry[]>([["11-836-17-0", [{ rollYear: 2014, children: ["a"] }]]]),
      vintages: ["v"],
    }),
    Object.values(A).map((a) => systemOf(j, [a])),
    judgePair(
      j,
      "project" as IdSpace,
      { recognized: recognize(j, "project", "C329142")!, system: systemOf(j, [A.budget]) },
      { recognized: recognize(j, "project", "C329142")!, system: systemOf(j, [A.legis]) },
      "agrees",
    ),
    recognizeSeries(j, "AI 4.12 §3 and TSA 1710-2020"),
  ]);

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("the same inputs give the same answer, with no network, clock or randomness, and the view is not changed", () => {
  const make = () => jurisdiction(HARBOR, LAKESHORE, DISSENT, seriesProfile("test-series", SERIES));
  const frozen = deepFreeze(make());
  const before = JSON.stringify(frozen);
  const g = globalThis as any;
  const saved = { fetch: g.fetch, Date: g.Date, random: Math.random, perf: g.performance };
  const boom = (what: string) => () => {
    throw new Error(`id-spaces used ${what}`);
  };
  let first: string;
  let second: string;
  try {
    g.fetch = boom("the network");
    g.Date = new Proxy(saved.Date, {
      construct: boom("the clock"),
      apply: boom("the clock"),
      get: (t, k) => (k === "now" ? boom("the clock") : t[k]),
    });
    Math.random = boom("randomness");
    Object.defineProperty(g, "performance", { value: { now: boom("the clock") }, configurable: true, writable: true });
    first = run(frozen);
    second = run(frozen);
  } finally {
    g.fetch = saved.fetch;
    g.Date = saved.Date;
    Math.random = saved.random;
    Object.defineProperty(g, "performance", { value: saved.perf, configurable: true, writable: true });
  }
  assert.equal(first, second);
  assert.equal(JSON.stringify(frozen), before, "the view is not changed");
  assert.equal(run(make()), first, "an equal view built afresh gives the same answer");
});

// canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
test("with no profile nothing is known: no form, kind, floor, system or mixed host is held in code", () => {
  const EMPTY = jurisdiction();
  for (const sp of SPACE_NAMES)
    for (const v of ["87551", "C.M.S. 87551", "C329142", "1003439", "3100", "011-0836-017-00", "LS-42", "W-10001"])
      assert.equal(recognize(EMPTY, sp, v), null, `${sp} ${v}`);
  assert.deepEqual(
    spaces(EMPTY).map((s) => [s.forms, s.label, s.published]),
    SPACE_NAMES.map(() => [[], null, null]),
  );
  for (const kind of [null, "ordinance", "resolution"]) assert.equal(reach(EMPTY, 50000, kind).reach, "undetermined");
  for (const a of [
    "https://webapi.legistar.com/v1/oakland/matters/1",
    "https://oakland.legistar.com/x",
    "https://www.oaklandca.gov/documents/x.pdf",
    ...Object.values(A),
  ])
    assert.deepEqual([systemOf(EMPTY, [a]).origin, (systemOf(EMPTY, [a]) as any).why], [null, "host_unknown"], a);
  const L = jurisdiction(LAKESHORE);
  assert.equal(recognize(L, "enactment", "87551"), null);
  assert.equal(reach(L, 50, "bylaw").reach, "outside_reach");
  assert.equal((reach(L, 50000, "ordinance") as any).why, "kind_unnamed");
  assert.equal(systemOf(L, [A.legis]).origin, null);
});
