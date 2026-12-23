import assert from "node:assert/strict";
import { test } from "node:test";
import { bodies, officeRecords, persons } from "./fixtures/legistar.ts";
import { applyForm, combine, get, idSpaces, validate, vocabularyKeys, walkFacts } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));
const breakT: any = (fn: any) => {
  const p = get(TEST);
  fn(p);
  return validate(p);
};
const breakF: any = (fn: any) => {
  const p = get(FIRST);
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
const cp: any = (p: any, role: any) => p.counterparties.find((c: any) => c.role === role);
const BODIES: any[] = bodies;
const OFFICE_RECORDS: any[] = officeRecords;
const PERSONS: any[] = persons;

const reads: any = (p: any, scheme: any, value: any) => {
  const x = p.identifier_schemes.find((s: any) => s.scheme === scheme);
  const f = p.spaces[x.space].forms.find((y: any) => y.form === x.form);
  return applyForm(f, value);
};

test("Spaces: body and office are known spaces, judged by their forms, carried in the view", () => {
  for (const sp of ["body", "office"] as any[]) {
    assert.ok(idSpaces.includes(sp), sp);
    for (const id of [FIRST, TEST] as any[]) assert.ok(get(id).spaces[sp].forms.length, `${id} ${sp}`);
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.spaces[sp].forms[0].pattern = { re: "(" };
        }),
        "pattern_invalid",
        `spaces.${sp}.forms[0].pattern`,
      ),
      sp,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.spaces[sp].forms[0].normal = [{ group: 3 }];
        }),
        "normal_invalid",
        `spaces.${sp}.forms[0].normal[0]`,
      ),
      sp,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.spaces[sp].forms.push({ ...p.spaces[sp].forms[0] });
        }),
        "duplicate_form",
        `spaces.${sp}.forms[1].form`,
      ),
      sp,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.spaces[sp].kinds = [];
        }),
        "unknown_section",
        `spaces.${sp}.kinds`,
      ),
      `${sp}: kinds are enactment's only`,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          delete p.spaces[sp].forms[0].basis;
        }),
        "basis_missing",
        `spaces.${sp}.forms[0].basis`,
      ),
      sp,
    );
    assert.ok(
      combine([FIRST]).view.spaces[sp].forms.every((f: any) => f.profile === FIRST),
      sp,
    );
  }

  assert.ok(
    breakT((p: any) => {
      p.spaces.body.forms.push({
        form: "harbour-body",
        pattern: { re: "^H(\\d)$" },
        normal: ["H", { group: 1 }],
        basis: "TEST",
      });
      p.crosswalks.push({
        space: "body",
        forms: ["minute-body", "harbour-body"],
        pairs: [["B-01", "H1"]],
        source: "1a".repeat(32),
        basis: "TEST",
      });
    }).ok,
  );

  const f: any = get(FIRST);
  const body = f.spaces.body.forms[0],
    office = f.spaces.office.forms[0];
  for (const b of BODIES) assert.equal(applyForm(body, String(b.BodyId)), String(b.BodyId));
  for (const r of OFFICE_RECORDS) assert.equal(applyForm(office, String(r.OfficeRecordId)), String(r.OfficeRecordId));
  for (const bad of ["", "B1", "1.5", "-1", "12345678"] as any[]) {
    assert.equal(applyForm(office, bad), null, bad);
  }
  for (const bad of ["", "x1", "1234567"] as any[]) assert.equal(applyForm(body, bad), null, bad);
});

