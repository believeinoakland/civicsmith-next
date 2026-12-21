import assert from "node:assert/strict";
import { test } from "node:test";
import { LEGAL_AID_LIST, READS, REFUSED } from "./fixtures/pointers.ts";
import { combine, get, pointerKinds, sections, validate, walkFacts } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const HOWS: any = ["web", "email", "phone", "mail", "address"];
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));
const errs: any = (r: any) => r.errors.map((e: any) => [e.path, e.code]);
const P0: any = "pointers[0]";

const pointer: any = (over = {}) => ({
  kind: "legalaid",
  name: "Town Legal Aid",
  does: "Free advice for tenants of the town.",
  contacts: [{ how: "phone", value: "555 0100" }],
  source: "https://aid.sample.example/about",
  status: "researched",
  basis: "2026-10-14 sample page",
  ...over,
});
const bare: any = (pointers: any, over: any = {}) => ({
  id: "sample-town",
  name: "Sample Town",
  covers: ["Sample Town"],
  test: false,
  pointers,
  ...over,
});
const breakP: any = (fn: any) => {
  const p = bare([pointer()]);
  fn(p.pointers[0], p);
  return validate(p);
};

const other: any = (fn: any = () => {}) => {
  const p = get(TEST);
  p.id = "test-other";
  p.name = "Other (test)";
  p.covers = ["Other"];
  fn(p);
  return p;
};

test("Pointers is a known section; a well-formed pointer of every kind and every how is accepted", () => {
  assert.ok(sections.includes("pointers"));
  assert.deepEqual(validate(bare([pointer()])), { ok: true, errors: [] });
  for (const id of [FIRST, TEST] as any[])
    assert.ok(!validate(get(id)).errors.some((e: any) => e.code === "unknown_section"), id);
  for (const kind of pointerKinds)
    assert.deepEqual(validate(bare([pointer({ kind })])), { ok: true, errors: [] }, kind);
  for (const how of HOWS)
    assert.deepEqual(validate(bare([pointer({ contacts: [{ how, value: "x" }] })])), { ok: true, errors: [] }, how);

  assert.ok(
    validate(bare([pointer(), pointer({ name: "Second Aid" }), pointer({ kind: "tipline", name: "Gazette" })])).ok,
  );
  assert.ok(validate(bare([])).ok, "an empty list");

  const hours: any = {
    weekly: [
      { day: "mon", open: "09:00", close: "12:00" },
      { day: "mon", open: "13:00", close: "17:00" },
    ],
    status: "researched",
    basis: "2026-10-14 sample page",
  };
  assert.deepEqual(validate(bare([pointer({ hours, languages: ["en", "es-MX", "zh-Hant-TW"] })])), {
    ok: true,
    errors: [],
  });

  for (const name of ["A", "x".repeat(200)] as any[])
    assert.ok(
      breakP((x: any) => {
        x.name = name;
      }).ok,
      `name ${name.length}`,
    );
  for (const does of ["A", "x".repeat(500), "two\nlines are allowed in does"] as any[])
    assert.ok(
      breakP((x: any) => {
        x.does = does;
      }).ok,
      `does ${does.length}`,
    );

  const org: any = {
    ...bare([]),
    action_kinds: [{ kind: "suit", label: "suit", tier: 3, basis: "entry k00001" }],
    legal_organisations: [
      {
        name: "Law Centre",
        evaluates: ["suit"],
        contacts: [{ how: "address", value: "1 Main St" }],
        basis: "entry k00001",
      },
    ],
  };
  assert.ok(
    hasError(validate(org), "contact_invalid", "legal_organisations[0].contacts[0].how"),
    "address on a legal organisation",
  );
  org.legal_organisations[0].contacts[0].how = "mail";
  assert.ok(validate(org).ok, "control: mail on a legal organisation");
});

// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
// canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
test("A pointer is researched on a dated reading, or not yet re-read: status researched; TEST only in a test profile", () => {
  for (const b of [
    "2026-10-14 https://www.calbar.ca.gov/",
    "2026-10-14 pointers",
    "2026-10-14 a page, with a comma; 2026-10-15 another",
    "2024-02-29 calbar; 2026-10-14 calbar",
    "NOT_YET_REREAD",
  ] as any[])
    assert.ok(
      breakP((x: any) => {
        x.basis = b;
      }).ok,
      b,
    );
  for (const b of [
    "UNMEASURED",
    "2026-10-14",
    "M-190",
    "K3190",
    "entry k03190",
    "D-149",
    "DEC-227",
    "2026-02-30 page",
    "2026-10-14 page; M-1",
    "entry k00001; 2026-10-14 page",
    "NOT_YET_REREAD; 2026-10-14 page",
    "TEST",
    "pointers",
  ] as any[])
    assert.ok(
      hasError(
        breakP((x: any) => {
          x.basis = b;
        }),
        "basis_invalid",
        `${P0}.basis`,
      ),
      b,
    );
  assert.ok(
    hasError(
      breakP((x: any) => {
        delete x.basis;
      }),
      "basis_missing",
      `${P0}.basis`,
    ),
  );
  for (const status of ["ruled", "measured", "", null, undefined] as any[]) {
    const r = breakP((x: any) => {
      if (status === undefined) delete x.status;
      else x.status = status;
    });
    assert.deepEqual(errs(r), [[`${P0}.status`, "basis_invalid"]], `status ${status}`);
  }

  assert.ok(
    breakP((x: any, p: any) => {
      p.test = true;
      x.basis = "TEST";
    }).ok,
  );
  assert.ok(
    hasError(
      breakP((x: any, p: any) => {
        p.test = true;
        x.basis = "UNMEASURED";
      }),
      "basis_invalid",
      `${P0}.basis`,
    ),
    "UNMEASURED in a test profile",
  );
});

test("Validate names a malformed pointer by its field, each code beside its control", () => {
  for (const kind of ["emergency", "LegalAid", "legal_aid", "", null, 1, undefined] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          if (kind === undefined) delete x.kind;
          else x.kind = kind;
        }),
      ),
      [[`${P0}.kind`, "kind_invalid"]],
      String(kind),
    );

  for (const name of ["", "   ", "x".repeat(201), "a\nb", "a\rb", 3, null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.name = name;
        }),
      ),
      [[`${P0}.name`, "value_invalid"]],
      JSON.stringify(name),
    );
  for (const does of ["", "  ", "x".repeat(501), 3, null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.does = does;
        }),
      ),
      [[`${P0}.does`, "value_invalid"]],
      JSON.stringify(does),
    );
  assert.ok(
    hasError(
      breakP((x: any) => {
        delete x.name;
      }),
      "value_invalid",
      `${P0}.name`,
    ),
  );

  for (const contacts of [[], null, "phone", undefined] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          if (contacts === undefined) delete x.contacts;
          else x.contacts = contacts;
        }),
      ),
      [[`${P0}.contacts`, "contact_invalid"]],
      JSON.stringify(contacts),
    );
  for (const how of ["fax", "sms", "Web", "", null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.contacts[0].how = how;
        }),
      ),
      [[`${P0}.contacts[0].how`, "contact_invalid"]],
      String(how),
    );
  for (const value of ["", "  ", 5, null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.contacts[0].value = value;
        }),
      ),
      [[`${P0}.contacts[0].value`, "contact_invalid"]],
      String(value),
    );
  assert.deepEqual(
    errs(
      breakP((x: any) => {
        x.contacts = ["555 0100"];
      }),
    ),
    [[`${P0}.contacts[0]`, "contact_invalid"]],
  );
  assert.deepEqual(
    errs(
      breakP((x: any) => {
        x.contacts[0].label = "main";
      }),
    ),
    [[`${P0}.contacts[0].label`, "unknown_section"]],
  );

  const h = () => ({
    weekly: [{ day: "mon", open: "09:00", close: "17:00" }],
    status: "researched",
    basis: "2026-10-14 sample page",
  });
  assert.ok(
    breakP((x: any) => {
      x.hours = h();
    }).ok,
    "control",
  );
  for (const [fn, path] of [
    [
      (x: any) => {
        x.hours = "9-5";
      },
      `${P0}.hours`,
    ],
    [
      (x: any) => {
        x.hours = h();
        x.hours.weekly[0].day = "monday";
      },
      `${P0}.hours.weekly[0].day`,
    ],
    [
      (x: any) => {
        x.hours = h();
        x.hours.weekly[0].close = "08:00";
      },
      `${P0}.hours.weekly[0]`,
    ],
    [
      (x: any) => {
        x.hours = h();
        x.hours.weekly = "mon";
      },
      `${P0}.hours.weekly`,
    ],
  ] as any[])
    assert.deepEqual(errs(breakP(fn)), [[path, "hours_invalid"]], path);

  for (const languages of [["en"], ["es-MX", "zh-Hant-TW", "yue"]] as any[])
    assert.ok(
      breakP((x: any) => {
        x.languages = languages;
      }).ok,
      languages.join(),
    );
  for (const languages of [[], "en", null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.languages = languages;
        }),
      ),
      [[`${P0}.languages`, "locale_invalid"]],
      JSON.stringify(languages),
    );
  for (const tag of ["en_US", "en US", "en,fr", "", "e", 3, null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.languages = ["en", tag];
        }),
      ),
      [[`${P0}.languages[1]`, "locale_invalid"]],
      JSON.stringify(tag),
    );

  for (const source of [undefined, "", null] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          if (source === undefined) delete x.source;
          else x.source = source;
        }),
      ),
      [[`${P0}.source`, "source_missing"]],
      String(source),
    );
  for (const source of [3, ["https://a.example"], "   "] as any[])
    assert.deepEqual(
      errs(
        breakP((x: any) => {
          x.source = source;
        }),
      ),
      [[`${P0}.source`, "value_invalid"]],
      JSON.stringify(source),
    );
  assert.ok(
    breakP((x: any) => {
      x.source = "Test Stat. § 14.2";
    }).ok,
    "a citation is a source too",
  );

  assert.deepEqual(
    errs(
      breakP((x: any) => {
        x.priority = 1;
      }),
    ),
    [[`${P0}.priority`, "unknown_section"]],
  );
  assert.deepEqual(errs(validate(bare(["Town Legal Aid"]))), [[P0, "value_invalid"]]);
  assert.deepEqual(errs(validate(bare("Town Legal Aid"))), [["pointers", "value_invalid"]]);

  const all: any = validate(
    bare([{ kind: "x", name: "", does: "", contacts: [], languages: [], status: "ruled", basis: "entry k00001" }]),
  );
  assert.deepEqual(errs(all).sort(), [
    [`${P0}.basis`, "basis_invalid"],
    [`${P0}.contacts`, "contact_invalid"],
    [`${P0}.does`, "value_invalid"],
    [`${P0}.kind`, "kind_invalid"],
    [`${P0}.languages`, "locale_invalid"],
    [`${P0}.name`, "value_invalid"],
    [`${P0}.source`, "source_missing"],
    [`${P0}.status`, "basis_invalid"],
  ]);
});

