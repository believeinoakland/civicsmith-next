import assert from "node:assert/strict";
import { test } from "node:test";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import { type Jurisdiction, judgePair, type PairEnd, type ReferentReading, recognize, systemOf } from "../contract.ts";
import { A, HARBOR, HARBOR_ALL, JUNK, jurisdiction, LAKESHORE, SPACE_NAMES } from "./support.ts";

const H = jurisdiction(HARBOR);
const L = jurisdiction(LAKESHORE);
const HL = jurisdiction(HARBOR, LAKESHORE);
const HN = jurisdiction(HARBOR_ALL);

const end = (j: Jurisdiction, space: string, value: string, address: string, fundName?: string | null): PairEnd => {
  const recognized = recognize(j, space as IdSpace, value);
  if (!recognized) throw new Error(`${value} is not recognized in ${space}`);
  return { recognized, system: systemOf(j, [address]), ...(fundName !== undefined ? { fundName } : {}) };
};
const judge = (j: Jurisdiction, space: string, a: PairEnd, b: PairEnd, reading: ReferentReading | null = null): any =>
  judgePair(j, space as IdSpace, a, b, reading);

// canon:s08k24 — The judgment runs in a fixed order: form, value, independence of the systems, referent
test("the checks run form, value, independence, fund name, then referent, and no reading makes one source count", () => {
  assert.equal(
    judge(H, "project", end(H, "project", "C329142", A.budget), end(H, "project", "1000858", A.budget), "agrees")
      .verdict,
    "forms_unjoined",
  );
  assert.equal(
    judge(H, "project", end(H, "project", "C329142", A.www), end(H, "project", "C329143", A.www), "agrees").verdict,
    "values_differ",
  );
  assert.equal(
    judge(H, "fund", end(H, "fund", "3100", A.www), end(H, "fund", "3100", A.legis), "agrees").verdict,
    "system_undetermined",
  );
  assert.equal(
    judge(H, "fund", end(H, "fund", "3100", A.budget), end(H, "fund", "3100", A.budget2, "x"), "agrees").verdict,
    "same_system",
  );
  for (const reading of ["agrees", "disagrees", null] as const) {
    const r = judge(
      H,
      "parcel",
      end(H, "parcel", "011-0836-017-00", A.portal),
      end(H, "parcel", "11-836-17", A.county),
      reading,
    );
    assert.deepEqual(
      [r.verdict, r.counts],
      ["same_system", false],
      `two publications of one source never count (${reading})`,
    );
  }
  assert.equal(
    judge(H, "fund", end(H, "fund", "3100", A.legis), end(H, "fund", "3100", A.budget, "Sewer Fund"), "agrees").verdict,
    "fund_name_absent",
  );
});

// canon:rdc09k — An identifier matches across forms only through a captured crosswalk with provenance
test("values in different forms are unjoined unless a crosswalk the profiles hold joins them", () => {
  for (const [a, b] of [
    ["C329142", "1000858"],
    ["1003439A", "1003439"],
    ["C329142", "P329142"],
  ] as const) {
    const r = judge(H, "project", end(H, "project", a, A.budget), end(H, "project", b, A.legis), "agrees");
    assert.deepEqual(r, { ok: true, verdict: "forms_unjoined", counts: false }, `${a} ${b}`);
  }
  const C = "https://clerk.lakeshore.test/1";
  const F = "https://finance.lakeshore.test/1";
  const la = (v: string, addr: string) => end(L, "project", v, addr);
  const source = "a".repeat(64);
  assert.deepEqual(judge(L, "project", la("W-10001", C), la("07-001", F), "agrees"), {
    ok: true,
    verdict: "shared",
    counts: true,
    crosswalks: [source],
    referent: { by: "caller_reading", agrees: true },
  });
  assert.equal(
    judge(L, "project", la("07-002", C), la("W-10002", F)).verdict,
    "referent_unread",
    "a crosswalk joins either way",
  );
  assert.deepEqual(judge(L, "project", la("W-10001", C), la("07-002", F), "agrees"), {
    ok: true,
    verdict: "values_differ",
    counts: false,
    crosswalks: [source],
    nearMiss: false,
  });
  assert.deepEqual(judge(L, "project", la("W-19999", C), la("07-001", F), "agrees"), {
    ok: true,
    verdict: "forms_unjoined",
    counts: false,
    crosswalks: [source],
  });
  assert.equal(
    judge(L, "project", la("W-10001", C), la("07-001", C), "agrees").verdict,
    "same_system",
    "a crosswalk never joins systems",
  );
  assert.equal(
    judge(HL, "project", end(HL, "project", "C329142", A.budget), end(HL, "project", "07-001", F), "agrees").verdict,
    "forms_unjoined",
    "a crosswalk joins only the two forms it names",
  );
});