test("Vote_values {value, label, citation, basis} and response_statuses {status, label, citation, basis}: known keys, none twice, value_invalid otherwise", () => {
  for (const [key, name] of [
    ["vote_values", "value"],
    ["response_statuses", "status"],
  ] as any[]) {
    const at = `vocabulary.${key}[0]`;
    assert.ok(vocabularyKeys.includes(key), key);
    assert.ok(!hasError(validate(get(TEST)), "unknown_vocabulary"), key);
    for (const good of ["aye", "no_vote", "a1"] as any[])
      assert.ok(
        breakT((p: any) => {
          p.vocabulary[key][0][name] = good;
        }).ok,
        `${key} ${good}`,
      );
    for (const bad of ["Aye", "1st", "no vote", "", 3, null, undefined] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            p.vocabulary[key][0][name] = bad;
          }),
          "value_invalid",
          `${at}.${name}`,
        ),
        `${key} ${String(bad)}`,
      );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key][1][name] = p.vocabulary[key][0][name];
        }),
        "value_invalid",
        `vocabulary.${key}[1].${name}`,
      ),
      `${key}: twice`,
    );
    for (const f of ["label", "citation"] as any[])
      for (const bad of ["", "  ", 3, undefined] as any[])
        assert.ok(
          hasError(
            breakT((p: any) => {
              p.vocabulary[key][0][f] = bad;
            }),
            "value_invalid",
            `${at}.${f}`,
          ),
          `${key} ${f} ${String(bad)}`,
        );
    assert.ok(
      hasError(
        breakT((p: any) => {
          delete p.vocabulary[key][0].basis;
        }),
        "basis_missing",
        `${at}.basis`,
      ),
      key,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key][0].pattern = { re: "x" };
        }),
        "unknown_section",
        `${at}.pattern`,
      ),
      `${key}: data, not a pattern`,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key][0] = "aye";
        }),
        "value_invalid",
        at,
      ),
      key,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key] = {};
        }),
        "value_invalid",
        `vocabulary.${key}`,
      ),
      key,
    );
    assert.ok(
      hasError(
        breakF((p: any) => {
          p.vocabulary[key] = [{ [name]: "x", label: "X", citation: "C", basis: "TEST" }];
        }),
        "basis_invalid",
        `${at}.basis`,
      ),
      `${key}: TEST only in a test profile`,
    );
    assert.ok(
      breakF((p: any) => {
        p.vocabulary[key] = [{ [name]: "x", label: "X", citation: "C", basis: "2026-10-01 source 1" }];
      }).ok,
      `${key} in a real profile`,
    );

    const u = combine([
      TEST,
      other((b: any) => {
        b.vocabulary[key][0].basis = "TEST";
        b.vocabulary[key].push({ [name]: "recused", label: "Recused", citation: "Other § 1", basis: "TEST" });
      }),
    ]);
    assert.deepEqual(u.conflicts, []);
    const v = u.view.vocabulary[key];
    assert.deepEqual(
      v.map((e: any) => e[name]),
      [...get(TEST).vocabulary[key].map((e: any) => e[name]), "recused"],
      key,
    );
    assert.deepEqual(
      v[0].bases.map((b: any) => b.profile),
      [TEST, "test-other"],
      key,
    );
    assert.equal(v.at(-1).profile, "test-other");

    const l = combine([
      TEST,
      other((b: any) => {
        b.vocabulary[key][0].label = "Another label";
      }),
    ]);
    assert.deepEqual(l.conflicts, []);
    assert.equal(
      l.view.vocabulary[key].filter((e: any) => e[name] === get(TEST).vocabulary[key][0][name]).length,
      2,
      key,
    );

    if (key === "vote_values")
      assert.deepEqual(
        combine([FIRST]).view.vocabulary[key].map((e: any) => [
          e.label,
          e.basis === "NOT_YET_REREAD" && /minutes/.test(e.citation),
        ]),
        [
          ["Aye", false],
          ["Excused", false],
          ["No", true],
          ["Abstained", true],
          ["Absent", true],
          ["Recused", true],
        ],
        "a word no vote read has says that it is the minutes', and that its source is not yet read",
      );
    else
      assert.ok(
        combine([FIRST]).view.vocabulary[key].every(
          (e: any) => e.applies_to === "grand_jury" && /933\.05/.test(e.citation),
        ),
        key,
      );
    const none = get(TEST);
    delete none.vocabulary[key];
    none.id = "test-none";
    assert.ok(validate(none).ok);
    assert.equal(combine([none]).view.vocabulary[key], undefined, key);
    assert.equal(combine([]).view.vocabulary, undefined);
  }
});

