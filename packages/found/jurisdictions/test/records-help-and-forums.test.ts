import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, forumKinds, get, recordsHelpCitations, sections, validate, walkFacts } from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));

const help: any = (over = {}) => ({
  law: "Sample Records Act",
  days: 10,
  extra_days: 14,
  extension_reasons: [{ reason: "records kept elsewhere", citation: "Sample Code § 2(b)(1)" }],
  citations: Object.fromEntries(recordsHelpCitations.map((k: any) => [k, `Sample Code § 3(${k})`])),
  status: "researched",
  basis: "2026-10-17 sample page",
  ...over,
});
const bare: any = (over: any) => ({
  id: "sample-town",
  name: "Sample Town",
  covers: ["Sample Town"],
  test: false,
  ...over,
});
const breakHelp: any = (fn: any) => {
  const p = bare({ records_help: help() });
  fn(p.records_help);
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

test("Records_help is a known section; a well-formed block, with and without portal and faster, is accepted", () => {
  assert.ok(sections.includes("records_help"));
  assert.deepEqual(
    [...recordsHelpCitations],
    [
      "answer",
      "extend",
      "assist",
      "segregate",
      "refuse_in_writing",
      "electronic",
      "cost",
      "cost_electronic",
      "inspect_photograph",
      "purpose",
    ],
  );
  assert.deepEqual(validate(bare({ records_help: help() })).errors, []);
  const full: any = help({
    portal: { name: "Records Portal", url: "https://records.sample.example/" },
    faster: { ordinance: "Sample Ordinance", window: "3 days", request: "quick request", citation: "Sample Ord. § 9" },
  });
  assert.deepEqual(validate(bare({ records_help: full })).errors, []);
});

test("A block missing days, or with any field of the wrong type, is refused naming the field; each beside the well-formed control", () => {
  assert.ok(validate(bare({ records_help: help() })).ok);
  for (const [field, mut] of [
    [
      "days",
      (h: any) => {
        delete h.days;
      },
    ],
    [
      "days",
      (h: any) => {
        h.days = "10";
      },
    ],
    [
      "days",
      (h: any) => {
        h.days = 0;
      },
    ],
    [
      "extra_days",
      (h: any) => {
        delete h.extra_days;
      },
    ],
    [
      "extra_days",
      (h: any) => {
        h.extra_days = 1.5;
      },
    ],
    [
      "law",
      (h: any) => {
        h.law = "";
      },
    ],
    [
      "extension_reasons",
      (h: any) => {
        h.extension_reasons = [];
      },
    ],
    [
      "extension_reasons[0].citation",
      (h: any) => {
        h.extension_reasons[0].citation = "";
      },
    ],
    [
      "portal.url",
      (h: any) => {
        h.portal = { name: "P", url: "not an address" };
      },
    ],
    [
      "portal.name",
      (h: any) => {
        h.portal = { name: "", url: "https://a.example/" };
      },
    ],
    [
      "faster.window",
      (h: any) => {
        h.faster = { ordinance: "O", window: "", request: "r", citation: "c" };
      },
    ],
    [
      "citations",
      (h: any) => {
        h.citations = "Sample Code";
      },
    ],
    ...recordsHelpCitations.map((k: any) => [
      `citations.${k}`,
      (h: any) => {
        delete h.citations[k];
      },
    ]),
  ] as any[]) {
    const r = breakHelp(mut);
    assert.ok(!r.ok, field);
    assert.ok(hasError(r, "value_invalid", `records_help.${field}`), `${field}: ${JSON.stringify(r.errors)}`);
  }
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.surprise = 1;
      }),
      "unknown_section",
      "records_help.surprise",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.citations.surprise = "x";
      }),
      "unknown_section",
      "records_help.citations.surprise",
    ),
  );
  assert.ok(hasError(validate(bare({ records_help: "help" })), "value_invalid", "records_help"));
});

// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
test("A block is researched and rests on a dated read: UNMEASURED, a ruling, a missing basis or another status is refused", () => {
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.basis = "UNMEASURED";
      }),
      "basis_invalid",
      "records_help.basis",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.basis = "entry k00123";
      }),
      "basis_invalid",
      "records_help.basis",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.basis = "M-12";
      }),
      "basis_invalid",
      "records_help.basis",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        delete h.basis;
      }),
      "basis_missing",
      "records_help.basis",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.status = "ruled";
      }),
      "basis_invalid",
      "records_help.status",
    ),
  );
  assert.ok(
    hasError(
      breakHelp((h: any) => {
        h.basis = "TEST";
      }),
      "basis_invalid",
      "records_help.basis",
    ),
  );
  assert.ok(validate(bare({ records_help: help({ basis: "2026-10-17 CPRA" }) })).ok);
});

