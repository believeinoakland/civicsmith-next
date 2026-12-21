import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, isLocale, localNameKinds, sections, validate, walkFacts } from "./support.ts";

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

const names: any = (id: any, local_names: any) => ({ id, name: `${id} (test)`, covers: [id], test: true, local_names });
const clerk: any = (extra = {}) => ({ name: "Town Clerk", kind: "office", basis: "TEST", ...extra });
const tr: any = (locale: any, text: any, source = "https://pub.example/x") => ({ locale, text, source, basis: "TEST" });
const ex: any = (locale: any, text: any) => ({ locale, text, basis: "TEST" });

test("Local_names is a known section; its kinds are office, law, program, place; a well-formed entry of every field validates", () => {
  assert.ok(sections.includes("local_names"));
  assert.deepEqual([...localNameKinds], ["office", "law", "program", "place"]);
  assert.ok(Object.isFrozen(localNameKinds));
  for (const kind of localNameKinds) {
    const r = breakT((p: any) => {
      p.local_names = [{ name: "N", kind, basis: "TEST" }];
    });
    assert.deepEqual(r, { ok: true, errors: [] }, kind);
  }

  const r: any = breakT((p: any) => {
    p.local_names = [
      clerk({
        explanations: [ex("en", "a"), ex("zh-Hant", "b"), ex("es-419", "c")],
        translations: [tr("es", "Secretaría", "P.E.B.L. § 2 (Spanish edition)"), tr("vi", "Thư ký")],
      }),
    ];
  });
  assert.deepEqual(r, { ok: true, errors: [] });

  assert.ok(
    breakT((p: any) => {
      delete p.local_names;
    }).ok,
  );
  assert.ok(
    breakT((p: any) => {
      p.local_names = [];
    }).ok,
  );
  assert.ok(
    breakT((p: any) => {
      p.local_names = [clerk({ explanations: [], translations: [] })];
    }).ok,
  );
});

test("Every entry, explanation and translation carries a basis; TEST only in a test profile; a translation rests on a dated reading of its publication, or is not yet re-read", () => {
  for (const [path, fn] of [
    [
      "local_names[0].basis",
      (p: any) => {
        delete p.local_names[0].basis;
      },
    ],
    [
      "local_names[0].explanations[1].basis",
      (p: any) => {
        delete p.local_names[0].explanations[1].basis;
      },
    ],
    [
      "local_names[0].translations[0].basis",
      (p: any) => {
        delete p.local_names[0].translations[0].basis;
      },
    ],
  ] as any[])
    assert.ok(hasError(breakT(fn), "basis_missing", path), path);

  const p: any = get(TEST);
  p.test = false;
  const r: any = validate(p);
  for (const path of [
    "local_names[0].basis",
    "local_names[0].explanations[0].basis",
    "local_names[0].translations[0].basis",
  ] as any[])
    assert.ok(hasError(r, "basis_invalid", path), path);

  const real = (basis: any) =>
    validate({
      id: "real",
      name: "Real",
      covers: ["Real"],
      local_names: [
        {
          name: "N",
          kind: "office",
          basis: "2026-10-01 source 1",
          translations: [{ locale: "es", text: "T", source: "https://x.example", basis }],
        },
      ],
    });
  assert.ok(real("2026-10-01 source 200").ok);
  assert.ok(real("2026-10-08 https://x.example").ok);
  assert.ok(real("2026-10-01 source 200 ES; 2026-10-08 https://x.example").ok);
  assert.ok(real("NOT_YET_REREAD").ok);
  for (const b of [
    "entry k00012",
    "entry dc0157",
    "entry d00004",
    "UNMEASURED",
    "2026-10-08",
    "M-200",
    "2026-10-01 source 1; entry k00012",
  ] as any[])
    assert.ok(hasError(real(b), "basis_invalid", "local_names[0].translations[0].basis"), b);

  const named: any = validate({
    id: "real",
    name: "Real",
    covers: ["Real"],
    local_names: [
      {
        name: "N",
        kind: "place",
        basis: "UNMEASURED",
        explanations: [{ locale: "en", text: "x", basis: "entry dc0157" }],
      },
    ],
  });
  assert.deepEqual(named, { ok: true, errors: [] });
});