// canon:wwwc20 — A "no" always says which kind it is
test("different values differ, and a difference only in leading zeros is a near miss that never counts", () => {
  const near = judge(
    H,
    "enactment",
    end(H, "enactment", "9917 H.C.", A.www),
    end(H, "enactment", "09917", A.legis),
    "agrees",
  );
  assert.deepEqual(near, { ok: true, verdict: "values_differ", counts: false, nearMiss: true });
  const far = judge(
    H,
    "enactment",
    end(H, "enactment", "9917", A.legis),
    end(H, "enactment", "9918", A.budget),
    "agrees",
  );
  assert.deepEqual(far, { ok: true, verdict: "values_differ", counts: false, nearMiss: false });
  const same = judge(
    H,
    "enactment",
    end(H, "enactment", "H.C. 87551", A.budget),
    end(H, "enactment", "87551 HC", A.legis),
    "agrees",
  );
  assert.equal(same.verdict, "shared", "one value in two spellings is one value");
});

// canon:1xctnb — A system is the origin that publishes the identifier, never a host
// canon:zp2dm6 — Two publications of one source are one system
test("an end whose system is undetermined says which end, and both ends in one system are the same system", () => {
  for (const addr of [A.www, A.otherclient, "not a url", "https://nowhere.test/"]) {
    const r = judge(H, "project", end(H, "project", "C329142", addr), end(H, "project", "C329142", A.legis), "agrees");
    assert.deepEqual(r, { ok: true, verdict: "system_undetermined", counts: false, end: "first" }, addr);
  }
  const second = judge(H, "project", end(H, "project", "C329142", A.legis), {
    recognized: recognize(H, "project", "C329142")!,
    system: systemOf(H, [A.legis, A.budget]),
  });
  assert.deepEqual([second.verdict, second.end], ["system_undetermined", "second"]);
  const declared = judge(
    H,
    "project",
    { recognized: recognize(H, "project", "C329142")!, system: { origin: "declared.origin" } },
    end(H, "project", "C329142", A.legis),
    "agrees",
  );
  assert.equal(
    declared.verdict,
    "shared",
    "a system the caller settles from a member's declaration is judged as given",
  );
  const same = judge(
    H,
    "project",
    end(H, "project", "C329142", A.budget),
    end(H, "project", "C329142", A.budget2),
    "agrees",
  );
  assert.deepEqual(same, { ok: true, verdict: "same_system", counts: false });
});

// canon:qpehrt — Each space carries its own check that the referent agrees
test("a fund code counts only when both ends name the fund, and names equal apart from formatting agree by comparison", () => {
  for (const [na, nb] of [
    [undefined, "Sewer Service Fund"],
    ["Sewer Service Fund", ""],
    ["  ", "x"],
    [null, null],
    ["Fund", "Sewer"],
  ] as const) {
    const r = judge(H, "fund", end(H, "fund", "3100", A.legis, na), end(H, "fund", "3100", A.budget, nb), "agrees");
    assert.deepEqual([r.verdict, r.counts], ["fund_name_absent", false], `${na} / ${nb}`);
  }
  for (const [na, nb] of [
    ["Sewer Service Fund", "sewer service"],
    ["SEWER-SERVICE, FUND", "Sewer Service"],
    ["Fondo Educación", "fondo educación fund"],
  ]) {
    const r = judge(H, "fund", end(H, "fund", "3100", A.legis, na), end(H, "fund", "3100", A.budget, nb));
    assert.deepEqual(
      r,
      { ok: true, verdict: "shared", counts: true, referent: { by: "fund_name", agrees: true } },
      `${na} / ${nb}`,
    );
  }
  const differ = judge(
    H,
    "fund",
    end(H, "fund", "3100", A.legis, "Sewer Service Fund"),
    end(H, "fund", "3100", A.budget, "Sewer Rate Fund"),
  );
  assert.deepEqual([differ.verdict, differ.counts], ["referent_unread", false]);
  const proj = judge(
    H,
    "project",
    end(H, "project", "C329142", A.legis, "a"),
    end(H, "project", "C329142", A.budget, "a"),
  );
  assert.equal(proj.verdict, "referent_unread", "a name matters only in the fund space");
});

