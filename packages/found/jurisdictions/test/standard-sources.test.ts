import assert from "node:assert/strict";
import { test } from "node:test";
import { FAMILIES, NOT_CITATIONS, NOT_HEADERS } from "./fixtures/policies.ts";
import {
  applyForm,
  citationSourceKinds,
  combine,
  get,
  isLocale,
  issuerSectors,
  lawLevels,
  policyHeaderFields,
  sourceKinds,
  standardSourceKinds,
  validate,
  vocabularyKeys,
  walkFacts,
} from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));
const breakT: any = (fn: any) => {
  const p = get(TEST);
  fn(p);
  return validate(p);
};
const other: any = (fn: any) => {
  const p = get(TEST);
  p.id = "test-other";
  p.name = "Other (test)";
  p.covers = ["Other"];
  fn(p);
  return p;
};
const own: any = (o: any, k: any) => Object.prototype.hasOwnProperty.call(o, k);
const rx: any = (p: any) => new RegExp(p.re, p.flags || "");

const at: any = (p: any, sk: any) => p.standard_sources.findIndex((s: any) => s.series && s.series.key === sk);
const S: any = (sk: any) => `standard_sources[${at(get(TEST), sk)}]`;
const src: any = (p: any, sk: any) => p.standard_sources[at(p, sk)];

function cites(entry: any, text: any): any {
  const m: any = rx(entry.cite).exec(text);
  if (!m) return null;
  const g = m.groups || {};
  const normal = entry.normal
    ? applyForm({ pattern: { re: `^(?:${entry.cite.re})`, flags: entry.cite.flags }, normal: entry.normal }, m[0])
    : g.number;
  return { number: g.number, normal, portion: g.portion, edition: g.edition };
}

test("A standard source's kind is one of the eight, standard among them; the seven kinds without standard stay distinct", () => {
  assert.deepEqual([...sourceKinds], ["statute", "regulation", "ordinance", "court", "agency", "policy", "commitment"]);
  assert.deepEqual([...standardSourceKinds], [...sourceKinds, "standard"]);
  assert.deepEqual([...citationSourceKinds], [...standardSourceKinds, "contract"]);
  assert.ok(Object.isFrozen(sourceKinds) && Object.isFrozen(standardSourceKinds));
  assert.ok(Object.isFrozen(citationSourceKinds));
  const i: any = at(get(TEST), "coc");
  for (const kind of citationSourceKinds) {
    const ok = breakT((p: any) => {
      const s = p.standard_sources[i];
      s.kind = kind;
      if (["statute", "regulation", "ordinance", "court", "agency"].includes(kind)) {
        s.level = "city";
        s.sector = "government";
      }
    });
    assert.ok(ok.ok, `${kind}: ${JSON.stringify(ok.errors)}`);
  }
  for (const bad of ["Standard", "guideline", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.standard_sources[i].kind = bad;
        }),
        "source_kind_unknown",
        `standard_sources[${i}].kind`,
      ),
      String(bad),
    );

  assert.ok(!validate(get(TEST)).errors.length && !validate(get(FIRST)).errors.length);
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.standard_sources[i].owner = "x";
      }),
      "unknown_section",
      `standard_sources[${i}].owner`,
    ),
  );

  assert.ok(
    breakT((p: any) => {
      p.law_ranks.push({ kind: "standard", level: "city", rank: 4, basis: "TEST" });
    }).ok,
  );

  const v: any = combine([TEST]).view.standard_sources;
  assert.deepEqual(
    v.filter((s: any) => s.kind === "standard").map((s: any) => [s.issuer, s.sector, s.series.key]),
    [["Marlow Harbour Safety Institute", "association", "mhs"]],
  );
});

test("Statute, regulation, ordinance, court and agency carry a level; policy, commitment and standard one only for a government at one, never read as local", () => {
  assert.deepEqual([...lawLevels], ["federal", "state", "county", "city"], "the four levels are not widened");
  const i: any = at(get(TEST), "coc"),
    A = `standard_sources[${i}]`;
  for (const kind of ["statute", "regulation", "ordinance", "court", "agency"] as any[]) {
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.standard_sources[i].kind = kind;
        }),
        "level_unknown",
        `${A}.level`,
      ),
      `${kind} with no level`,
    );
    for (const bad of ["local", "district", "", null] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            Object.assign(p.standard_sources[i], { kind, level: bad, sector: "government" });
          }),
          "level_unknown",
          `${A}.level`,
        ),
        `${kind} ${bad}`,
      );
  }
  for (const kind of ["policy", "commitment", "standard"] as any[]) {
    for (const level of lawLevels)
      assert.ok(
        breakT((p: any) => {
          Object.assign(p.standard_sources[i], { kind, level, sector: "government" });
        }).ok,
        `${kind} ${level}`,
      );
    assert.ok(
      breakT((p: any) => {
        Object.assign(p.standard_sources[i], { kind, level: "city" });
        delete p.standard_sources[i].sector;
      }).ok,
      `${kind}: a level alone reads government`,
    );
    for (const sector of issuerSectors)
      assert.ok(
        breakT((p: any) => {
          Object.assign(p.standard_sources[i], { kind, sector });
        }).ok,
        `${kind} ${sector}, no level`,
      );
    for (const bad of ["local", "regional", ""] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            p.standard_sources[i].kind = kind;
            p.standard_sources[i].level = bad;
          }),
          "level_unknown",
          `${A}.level`,
        ),
        `${kind} ${bad}`,
      );
  }

  const f: any = get(FIRST);
  const by = (p: any, k: any) => p.standard_sources.find((s: any) => s.series && s.series.key === k);
  assert.deepEqual([by(f, "ai").level, by(f, "ai").sector], ["city", undefined]);
  assert.deepEqual([own(by(f, "bp"), "level"), by(f, "bp").sector], [false, "government"]);
  assert.deepEqual([own(src(get(TEST), "coc"), "level"), src(get(TEST), "coc").sector], [false, "company"]);

  const v: any = combine([FIRST, TEST]).view.standard_sources;
  for (const s of v.filter((x: any) => x.sector && x.sector !== "government"))
    assert.equal(s.level, undefined, s.source);
  assert.ok(v.every((s: any) => s.level === undefined || lawLevels.includes(s.level)));
});