test("A counterparty's ids {office?, body?}, within {label, kind, ids} and organisation: scheme_invalid for an identifier, value_invalid otherwise", () => {
  const t: any = get(TEST);
  const i = t.counterparties.findIndex((c: any) => c.ids);
  const C = `counterparties[${i}]`;
  const c = (p: any) => p.counterparties[i];
  assert.ok(i >= 0 && validate(t).ok);

  for (const [field, kind] of [
    ["office", "office"],
    ["body", "body"],
  ] as any[]) {
    const at = `${C}.ids.${field}`;
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).ids[field].scheme = "nowhere";
        }),
        "scheme_invalid",
        `${at}.scheme`,
      ),
      `${field} unknown scheme`,
    );
    const wrongKind = kind === "office" ? "ellery_body" : "ellery_seat";
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).ids[field].scheme = wrongKind;
        }),
        "scheme_invalid",
        `${at}.scheme`,
      ),
      `${field} scheme of another kind`,
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).ids[field].scheme = "ellery_person";
        }),
        "scheme_invalid",
        `${at}.scheme`,
      ),
      `${field} a person scheme`,
    );
    for (const bad of ["", "  ", 1, null, undefined] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            c(p).ids[field].id = bad;
          }),
          "scheme_invalid",
          `${at}.id`,
        ),
        `${field} id ${String(bad)}`,
      );
    for (const bad of ["B-01", null, [], 3] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            c(p).ids[field] = bad;
          }),
          "scheme_invalid",
          at,
        ),
        `${field} ${JSON.stringify(bad)}`,
      );
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).ids[field].valid = "2026";
        }),
        "unknown_section",
        `${at}.valid`,
      ),
    );
    assert.ok(
      breakT((p: any) => {
        delete c(p).ids[field];
      }).ok,
      `${field} alone is optional`,
    );
  }

  assert.ok(
    breakT((p: any) => {
      p.identifier_schemes.find((x: any) => x.scheme === "ellery_body").entity_kinds = ["office", "body"];
      c(p).ids.office.scheme = "ellery_body";
    }).ok,
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.identifier_schemes = p.identifier_schemes.filter((x: any) => x.scheme !== "ellery_seat");
      }),
      "scheme_invalid",
      `${C}.ids.office.scheme`,
    ),
  );
  for (const bad of [{}, "B-01", [], null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).ids = bad;
        }),
        "value_invalid",
        `${C}.ids`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).ids.seat = { scheme: "ellery_seat", id: "SEAT-001" };
      }),
      "unknown_section",
      `${C}.ids.seat`,
    ),
  );

  const W = `${C}.within`;
  for (const bad of ["", 3, undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).within.label = bad;
        }),
        "value_invalid",
        `${W}.label`,
      ),
      String(bad),
    );
  for (const bad of ["Institution", "", undefined, 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).within.kind = bad;
        }),
        "value_invalid",
        `${W}.kind`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).within.kind = "body";
      }),
      "scheme_invalid",
      `${W}.ids[0].scheme`,
    ),
    "the institution scheme identifies no body",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).within.ids[0].scheme = "nowhere";
      }),
      "scheme_invalid",
      `${W}.ids[0].scheme`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).within.ids[0].id = "";
      }),
      "scheme_invalid",
      `${W}.ids[0].id`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).within.ids = { scheme: "marlow_registry", id: "MR0001" };
      }),
      "value_invalid",
      `${W}.ids`,
    ),
  );
  assert.ok(
    breakT((p: any) => {
      c(p).within.ids = [];
    }).ok,
    "named with no identifier held",
  );
  for (const bad of ["City of Port Ellery", null, []] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).within = bad;
        }),
        "value_invalid",
        W,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).within.sector = "government";
      }),
      "unknown_section",
      `${W}.sector`,
    ),
  );

  for (const bad of ["Selectboard", "", 3, "1x"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          c(p).organisation = bad;
        }),
        "value_invalid",
        `${C}.organisation`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        c(p).organisation = "town_meeting";
      }),
      "value_invalid",
      `${C}.organisation`,
    ),
    "a key no body variant names",
  );
  assert.ok(
    breakT((p: any) => {
      c(p).organisation = "harbour_commission";
    }).ok,
  );
  assert.ok(
    breakT((p: any) => {
      delete c(p).ids;
      delete c(p).within;
      delete c(p).organisation;
    }).ok,
    "all three optional",
  );

  const all: any = breakT((p: any) => {
    c(p).ids.body = { scheme: "nowhere", id: "" };
    c(p).organisation = "nobody";
  });
  assert.deepEqual(
    all.errors.map((e: any) => [e.path, e.code]),
    [
      [`${C}.ids.body.scheme`, "scheme_invalid"],
      [`${C}.ids.body.id`, "scheme_invalid"],
      [`${C}.organisation`, "value_invalid"],
    ],
  );
});