test("An unknown field in an entry, an explanation or a translation is unknown_section at its path", () => {
  const r: any = breakT((p: any) => {
    p.local_names[0].x = 1;
    p.local_names[0].explanations[0].source = "s";
    p.local_names[0].translations[0].y = 2;
  });
  for (const path of [
    "local_names[0].x",
    "local_names[0].explanations[0].source",
    "local_names[0].translations[0].y",
  ] as any[])
    assert.ok(hasError(r, "unknown_section", path), path);
});

test("A kind outside the local-name kinds is kind_invalid; a locale isLocale refuses is locale_invalid; an empty name or text value_invalid; a translation without source source_missing", () => {
  for (const kind of ["person", "Office", "", null, 3, undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.local_names[0].kind = kind;
          if (kind === undefined) delete p.local_names[0].kind;
        }),
        "kind_invalid",
        "local_names[0].kind",
      ),
      String(kind),
    );

  for (const locale of [
    "es",
    "zh-Hant-TW",
    "es-419",
    "EN-us",
    "x",
    "en us",
    "en,es",
    "",
    "  ",
    "en_US",
    "123",
    7,
    null,
    undefined,
  ] as any[]) {
    const r = breakT((p: any) => {
      p.local_names[0].explanations[0].locale = locale;
      p.local_names[0].translations[0].locale = locale;
      if (locale === undefined) {
        delete p.local_names[0].explanations[0].locale;
        delete p.local_names[0].translations[0].locale;
      }
    });
    for (const path of ["local_names[0].explanations[0].locale", "local_names[0].translations[0].locale"] as any[])
      assert.equal(hasError(r, "locale_invalid", path), !isLocale(locale), `${String(locale)} at ${path}`);
  }
  for (const [path, fn] of [
    [
      "local_names[0].name",
      (p: any) => {
        p.local_names[0].name = "";
      },
    ],
    [
      "local_names[0].name",
      (p: any) => {
        p.local_names[0].name = "   ";
      },
    ],
    [
      "local_names[0].name",
      (p: any) => {
        delete p.local_names[0].name;
      },
    ],
    [
      "local_names[0].name",
      (p: any) => {
        p.local_names[0].name = 4;
      },
    ],
    [
      "local_names[0].explanations[0].text",
      (p: any) => {
        p.local_names[0].explanations[0].text = "";
      },
    ],
    [
      "local_names[0].explanations[0].text",
      (p: any) => {
        delete p.local_names[0].explanations[0].text;
      },
    ],
    [
      "local_names[0].translations[0].text",
      (p: any) => {
        p.local_names[0].translations[0].text = " ";
      },
    ],
    [
      "local_names[0].translations[0].text",
      (p: any) => {
        p.local_names[0].translations[0].text = ["x"];
      },
    ],
  ] as any[])
    assert.ok(hasError(breakT(fn), "value_invalid", path), path);
  for (const fn of [
    (t: any) => {
      delete t.source;
    },
    (t: any) => {
      t.source = "";
    },
    (t: any) => {
      t.source = null;
    },
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => fn(p.local_names[0].translations[0])),
        "source_missing",
        "local_names[0].translations[0].source",
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.local_names[0].translations[0].source = 9;
      }),
      "value_invalid",
      "local_names[0].translations[0].source",
    ),
  );
});

test("Malformed containers, and a name of one kind or a language under one name given twice in one profile, are value_invalid", () => {
  for (const [path, fn] of [
    [
      "local_names",
      (p: any) => {
        p.local_names = {};
      },
    ],
    [
      "local_names[0]",
      (p: any) => {
        p.local_names[0] = "Town Clerk";
      },
    ],
    [
      "local_names[0].explanations",
      (p: any) => {
        p.local_names[0].explanations = "x";
      },
    ],
    [
      "local_names[0].translations[0]",
      (p: any) => {
        p.local_names[0].translations[0] = "Secretaría";
      },
    ],

    [
      "local_names[4].name",
      (p: any) => {
        p.local_names.push({ ...p.local_names[0] });
      },
    ],

    [
      "local_names[0].explanations[2].locale",
      (p: any) => {
        p.local_names[0].explanations.push(ex("ES", "otra"));
      },
    ],
    [
      "local_names[0].translations[1].locale",
      (p: any) => {
        p.local_names[0].translations.push(tr("es", "Otra"));
      },
    ],
  ] as any[])
    assert.ok(hasError(breakT(fn), "value_invalid", path), path);

  assert.ok(
    breakT((p: any) => {
      p.local_names.push({ name: "Town Clerk", kind: "place", basis: "TEST" });
    }).ok,
  );
});