test("issuerSectors is the eight sectors; a sector outside it, or a policy, commitment or standard with neither level nor sector, is sector_unknown; a level beside another sector value_invalid", () => {
  assert.deepEqual(
    [...issuerSectors],
    ["government", "company", "nonprofit", "association", "political", "religious", "education", "other"],
  );
  assert.ok(Object.isFrozen(issuerSectors));
  const i: any = at(get(TEST), "coc"),
    A = `standard_sources[${i}]`;
  for (const bad of ["corporate", "Government", "", 3, null] as any[]) {
    const r = breakT((p: any) => {
      p.standard_sources[i].sector = bad;
    });
    assert.ok(hasError(r, "sector_unknown", `${A}.sector`), String(bad));
  }
  for (const kind of ["policy", "commitment", "standard"] as any[]) {
    const r = breakT((p: any) => {
      p.standard_sources[i].kind = kind;
      delete p.standard_sources[i].sector;
    });
    assert.ok(hasError(r, "sector_unknown", `${A}.sector`), kind);
  }
  for (const sector of issuerSectors.filter((x: any) => x !== "government"))
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.standard_sources[i].level = "city";
          p.standard_sources[i].sector = sector;
        }),
        "value_invalid",
        `${A}.sector`,
      ),
      sector,
    );

  const o = 0;
  assert.ok(
    breakT((p: any) => {
      p.standard_sources[o].sector = "government";
    }).ok,
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.standard_sources[o].sector = "company";
      }),
      "value_invalid",
      `standard_sources[${o}].sector`,
    ),
  );

  const v: any = combine([TEST]).view.standard_sources;
  assert.deepEqual(
    v.map((s: any) => s.sector ?? (s.level ? "government" : null)),
    get(TEST).standard_sources.map((s: any) => s.sector ?? (s.level ? "government" : null)),
  );
  assert.ok(v.every((s: any) => s.sector || s.level));
});

test("Series {key, label} with the issuer's key; cite with a number group, a portion, an edition on a standard; normal over cite's groups", () => {
  const t: any = get(TEST);

  assert.deepEqual(cites(src(t, "hso"), "see HSO 03/07 para 4"), {
    number: "03/07",
    normal: "HSO-3/07",
    portion: "4",
    edition: undefined,
  });
  assert.deepEqual(
    cites(src(t, "hso"), "hso 3/07"),
    { number: "3/07", normal: "HSO-3/07", portion: undefined, edition: undefined },
    "two writings, one normal form",
  );
  assert.deepEqual(
    cites(src(t, "rule"), "under Board Rule K03"),
    { number: "K03", normal: "K03", portion: undefined, edition: undefined },
    "absent normal: the number as matched",
  );
  assert.deepEqual(cites(src(t, "mhs"), "MHS 101, 2020 edition"), {
    number: "101",
    normal: "101",
    portion: undefined,
    edition: "2020",
  });
  assert.deepEqual(cites(src(t, "mhs"), "MHS 101-2020"), {
    number: "101",
    normal: "101",
    portion: undefined,
    edition: "2020",
  });
  assert.equal(cites(src(t, "mhs"), "MHS 101").edition, undefined);
  for (const no of ["HSO 3", "Board Rule 3", "EF Code 4"] as any[])
    assert.equal(
      [src(t, "hso"), src(t, "rule"), src(t, "coc")].some((e: any) => cites(e, no)),
      false,
      no,
    );

  const f: any = get(FIRST);
  assert.deepEqual(
    f.standard_sources.filter((s: any) => s.key === "opd").map((s: any) => s.series.key),
    ["dgo", "so", "tb"],
  );
  assert.ok(
    breakT((p: any) => {
      p.standard_sources.push({
        ...src(p, "hso"),
        source: "Port Ellery Harbour Notices",
        series: { key: "hn", label: "Harbour Notice" },
      });
    }).ok,
  );

  const v: any = combine([TEST]).view.standard_sources.find((s: any) => s.series && s.series.key === "hso");
  assert.deepEqual(
    [v.key, v.series, v.normal, v.profile],
    ["harbour-master", { key: "hso", label: "Harbour Standing Order" }, src(t, "hso").normal, TEST],
  );
});