test("Combine: a counterparty's ids, within and organisation under one role and body are one value per key", () => {
  const t: any = get(TEST);
  const sb = (p: any) => cp(p, "Selectboard");

  const same: any = combine([TEST, other(() => {})]);
  assert.deepEqual(same.conflicts, []);
  const s = same.view.counterparties.filter((x: any) => x.role === "Selectboard");
  assert.equal(s.length, 1);
  assert.deepEqual([s[0].ids, s[0].within, s[0].organisation], [sb(t).ids, sb(t).within, sb(t).organisation]);
  assert.deepEqual(
    s[0].bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );

  const changes: any = {
    ids: (b: any) => {
      sb(b).ids.body.id = "B-02";
    },
    within: (b: any) => {
      sb(b).within.label = "Port Ellery Borough";
    },
    organisation: (b: any) => {
      sb(b).organisation = "harbour_commission";
    },
  };
  for (const [f, fn] of Object.entries<any>(changes)) {
    const c = combine([TEST, other(fn)]);
    assert.ok(c.ok, f);
    assert.deepEqual(
      c.conflicts.map((x: any) => x.at),
      [`counterparties[Selectboard/Port Ellery Selectboard].${f}`],
      f,
    );
    const x = c.conflicts[0];
    assert.ok(
      x.values.length === 2 &&
        x.values.every((v: any) => v.profile && v.basis && "value" in v) &&
        x.code === "counterparties",
      f,
    );
    const k = c.view.counterparties.filter((y: any) => y.role === "Selectboard");
    assert.equal(k.length, 1, `${f}: the office is kept once`);
    assert.equal(k[0][f], undefined, `${f}: withheld, never chosen`);
    for (const g of Object.keys(changes).filter((y: any) => y !== f))
      assert.deepEqual(k[0][g], sb(t)[g], `${f}: ${g} stands`);
  }

  const one: any = combine([
    TEST,
    other((b: any) => {
      delete sb(b).ids;
      delete sb(b).within;
      delete sb(b).organisation;
    }),
  ]);
  assert.deepEqual(one.conflicts, []);
  assert.deepEqual(one.view.counterparties.find((y: any) => y.role === "Selectboard").ids, sb(t).ids);

  assert.equal(combine([TEST]).view.counterparties.find((y: any) => y.role === "Town Clerk").ids, undefined);
});