test("The test profile holds a block differing from every value a real block would hold; combine with it keeps one profile's block, and two differing blocks give none", () => {
  const t: any = get(TEST);
  assert.ok(validate(t).ok);
  assert.ok(t.records_help && t.records_help.basis === "TEST");
  assert.equal(t.records_help.faster.request, "quick look");
  const r: any = combine([TEST]);
  assert.deepEqual(r.view.records_help.days, 7);
  assert.equal(r.view.records_help.profile, TEST);

  const same: any = combine([TEST, other()]);
  assert.ok(same.ok);
  assert.equal(same.view.records_help.days, 7);
  assert.deepEqual(
    same.view.records_help.bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );
  assert.equal(same.conflicts.filter((c: any) => c.at === "records_help").length, 0);

  const diff: any = combine([
    TEST,
    other((p: any) => {
      p.records_help.days = 9;
    }),
  ]);
  assert.ok(diff.ok);
  assert.equal(diff.view.records_help, undefined);
  const c = diff.conflicts.find((x: any) => x.at === "records_help");
  assert.ok(c);
  assert.equal(c.values.length, 2);

  const solo: any = combine([bare({}), TEST]);
  assert.equal(solo.view.records_help.days, 7);
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("The first profile gives no default: it holds a block only as researched, and a held block validates with every citation naming a section", () => {
  const f: any = get(FIRST);
  assert.ok(validate(f).ok);
  if (f.records_help) {
    assert.equal(f.records_help.status, "researched");
    for (const k of recordsHelpCitations) assert.match(f.records_help.citations[k], /§|section/i, k);
  }
  const t: any = get(TEST);
  for (const k of recordsHelpCitations) assert.match(t.records_help.citations[k], /§/, k);
});

test("Forums is a known section; forumKinds is its vocabulary; a well-formed forum with and without ids is accepted", () => {
  assert.ok(sections.includes("forums"));
  assert.deepEqual([...forumKinds], ["court", "commission", "grand_jury", "auditor", "other"]);
  const ok = (forums: any, extra: any = {}) => validate(bare({ forums, ...extra }));
  assert.deepEqual(
    ok([{ label: "Sample Superior Court", forum_kind: "court", basis: "2026-10-17 sample page" }]).errors,
    [],
  );
  assert.deepEqual(
    ok(
      [
        {
          label: "Sample Court",
          forum_kind: "court",
          ids: [{ scheme: "court_no", id: "7" }],
          basis: "2026-10-17 sample page",
        },
      ],
      {
        spaces: {
          institution: {
            label: "Registry numbers",
            forms: [{ form: "n", pattern: { re: "^\\d+$" }, normal: ["x"], basis: "2026-10-17 sample page" }],
          },
        },
        identifier_schemes: [
          {
            scheme: "court_no",
            label: "Court number",
            entity_kinds: ["forum"],
            space: "institution",
            form: "n",
            basis: "2026-10-17 sample page",
          },
        ],
      },
    ).errors,
    [],
  );
});

test("A forum with an unknown forum_kind is refused naming it; so are a missing label, a duplicate, empty ids, an unknown scheme and a scheme not identifying a forum", () => {
  const good: any = { label: "Sample Court", forum_kind: "court", basis: "2026-10-17 sample page" };
  assert.ok(validate(bare({ forums: [good] })).ok);
  const bad = (f: any, extra: any = {}) => validate(bare({ forums: [{ ...good, ...f }], ...extra }));
  assert.ok(hasError(bad({ forum_kind: "tribunal" }), "value_invalid", "forums[0].forum_kind"));
  assert.ok(hasError(bad({ label: "" }), "value_invalid", "forums[0].label"));
  assert.ok(hasError(validate(bare({ forums: [good, good] })), "value_invalid", "forums[1].label"));
  assert.ok(hasError(bad({ ids: [] }), "value_invalid", "forums[0].ids"));
  assert.ok(hasError(bad({ ids: [{ scheme: "nope", id: "1" }] }), "scheme_invalid", "forums[0].ids[0].scheme"));
  assert.ok(
    hasError(
      bad(
        { ids: [{ scheme: "p", id: "1" }] },
        {
          spaces: {
            person: {
              label: "People",
              forms: [{ form: "n", pattern: { re: "^\\d+$" }, normal: ["x"], basis: "2026-10-17 sample page" }],
            },
          },
          identifier_schemes: [
            {
              scheme: "p",
              label: "Person",
              entity_kinds: ["person"],
              space: "person",
              form: "n",
              basis: "2026-10-17 sample page",
            },
          ],
        },
      ),
      "scheme_invalid",
      "forums[0].ids[0].scheme",
    ),
  );
  assert.ok(hasError(bad({ basis: undefined }), "basis_missing", "forums[0].basis"));
  assert.ok(hasError(bad({ basis: "UNKNOWN" }), "basis_invalid", "forums[0].basis"));
  assert.ok(hasError(bad({ surprise: 1 }), "unknown_section", "forums[0].surprise"));
  assert.ok(hasError(validate(bare({ forums: "court" })), "value_invalid", "forums"));
});

test("The test profile holds a court and a commission with proceeding kinds for them; combine keeps the union and a forum given twice once", () => {
  const t: any = get(TEST);
  assert.ok(validate(t).ok);
  assert.ok(
    t.forums.some((f: any) => f.forum_kind === "court") && t.forums.some((f: any) => f.forum_kind === "commission"),
  );
  for (const f of t.forums)
    assert.ok(
      t.proceeding_kinds.some((k: any) => k.forum_kind === f.forum_kind),
      f.label,
    );
  const twice: any = combine([TEST, other()]);
  assert.equal(twice.view.forums.length, t.forums.length);
  assert.deepEqual(
    twice.view.forums[0].bases.map((b: any) => b.profile),
    [TEST, "test-other"],
  );
  const union: any = combine([
    TEST,
    other((p: any) => {
      p.forums.push({ label: "Another Bench (test)", forum_kind: "court", basis: "TEST" });
    }),
  ]);
  assert.equal(union.view.forums.length, t.forums.length + 1);
  assert.equal(union.view.forums.at(-1).label, "Another Bench (test)");
});

test("The first profile validates; any forum it holds is a court or other forum of a kind its proceeding_kinds serve, with a basis", () => {
  const f: any = get(FIRST);
  assert.ok(validate(f).ok);
  for (const x of f.forums || []) {
    assert.ok(x.basis);
    assert.ok(
      f.proceeding_kinds.some((k: any) => k.forum_kind === x.forum_kind),
      x.label,
    );
  }
  let facts = 0;
  walkFacts(f, (o: any) => {
    if (o && o.basis) facts++;
  });
  assert.ok(facts > 0);
});