test("A malformed series is series_invalid, naming the field; a normal naming a group cite lacks is normal_invalid; series, sector and normal are known fields", () => {
  const A = S("hso"),
    i = at(get(TEST), "hso");
  const e = (fn: any) => breakT((p: any) => fn(p.standard_sources[i], p));
  assert.ok(
    hasError(
      e((s: any) => {
        delete s.key;
      }),
      "series_invalid",
      `${A}.series`,
    ),
    "a series on an entry with no key",
  );
  for (const bad of ["HSO", "1x", "", "a-b", 3, undefined] as any[])
    assert.ok(
      hasError(
        e((s: any) => {
          s.series.key = bad;
        }),
        "series_invalid",
        `${A}.series.key`,
      ),
      String(bad),
    );
  for (const bad of ["", "  ", 3, undefined] as any[])
    assert.ok(
      hasError(
        e((s: any) => {
          s.series.label = bad;
        }),
        "series_invalid",
        `${A}.series.label`,
      ),
      String(bad),
    );
  for (const bad of ["hso", null, [], 3] as any[])
    assert.ok(
      hasError(
        e((s: any) => {
          s.series = bad;
        }),
        "series_invalid",
        `${A}.series`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      e((s: any) => {
        s.series.edition = "2020";
      }),
      "unknown_section",
      `${A}.series.edition`,
    ),
  );
  assert.ok(
    hasError(
      e((s: any) => {
        s.cite = { re: "\\bHSO\\s+(\\d+)" };
        s.normal = [{ group: 1 }];
      }),
      "series_invalid",
      `${A}.cite`,
    ),
    "no number group",
  );
  assert.ok(
    hasError(
      e((s: any) => {
        s.cite = { re: "\\bHSO\\s+(?<num>\\d+)" };
        delete s.normal;
      }),
      "series_invalid",
      `${A}.cite`,
    ),
    "a group by another name",
  );
  assert.ok(
    hasError(
      e((s: any) => {
        s.cite = { re: "\\bHSO\\s+(?<number>\\d+)(?:-(?<edition>\\d{4}))?" };
        delete s.normal;
      }),
      "series_invalid",
      `${A}.cite`,
    ),
    "an edition on a policy",
  );
  assert.ok(
    breakT((p: any) => {
      const s = src(p, "mhs");
      s.cite = { re: "\\bMHS\\s+(?<number>\\d{3})" };
    }).ok,
    "a standard's edition group is optional",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.standard_sources.push({ ...src(p, "hso") });
      }),
      "series_invalid",
      `standard_sources[${get(TEST).standard_sources.length}].series`,
    ),
    "a key and series key twice",
  );
  assert.ok(
    breakT((p: any) => {
      p.standard_sources.push({ ...src(p, "hso"), key: "pilot-master" });
    }).ok,
    "the same series key under another issuer",
  );

  for (const bad of [
    [{ group: 5 }],
    [{ group: 0 }],
    [{ group: "number" }],
    [{ group: 2, pad: true }],
    [],
    "HSO-1",
  ] as any[])
    assert.ok(
      e((s: any) => {
        s.normal = bad;
      }).errors.some((x: any) => x.code === "normal_invalid" && x.path.startsWith(`${A}.normal`)),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      e((s: any) => {
        s.normal = [{ group: 5 }];
      }),
      "normal_invalid",
      `${A}.normal[0]`,
    ),
  );
  assert.ok(
    breakT((p: any) => {
      delete src(p, "hso").normal;
    }).ok,
    "normal is optional",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        src(p, "rule").normal = [{ group: 2 }];
      }),
      "normal_invalid",
      `${S("rule")}.normal[0]`,
    ),
    "a cite with one group, number (index 1): none beyond it",
  );
  assert.ok(
    breakT((p: any) => {
      src(p, "rule").normal = [{ group: 1, upper: true }];
    }).ok,
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.standard_sources[0].normal = [{ group: 1 }];
      }),
      "series_invalid",
      "standard_sources[0].normal",
    ),
    "a normal with no series",
  );

  const all: any = e((s: any) => {
    s.series = { key: "X", label: "" };
    s.cite = { re: "HSO (\\d+)" };
    s.normal = [{ group: 7 }];
  });
  assert.deepEqual(all.errors.map((x: any) => [x.path, x.code]).sort(), [
    [`${A}.cite`, "series_invalid"],
    [`${A}.normal[0]`, "normal_invalid"],
    [`${A}.series.key`, "series_invalid"],
    [`${A}.series.label`, "series_invalid"],
  ]);
});

test("Sector_unknown and series_invalid are reported for their faults; level_unknown for a levelled kind with no level", () => {
  const cases: any = {
    sector_unknown: [
      (p: any) => {
        src(p, "coc").sector = "firm";
      },
      `${S("coc")}.sector`,
    ],
    series_invalid: [
      (p: any) => {
        src(p, "coc").series.key = "Code";
      },
      `${S("coc")}.series.key`,
    ],
    level_unknown: [
      (p: any) => {
        src(p, "coc").kind = "regulation";
      },
      `${S("coc")}.level`,
    ],
  };
  for (const [code, [fn, path]] of Object.entries<any>(cases)) assert.ok(hasError(breakT(fn), code, path), code);
  assert.ok(
    !hasError(
      breakT((p: any) => {
        delete src(p, "rule").level;
      }),
      "level_unknown",
    ),
    "a government policy at no level is no level_unknown",
  );
});