test("Every fault is reported, each by its field", () => {
  const r: any = breakT((p: any) => {
    p.local_names = [
      {
        name: "",
        kind: "nope",
        basis: "TEST",
        explanations: [{ locale: "x x", text: "", basis: "TEST" }],
        translations: [{ locale: "zz-", text: "T", basis: "TEST" }],
      },
    ];
  });
  assert.equal(r.ok, false);
  for (const [code, path] of [
    ["value_invalid", "local_names[0].name"],
    ["kind_invalid", "local_names[0].kind"],
    ["locale_invalid", "local_names[0].explanations[0].locale"],
    ["value_invalid", "local_names[0].explanations[0].text"],
    ["locale_invalid", "local_names[0].translations[0].locale"],
    ["source_missing", "local_names[0].translations[0].source"],
  ] as any[])
    assert.ok(hasError(r, code, path), `${code} ${path}`);
});

test("Local names are unioned in order, an equal entry kept once with every giver's basis; every fact carries profile and bases", () => {
  const a: any = names("a", [
    clerk({ explanations: [ex("es", "La oficina")], translations: [tr("es", "Secretaría")] }),
    { name: "Harbour", kind: "place", basis: "TEST" },
  ]);
  const b: any = names("b", [
    { name: "Fund", kind: "program", basis: "TEST" },
    clerk({ explanations: [ex("es", "La oficina"), ex("fr", "Le bureau")], translations: [tr("es", "Secretaría")] }),
  ]);
  const r: any = combine([a, b]);
  assert.equal(r.ok, true);
  assert.deepEqual(r.conflicts, []);
  const v = r.view.local_names;
  assert.deepEqual(
    v.map((n: any) => `${n.name}/${n.kind}`),
    ["Town Clerk/office", "Harbour/place", "Fund/program"],
  );
  const c = v[0];
  assert.equal(c.profile, "a");
  assert.deepEqual(c.bases, [
    { profile: "a", basis: "TEST" },
    { profile: "b", basis: "TEST" },
  ]);
  assert.deepEqual(
    c.explanations.map((x: any) => [x.locale, x.text, x.profile]),
    [
      ["es", "La oficina", "a"],
      ["fr", "Le bureau", "b"],
    ],
  );
  assert.deepEqual(c.explanations[0].bases, [
    { profile: "a", basis: "TEST" },
    { profile: "b", basis: "TEST" },
  ]);
  assert.deepEqual(c.translations, [
    {
      locale: "es",
      text: "Secretaría",
      source: "https://pub.example/x",
      basis: "TEST",
      profile: "a",
      bases: [
        { profile: "a", basis: "TEST" },
        { profile: "b", basis: "TEST" },
      ],
    },
  ]);
  assert.deepEqual(v[2].bases, [{ profile: "b", basis: "TEST" }]);

  assert.ok(!own(v[1], "explanations") && !own(v[1], "translations"));

  let n = 0;
  walkFacts({ local_names: v }, (f: any, path: any) => {
    n++;
    assert.ok(typeof f.profile === "string" && Array.isArray(f.bases) && f.basis, path);
  });
  assert.equal(n, 3 + 2 + 1);
});