test("Member_types [{member_type, capacity, organisation?, basis}]: as written, once per body and once for all, capacity elected or appointed; one value per type and body in combine", () => {
  const at = "vocabulary.member_types[0]";
  assert.ok(vocabularyKeys.includes("member_types"));
  for (const capacity of ["elected", "appointed"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.member_types[0].capacity = capacity;
      }).ok,
      capacity,
    );
  for (const bad of ["undetermined", "Elected", "", null, undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.member_types[0].capacity = bad;
        }),
        "value_invalid",
        `${at}.capacity`,
      ),
      String(bad),
    );
  for (const good of ["Member", "Vice Chair", "Ex-Officio (non-voting)"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.member_types[0].member_type = good;
      }).ok,
      good,
    );
  for (const bad of ["", "  ", 3, null, undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.member_types[0].member_type = bad;
        }),
        "value_invalid",
        `${at}.member_type`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.member_types[1].member_type = p.vocabulary.member_types[0].member_type;
      }),
      "value_invalid",
      "vocabulary.member_types[1].member_type",
    ),
    "a type twice",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.member_types[0].label = "x";
      }),
      "unknown_section",
      `${at}.label`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.vocabulary.member_types[0].basis;
      }),
      "basis_missing",
      `${at}.basis`,
    ),
  );

  const v: any = combine([TEST]).view.vocabulary.member_types;
  assert.deepEqual(
    v.map((e: any) => [e.member_type, e.capacity]),
    get(TEST).vocabulary.member_types.map((e: any) => [e.member_type, e.capacity]),
  );
  assert.equal(
    v.find((e: any) => e.member_type === "Chair"),
    undefined,
  );

  const same: any = combine([TEST, other(() => {})]);
  assert.deepEqual(same.conflicts, []);
  assert.deepEqual(
    same.view.vocabulary.member_types[0].bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );
  const c: any = combine([
    TEST,
    other((b: any) => {
      b.vocabulary.member_types[0].capacity = "appointed";
    }),
  ]);
  const type: any = get(TEST).vocabulary.member_types[0].member_type;
  assert.deepEqual(
    c.conflicts.map((x: any) => x.at),
    [`vocabulary.member_types[${type}]`],
  );
  assert.deepEqual(
    c.conflicts[0].values.map((x: any) => [x.profile, x.value]),
    [
      [TEST, "elected"],
      ["test-other", "appointed"],
    ],
  );
  assert.equal(c.conflicts[0].code, "vocabulary");
  assert.equal(
    c.view.vocabulary.member_types.find((e: any) => e.member_type === type),
    undefined,
    "withheld, never chosen",
  );
  assert.equal(c.view.vocabulary.member_types.length, get(TEST).vocabulary.member_types.length - 1);

  const O = (p: any) => p.vocabulary.member_types.findIndex((e: any) => e.organisation);
  const oi = O(get(TEST));
  assert.ok(oi >= 0, "the test profile maps a type for one body");
  assert.ok(
    breakT((p: any) => {
      p.vocabulary.member_types[oi].organisation = "selectboard";
    }).ok,
  );
  for (const bad of ["Harbour Commission", "town_meeting", "", 3, null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.member_types[oi].organisation = bad;
        }),
        "value_invalid",
        `vocabulary.member_types[${oi}].organisation`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.member_types.push({ ...p.vocabulary.member_types[oi], capacity: "appointed" });
      }),
      "value_invalid",
      `vocabulary.member_types[${get(TEST).vocabulary.member_types.length}].member_type`,
    ),
    "a type twice for one body",
  );
  const tt: any = get(TEST).vocabulary.member_types[oi].member_type;
  assert.ok(
    get(TEST).vocabulary.member_types.some((e: any) => e.member_type === tt && !e.organisation),
    "the same type for all bodies stands beside it",
  );
  const ob: any = combine([
    TEST,
    other((b: any) => {
      b.vocabulary.member_types[oi].capacity = "appointed";
    }),
  ]);
  assert.deepEqual(
    ob.conflicts.map((x: any) => x.at),
    [`vocabulary.member_types[${tt}/harbour_commission]`],
    "keyed by type and body",
  );
  assert.ok(
    ob.view.vocabulary.member_types.some((e: any) => e.member_type === tt && !e.organisation),
    "the all-bodies entry stands",
  );

  const add: any = combine([
    TEST,
    other((b: any) => {
      b.vocabulary.member_types.push({ member_type: "Alternate", capacity: "appointed", basis: "TEST" });
    }),
  ]);
  assert.deepEqual(add.conflicts, []);
  assert.equal(add.view.vocabulary.member_types.at(-1).member_type, "Alternate");
});

test("The first profile's Legistar schemes: PersonId, BodyId and OfficeRecordId, each in its space and form, issued by the legislative record", () => {
  const f: any = get(FIRST);
  const by = Object.fromEntries(f.identifier_schemes.map((x: any) => [x.scheme, x]));
  for (const [scheme, kind, space] of [
    ["legistar_person_id", "person", "person"],
    ["legistar_body_id", "body", "body"],
    ["legistar_office_record_id", "office", "office"],
  ] as any[]) {
    const x = by[scheme];
    assert.ok(x, scheme);
    assert.deepEqual(
      [x.entity_kinds, x.space, x.systems, x.basis],
      [[kind], space, ["oakland.legistar"], "NOT_YET_REREAD"],
      scheme,
    );
    assert.ok(
      f.spaces[space].forms.some((y: any) => y.form === x.form),
      scheme,
    );
  }

  for (const b of BODIES) assert.equal(reads(f, "legistar_body_id", ` ${b.BodyId} `), String(b.BodyId));
  for (const r of OFFICE_RECORDS) {
    assert.equal(reads(f, "legistar_office_record_id", String(r.OfficeRecordId)), String(r.OfficeRecordId));
    assert.equal(reads(f, "legistar_body_id", String(r.OfficeRecordBodyId)), String(r.OfficeRecordBodyId));
    if (r.OfficeRecordPersonId != null)
      assert.equal(reads(f, "legistar_person_id", String(r.OfficeRecordPersonId)), String(r.OfficeRecordPersonId));
  }
  for (const p of PERSONS) assert.equal(reads(f, "legistar_person_id", String(p.PersonId)), String(p.PersonId));

  const v: any = combine([FIRST]).view;
  assert.deepEqual(v.identifier_schemes.map((x: any) => x.scheme).slice(0, 3), [
    "legistar_person_id",
    "legistar_body_id",
    "legistar_office_record_id",
  ]);
  assert.ok(v.spaces.body && v.spaces.office);
});