test("Combine: standard sources unioned; a family's label, cite and normal, and an entry's level and sector, one value per key, withheld when profiles disagree", () => {
  const same: any = combine([TEST, other(() => {})]);
  assert.deepEqual(
    same.conflicts.filter((c: any) => c.at.startsWith("standard_sources")),
    [],
  );
  assert.equal(same.view.standard_sources.length, get(TEST).standard_sources.length, "equal entries kept once");
  assert.deepEqual(
    same.view.standard_sources.find((s: any) => s.series && s.series.key === "hso").bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );
  const changes: any = {
    "standard_sources[harbour-master/hso].series.label": (b: any) => {
      src(b, "hso").series.label = "Standing Order";
    },
    "standard_sources[harbour-master/hso].cite": (b: any) => {
      src(b, "hso").cite = { re: "\\bHSO\\s+(?<number>(\\d{1,2})\\/(\\d{2}))" };
    },
    "standard_sources[harbour-master/hso].normal": (b: any) => {
      delete src(b, "hso").normal;
    },
    "standard_sources[Ellery Ferries Code of Conduct/Ellery Ferries Ltd].sector": (b: any) => {
      src(b, "coc").sector = "nonprofit";
    },
    "standard_sources[Port Ellery Harbour Standing Orders/Harbour Master].level": (b: any) => {
      src(b, "hso").level = "county";
    },
  };
  for (const [where, fn] of Object.entries<any>(changes)) {
    const c = combine([TEST, other(fn)]);
    assert.ok(c.ok, where);
    const mine = c.conflicts.filter((x: any) => x.at.startsWith("standard_sources"));
    assert.deepEqual(
      mine.map((x: any) => x.at),
      [where],
      where,
    );
    assert.ok(
      mine[0].values.length === 2 && mine[0].values.every((v: any) => v.profile && v.basis && "value" in v),
      where,
    );
    assert.equal(mine[0].code, "standard_sources", where);
    const field: any = where.split("].")[1];

    if (field.startsWith("series") || field === "cite" || field === "normal") {
      assert.equal(
        c.view.standard_sources.filter((s: any) => s.key === "harbour-master" && s.series && s.series.key === "hso")
          .length,
        0,
        `${where}: dropped`,
      );
      assert.equal(
        c.view.standard_sources.length,
        get(TEST).standard_sources.length - 1,
        `${where}: the other entries stand`,
      );
      continue;
    }
    const entries = c.view.standard_sources.filter(
      (s: any) =>
        s.source === (field === "sector" ? "Ellery Ferries Code of Conduct" : "Port Ellery Harbour Standing Orders"),
    );
    assert.ok(entries.length >= 1, `${where}: the entry stands`);
    const readers: any = { sector: (s: any) => s.sector, level: (s: any) => s.level };
    const read = readers[field];
    for (const s of entries) assert.equal(read(s), undefined, `${where}: withheld from every entry, never chosen`);
  }

  const c: any = combine([TEST, other(changes["standard_sources[harbour-master/hso].cite"])]).view;
  assert.ok(!c.standard_sources.some((s: any) => s.cite && rx(s.cite).test("HSO 03/07")));

  const g: any = combine([
    TEST,
    other((b: any) => {
      src(b, "hso").sector = "government";
    }),
  ]);
  assert.deepEqual(
    g.conflicts.filter((x: any) => x.at.startsWith("standard_sources")),
    [],
  );

  const add: any = combine([
    TEST,
    other((b: any) => {
      b.standard_sources.push({
        ...src(b, "hso"),
        key: "pilot-master",
        source: "Pilotage Orders",
        issuer: "Pilot Master",
      });
    }),
  ]);
  assert.deepEqual(
    add.conflicts.filter((x: any) => x.at.startsWith("standard_sources")),
    [],
  );
  assert.equal(add.view.standard_sources.filter((s: any) => s.key === "pilot-master").length, 1);

  assert.deepEqual(
    combine([FIRST, TEST]).conflicts.filter((x: any) => x.at.startsWith("standard_sources")),
    [],
  );
});

test("The first profile holds Oakland's AI, DGO, Special Order and Training Bulletin families and OUSD's BP/AR, each read on its primary pages", () => {
  const f: any = get(FIRST);
  const fam = f.standard_sources.filter((s: any) => s.series && s.kind !== "contract");
  assert.deepEqual(
    fam.map((s: any) => `${s.key}/${s.series.key}`),
    ["city-administrator/ai", "opd/dgo", "opd/so", "opd/tb", "ousd/bp", "ousd/ar", "calea/standards"],
  );
  const LEVEL: any = {
    ai: ["city", undefined],
    dgo: ["city", undefined],
    so: ["city", undefined],
    tb: ["city", undefined],
    bp: [undefined, "government"],
    ar: [undefined, "government"],
    standards: [undefined, "association"],
  };
  for (const s of fam) {
    const k = s.series.key;
    assert.equal(s.kind, k === "standards" ? "standard" : "policy", k);
    assert.deepEqual([s.level, s.sector], LEVEL[k], k);
    assert.equal(s.basis, "NOT_YET_REREAD", `${k}: not yet re-read since shipped`);
    assert.ok(
      FAMILIES[k].pages.length && FAMILIES[k].pages.every((u: any) => new URL(u).protocol === "https:"),
      `${k}: each page's address`,
    );
    assert.ok(typeof s.issuer === "string" && s.issuer.length > 5, `${k}: the office that owns the family`);

    for (const [line, number, normal = number] of FAMILIES[k].citations) {
      const c = cites(s, line);
      assert.ok(c, `${k}: ${line}`);
      assert.deepEqual([c.number, c.normal], [number, normal], `${k}: ${line}`);
    }
    for (const [line, number, portion] of FAMILIES[k].portions || [])
      assert.deepEqual([cites(s, line).number, cites(s, line).portion], [number, portion], line);

    for (const line of [...NOT_CITATIONS, ...(FAMILIES[k].not || [])] as any[])
      assert.equal(cites(s, line), null, `${k}: ${line}`);
    assert.equal(rx(s.cite).flags.includes("i") || false, false, `${k}: as printed, case kept`);
  }

  for (const s of fam)
    for (const [k, F] of Object.entries<any>(FAMILIES)) {
      if (k === s.series.key) continue;
      for (const [line] of F.citations) {
        if (/^BP\/AR/.test(line) && ["bp", "ar"].includes(s.series.key)) continue;
        assert.equal(cites(s, line), null, `${s.series.key} takes ${k}'s ${line}`);
      }
    }

  assert.deepEqual(
    f.standard_sources.filter((s: any) => s.kind === "standard").map((s: any) => s.issuer),
    ["Commission on Accreditation for Law Enforcement Agencies (CALEA)"],
  );
  assert.equal(cites(fam.at(-1), "Ref: CALEA\nStandards 15.1.1;").edition, undefined);
  assert.ok(!f.standard_sources.some((s: any) => s.basis === "UNMEASURED"));

  const v: any = combine([FIRST]).view.standard_sources.filter((s: any) => s.series && s.kind !== "contract");
  assert.deepEqual(
    v.map((s: any) => [s.series.key, s.profile]),
    fam.map((s: any) => [s.series.key, FIRST]),
  );
});