test("Combine unions pointers in the order given: an equal pointer is kept once carrying both bases; nothing conflicts", () => {
  const t: any = get(TEST);
  const added: any = {
    kind: "tipline",
    name: "Marlow Evening Post (test)",
    does: "Takes readers' tips.",
    contacts: [{ how: "phone", value: "+1 555 0199" }],
    source: "https://post.marlow.example/tips",
    status: "researched",
    basis: "TEST",
  };
  const c: any = combine([
    TEST,
    other((p: any) => {
      p.pointers.push(added);
    }),
  ]);
  assert.equal(c.ok, true);
  assert.deepEqual(c.conflicts, []);
  const v = c.view.pointers;
  assert.deepEqual(
    v.map((x: any) => x.name),
    [...t.pointers.map((x: any) => x.name), added.name],
    "order kept, the new one last",
  );
  for (const x of v.slice(0, t.pointers.length)) {
    assert.deepEqual(
      x.bases,
      [
        { profile: TEST, basis: "TEST" },
        { profile: "test-other", basis: "TEST" },
      ],
      x.name,
    );
    assert.equal(x.profile, TEST);
  }
  assert.deepEqual([v.at(-1).profile, v.at(-1).bases], ["test-other", [{ profile: "test-other", basis: "TEST" }]]);

  const a: any = bare([
    pointer({
      hours: {
        weekly: [{ day: "tue", open: "10:00", close: "12:00" }],
        status: "researched",
        basis: "2026-10-14 sample page",
      },
    }),
  ]);
  const b: any = bare(
    [
      pointer({
        basis: "2026-10-15 sample page",
        hours: {
          weekly: [{ day: "tue", open: "10:00", close: "12:00" }],
          status: "researched",
          basis: "2026-10-15 sample page",
        },
      }),
    ],
    { id: "sample-two", name: "Two", covers: ["Two"] },
  );
  const ab: any = combine([a, b]);
  assert.deepEqual(ab.conflicts, []);
  assert.equal(ab.view.pointers.length, 1);
  assert.deepEqual(ab.view.pointers[0].bases, [
    { profile: "sample-town", basis: "2026-10-14 sample page" },
    { profile: "sample-two", basis: "2026-10-15 sample page" },
  ]);
  assert.deepEqual(ab.view.pointers[0].hours.bases, [
    { profile: "sample-town", basis: "2026-10-14 sample page" },
    { profile: "sample-two", basis: "2026-10-15 sample page" },
  ]);
  assert.deepEqual([ab.view.pointers[0].profile, ab.view.pointers[0].basis], ["sample-town", "2026-10-14 sample page"]);

  assert.deepEqual(
    combine([b, a]).view.pointers[0].bases.map((x: any) => x.profile),
    ["sample-two", "sample-town"],
  );

  for (const change of [
    (x: any) => {
      x.contacts[0].value = "555 0101";
    },
    (x: any) => {
      x.hours.weekly[0].close = "13:00";
    },
    (x: any) => {
      x.languages = ["es"];
    },
    (x: any) => {
      x.source = "https://aid.sample.example/contact";
    },
  ] as any[]) {
    const d = bare(
      [
        pointer({
          hours: {
            weekly: [{ day: "tue", open: "10:00", close: "12:00" }],
            status: "researched",
            basis: "2026-10-14 sample page",
          },
        }),
      ],
      { id: "sample-two", name: "Two", covers: ["Two"] },
    );
    change(d.pointers[0]);
    const r = combine([a, d]);
    assert.deepEqual(r.conflicts, [], change.toString());
    assert.equal(r.view.pointers.length, 2, change.toString());
  }

  {
    const { pointers: _p, ...none } = bare([]);
    assert.equal(combine([none]).view.pointers, undefined);
  }
  assert.equal(combine([]).view.pointers, undefined);

  const w: any = combine([TEST]).view;
  w.pointers[0].contacts[0].value = "changed";
  assert.notEqual(combine([TEST]).view.pointers[0].contacts[0].value, "changed");
});