test("The first profile's counterparties: Legistar BodyIds, the Auditor and Finance as Legistar names them, the Council's organisation, within the City", () => {
  const f: any = get(FIRST);
  const name = (id: any) => (BODIES.find((b: any) => String(b.BodyId) === id) || {}).BodyName;
  const rx = (e: any) => new RegExp(e.pattern.re, e.pattern.flags || "");
  const variant = (bodyName: any) =>
    (f.vocabulary.body_variants.find((e: any) => rx(e).test(bodyName)) || {}).organisation;

  for (const [role, body, id] of [
    ["City Auditor", "Office Of The City Auditor", "16"],
    ["Controller", "Finance Department", "171"],
  ] as any[]) {
    const c = cp(f, role);
    assert.equal(c.body, body, role);
    assert.deepEqual(c.ids, { body: { scheme: "legistar_body_id", id } }, role);
    assert.equal(name(id), body, `${role}: the captured body ${id} is named as the profile names it`);
  }

  const council: any = cp(f, "City Council");
  assert.deepEqual(council.ids, { body: { scheme: "legistar_body_id", id: "1" } });
  assert.equal(council.organisation, "city_council");
  assert.equal(variant(name("1")), "city_council", "BodyId 1 is a variant of city_council");
  for (const b of BODIES.filter((x: any) => variant(x.BodyName) === "city_council"))
    assert.match(b.BodyName, /Oakland City Council/, b.BodyName);

  for (const c of f.counterparties.filter((x: any) => x.ids)) {
    assert.ok(name(c.ids.body.id), c.role);
    assert.equal(c.basis, "NOT_YET_REREAD", c.role);
  }

  for (const role of ["Controller", "City Council", "City Auditor"] as any[])
    assert.deepEqual(cp(f, role).within, { label: "City of Oakland", kind: "institution", ids: [] }, role);

  for (const role of ["Civil Grand Jury", "State Controller"] as any[])
    for (const k of ["ids", "within", "organisation"] as any[]) assert.equal(cp(f, role)[k], undefined, `${role} ${k}`);

  const v: any = combine([FIRST]).view;
  assert.deepEqual(v.counterparties.find((c: any) => c.role === "City Council").ids.body.id, "1");
});

test("The first profile's member_types: Member and Chair on city_council, elected, and nothing for any other body", () => {
  const f: any = get(FIRST);
  const rx = (e: any) => new RegExp(e.pattern.re, e.pattern.flags || "");
  const orgOf = (bodyName: any) =>
    (f.vocabulary.body_variants.find((e: any) => rx(e).test(bodyName)) || {}).organisation;

  const types = new Set(OFFICE_RECORDS.map((r: any) => r.OfficeRecordMemberType).filter((t: any) => t != null));
  assert.deepEqual([...types].sort(), ["Chair", "Member"]);
  assert.deepEqual(
    f.vocabulary.member_types.map((e: any) => [e.member_type, e.organisation, e.capacity]),
    [
      ["Member", "city_council", "elected"],
      ["Chair", "city_council", "elected"],
    ],
  );
  for (const e of f.vocabulary.member_types) assert.match(e.basis, /^\d{4}-\d{2}-\d{2} \S+officerecords; /);

  const council = new Set(
    OFFICE_RECORDS.filter((r: any) => r.OfficeRecordBodyId === 1).map((r: any) => r.OfficeRecordPersonId),
  );
  const onCouncil = OFFICE_RECORDS.filter((r: any) => orgOf(r.OfficeRecordBodyName) === "city_council");
  assert.ok(onCouncil.length > 0);
  for (const r of onCouncil) {
    assert.ok(council.has(r.OfficeRecordPersonId), `${r.OfficeRecordPersonId} on ${r.OfficeRecordBodyName}`);
    assert.ok(
      f.vocabulary.member_types.some(
        (e: any) => e.member_type === r.OfficeRecordMemberType && e.organisation === "city_council",
      ),
      `${r.OfficeRecordMemberType} on the Council maps`,
    );
  }

  for (const t of types)
    assert.ok(
      OFFICE_RECORDS.some((r: any) => r.OfficeRecordMemberType === t && !council.has(r.OfficeRecordPersonId)),
      `${t} is recorded for non-councilmembers`,
    );
  assert.ok(
    f.vocabulary.member_types.every((e: any) => e.organisation === "city_council"),
    "no entry for all bodies",
  );
  assert.deepEqual(
    combine([FIRST]).view.vocabulary.member_types.map((e: any) => [e.member_type, e.organisation]),
    [
      ["Member", "city_council"],
      ["Chair", "city_council"],
    ],
  );
});