// canon:c6f96m — No machine reads a referent; a caller's referent reading is labeled the caller's
test("otherwise the referent is unread, or agrees or disagrees on the caller's reading, labeled as the caller's", () => {
  const ends = () => [end(H, "project", "C329142", A.budget), end(H, "project", "C329142", A.legis)] as const;
  assert.deepEqual(judge(H, "project", ...ends(), null), { ok: true, verdict: "referent_unread", counts: false });
  assert.deepEqual(judge(H, "project", ...ends(), "disagrees"), {
    ok: true,
    verdict: "referent_disagrees",
    counts: false,
    referent: { by: "caller_reading", agrees: false },
  });
  assert.deepEqual(judge(H, "project", ...ends(), "agrees"), {
    ok: true,
    verdict: "shared",
    counts: true,
    referent: { by: "caller_reading", agrees: true },
  });
  const fund = judge(
    H,
    "fund",
    end(H, "fund", "3100", A.legis, "Sewer Fund"),
    end(H, "fund", "3100", A.budget, "Rate Fund"),
    "agrees",
  );
  assert.deepEqual([fund.verdict, fund.referent], ["shared", { by: "caller_reading", agrees: true }]);
});

// canon:cnh003 — A match counts only when the referent agrees in two independent systems
test("a pair counts only when it is shared, and every verdict is reached", () => {
  const seen = new Set<string>();
  const vals: Record<string, string[]> = {
    enactment: ["87551", "087551", "87552", "Ordinance No. 12274", "LS-42"],
    project: ["C329142", "1003439", "W-10001", "07-001"],
    fund: ["3100", "3101"],
    parcel: ["11-836-17", "011-0836-017-00", "123 456 789"],
    account: ["41100", "41101"],
    object: ["E5310"],
    vendor: ["V-12", "V-012", "V-13"],
    proceeding: ["RG21-123456", "A.24-07-012"],
    person: ["PID42", "SBN42", "PID042"],
    body: ["138", "0138", "139"],
    office: ["42117", "42118"],
    institution: ["BRD42", "BRD042", "SCH-AB0042"],
  };
  const addrs = [
    A.legis,
    A.budget,
    A.budget2,
    A.portal,
    A.county,
    A.www,
    "https://clerk.lakeshore.test/",
    "https://finance.lakeshore.test/",
  ];
  for (const j of [H, L, HL, HN])
    for (const sp of SPACE_NAMES)
      for (const a of vals[sp] ?? [])
        for (const b of vals[sp] ?? []) {
          const ra = recognize(j, sp, a);
          const rb = recognize(j, sp, b);
          if (!ra || !rb) continue;
          for (const [i, x] of addrs.entries())
            for (const y of addrs.slice(i))
              for (const reading of ["agrees", "disagrees", null] as const)
                for (const [na, nb] of [
                  ["Sewer Fund", "sewer"],
                  [null, "x"],
                  ["a", "b"],
                ]) {
                  const r = judge(
                    j,
                    sp,
                    { recognized: ra, system: systemOf(j, [x]), fundName: na ?? null },
                    { recognized: rb, system: systemOf(j, [y]), fundName: nb ?? null },
                    reading,
                  );
                  assert.equal(r.counts, r.verdict === "shared");
                  seen.add(r.verdict);
                }
        }
  assert.deepEqual([...seen].sort(), [
    "forms_unjoined",
    "fund_name_absent",
    "referent_disagrees",
    "referent_unread",
    "same_system",
    "shared",
    "system_undetermined",
    "values_differ",
  ]);
});

// canon:wwwc20 — A "no" always says which kind it is
test("an end recognized in another space is refused, naming the end, and no view makes the judgment throw", () => {
  const ok = end(H, "project", "C329142", A.legis);
  const fund = end(H, "fund", "3100", A.budget);
  assert.deepEqual(judge(H, "project", fund, ok), { ok: false, code: "end_not_in_space", end: "first" });
  assert.deepEqual(judge(H, "project", ok, fund), { ok: false, code: "end_not_in_space", end: "second" });
  assert.deepEqual(judge(H, "fund", ok, ok), { ok: false, code: "end_not_in_space", end: "first" });
  for (const j of JUNK) assert.equal(typeof judge(j, "project", ok, ok).verdict, "string");
});