test("The test profile supplies pointers: each kind, two of one kind, one with hours and languages, each how; unlike the first's", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  assert.deepEqual(validate(t), { ok: true, errors: [] });
  const kinds = t.pointers.map((x: any) => x.kind);
  for (const k of pointerKinds) assert.ok(kinds.includes(k), k);
  assert.ok(
    pointerKinds.some((k: any) => kinds.filter((x: any) => x === k).length >= 2),
    "two of one kind",
  );
  assert.ok(
    t.pointers.some((x: any) => x.hours && x.hours.weekly.length && x.languages && x.languages.length),
    "one with hours and languages",
  );
  assert.deepEqual(
    [...new Set(t.pointers.flatMap((x: any) => x.contacts.map((c: any) => c.how)))].sort(),
    [...HOWS].sort(),
    "each how",
  );

  let n = 0;
  walkFacts({ pointers: t.pointers }, (fact: any, path: any) => {
    n++;
    assert.equal(fact.basis, "TEST", path);
  });
  assert.ok(n > t.pointers.length, "the pointers and their hours are walked");

  const fset = (fn: any) => new Set(f.pointers.flatMap(fn));
  const names: any = fset((x: any) => [x.name]),
    sources = fset((x: any) => [x.source]),
    values = fset((x: any) => x.contacts.map((c: any) => c.value));
  for (const x of t.pointers) {
    assert.ok(!names.has(x.name) && !sources.has(x.source), x.name);
    for (const c of x.contacts) assert.ok(!values.has(c.value), c.value);
  }

  const both: any = combine([FIRST, TEST]);
  assert.ok(!both.conflicts.some((c: any) => c.at.startsWith("pointers")));
  assert.equal(both.view.pointers.length, f.pointers.length + t.pointers.length);
});

const digits: any = (s: any) => String(s).replace(/\D/g, "");
const ofKind: any = (k: any) => get(FIRST).pointers.filter((x: any) => x.kind === k);

test("The first profile's pointers are researched: each from a page read, its source that page, not yet re-read since shipped", () => {
  const f: any = get(FIRST);
  assert.deepEqual(validate(f), { ok: true, errors: [] });
  assert.ok(f.pointers.length);
  for (const x of f.pointers) {
    assert.equal(x.status, "researched", x.name);
    assert.equal(x.basis, "NOT_YET_REREAD", x.name);
    if (x.hours) assert.deepEqual([x.hours.status, x.hours.basis], ["researched", "NOT_YET_REREAD"], x.name);

    const read = READS[x.source];
    assert.ok(read, `${x.name}: ${x.source} was read`);
    assert.equal(new URL(x.source).protocol, "https:", x.source);

    const text = read.quote.join(" | ");
    for (const c of x.contacts) {
      if (c.how === "phone") assert.ok(digits(text).includes(digits(c.value)), `${x.name} ${c.value}`);
      else if (c.how === "email") assert.ok(text.toLowerCase().includes(c.value.toLowerCase()), `${x.name} ${c.value}`);
      else if (c.how === "address" || c.how === "mail")
        assert.ok(
          text.includes(c.value.split(",")[0].replace(/^News Tips$/, "901 Mission Street")),
          `${x.name} ${c.value}`,
        );
      else
        assert.ok(
          text.includes(c.value) || new URL(c.value).hostname === new URL(x.source).hostname,
          `${x.name} ${c.value}`,
        );
    }
  }

  const used = new Set(f.pointers.map((x: any) => x.source));
  for (const s of Object.keys(READS)) assert.ok(used.has(s), s);

  for (const x of f.pointers) assert.ok(!/\.example$|\.test$|localhost/.test(new URL(x.source).hostname), x.source);
});