test("The test profile holds an institution scheme in the institution space; the first holds none until a registry is measured", () => {
  assert.ok(idSpaces.includes("institution"));
  const t: any = get(TEST);
  const x = t.identifier_schemes.find((s: any) => s.entity_kinds.includes("institution"));
  assert.deepEqual([x.scheme, x.space], ["port_ellery_registry", "institution"]);
  assert.ok(x.form && t.spaces.institution.forms.some((f: any) => f.form === x.form));
  assert.equal(
    applyForm(
      t.spaces.institution.forms.find((f: any) => f.form === x.form),
      "mr 0001",
    ),
    "MR0001",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.spaces.institution.forms[0].pattern = { re: "(" };
      }),
      "pattern_invalid",
      "spaces.institution.forms[0].pattern",
    ),
  );

  const v: any = combine([TEST]).view;
  assert.ok(v.spaces.institution && v.identifier_schemes.some((s: any) => s.scheme === "port_ellery_registry"));
  const f: any = get(FIRST);
  assert.equal(f.spaces.institution, undefined);
  assert.ok(!f.identifier_schemes.some((s: any) => s.entity_kinds.includes("institution")), "absent, never invented");
});

test("The test profile supplies vote values, response statuses, member types and office ids, unlike the first profile's", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  for (const key of ["vote_values", "response_statuses", "member_types"] as any[]) {
    assert.ok(t.vocabulary[key] && t.vocabulary[key].length, key);
    assert.notDeepEqual(t.vocabulary[key], f.vocabulary[key], key);
  }
  const c = t.counterparties.find((x: any) => x.ids && x.within && x.organisation);
  assert.ok(c, "a counterparty carrying ids, within and organisation");
  assert.ok(c.ids.office && c.ids.body, "an office's and a body's identifier");
  assert.ok(c.within.ids.length, "within with an identifier");
  const kinds = (k: any) => t.identifier_schemes.filter((x: any) => x.entity_kinds.includes(k));
  assert.ok(
    kinds("body").some((x: any) => x.space === "body"),
    "a body scheme in the body space",
  );
  assert.ok(
    kinds("office").some((x: any) => x.space === "office"),
    "an office scheme in the office space",
  );
  assert.ok(
    kinds("institution").some((x: any) => t.spaces[x.space]),
    "an institution scheme in a space of its own",
  );
  for (const sp of ["body", "office"] as any[]) {
    assert.notEqual(t.spaces[sp].label, f.spaces[sp].label, sp);
    for (const form of t.spaces[sp].forms)
      assert.ok(!f.spaces[sp].forms.some((x: any) => x.form === form.form || x.pattern.re === form.pattern.re), sp);
  }
  const fs = new Set(f.identifier_schemes.map((x: any) => x.scheme));
  for (const x of t.identifier_schemes) assert.ok(!fs.has(x.scheme), x.scheme);
  assert.ok(validate(t).ok);
  walkFacts(t, (fact: any, path: any) => assert.equal(fact.basis, "TEST", path));
  for (const key of ["vote_values", "response_statuses", "member_types"] as any[])
    for (const e of t.vocabulary[key]) assert.equal(e.basis, "TEST", key);

  const both: any = combine([FIRST, TEST]);
  assert.ok(
    !both.conflicts.some((x: any) => /vocabulary\.|counterparties\[|identifier_schemes/.test(x.at)),
    both.conflicts.map((x: any) => x.at).join(),
  );
  assert.deepEqual(
    [...new Set(both.view.vocabulary.vote_values.map((e: any) => e.profile))],
    [FIRST, TEST],
    "each profile's words, side by side",
  );
});