test("The test profile supplies series, sectors and policy_headers, unlike the first profile's", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  const fam = t.standard_sources.filter((s: any) => s.series);
  assert.ok(
    fam.some((s: any) => lawLevels.includes(s.level) && (s.sector ?? "government") === "government"),
    "a government's series at a level",
  );
  assert.ok(
    fam.some((s: any) => !own(s, "level") && s.sector === "government"),
    "a government's at no level",
  );
  assert.ok(
    fam.some((s: any) => s.sector === "company"),
    "a company's",
  );
  const std = fam.find((s: any) => s.kind === "standard");
  assert.ok(std && /\(\?<edition>/.test(std.cite.re), "a standard whose designation reads an edition");
  const n = fam.find((s: any) => s.normal);
  assert.ok(
    n && cites(n, "HSO 03/07").normal === cites(n, "HSO 3/07").normal,
    "a series whose normal removes formatting",
  );
  assert.ok(t.vocabulary.policy_headers.length);
  assert.deepEqual(
    [...new Set(t.vocabulary.policy_headers.map((h: any) => h.field))].sort(),
    [...policyHeaderFields].sort(),
  );

  const fk = new Set(f.standard_sources.filter((s: any) => s.series).map((s: any) => `${s.key}/${s.series.key}`));
  for (const s of fam) assert.ok(!fk.has(`${s.key}/${s.series.key}`), s.source);
  const fc = new Set(f.standard_sources.map((s: any) => s.cite.re));
  for (const s of fam) assert.ok(!fc.has(s.cite.re), s.source);
  const fh = new Set(f.vocabulary.policy_headers.map((h: any) => h.pattern.re));
  for (const h of t.vocabulary.policy_headers) assert.ok(!fh.has(h.pattern.re), h.pattern.re);
  walkFacts(t, (fact: any, path: any) => assert.equal(fact.basis, "TEST", path));
  assert.ok(validate(t).ok);
});

test("Vocabulary.policy_headers {field, pattern, basis}: a field from the nine header fields, a known key, unioned in combine; the first profile's labels as measured", () => {
  assert.ok(vocabularyKeys.includes("policy_headers"));
  assert.deepEqual(
    [...policyHeaderFields],
    ["type", "number", "title", "effective", "supersedes", "reference", "coordinator", "review_due", "revision_cycle"],
  );
  const A = "vocabulary.policy_headers[0]";
  for (const field of policyHeaderFields)
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.policy_headers[0].field = field;
      }).ok,
      field,
    );
  for (const bad of ["author", "Effective", "", undefined, 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.policy_headers[0].field = bad;
        }),
        "value_invalid",
        `${A}.field`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.policy_headers[0].pattern = { re: "(" };
      }),
      "pattern_invalid",
      `${A}.pattern`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.vocabulary.policy_headers[0].basis;
      }),
      "basis_missing",
      `${A}.basis`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.policy_headers[0].label = "x";
      }),
      "unknown_section",
      `${A}.label`,
    ),
  );
  assert.ok(!hasError(validate(get(TEST)), "unknown_vocabulary"));

  const u: any = combine([
    TEST,
    other((b: any) => {
      b.vocabulary.policy_headers.push({ field: "title", pattern: { re: "^Subject:" }, basis: "TEST" });
    }),
  ]);
  assert.deepEqual(u.conflicts, []);
  const v = u.view.vocabulary.policy_headers;
  assert.equal(v.length, get(TEST).vocabulary.policy_headers.length + 1);
  assert.deepEqual(
    v[0].bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );
  assert.equal(v.at(-1).pattern.re, "^Subject:");

  const f: any = get(FIRST).vocabulary.policy_headers;
  const fieldsOf = (line: any) => new Set(f.filter((e: any) => rx(e.pattern).test(line)).map((e: any) => e.field));
  for (const [k, F] of Object.entries<any>(FAMILIES))
    for (const [field, line, hit = true] of F.headers)
      assert.equal(fieldsOf(line).has(field), hit, `${k} ${field}: ${JSON.stringify(line)}`);
  for (const line of NOT_HEADERS) assert.deepEqual([...fieldsOf(line)], [], line);
  for (const e of f) assert.equal(e.basis, "NOT_YET_REREAD");

  const lines = Object.values(FAMILIES).flatMap((F: any) =>
    F.headers.filter((h: any) => h[2] !== false).map((h: any) => h[1]),
  );
  for (const e of f)
    assert.ok(
      lines.some((l: any) => rx(e.pattern).test(l)),
      e.pattern.re,
    );
});

test("isLocale(value) is true exactly when validate accepts it as locale.value; never throws", () => {
  const values: any = [
    "en",
    "en-US",
    "fr-CA",
    "zh-Hant-TW",
    "es-419",
    "en-GB",
    "",
    "en_US",
    "en-US,fr",
    "en US",
    "e",
    "en--US",
    "toolonglanguage",
    " en",
    "EN-us",
    3,
    null,
    undefined,
    {},
    [],
    ["en"],
    true,
    Symbol("en"),
  ];
  for (const v of values) {
    const p = get(TEST);
    p.locale.value = v;
    const accepted = !validate(p).errors.some((e: any) => e.path === "locale.value");
    assert.equal(isLocale(v), accepted, String(typeof v === "symbol" ? "symbol" : JSON.stringify(v)));
    assert.equal(typeof isLocale(v), "boolean");
  }
  assert.equal(isLocale("en-US"), true);
  assert.equal(isLocale("en_US"), false);
  const trap = new Proxy(
    {},
    {
      get() {
        throw new Error("boom");
      },
    },
  );
  assert.equal(isLocale(trap), false);
  assert.equal((isLocale as any)(), false);
});