test("Legal aid is exactly what the official list names as serving the county, less the hosts that refused the read", () => {
  const held: any = ofKind("legalaid").map((x: any) => x.name);
  const refused = new Set(REFUSED.map((r: any) => r.name));
  const expected = LEGAL_AID_LIST.names.filter((n: any) => !refused.has(n)).map((n: any) => LEGAL_AID_LIST.own[n] || n);
  assert.deepEqual(held, expected, "the list's organisations, in its order, by their own names");

  for (const n of LEGAL_AID_LIST.names) assert.ok(refused.has(n) || held.includes(LEGAL_AID_LIST.own[n] || n), n);
  assert.ok(REFUSED.every((r: any) => LEGAL_AID_LIST.names.includes(r.name)));

  for (const x of ofKind("legalaid")) assert.ok(!x.source.includes("calbar.ca.gov"), x.name);
});

test("Each kind starts from its primary list: the courts' self-help pages, the City's service line, every office on the Council's roster", () => {
  const self: any = ofKind("selfhelp").map((x: any) => x.source);
  assert.ok(self.includes("https://www.alameda.courts.ca.gov/self-help"), "the county court's self-help center");
  assert.ok(self.includes("https://selfhelp.courts.ca.gov/"), "the courts' statewide self-help guide");
  for (const s of self) assert.match(new URL(s).hostname, /(^|\.)courts\.ca\.gov$/);
  const service: any = ofKind("service");
  assert.ok(
    service.length >= 1 && service.every((x: any) => new URL(x.source).hostname === "www.oaklandca.gov"),
    "the City's own page",
  );

  const reps: any = ofKind("representative");
  const roster = READS["https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership"].quote;
  assert.equal(reps.length, roster.length);
  for (const x of reps)
    assert.equal(x.source, "https://www.oaklandca.gov/Government/City-Council-Leadership/Leadership", x.name);
  assert.deepEqual(
    reps.map((x: any) => x.name.replace("Oakland City Council, ", "").replace(" office", "")),
    ["At-Large", ...[1, 2, 3, 4, 5, 6, 7].map((d: any) => `District ${d}`)],
  );

  for (const x of reps)
    assert.deepEqual(Object.keys(x).sort(), ["basis", "contacts", "does", "kind", "name", "source", "status"]);

  for (const x of ofKind("agency")) assert.match(READS[x.source].quote.join(" "), /complaint|petition/i, x.name);
  for (const x of ofKind("tipline")) assert.match(READS[x.source].quote.join(" "), /\btips?\b/i, x.name);
});

test("No emergency number is held, and the record names every kind held none of (here: none)", () => {
  const f: any = get(FIRST);
  const EMERGENCY: any = ["911", "112", "999", "988"];
  for (const x of f.pointers)
    for (const c of x.contacts) {
      const groups = String(c.value)
        .split(/[^0-9]+/)
        .filter(Boolean);
      for (const e of EMERGENCY) assert.ok(!groups.includes(e), `${x.name} ${c.value}`);
      assert.ok(!/emergency/i.test(c.value), `${x.name} ${c.value}`);
    }

  for (const v of ["911", "Call 911", "988", "+44 999"] as any[])
    assert.ok(
      String(v)
        .split(/[^0-9]+/)
        .filter(Boolean)
        .some((g: any) => EMERGENCY.includes(g)),
      v,
    );

  for (const k of pointerKinds)
    assert.ok(
      f.pointers.some((x: any) => x.kind === k),
      k,
    );

  const v: any = combine([FIRST]).view.pointers;
  assert.deepEqual(
    v.map((x: any) => [x.name, x.profile, x.basis]),
    f.pointers.map((x: any) => [x.name, FIRST, x.basis]),
  );
});