test("Under one name and kind, a translation in one language is one value per key: two profiles giving different official translations is a conflict, and neither is kept", () => {
  const a: any = names("a", [clerk({ translations: [tr("es", "Secretaría"), tr("vi", "Thư ký")] })]);
  const b: any = names("b", [clerk({ translations: [tr("es-ES", "Secretaria Municipal")] }), clerk({ name: "Other" })]);
  const c: any = names("c", [clerk({ translations: [tr("ES", "Oficina del Secretario")] })]);
  const r: any = combine([a, b, c]);
  assert.equal(r.ok, true);
  const t = r.view.local_names[0].translations;

  assert.deepEqual(
    t.map((x: any) => x.locale),
    ["vi", "es-ES"],
  );
  assert.equal(r.conflicts.length, 1);
  const k = r.conflicts[0];
  assert.equal(k.at, "local_names[Town Clerk/office].translations[es]");
  assert.deepEqual(k.values, [
    { profile: "a", value: "Secretaría", basis: "TEST" },
    { profile: "c", value: "Oficina del Secretario", basis: "TEST" },
  ]);
  assert.equal(k.code, "local_names");

  assert.equal(r.view.local_names[0].name, "Town Clerk");
  assert.deepEqual(
    r.view.local_names[0].bases.map((x: any) => x.profile),
    ["a", "b", "c"],
  );

  const back: any = combine([c, b, a]);
  assert.ok(!back.view.local_names[0].translations.some((x: any) => x.locale.toLowerCase() === "es"));

  const s: any = combine([
    names("a", [clerk({ translations: [tr("es", "Secretaría", "https://one.example")] })]),
    names("b", [clerk({ translations: [tr("es", "Secretaría", "https://two.example")] })]),
  ]);
  assert.deepEqual(s.conflicts, []);
  assert.equal(s.view.local_names[0].translations[0].source, "https://one.example; https://two.example");
});

test("Under one name and kind, an explanation in one language is one value per key; the same name as another kind is another key", () => {
  const a: any = names("a", [
    clerk({ explanations: [ex("es", "La oficina"), ex("en", "The office")] }),
    { name: "Town Clerk", kind: "place", basis: "TEST", explanations: [ex("es", "Un lugar")] },
  ]);
  const b: any = names("b", [clerk({ explanations: [ex("es", "Otra cosa")] })]);
  const r: any = combine([a, b]);
  assert.deepEqual(
    r.conflicts.map((k: any) => k.at),
    ["local_names[Town Clerk/office].explanations[es]"],
  );
  assert.deepEqual(
    r.conflicts[0].values.map((v: any) => v.value),
    ["La oficina", "Otra cosa"],
  );
  assert.deepEqual(
    r.view.local_names[0].explanations.map((x: any) => x.locale),
    ["en"],
  );
  assert.deepEqual(
    r.view.local_names[1].explanations.map((x: any) => x.text),
    ["Un lugar"],
  );
});

test("Combine of no profile, of one, and of the held test profile: no local names from nothing; the view is the caller's own", () => {
  assert.equal(combine([]).view.local_names, undefined);
  assert.equal(combine([FIRST]).view.local_names, undefined);
  const r: any = combine([TEST]);
  assert.deepEqual(r.conflicts, []);
  assert.deepEqual(
    r.view.local_names.map(({ name, kind }: any) => ({ name, kind })),
    get(TEST).local_names.map(({ name, kind }: any) => ({ name, kind })),
  );
  r.view.local_names[0].translations[0].text = "changed";
  assert.notEqual(combine([TEST]).view.local_names[0].translations[0].text, "changed");

  const both: any = combine([FIRST, TEST]);
  assert.ok(!both.conflicts.some((k: any) => k.at.startsWith("local_names")));
  assert.equal(both.view.local_names.length, get(TEST).local_names.length);

  const bad: any = combine([
    other((p: any) => {
      p.local_names[0].kind = "nope";
    }),
  ]);
  assert.equal(bad.ok, false);
  assert.equal(bad.errors[0].code, "invalid_profile");
});

test("The test profile supplies one name of each kind, an explanation in two languages, and an official translation with its source", () => {
  const p: any = get(TEST);
  assert.deepEqual(validate(p), { ok: true, errors: [] });
  const ln = p.local_names;
  assert.deepEqual([...new Set(ln.map((n: any) => n.kind))].sort(), [...localNameKinds].sort());
  for (const kind of localNameKinds)
    assert.ok(
      ln.some((n: any) => n.kind === kind),
      kind,
    );
  assert.ok(ln.some((n: any) => new Set((n.explanations || []).map((x: any) => x.locale)).size >= 2));
  const t = ln.flatMap((n: any) => n.translations || []);
  assert.ok(t.length >= 1 && t.every((x: any) => x.source && x.basis === "TEST" && isLocale(x.locale)));
  walkFacts({ local_names: ln }, (f: any, path: any) => assert.equal(f.basis, "TEST", path));
});

test("The first profile holds only official translations a measurement found published: none until measured, none invented", () => {
  const p: any = get(FIRST);

  assert.equal(own(p, "local_names"), false);

  assert.equal(combine([FIRST]).view.local_names, undefined);
});