test("An agency's decisions are a source kind beside a court's, a kind of norm with a level, ranked like any other", () => {
  assert.ok(standardSourceKinds.includes("agency"), "agency is a kind of norm");
  const t: any = get(TEST);
  const a: any = t.standard_sources.find((s: any) => s.kind === "agency");
  assert.equal(a.level, "county");
  assert.ok(rx(a.cite).test("as held in MHC Decision 24-117, the berth fee"));
  const i: any = t.standard_sources.indexOf(a);
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.standard_sources[i].level;
      }),
      "level_unknown",
      `standard_sources[${i}].level`,
    ),
    "an agency's source has a level",
  );
  assert.ok(
    breakT((p: any) => {
      p.law_ranks.push({ kind: "agency", level: "county", rank: 5, basis: "TEST" });
    }).ok,
  );
  const v: any = combine([TEST]).view.standard_sources;
  assert.deepEqual(
    v.filter((s: any) => s.kind === "agency").map((s: any) => [s.source, s.level]),
    [["Marlow Harbour Commission decisions", "county"]],
  );
});

test("A contracts source is a standard_sources entry of kind contract: never a kind of norm, never ranked, keyed with its series", () => {
  assert.ok(!(standardSourceKinds as readonly string[]).includes("contract"), "a contract is not a kind of norm");
  const t: any = get(TEST);
  const c: any = src(t, "contract");
  assert.equal(c.kind, "contract");
  assert.equal(c.key, "port-ellery");
  assert.deepEqual(cites(c, "under Port Ellery Contract No. 2025-031, clause 4"), {
    number: "2025-031",
    normal: "2025-031",
    portion: undefined,
    edition: undefined,
  });
  const i: any = at(t, "contract");
  assert.ok(
    breakT((p: any) => {
      delete p.standard_sources[i].level;
      p.standard_sources[i].sector = "company";
    }).ok,
    "like a policy's, a contracts source has a level or a sector",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.standard_sources[i].level;
      }),
      "sector_unknown",
      `standard_sources[${i}].sector`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.law_ranks.push({ kind: "contract", level: "city", rank: 6, basis: "TEST" });
      }),
      "rank_invalid",
    ),
    "a contract has no rank among the law",
  );
  const asLaw: any = (source: any) =>
    breakT((p: any) => {
      p.action_kinds[0].laws = [source];
    });
  assert.ok(
    hasError(asLaw(c.source), "law_unknown", "action_kinds[0].laws[0]"),
    "a kind's law never names a contracts source",
  );
  const agency: any = t.standard_sources.find((s: any) => s.kind === "agency");
  assert.equal(asLaw(agency.source).ok, true, "control: a kind's law may name a standard source of a kind of norm");
  const v: any = combine([TEST]).view.standard_sources;
  assert.deepEqual(
    v.filter((s: any) => s.kind === "contract").map((s: any) => [s.source, s.key, s.series.key]),
    [["Port Ellery Contracts", "port-ellery", "contract"]],
  );
});

test("The first profile holds the City of Oakland's purchase orders as a contracts source, read in the city's own Contract Authority Reports", () => {
  const f: any = get(FIRST);
  const c: any = f.standard_sources.filter((s: any) => s.kind === "contract");
  assert.deepEqual(
    c.map((s: any) => [s.source, s.key, s.series.key, s.level, s.sector]),
    [
      ["City of Oakland purchase orders", "city-of-oakland", "po", "city", undefined],
      ["Alameda County SOCSA contracts", "alameda-county", "socsa", "county", undefined],
      ["Alameda County PHSVC contracts", "alameda-county", "phsvc", "county", undefined],
      ["Alameda County procurement contracts", "alameda-county", "procurement", "county", undefined],
    ],
  );
  const po: any = c[0];
  assert.ok(
    po.basis.split("; ").every((b: any) => /^2026-12-21 https:\/\/\S+\.pdf$/.test(b)),
    "dated readings of the reports",
  );
  // Lines as the FY 2019-20 and FY 2020-21 reports' Attachment A print them.
  for (const [line, number] of [
    ["PWA CITYWIDE BOLTS AND FITTINGS HARDWARE CPO 2018000068, REQ# 202001745", "2018000068"],
    ["ADMINP, PWA - FLEET, EQUIPMENT AND PARTS REPAIR SERVICES, CPO 2018004930, NO", "2018004930"],
    ["PWA OPW 912.00 RFQ ON-CALL CONSTRUCTION SERVICES, CPO 2019001509, REQ 202002742", "2019001509"],
    ["ADMINS: DHS, PROGRAM EVALUATION SERVICE, REPLACEMENT FOR PO 2019006168, PER", "2019006168"],
    ["PWA , TO PAY SPO# 2020002152, INV# 087347 ONLY, PER REQ# 202002482", "2020002152"],
  ] as const) {
    const m = cites(po, line);
    assert.ok(m, line);
    assert.deepEqual([m.number, m.normal], [number, number], line);
  }
  // Near-misses from the same reports, and forms one digit or one word away.
  for (const line of [
    "ADMINS: HSD, LIFELINE SYSTEMS COMPANY FY19-20 INVOICES, PER REQ# 2021003184",
    "PER REQ# 202002482",
    "5050P-2020-0001504",
    "PROTELESIS CORPORATION Contract Number AR627, PER REQ # 202104038",
    "DHS, PO TO PAY INVOICES, CITY ADMIN AUTHORISES PAYMENT, REQ 202008797",
    "FMA SUBSCRIPTION LEASEACCELERATOR NEEDS SPO",
    "ADMINS, PWA, Agreement #WP12915 - GUARDRAIL work",
    "Resolution No. 88274 C.M.S.",
    "PO 201900616",
    "PO 20190061681",
    "PO 3019006168",
    "XPO 2019006168",
    "po 2019006168",
    "P.O. Box 2019006168",
    // From the city's own pages and Single Audit Reports: a State Clearinghouse number, a state agency's contract,
    // a capital project, the agreement form's empty field, and an unlabelled number in the County awards schedule.
    "Office of Planning & Research under State Clearinghouse No. 2015022038. The Draft",
    "Community Center Project SCH#2015022038",
    "Contract No. 22F-5002, Project No. 1005640-41 (Regular)",
    "PROJECT NO.: 1003447 BALLFIELD WIRING HAZARD MITIGATION",
    "Contract Purchase Order No.",
    "Winter Shelter Program 24632 2023003522 100,000",
    "Henry J. Robinson Multi-Service Center 900163 2023013345 366,955",
    "8. Sanctuary Contracting Ordinance – CPO – Annual Report – review and take possible action.",
  ])
    assert.equal(cites(po, line), null, line);
  for (const line of [
    ...NOT_CITATIONS,
    ...Object.values<any>(FAMILIES).flatMap((F: any) => F.citations.map((x: any) => x[0])),
  ])
    assert.equal(cites(po, line), null, `takes ${line}`);
  for (const s of f.standard_sources.filter((x: any) => x !== po))
    assert.equal(rx(s.cite).test("CPO 2018004930"), false, `${s.source} takes a purchase order`);

  const v: any = combine([FIRST]).view.standard_sources.find((s: any) => s.kind === "contract");
  assert.deepEqual([v.key, v.series, v.profile], ["city-of-oakland", { key: "po", label: "Purchase order" }, FIRST]);
});

test("The first profile holds Alameda County's SOCSA and PHSVC contracts, read in the city's Single Audit Reports", () => {
  const f: any = get(FIRST);
  const [po, socsa, phsvc]: any[] = f.standard_sources.filter((s: any) => s.kind === "contract");
  for (const s of [socsa, phsvc]) {
    assert.equal(s.issuer, "Alameda County");
    assert.ok(
      s.basis.split("; ").every((b: any) => /^2026-12-21 https:\/\/www\.oaklandca\.gov\/\S+\.pdf$/.test(b)),
      "dated readings of the reports",
    );
  }
  // Lines of the Supplemental Schedule of Expenditures of Alameda County Awards, FY 2005, 2008, 2009, 2010, 2014, 2016.
  for (const [s, line, number] of [
    [socsa, "Senior Companion Program - FY07-08 SOCSA-900163 SE08-141 $ 21,742", "900163"],
    [socsa, "Henry J. Robinson Multi-Service Center - FY 2006-08 SOCSA-6217 SE06-MO44 278,502", "6217"],
    [socsa, "Henry J. Robinson Multi-Service Center SOCSA-7418 C-2879 241,444", "7418"],
    [socsa, "Information and Assistance (Outreach) 13349 SOCSA-900163 $ 48,118", "900163"],
    [phsvc, "Tobacco Control Program CONTRACT PHSVC-2270 15,000", "2270"],
    [phsvc, "Tobacco Control Program - FY 2007-08 CONTRACT PHSVC-4305 22,630", "4305"],
    [phsvc, "Tobacco Control Program N/A PHSVC-2917 16,574", "2917"],
    [phsvc, "Tobacco Control Program CONTRACT PHSVC-5940 15,000", "5940"],
  ] as const) {
    const m = cites(s, line);
    assert.ok(m, line);
    assert.deepEqual([m.number, m.normal], [number, number], line);
  }
  // The schedules' unlabelled numbers, other bodies' numbers beside them, and forms one character away.
  for (const line of [
    "Winter Shelter Program 24632 2023003522 100,000",
    "Safe Routes to School 900163 20890 $ 34,566",
    "Henry J. Robinson Multi-Service Center C-12902 3911 113,331",
    "Linkages/Respite C-93-1058 SE06-206 3,793",
    "Winter Shelter Program C2004-423 N/A 53,632",
    "Target Case Management MOU SEO-136 230,591",
    "CNG Fueling Station, Oakland Program CONTRACT 03-ALA-08 225,569",
    "Contract No. 23F-4002, Project No. 1005642-43",
    "Emergency Shelter Grants Program 14.231 E-13-MC-06-0013 430,897 411,045",
    "SOCSA-900",
    "SOCSA-9001634",
    "SOCSA 900163",
    "socsa-900163",
    "XSOCSA-900163",
    "PHSVC-294",
    "PHSVC-29170",
    "PHSVC 2917",
    "phsvc-2917",
    "CPO 2018004930",
  ])
    for (const s of [socsa, phsvc]) assert.equal(cites(s, line), null, `${s.source} takes ${line}`);
  for (const line of [
    ...NOT_CITATIONS,
    ...Object.values<any>(FAMILIES).flatMap((F: any) => F.citations.map((x: any) => x[0])),
  ])
    for (const s of [socsa, phsvc]) assert.equal(cites(s, line), null, `${s.source} takes ${line}`);
  // No other source takes a County number, so instrumentKey's first match is the County's own source.
  for (const [own, line] of [
    [socsa, "SOCSA-900163"],
    [phsvc, "CONTRACT PHSVC-2917"],
  ] as const)
    for (const s of f.standard_sources.filter((x: any) => x !== own))
      assert.equal(rx(s.cite).test(line), false, `${s.source} takes ${line}`);
  assert.equal(cites(po, "SOCSA-900163"), null);

  const v: any[] = combine([FIRST]).view.standard_sources.filter((s: any) => s.key === "alameda-county");
  assert.deepEqual(
    v.map((s: any) => [s.series, s.level]),
    [
      [{ key: "socsa", label: "SOCSA contract" }, "county"],
      [{ key: "phsvc", label: "PHSVC contract" }, "county"],
      [{ key: "procurement", label: "Procurement contract" }, "county"],
    ],
  );
});

test("The first profile holds Alameda County's procurement contracts, read in the County's own Board letters and contracts", () => {
  const f: any = get(FIRST);
  const pc: any = f.standard_sources.find((s: any) => s.source === "Alameda County procurement contracts");
  assert.deepEqual([pc.kind, pc.issuer, pc.level, pc.key], ["contract", "Alameda County", "county", "alameda-county"]);
  assert.ok(
    pc.basis
      .split("; ")
      .every((b: any) => /^2026-12-21 https:\/\/agendadocsearch\.acgov\.org\/api\/documents\/[0-9a-f-]+$/.test(b)),
    "dated readings of the documents",
  );
  // Lines as the Board letters of 15 December 2026 and the CBO master contract amendment print them.
  for (const [line, number] of [
    ["A. City of Fremont, Procurement Contract No. 30860, in the amount of $40,000, and", "30860"],
    ["B. City of San Leandro, Procurement Contract No. 30862, in the amount of $40,000.", "30862"],
    ["(Procurement Contract No. 30891), in the amount of $37,500.", "30891"],
    ["(Procurement\nContract No. 30894), in the amount of $37,500;", "30894"],
    ["Contract (Master Contract No. 901416, Procurement Contract No. 25080) with", "25080"],
    ["Procurement Contract #: 25080", "25080"],
  ] as const) {
    const m = cites(pc, line);
    assert.ok(m, line);
    assert.deepEqual([m.number, m.normal], [number, number], line);
  }
  // Near-misses from the same documents, other County numbers, and forms one character away.
  for (const line of [
    "Reference Master Contract #: 901416",
    "Master Contract No. 901416",
    "PO #: 19922",
    "REQUEST FOR PROPOSAL NO. 2026-ACSSA-AAA-SENR",
    "Resolution No. 2026-625",
    "Procurement Contract No. 3086",
    "Procurement Contract No. 308600",
    "procurement contract no. 30860",
    "Procurement Contract 30860",
    "SOCSA-900163",
    "CONTRACT PHSVC-2917",
    "CPO 2018004930",
    ...NOT_CITATIONS,
    ...Object.values<any>(FAMILIES).flatMap((F: any) => F.citations.map((x: any) => x[0])),
  ])
    assert.equal(cites(pc, line), null, line);
  // No two contracts sources of the profile take the same line.
  const contracts: any[] = f.standard_sources.filter((s: any) => s.kind === "contract");
  for (const line of [
    "CPO 2018004930",
    "SOCSA-900163",
    "CONTRACT PHSVC-2917",
    "Procurement Contract No. 30860",
    "Procurement Contract #: 25080",
  ])
    assert.equal(contracts.filter((s: any) => rx(s.cite).test(line)).length, 1, line);
  for (const s of f.standard_sources.filter((x: any) => x !== pc))
    assert.equal(rx(s.cite).test("Procurement Contract No. 30860"), false, `${s.source} takes a procurement contract`);
});

// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
test("A contracts source may mark whether its body publishes its contract numbers; no other source may, and profiles that disagree withhold the mark", () => {
  const t: any = get(TEST);
  const i: any = at(t, "contract");
  const marked: any = (publication: any) =>
    breakT((p: any) => {
      p.standard_sources[i].publication = publication;
    });
  assert.equal(marked({ published: false, basis: "TEST" }).ok, true, "unpublished at source");
  assert.equal(marked({ published: true, basis: "TEST" }).ok, true, "published");
  assert.ok(
    hasError(
      marked({ published: "no", basis: "TEST" }),
      "value_invalid",
      `standard_sources[${i}].publication.published`,
    ),
  );
  assert.ok(hasError(marked(false), "value_invalid", `standard_sources[${i}].publication`));
  assert.ok(
    hasError(marked({ published: false }), "basis_missing", `standard_sources[${i}].publication.basis`),
    "the mark names its basis",
  );
  assert.ok(
    hasError(
      marked({ published: false, basis: "TEST", seen: 1 }),
      "unknown_section",
      `standard_sources[${i}].publication.seen`,
    ),
  );
  const policy: any = t.standard_sources.findIndex((s: any) => s.kind === "policy");
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.standard_sources[policy].publication = { published: false, basis: "TEST" };
      }),
      "value_invalid",
      `standard_sources[${policy}].publication`,
    ),
    "only a contracts source carries the mark",
  );
  const unpublished: any = (p: any) => {
    src(p, "contract").publication = { published: false, basis: "TEST" };
  };
  const kept: any = combine([TEST, other(unpublished)]);
  assert.deepEqual(kept.conflicts.filter((x: any) => x.at.startsWith("standard_sources")).length, 1);
  assert.equal(
    kept.view.standard_sources.find((s: any) => s.kind === "contract").publication,
    undefined,
    "a mark only one profile gives is withheld where another gives the source unmarked",
  );
  const both: any = combine([
    other(unpublished),
    { ...other(unpublished), id: "test-third", name: "Third", covers: ["Third"] },
  ]);
  assert.deepEqual(both.view.standard_sources.find((s: any) => s.kind === "contract").publication.published, false);
});
