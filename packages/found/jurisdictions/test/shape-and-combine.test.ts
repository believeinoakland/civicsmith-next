import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { documentWordUses } from "../contract.ts";
import {
  applyForm,
  combine,
  get,
  grades,
  lawLevels,
  list,
  recogniseIn,
  systemOf,
  validate,
  walkFacts,
} from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const codes: any = (r: any) => r.errors.map((e: any) => e.code);
const hasError: any = (r: any, code: any, path: any) =>
  r.errors.some((e: any) => e.code === code && (path == null || e.path === path));
const clone: any = (o: any) => JSON.parse(JSON.stringify(o));

const tpl: any = (over = {}) => ({
  id: "TPL-sample-request",
  version: 1,
  use: "file",
  text: "Please send the records under {{laws}}.",
  notes: "",
  authored_by: "A. Author",
  contributors: ["B. Helper"],
  approved_by: "C. Approver",
  approved_at: "2026-09-01",
  reviews: [
    {
      reviewer: "D. Reviewer",
      kind: "professional",
      version: 1,
      organisation: "Law Centre",
      credential: "attorney",
      scope: "the whole text",
      whole: true,
      outcome: "no_concerns",
      at: "2026-08-30",
    },
  ],
  sources: [{ citation: "Sample Code § 1", basis: "2026-08-01 Sample Code § 1" }],
  basis: "entry k00921",
  ...over,
});
const weekdays: any = (open: any, close: any) =>
  ["mon", "tue", "wed", "thu", "fri"].map((day: any) => ({ day, open, close }));

function sample(): any {
  return {
    id: "sample-town",
    name: "Sample Town",
    covers: ["Sample Town"],
    test: false,
    spaces: {
      enactment: {
        label: "law number",
        forms: [
          {
            form: "n",
            pattern: { re: "^(\\d{3,5})$" },
            normal: [{ group: 1 }],
            clean: { spaces: "collapse" },
            basis: "2026-10-01 source 1",
          },
        ],
        kinds: [
          {
            kind: "law",
            prefix: { re: "law\\s+", flags: "i" },
            floor: { first: 100, system: "town.record", basis: "2026-10-01 source 1" },
            basis: "2026-10-01 source 1",
          },
        ],
      },
      project: {
        label: "job",
        forms: [
          {
            form: "J",
            pattern: { re: "^J(\\d{4})$" },
            normal: ["J", { group: 1 }],
            clean: { strip: [{ re: "#" }], spaces: "remove", upper: true },
            basis: "2026-10-01 source 2",
          },
          {
            form: "K",
            pattern: { re: "^K(\\d{4})$" },
            normal: ["K", { group: 1 }],
            clean: { spaces: "remove", upper: true },
            basis: "2026-10-01 source 2",
          },
        ],
      },
      fund: {
        label: "fund",
        forms: [{ form: "f", pattern: { re: "^(\\d{2})$" }, normal: [{ group: 1 }], basis: "2026-10-01 source 3" }],
      },
      parcel: {
        label: "lot",
        forms: [
          {
            form: "l",
            pattern: { re: "^0*(\\d+)-(\\d+)?$" },
            normal: [{ group: 1, unpad: true }, "-", { group: 2, default: "0" }],
            basis: "2026-10-01 source 4",
          },
        ],
      },
    },
    systems: [
      {
        origin: "town.record",
        name: "the town record",
        hosts: ["record.sample.example"],
        links: { item: { re: "^/item/\\d+$" }, file: { re: "^/file/", flags: "i" } },
        basis: "2026-10-01 source 5",
      },
      {
        origin: "town.record",
        name: "the town record via a shared host",
        hosts: ["api.shared.example"],
        path: { re: "^/town/" },
        basis: "2026-10-01 source 5",
      },
      {
        origin: "county.roll",
        name: "the county roll, republished",
        hosts: ["open.sample.example"],
        path: { re: "roll" },
        republishes: true,
        provenance_stated: false,
        basis: "2026-10-01 source 5",
      },
    ],
    mixed_hosts: [{ host: "www.sample.example", why: "many offices", basis: "2026-10-01 source 5" }],
    crosswalks: [
      {
        space: "project",
        forms: ["J", "K"],
        pairs: [["J0001", "K0009"]],
        source: "a".repeat(64),
        basis: "2026-10-01 source 6",
      },
    ],
    vocabulary: {
      furniture: [{ pattern: { re: "^Sample Town$" }, basis: "2026-10-01 source 7" }],
      bodies: [{ pattern: { re: "Council$" }, basis: "2026-10-01 source 7" }],
      member_titles: [{ pattern: { re: "^Alder" }, basis: "2026-10-01 source 7" }],
      enactment_markers: [{ pattern: { re: "S\\.T\\." }, basis: "2026-10-01 source 7" }],
      codes: [{ key: "stc", label: "S.T.C.", pattern: { re: "Sample Town Code" }, basis: "2026-10-01 source 7" }],
      file_numbers: [{ pattern: { re: "F\\d+" }, system: "town.record", basis: "2026-10-01 source 7" }],
      report_titles: [{ pattern: { re: "^MEMO" }, basis: "2026-10-01 source 7" }],
      report_sections: [{ pattern: { re: "^COST" }, basis: "2026-10-01 source 7" }],
      recommendation_openers: [{ pattern: { re: "We propose" }, basis: "2026-10-01 source 7" }],
      template_blanks: [{ pattern: { re: "\\[BLANK\\]" }, basis: "2026-10-01 source 7" }],
    },
    practice: { minutes_due_days: { value: 14, bodies: ["city"], basis: "UNMEASURED" } },
    locale: { value: "en-CA", basis: "2026-10-01 source 10" },
    time_zone: { value: "America/Toronto", status: "researched", basis: "2026-10-01 source 14" },
    search_terms: [{ term: "sample", basis: "UNMEASURED" }],
    records_laws: [
      {
        level: "state",
        name: "Records Law",
        citation: "RL § 1",
        binds: {
          levels: ["state", "city"],
          text: "every public body",
          citation: "RL § 2",
          status: "ruled",
          basis: "entry d00001",
        },
        basis: "entry d00001",
      },
    ],
    standard_sources: [
      {
        source: "Sample Town Code",
        kind: "ordinance",
        issuer: "Council",
        level: "city",
        cite: { re: "STC § \\d+" },
        code: "stc",
        basis: "entry k00001",
      },
    ],
    counterparties: [
      {
        role: "Clerk",
        body: "Sample Town",
        level: "city",
        elected: false,
        hours: {
          weekly: [...weekdays("09:00", "12:00"), ...weekdays("13:00", "17:00")],
          status: "researched",
          basis: "2026-10-01 source 15",
        },
        basis: "entry dc0001",
      },
      { role: "Auditor", body: "Sample Town", level: "city", elected: true, oversight: true, basis: "entry dc0002" },
    ],
    action_kinds: [
      {
        kind: "records_request",
        label: "records request",
        tier: 1,
        laws: ["Records Law"],
        venue: {
          bodies: ["city"],
          name: "clerk",
          how: "email",
          basis: "2026-10-01 source 8",
          hours: { weekly: weekdays("08:00", "16:00"), status: "ruled", basis: "entry k00005" },
        },
        template: tpl(),
        basis: "2026-10-01 source 8",
      },
      {
        kind: "code_complaint",
        label: "complaint",
        tier: 3,
        laws: ["Sample Town Code"],
        venue: { name: "court", how: "court", bodies: ["city"], basis: "2026-10-01 source 8" },
        evidence: {
          standard: "Evidence Rule 902: self-authenticating records",
          accepts: [{ grade: "A", coattested: true }, { grade: "B" }],
          contestable: [{ grade: "C" }],
          basis: "2026-10-01 source 13",
        },
        basis: "2026-10-01 source 8",
      },
      {
        kind: "records_petition",
        label: "petition",
        tier: 2,
        laws: ["Records Law"],
        advisory: "Have it reviewed first.",
        basis: "2026-10-01 source 8",
      },
    ],
    deadlines: [
      {
        rule: "answer",
        applies_to: "records_request",
        bodies: ["city"],
        days: 10,
        count: "calendar",
        starts: "received",
        extension: { days: 5, count: "business", when: "busy" },
        citation: "RL § 2",
        status: "researched",
        basis: "2026-10-01 source 9",
      },
    ],
    legal_organisations: [
      {
        name: "Town Law Centre",
        evaluates: ["code_complaint"],
        contacts: [
          { how: "email", value: "help@law.sample.example" },
          { how: "mail", value: "1 Main St" },
        ],
        basis: "2026-10-01 source 11",
      },
    ],
    holidays: [
      {
        year: 2026,
        days: [
          { date: "2026-01-01", name: "New Year" },
          { date: "2026-07-04", name: "Summer" },
        ],
        status: "researched",
        basis: "2026-10-01 source 12",
      },
      { year: 2024, days: [{ date: "2024-02-29", name: "Leap" }], status: "researched", basis: "2026-10-01 source 12" },
      {
        year: 2026,
        offices: ["Clerk", { venue: "code_complaint" }],
        days: [{ date: "2026-03-02", name: "Clerk's day" }],
        status: "ruled",
        basis: "entry k00006",
      },
    ],
  };
}
const breakIt: any = (fn: any) => {
  const p = sample();
  fn(p);
  return validate(p);
};

test("Identity: id pattern, name, non-empty covers, test flag", () => {
  assert.equal(validate(sample()).ok, true, JSON.stringify(validate(sample()).errors));
  for (const bad of ["", "Sample", "-x", "a b", "a_b", 7, null, undefined] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.id = bad;
        }),
        "id_invalid",
        "id",
      ),
      `id ${String(bad)}`,
    );
  for (const good of ["a", "0", "a-b-9", "oakland-alameda"] as any[])
    assert.ok(
      !hasError(
        breakIt((p: any) => {
          p.id = good;
        }),
        "id_invalid",
      ),
    );
  for (const bad of ["", "  ", 3, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.name = bad;
        }),
        "name_missing",
        "name",
      ),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.name;
      }),
      "name_missing",
    ),
  );
  for (const bad of [[], "Town", [""], [3], null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.covers = bad;
        }),
        "covers_missing",
        "covers",
      ),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.test = "yes";
      }),
      "value_invalid",
      "test",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.test;
    }).ok,
    "test is optional",
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("Patterns ({re, flags} from i and u) and bases (dated reading, ruling entry, not yet re-read, UNMEASURED; TEST only in a test profile)", () => {
  for (const b of [
    "2026-10-01 source 157",
    "2026-07-30 https://example.org/page",
    "entry d00149",
    "entry dc0013",
    "entry k00004",
    "UNMEASURED",
    "2026-10-01 source 119; 2026-10-01 source 132",
    "2026-10-01 source 119 LEG",
    "2026-10-01 source 157 (4)",
    "2026-08-03 Cal. Gov. Code § 7922.535(a), (b)",
    "2026-10-01 source 1; entry d00002",
    "NOT_YET_REREAD",
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.search_terms[0].basis = b;
      }).ok,
      b,
    );
  for (const b of [
    "",
    "measured",
    "M-",
    "M-157",
    "D-149",
    "DEC-13",
    "K4",
    "2026-07-30",
    "2026-02-30 page",
    "entry K4",
    "entry 372vk",
    "entry 372vki",
    "Roadmap §8",
    "2026-10-01 page;",
    "NOT_YET_REREAD; entry 372vkk",
    "not_yet_reread",
    "unmeasured",
    5,
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.search_terms[0].basis = b;
      }).errors.some(
        (e: any) => e.path === "search_terms[0].basis" && (e.code === "basis_invalid" || e.code === "basis_missing"),
      ),
      `basis ${String(b)}`,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.search_terms[0].basis = "TEST";
      }),
      "basis_invalid",
      "search_terms[0].basis",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.test = true;
      p.search_terms[0].basis = "TEST";
    }).ok,
  );

  const paths: any[] = [];
  walkFacts(sample(), (fact: any, path: any) => paths.push(path));
  assert.ok(paths.length >= 25);
  for (const path of paths) {
    const r = breakIt((p: any) => {
      delete walkFacts.at(p, path).basis;
    });

    assert.ok(
      hasError(
        r,
        /\.template$|\.templates\[\d+\]$/.test(path) ? "template_unattributed" : "basis_missing",
        `${path}.basis`,
      ),
      path,
    );
  }

  for (const flags of ["", "i", "u", "iu", "ui"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.vocabulary.bodies[0].pattern = { re: "x", flags };
      }).ok,
      flags,
    );
  for (const pat of [
    { re: "(" },
    { re: "x", flags: "g" },
    { re: "x", flags: "ii" },
    { re: "x", flags: "m" },
    { re: 3 },
    "x",
    null,
    { re: "x", other: 1 },
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.vocabulary.bodies[0].pattern = pat;
        }),
        "pattern_invalid",
        "vocabulary.bodies[0].pattern",
      ),
      JSON.stringify(pat),
    );
});

test("Spaces: forms, clean, normal parts, and enactment kinds with floors", () => {
  const f: any = get(FIRST);

  const apn = f.spaces.parcel.forms[0];
  assert.equal(applyForm(apn, "APN 008-0649-012-00"), "8-649-12-0");
  assert.equal(applyForm(apn, "8-649-12"), "8-649-12-0");
  assert.equal(applyForm(apn, "048a-7000-001-02"), "48A-7000-1-2");
  assert.equal(applyForm(apn, "008-0649-012-03").replace(/\D/g, ""), "8649123");
  const proj = f.spaces.project.forms.find((x: any) => x.form === "C#####");
  assert.equal(applyForm(proj, "# c 12345"), "C12345");

  const t: any = get(TEST);
  assert.equal(applyForm(t.spaces.parcel.forms[0], "Parcel 0012/007b"), "12/7B");
  assert.equal(applyForm(t.spaces.parcel.forms[0], "12/7"), "12/7");

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].normal = [{ group: 2 }];
      }),
      "normal_invalid",
      "spaces.fund.forms[0].normal[0]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].normal = [{ group: 1, pad: true }];
      }),
      "normal_invalid",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].normal = [{ group: 1, unpad: "yes" }];
      }),
      "normal_invalid",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].normal = [];
      }),
      "normal_invalid",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].clean = { spaces: "squeeze" };
      }),
      "normal_invalid",
      "spaces.fund.forms[0].clean",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].clean = { upper: false };
      }),
      "normal_invalid",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].clean = { strip: [{ re: "(" }] };
      }),
      "normal_invalid",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.forms[0].pattern = { re: "(" };
      }),
      "pattern_invalid",
      "spaces.fund.forms[0].pattern",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.project.forms[1].form = "J";
      }),
      "duplicate_form",
      "spaces.project.forms[1].form",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.lot = p.spaces.parcel;
      }),
      "unknown_space",
      "spaces.lot",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.fund.kinds = [];
      }),
      "unknown_section",
      "spaces.fund.kinds",
    ),
    "kinds are enactment's only",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.enactment.kinds[0].prefix = { re: "[" };
      }),
      "pattern_invalid",
      "spaces.enactment.kinds[0].prefix",
    ),
  );
  for (const bad of [0, -1, 1.5, "100", null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.spaces.enactment.kinds[0].floor.first = bad;
        }),
        "value_invalid",
        "spaces.enactment.kinds[0].floor.first",
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.enactment.kinds[0].floor.system = "nowhere";
      }),
      "system_unknown",
      "spaces.enactment.kinds[0].floor.system",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.spaces.enactment.kinds[0].floor;
    }).ok,
    "a floor is optional",
  );
});

test("Systems: origin, name, lower-case hosts, path pattern, republishes, provenance_stated; mixed hosts", () => {
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].whose = ["Elsewhere"];
      }),
      "value_invalid",
      "systems[0].whose[0]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].hosts = ["Record.Sample.Example"];
      }),
      "value_invalid",
      "systems[0].hosts",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].hosts = [];
      }),
      "value_invalid",
      "systems[0].hosts",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].origin = "";
      }),
      "value_invalid",
      "systems[0].origin",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.systems[0].name;
      }),
      "value_invalid",
      "systems[0].name",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[1].path = { re: "(" };
      }),
      "pattern_invalid",
      "systems[1].path",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[2].republishes = "yes";
      }),
      "value_invalid",
      "systems[2].republishes",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[2].provenance_stated = 0;
      }),
      "value_invalid",
      "systems[2].provenance_stated",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.mixed_hosts[0].host = "WWW.sample.example";
      }),
      "value_invalid",
      "mixed_hosts[0].host",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.mixed_hosts[0].why;
      }),
      "value_invalid",
      "mixed_hosts[0].why",
    ),
  );

  const f: any = get(FIRST);
  const r: any = systemOf(f, "https://data.oaklandca.gov/resource/c3xp-qcgn.json");
  assert.deepEqual([r.origin, r.republishes, r.provenance_stated], ["alameda.assessor", true, false]);
});

test("Crosswalks: captured pairs with a content hash, never a pattern", () => {
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.crosswalks[0].source;
      }),
      "crosswalk_unsourced",
      "crosswalks[0].source",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].source = "abc";
      }),
      "value_invalid",
      "crosswalks[0].source",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].forms = ["J", "Z"];
      }),
      "crosswalk_form_unknown",
      "crosswalks[0].forms[1]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].pairs = [["J0001", "J0009"]];
      }),
      "crosswalk_value_invalid",
      "crosswalks[0].pairs[0][1]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].space = "lots";
      }),
      "unknown_space",
      "crosswalks[0].space",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].pairs = [["J0001"]];
      }),
      "value_invalid",
      "crosswalks[0].pairs[0]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.crosswalks[0].pattern = { re: "x" };
      }),
      "unknown_section",
      "crosswalks[0].pattern",
    ),
    "a crosswalk is never a pattern",
  );

  assert.ok(
    breakIt((p: any) => {
      p.crosswalks[0].pairs = [["# j0001", " K 0009 "]];
    }).ok,
  );
});

test("Vocabulary: the closed set of keys and each key's entry shape", () => {
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.vocabulary.mastheads = [];
      }),
      "unknown_vocabulary",
      "vocabulary.mastheads",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.vocabulary.codes[0].key = "";
      }),
      "value_invalid",
      "vocabulary.codes[0].key",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.vocabulary.codes[0].label;
      }),
      "value_invalid",
      "vocabulary.codes[0].label",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.vocabulary.file_numbers[0].system = "nowhere";
      }),
      "system_unknown",
      "vocabulary.file_numbers[0].system",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.vocabulary.furniture[0].system = "town.record";
      }),
      "unknown_section",
      "vocabulary.furniture[0].system",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.vocabulary.bodies = "Council";
      }),
      "value_invalid",
      "vocabulary.bodies",
    ),
  );
  for (const key of [
    "furniture",
    "bodies",
    "member_titles",
    "enactment_markers",
    "codes",
    "file_numbers",
    "report_titles",
    "report_sections",
    "recommendation_openers",
    "template_blanks",
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.vocabulary[key][0].pattern = { re: ")" };
        }),
        "pattern_invalid",
        `vocabulary.${key}[0].pattern`,
      ),
      key,
    );
});

test("Practice, search_terms and records_laws", () => {
  for (const bad of [0, -3, 2.5, "21"] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.practice.minutes_due_days.value = bad;
        }),
        "value_invalid",
        "practice.minutes_due_days.value",
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.practice.agenda_due_days = { value: 3, basis: "2026-10-01 source 1" };
      }),
      "unknown_section",
      "practice.agenda_due_days",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.search_terms[0].term = "";
      }),
      "value_invalid",
      "search_terms[0].term",
    ),
  );
  for (const bad of ["local", "district", "State", "", null, undefined] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.records_laws[0].level = bad;
        }),
        "level_unknown",
        "records_laws[0].level",
      ),
      String(bad),
    );
  for (const level of ["federal", "state", "county", "city"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.records_laws[0].level = level;
      }).ok,
      level,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.records_laws[0].citation;
      }),
      "value_invalid",
      "records_laws[0].citation",
    ),
  );
});

test("List: every profile held, sorted by id, {id, name, covers, test}; never throws", () => {
  const l: any = (list as any)(list, 3, null);
  assert.deepEqual(
    l.map((p: any) => p.id),
    [FIRST, TEST],
  );
  assert.deepEqual(
    l.map((p: any) => p.id),
    l
      .map((p: any) => p.id)
      .slice()
      .sort(),
  );
  for (const p of l) {
    assert.deepEqual(Object.keys(p).sort(), ["covers", "id", "name", "test"]);
    const full = get(p.id);
    assert.deepEqual(p, { id: full.id, name: full.name, covers: full.covers, test: full.test === true });
  }
  assert.equal(l.find((p: any) => p.id === TEST).test, true);
  assert.equal(l.find((p: any) => p.id === FIRST).test, false);
});

test("Get: the held profile, or null for any other input; never throws", () => {
  assert.equal(get(FIRST).id, FIRST);
  assert.equal(get(TEST).id, TEST);
  for (const x of [
    undefined,
    null,
    "",
    "OAKLAND-ALAMEDA",
    " oakland-alameda",
    "nowhere",
    1,
    {},
    [],
    FIRST.split(""),
    { id: FIRST },
    Symbol("x"),
  ] as any[])
    assert.equal(get(x), null, String(typeof x === "symbol" ? "symbol" : JSON.stringify(x)));
});

test("Validate: ok exactly when errors is empty; {path, code}; every error reported; never throws", () => {
  const r: any = breakIt((p: any) => {
    p.id = "Bad Id";
    delete p.name;
    p.search_terms[0].basis = "nope";
    p.records_laws[0].level = "planet";
  });
  assert.equal(r.ok, false);
  assert.deepEqual(codes(r).sort(), ["basis_invalid", "id_invalid", "level_unknown", "name_missing"]);
  for (const e of r.errors) {
    assert.deepEqual(Object.keys(e).sort(), ["code", "path"]);
    assert.equal(typeof e.path, "string");
  }
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.spaces.parcel.forms[0].pattern = { re: "(" };
      }),
      "pattern_invalid",
      "spaces.parcel.forms[0].pattern",
    ),
  );
  const ok: any = validate(sample());
  assert.deepEqual(ok, { ok: true, errors: [] });

  const trap = new Proxy(
    {},
    {
      get() {
        throw new Error("boom");
      },
      ownKeys() {
        throw new Error("boom");
      },
    },
  );
  const cyclic: any = sample();
  cyclic.spaces.enactment.self = cyclic;
  for (const x of [undefined, null, 3, "p", [], trap, cyclic, Object.create(null)] as any[]) {
    const v = validate(x);
    assert.equal(v.ok, v.errors.length === 0);
    assert.equal(v.ok, false);
  }
});

test("Validate codes: each named code is reported for its fault", () => {
  const cases: any = {
    not_a_profile: () => validate([]),
    id_invalid: () =>
      breakIt((p: any) => {
        p.id = "X";
      }),
    name_missing: () =>
      breakIt((p: any) => {
        p.name = "";
      }),
    covers_missing: () =>
      breakIt((p: any) => {
        p.covers = [];
      }),
    unknown_section: () =>
      breakIt((p: any) => {
        p.budget = [];
      }),
    unknown_space: () =>
      breakIt((p: any) => {
        p.spaces.zone = { label: "z", forms: [] };
      }),
    unknown_vocabulary: () =>
      breakIt((p: any) => {
        p.vocabulary.slogans = [];
      }),
    basis_missing: () =>
      breakIt((p: any) => {
        delete p.systems[0].basis;
      }),
    basis_invalid: () =>
      breakIt((p: any) => {
        p.systems[0].basis = "TEST";
      }),
    pattern_invalid: () =>
      breakIt((p: any) => {
        p.systems[1].path = { re: "a", flags: "x" };
      }),
    normal_invalid: () =>
      breakIt((p: any) => {
        p.spaces.project.forms[0].normal = ["J", { group: 9 }];
      }),
    duplicate_form: () =>
      breakIt((p: any) => {
        p.spaces.project.forms.push(clone(p.spaces.project.forms[0]));
      }),
    system_unknown: () =>
      breakIt((p: any) => {
        p.systems = p.systems.filter((s: any) => s.origin !== "town.record");
      }),
    crosswalk_unsourced: () =>
      breakIt((p: any) => {
        p.crosswalks[0].source = "";
      }),
    crosswalk_form_unknown: () =>
      breakIt((p: any) => {
        p.crosswalks[0].forms = ["Q", "K"];
      }),
    crosswalk_value_invalid: () =>
      breakIt((p: any) => {
        p.crosswalks[0].pairs.push(["X", "K0001"]);
      }),
    host_conflict: () =>
      breakIt((p: any) => {
        p.mixed_hosts.push({ host: "record.sample.example", why: "x", basis: "2026-10-01 source 1" });
      }),
    value_invalid: () =>
      breakIt((p: any) => {
        p.practice.minutes_due_days.value = 0;
      }),
  };
  for (const [code, run] of Object.entries<any>(cases)) assert.ok(codes(run()).includes(code), code);

  assert.ok(
    breakIt((p: any) => {
      p.mixed_hosts.push({ host: "api.shared.example", why: "shared", basis: "2026-10-01 source 1" });
    }).ok,
  );
});

test("Validate codes for the action sections", () => {
  const cases: any = {
    source_kind_unknown: [
      (p: any) => {
        p.standard_sources[0].kind = "custom";
      },
      "standard_sources[0].kind",
    ],
    level_unknown: [
      (p: any) => {
        p.counterparties[0].level = "region";
      },
      "counterparties[0].level",
    ],
    kind_invalid: [
      (p: any) => {
        p.action_kinds[0].kind = "Records-Request";
      },
      "action_kinds[0].kind",
    ],
    count_unknown: [
      (p: any) => {
        p.deadlines[0].count = "working";
      },
      "deadlines[0].count",
    ],
    tier_invalid: [
      (p: any) => {
        p.action_kinds[0].tier = 4;
      },
      "action_kinds[0].tier",
    ],
    template_tier3: [
      (p: any) => {
        p.action_kinds[1].template = tpl({ id: "TPL-sample-sue" });
      },
      "action_kinds[1].template",
    ],
    code_unknown: [
      (p: any) => {
        p.standard_sources[0].code = "xyz";
      },
      "standard_sources[0].code",
    ],
    law_unknown: [
      (p: any) => {
        p.action_kinds[0].laws = ["Unknown Act"];
      },
      "action_kinds[0].laws[0]",
    ],
    deadline_kind_unknown: [
      (p: any) => {
        p.deadlines[0].applies_to = "appeal";
      },
      "deadlines[0].applies_to",
    ],
    office_unknown: [
      (p: any) => {
        p.action_kinds[0].venue.office = { role: "Clerk", body: "Elsewhere" };
      },
      "action_kinds[0].venue.office",
    ],
    duplicate_kind: [
      (p: any) => {
        p.action_kinds.push(clone(p.action_kinds[0]));
      },
      "action_kinds[3].kind",
    ],
    grade_unknown: [
      (p: any) => {
        p.action_kinds[1].evidence.accepts[0].grade = "E";
      },
      "action_kinds[1].evidence.accepts[0].grade",
    ],
    evidence_no_standard: [
      (p: any) => {
        delete p.action_kinds[1].evidence.standard;
      },
      "action_kinds[1].evidence.standard",
    ],
  };
  for (const [code, [fn, path]] of Object.entries<any>(cases)) assert.ok(hasError(breakIt(fn), code, path), code);
  for (const tier of [0, "1", 1.5, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[0].tier = tier;
        }),
        "tier_invalid",
      ),
      String(tier),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.deadlines[0].extension.count = "weeks";
      }),
      "count_unknown",
      "deadlines[0].extension.count",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].kind = "1st";
      }),
      "kind_invalid",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.deadlines[0].applies_to = "claim";
    }).ok,
    "claim binds a legal claim",
  );

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.records_laws[0].level = "local";
      }),
      "level_unknown",
      "records_laws[0].level",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.standard_sources[0].level;
      }),
      "level_unknown",
      "standard_sources[0].level",
    ),
  );
});

test("Standard_sources: source, kind from the seven, issuer, level (or a sector), cite pattern, code naming a codes key", () => {
  for (const level of lawLevels)
    assert.ok(
      breakIt((p: any) => {
        p.standard_sources[0].level = level;
      }).ok,
      level,
    );
  for (const bad of ["local", "district", "", 1, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.standard_sources[0].level = bad;
        }),
        "level_unknown",
        "standard_sources[0].level",
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.standard_sources[0].level;
      }),
      "level_unknown",
      "standard_sources[0].level",
    ),
    "an ordinance has a level",
  );

  for (const id of [FIRST, TEST] as any[])
    for (const s of get(id).standard_sources)
      assert.ok(
        lawLevels.includes(s.level) ||
          (["policy", "commitment", "standard"].includes(s.kind) && !("level" in s) && s.sector),
        `${id} ${s.source}`,
      );
  for (const kind of ["statute", "regulation", "ordinance", "court", "policy", "commitment", "standard"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.standard_sources[0].kind = kind;
      }).ok,
      kind,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.standard_sources[0].cite = { re: "(" };
      }),
      "pattern_invalid",
      "standard_sources[0].cite",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.standard_sources[0].issuer;
      }),
      "value_invalid",
      "standard_sources[0].issuer",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.standard_sources[0].code;
    }).ok,
    "code is optional",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.vocabulary.codes;
      }),
      "code_unknown",
      "standard_sources[0].code",
    ),
  );
});

test("Counterparties: role and body, never a person; level; elected; oversight", () => {
  assert.ok(
    breakIt((p: any) => {
      p.counterparties[1].oversight = false;
    }).ok,
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.counterparties[1].oversight;
    }).ok,
    "oversight is optional",
  );
  for (const bad of ["yes", 1, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.counterparties[1].oversight = bad;
        }),
        "value_invalid",
        "counterparties[1].oversight",
      ),
      String(bad),
    );

  const v: any = combine([sample()]).view;
  assert.equal(v.counterparties.find((c: any) => c.role === "Clerk").oversight, undefined);
  assert.equal(v.counterparties.find((c: any) => c.role === "Auditor").oversight, true);

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.counterparties[0].level = "federal";
      }),
      "level_unknown",
      "counterparties[0].level",
    ),
  );
  for (const level of ["state", "county", "city", "district"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.counterparties[0].level = level;
      }).ok,
      level,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.counterparties[0].elected = "no";
      }),
      "value_invalid",
      "counterparties[0].elected",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.counterparties[0].role;
      }),
      "value_invalid",
      "counterparties[0].role",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.counterparties[0].person = "A. Name";
      }),
      "unknown_section",
      "counterparties[0].person",
    ),
  );
});

test("Action_kinds: kind form, label, tier 1–3, laws, venue {name, how, basis}, no file template on Tier 3, advisory only on Tier 2", () => {
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[2].advisory;
    }).ok,
    "advisory is optional",
  );
  for (const tier of [1, 3] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[2].tier = tier;
        }),
        "advisory_not_tier2",
        "action_kinds[2].advisory",
      ),
      String(tier),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.action_kinds[2].tier;
      }),
      "advisory_not_tier2",
      "action_kinds[2].advisory",
    ),
    "no tier, no advisory",
  );
  for (const bad of ["", 3, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[2].advisory = bad;
        }),
        "value_invalid",
        "action_kinds[2].advisory",
      ),
      String(bad),
    );
  assert.equal(
    combine([sample()]).view.action_kinds.find((k: any) => k.kind === "records_petition").advisory,
    "Have it reviewed first.",
  );
  assert.equal(
    combine([sample()]).view.action_kinds.find((k: any) => k.kind === "records_request").advisory,
    undefined,
  );
  for (const how of ["portal", "mail", "email", "in_person", "court"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.action_kinds[0].venue.how = how;
      }).ok,
      how,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].venue.how = "fax";
      }),
      "value_invalid",
      "action_kinds[0].venue.how",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.action_kinds[0].venue.basis;
      }),
      "basis_missing",
      "action_kinds[0].venue.basis",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.action_kinds[0].label;
      }),
      "value_invalid",
      "action_kinds[0].label",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[1].laws = ["Records Law", "Sample Town Code"];
    }).ok,
    "laws name records_laws or standard_sources",
  );

  for (const id of [FIRST, TEST] as any[]) {
    const prof = get(id);
    const placeWords = prof.covers
      .flatMap((c: any) => c.toLowerCase().split(/\W+/))
      .filter((w: any) => w.length > 3 && !["city", "county"].includes(w));
    for (const k of prof.action_kinds)
      for (const w of placeWords) assert.ok(!k.kind.includes(w), `${k.kind} names ${w}`);
    for (const k of prof.action_kinds) if (k.tier === 3) assert.notEqual(k.template && k.template.use, "file", k.kind);
  }
});

test("Deadlines: rule, applies_to, days, count, starts, extension, citation", () => {
  for (const starts of ["received", "filed", "act", "known"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.deadlines[0].starts = starts;
      }).ok,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.deadlines[0].starts = "noticed";
      }),
      "anchor_unknown",
      "deadlines[0].starts",
    ),
  );
  for (const days of [0, -1, 2.5, "10"] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.deadlines[0].days = days;
        }),
        "value_invalid",
        "deadlines[0].days",
      ),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.deadlines[0].citation;
      }),
      "value_invalid",
      "deadlines[0].citation",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.deadlines[0].extension.days = 0;
      }),
      "value_invalid",
      "deadlines[0].extension.days",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.deadlines[0].extension;
    }).ok,
    "extension is optional",
  );
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("An absent action section supplies nothing: the view has none, never a default", () => {
  const p: any = sample();
  const sections: any = [
    "standard_sources",
    "counterparties",
    "action_kinds",
    "deadlines",
    "legal_organisations",
    "holidays",
  ];
  for (const s of sections) delete p[s];
  assert.equal(validate(p).ok, true);
  const c: any = combine([p]);
  for (const s of sections) assert.equal(c.view[s], undefined, s);

  const q: any = sample();
  delete q.action_kinds[0].tier;
  delete q.action_kinds[0].venue;
  const k: any = combine([q]).view.action_kinds.find((x: any) => x.kind === "records_request");
  assert.equal(k.tier, undefined);
  assert.equal(k.venue, undefined);
});

test("Combine: unknown_profile, invalid_profile with its errors, a profile given twice combined once; never throws", () => {
  const u: any = combine([FIRST, "nowhere"]);
  assert.equal(u.ok, false);
  assert.deepEqual(
    u.errors.map((e: any) => [e.at, e.code]),
    [[1, "unknown_profile"]],
  );
  const bad: any = sample();
  bad.id = "Bad";
  const i: any = combine([bad, 7, "also-missing"]);
  assert.deepEqual(
    i.errors.map((e: any) => [e.at, e.code]),
    [
      [0, "invalid_profile"],
      [1, "invalid_profile"],
      [2, "unknown_profile"],
    ],
  );
  assert.deepEqual(
    i.errors[0].errors.map((e: any) => e.code),
    ["id_invalid"],
  );
  const twice: any = combine([FIRST, FIRST, get(FIRST)]);
  assert.equal(twice.ok, true);
  assert.deepEqual(twice.view.profiles, [FIRST]);
  assert.deepEqual(twice.view, combine([FIRST]).view);
  const other: any = get(TEST);
  other.id = FIRST;
  assert.equal(combine([FIRST, other]).ok, false);
  for (const x of [undefined, null, "oakland-alameda", {}, 3] as any[]) assert.equal(combine(x).ok, false);
  const trap = new Proxy([], {
    get() {
      throw new Error("boom");
    },
  });
  assert.equal(combine(trap).ok, false);
});

test("The view has the profile shape, with profiles, covers (union), test, and every fact tagged with its profile", () => {
  const c: any = combine([FIRST, TEST]);
  assert.equal(c.ok, true);
  const v = c.view;
  assert.deepEqual(v.profiles, [FIRST, TEST]);
  assert.deepEqual(v.covers, [...get(FIRST).covers, ...get(TEST).covers]);
  assert.equal(v.test, true);
  assert.equal(combine([FIRST]).view.test, false);

  let facts = 0;
  walkFacts(v, (fact: any, path: any) => {
    facts++;
    assert.ok([FIRST, TEST].includes(fact.profile), `${path} profile`);
    assert.equal(typeof fact.basis, "string", `${path} basis`);
    assert.ok(Array.isArray(fact.bases) && fact.bases.every((b: any) => b.profile && b.basis), `${path} bases`);
  });
  assert.ok(facts > 60);
  const single: any = combine([FIRST]).view;
  for (const k of [
    "spaces",
    "systems",
    "mixed_hosts",
    "vocabulary",
    "practice",
    "locale",
    "search_terms",
    "records_laws",
    "standard_sources",
    "counterparties",
    "action_kinds",
    "deadlines",
  ] as any[])
    assert.ok(k in single, k);
  for (const k of ["legal_organisations", "holidays"] as any[]) assert.ok(k in combine([TEST]).view, k);

  assert.equal(recogniseIn(single, "parcel", "APN 008-0649-012-00").normal, "8-649-12-0");
  assert.equal(systemOf(single, "https://oakland.legistar.com/x").origin, "oakland.legistar");
});

test("Lists are unioned in order; equal entries kept once carrying both bases; labels joined", () => {
  const a: any = sample();
  const b: any = sample();
  b.id = "sample-two";
  b.name = "Two";
  b.covers = ["Two"];
  b.search_terms = [
    { term: "second", basis: "2026-10-01 source 10" },
    { term: "sample", basis: "2026-10-01 source 11" },
  ];
  b.spaces.fund.label = "ledger fund";
  b.spaces.fund.forms[0].basis = "2026-10-01 source 12";
  b.vocabulary.bodies = [
    { pattern: { re: "Board$" }, basis: "2026-10-01 source 13" },
    { pattern: { re: "Council$" }, basis: "2026-10-01 source 7" },
  ];
  const c: any = combine([a, b]);
  assert.equal(c.ok, true, JSON.stringify(c.errors));
  assert.deepEqual(
    c.view.search_terms.map((t: any) => t.term),
    ["sample", "second"],
  );
  const s = c.view.search_terms[0];
  assert.deepEqual(s.bases, [
    { profile: "sample-town", basis: "UNMEASURED" },
    { profile: "sample-two", basis: "2026-10-01 source 11" },
  ]);
  assert.equal(s.profile, "sample-town");
  assert.deepEqual(
    c.view.vocabulary.bodies.map((x: any) => x.pattern.re),
    ["Council$", "Board$"],
  );
  assert.equal(c.view.vocabulary.bodies[0].bases.length, 2);
  assert.equal(c.view.spaces.fund.label, "fund; ledger fund");
  assert.equal(c.view.spaces.fund.forms.length, 1);
  assert.equal(c.view.spaces.fund.forms[0].bases.length, 2);

  const r: any = combine([b, a]);
  assert.deepEqual(
    r.view.search_terms.map((t: any) => t.term),
    ["second", "sample"],
  );
  assert.equal(r.view.spaces.fund.label, "ledger fund; fund");

  const both: any = combine([FIRST, TEST]).view;
  assert.equal(both.search_terms.length, get(FIRST).search_terms.length + get(TEST).search_terms.length);
  assert.equal(both.systems.length, get(FIRST).systems.length + get(TEST).systems.length);
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("One-value facts are kept only when every giver agrees; otherwise withheld and reported; combine never chooses", () => {
  const a: any = sample();
  const b: any = sample();
  b.id = "sample-two";
  b.name = "Two";
  b.covers = ["Two"];
  b.spaces.enactment.kinds[0].floor.first = 200;
  b.spaces.project.forms[1].pattern = { re: "^K(\\d{5})$" };
  delete b.crosswalks;
  b.practice.minutes_due_days.value = 30;
  b.systems[0].origin = "other.record";
  b.systems.push({ origin: "town.record", name: "x", hosts: ["www.sample.example"], basis: "2026-10-01 source 1" });
  b.mixed_hosts = [];
  b.vocabulary.file_numbers[0].system = "other.record";
  b.spaces.enactment.kinds[0].floor.system = "other.record";
  const c: any = combine([a, b]);
  assert.equal(c.ok, true, JSON.stringify(c.errors));
  const at = c.conflicts.map((x: any) => x.at).sort();
  assert.deepEqual(at, [
    "mixed_hosts[www.sample.example]",
    "practice.minutes_due_days",
    "spaces.enactment.kinds[law].floor",
    "spaces.project.forms[K]",
    "systems[host=record.sample.example]",
  ]);
  for (const x of c.conflicts) {
    assert.ok(x.values.length >= 2 && x.values.every((v: any) => v.profile && "value" in v && v.basis), x.at);
    assert.ok(x.at.startsWith(x.code), x.at);
    assert.ok(new Set(x.values.map((v: any) => v.profile)).size >= 2);
  }
  const v = c.view;
  assert.equal(v.spaces.enactment.kinds.find((k: any) => k.kind === "law").floor, undefined);
  assert.equal(
    v.spaces.project.forms.some((f: any) => f.form === "K"),
    false,
  );
  assert.equal(
    v.spaces.project.forms.some((f: any) => f.form === "J"),
    true,
  );
  assert.equal(v.practice.minutes_due_days, undefined);
  assert.equal(systemOf(v, "https://record.sample.example/doc").origin, null);
  assert.equal(systemOf(v, "https://www.sample.example/doc").origin, null);
  assert.equal(
    v.mixed_hosts.some((m: any) => m.host === "www.sample.example"),
    false,
  );

  assert.equal(systemOf(v, "https://api.shared.example/town/1").origin, "town.record");

  const d: any = sample();
  d.id = "sample-three";
  d.name = "Three";
  d.covers = ["Three"];
  d.spaces.enactment.kinds[0].floor.basis = "2026-10-01 source 99";
  const e: any = combine([a, d]);
  assert.deepEqual(e.conflicts, []);
  assert.equal(e.view.spaces.enactment.kinds[0].floor.first, 100);
  assert.equal(e.view.spaces.enactment.kinds[0].floor.bases.length, 2);

  const f: any = sample();
  f.id = "sample-four";
  f.name = "Four";
  f.covers = ["Four"];
  f.systems = [
    {
      origin: "four.record",
      name: "x",
      hosts: ["api.shared.example"],
      path: { re: "^/four/" },
      basis: "2026-10-01 source 1",
    },
  ];
  f.vocabulary.file_numbers = [];
  delete f.spaces.enactment.kinds;
  assert.deepEqual(combine([a, f]).conflicts, []);
});

test("An empty list gives ok and a view with no facts", () => {
  const c: any = combine([]);
  assert.equal(c.ok, true);
  assert.deepEqual(c.conflicts, []);
  assert.deepEqual(c.view.profiles, []);
  assert.deepEqual(c.view.covers, []);
  assert.equal(c.view.test, false);
  let facts = 0;
  walkFacts(c.view, () => facts++);
  assert.equal(facts, 0);
  for (const k of [
    "spaces",
    "systems",
    "mixed_hosts",
    "crosswalks",
    "vocabulary",
    "practice",
    "locale",
    "search_terms",
    "records_laws",
    "standard_sources",
    "counterparties",
    "action_kinds",
    "deadlines",
    "legal_organisations",
    "holidays",
  ] as any[])
    assert.equal(c.view[k], undefined, k);
});

test("Action facts with one value per key: a kind's tier, venue, template; a deadline's days, count, starts", () => {
  const a: any = sample();
  const b: any = sample();
  b.id = "sample-two";
  b.name = "Two";
  b.covers = ["Two"];
  b.action_kinds[0].tier = 2;
  b.action_kinds[0].venue.how = "portal";
  b.action_kinds[0].template = tpl({ text: "Kindly send the records under {{laws}}." });
  b.deadlines[0].days = 20;
  b.deadlines[0].count = "business";
  b.deadlines[0].starts = "filed";
  const c: any = combine([a, b]);

  assert.deepEqual(c.conflicts.map((x: any) => x.at).sort(), [
    "action_kinds[records_request].template",
    "action_kinds[records_request].tier",
    "action_kinds[records_request].venue",
    "deadlines[answer/records_request].amount",
    "deadlines[answer/records_request].count",
    "deadlines[answer/records_request].starts",
  ]);
  const k = c.view.action_kinds.find((x: any) => x.kind === "records_request");
  for (const f of ["tier", "venue", "template"] as any[]) assert.equal(k[f], undefined, f);
  const d = c.view.deadlines.find((x: any) => x.rule === "answer");
  for (const f of ["days", "amount", "count", "starts"] as any[]) assert.equal(d[f], undefined, f);

  const other = c.view.action_kinds.find((x: any) => x.kind === "code_complaint");
  assert.equal(other.tier, 3);
  assert.equal(other.venue.how, "court");

  const same: any = sample();
  same.id = "sample-three";
  same.name = "Three";
  same.covers = ["Three"];
  const e: any = combine([a, same]);
  assert.deepEqual(e.conflicts, []);
  const kk = e.view.action_kinds.find((x: any) => x.kind === "records_request");
  assert.equal(kk.tier, 1);
  assert.equal(kk.venue.how, "email");
  assert.equal(kk.template.text, "Please send the records under {{laws}}.");
  assert.equal(e.view.deadlines[0].days, 10);
});

test("Pure: no store, no network, no clock; the same inputs give the same answer", () => {
  const saved: any = { fetch: globalThis.fetch, now: Date.now, random: Math.random };
  const calls: any[] = [];
  globalThis.fetch = () => {
    calls.push("fetch");
    throw new Error("network");
  };
  Date.now = () => {
    calls.push("clock");
    throw new Error("clock");
  };
  Math.random = () => {
    calls.push("random");
    throw new Error("random");
  };
  try {
    const runs = () =>
      JSON.stringify([
        list(),
        get(FIRST),
        get(TEST),
        validate(sample()),
        combine([FIRST, TEST]),
        combine([sample(), TEST]),
      ]);
    const one = runs();
    assert.equal(runs(), one);
  } finally {
    globalThis.fetch = saved.fetch;
    Date.now = saved.now;
    Math.random = saved.random;
  }
  assert.deepEqual(calls, []);
});

test("Pure on load: loading the package fresh, with the network, the clock and randomness trapped, touches none", () => {
  const contract = new URL("../contract.ts", import.meta.url).href;
  const script = `
    const calls = [];
    const trap = (name) => () => { calls.push(name); throw new Error(name); };
    globalThis.fetch = trap("fetch");
    Date.now = trap("clock");
    Math.random = trap("random");
    const m = await import(${JSON.stringify(contract)});
    m.list();
    m.combine(m.list().map((p) => p.id));
    process.stdout.write(JSON.stringify(calls));
  `;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", script], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), []);
});

test("What get and combine return is the caller's own copy", () => {
  const before = JSON.stringify([get(FIRST), combine([FIRST, TEST]), list()]);
  const g: any = get(FIRST);
  g.spaces.enactment.kinds[0].floor.first = 1;
  g.systems.length = 0;
  g.covers.push("X");
  g.id = "changed";
  const c: any = combine([FIRST, TEST]);
  c.view.spaces.parcel.forms.length = 0;
  c.view.covers.length = 0;
  c.view.vocabulary.codes[0].bases.push({});
  c.conflicts.push({});
  const l: any = list();
  l[0].covers.push("Y");
  l.pop();
  const obj: any = sample();
  const v: any = combine([obj]).view;
  v.search_terms[0].term = "mutated";
  assert.equal(obj.search_terms[0].term, "sample");
  obj.search_terms[0].term = "changed-after";
  assert.equal(v.search_terms[0].term, "mutated");
  assert.equal(JSON.stringify([get(FIRST), combine([FIRST, TEST]), list()]), before);
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("Every held profile passes validate, and no two share an id", () => {
  const ids: any = list().map((p: any) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.deepEqual(validate(get(id)), { ok: true, errors: [] }, id);
});

test("No service treats a profile by its identity", () => {
  for (const id of [FIRST, TEST] as any[]) {
    const orig = get(id);
    const renamed = { ...get(id), id: "renamed-x", name: "Renamed", covers: ["Somewhere Else"] };
    assert.deepEqual(validate(renamed), validate(orig));

    const tags = (v: any) =>
      JSON.parse(JSON.stringify(v, (k: any, val: any) => (["profile", "profiles"].includes(k) ? undefined : val)));
    const scrub = (view: any) => {
      const { id: _i, name: _n, covers: _c, ...rest } = tags(view);
      return rest;
    };
    const scrubResult = (r: any) => ({ ...tags(r), view: scrub(r.view) });
    assert.deepEqual(scrub(combine([renamed]).view), scrub(combine([orig]).view));
    assert.deepEqual(
      scrubResult(combine([renamed, TEST === id ? FIRST : TEST])),
      scrubResult(combine([orig, TEST === id ? FIRST : TEST])),
    );

    const v = scrub(combine([orig]).view);
    for (const s of ["legal_facts", "records_laws", "deadlines", "legal_organisations"] as any[])
      assert.ok(v[s] && v[s].length, `${id} ${s}`);
  }
});

test("The test profile: test true, every basis TEST, every section and vocabulary key of the first with different values, no shared host", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  assert.equal(t.test, true);
  let n = 0;
  walkFacts(t, (fact: any, path: any) => {
    n++;
    assert.equal(fact.basis, "TEST", path);
  });
  assert.ok(n > 30);
  for (const sec of Object.keys(f)) {
    if (["id", "name", "covers", "test"].includes(sec)) continue;
    assert.ok(sec in t, `section ${sec}`);
    assert.notDeepEqual(t[sec], f[sec], sec);
  }
  for (const sp of Object.keys(f.spaces)) {
    assert.ok(t.spaces[sp], sp);
    assert.notEqual(t.spaces[sp].label, f.spaces[sp].label);
    for (const form of t.spaces[sp].forms)
      assert.ok(
        !f.spaces[sp].forms.some((x: any) => x.form === form.form || x.pattern.re === form.pattern.re),
        `${sp} ${form.form}`,
      );
  }
  assert.ok(t.spaces.enactment.kinds.length);

  const differs = (e: any) => (e.pattern ? e.pattern.re : JSON.stringify({ ...e, basis: undefined }));
  for (const key of Object.keys(f.vocabulary)) {
    assert.ok(t.vocabulary[key] && t.vocabulary[key].length, key);
    // A document-word key holds the words a place's clerks, staff and systems write: the test profile gives every use
    // the first gives, so a reader can read it, in words of its own. A register's words are its publishing system's,
    // printed the same wherever the system publishes, so they alone are the first profile's.
    if (Object.hasOwn(documentWordUses, key)) {
      const uses = (p: any) => new Set(p.vocabulary[key].map((e: any) => `${e.use}/${e.system ?? ""}`));
      assert.deepEqual(uses(t), uses(f), key);
      if (key === "register_words") continue;
    }
    const fr = new Set(f.vocabulary[key].map(differs));
    for (const e of t.vocabulary[key]) assert.ok(!fr.has(differs(e)), `${key} ${differs(e)}`);
  }
  assert.notEqual(t.practice.minutes_due_days.value, f.practice.minutes_due_days.value);
  const hosts = (p: any) =>
    new Set([...p.systems.flatMap((s: any) => s.hosts), ...p.mixed_hosts.map((m: any) => m.host)]);
  const fh: any = hosts(f);
  for (const h of hosts(t)) assert.ok(!fh.has(h), h);
  for (const c of t.covers) assert.ok(!f.covers.includes(c));

  assert.deepEqual(
    combine([FIRST, TEST]).conflicts.filter(
      (c: any) =>
        !c.at.startsWith("practice") &&
        !["locale", "time_zone", "weekend", "records_help", "address_form"].includes(c.at) &&
        !c.at.startsWith("fiscal_year[") &&
        !c.at.startsWith("action_kinds[records_request]"),
    ),
    [],
  );

  assert.deepEqual(combine([FIRST, TEST]).conflicts.filter((c: any) => c.at === "records_help").length, 1);

  // The first says a federal body's year by its level, and the other by the one of whoever is not named.
  assert.deepEqual(
    combine([FIRST, TEST])
      .conflicts.filter((c: any) => c.code === "fiscal_year")
      .map((c: any) => [c.at, c.values.map((v: any) => v.value.start)]),
    [
      ["fiscal_year[*]", ["07-01", "04-01"]],
      ["fiscal_year[federal]", ["10-01", "04-01"]],
    ],
  );
});

test("The first profile's action sections: the product's earlier action kinds, their tiers, the records law's period and citation, the offices", () => {
  const f: any = get(FIRST);
  const renamed: any = [
    "records_request",
    "federal_records_request",
    "grand_jury",
    "controller_referral",
    "public_comment",
    "media",
    "litigation_support",
    "request_for_comment",
    "other",
    "thanks",
  ];

  assert.deepEqual(
    f.action_kinds.slice(0, renamed.length).map((k: any) => k.kind),
    renamed,
  );
  assert.ok(f.action_kinds.slice(renamed.length).every((k: any) => k.tier === 2 || k.tier === 3));
  for (const k of f.action_kinds) assert.match(k.kind, /^[a-z][a-z0-9_]*$/);

  const tiers = Object.fromEntries(f.action_kinds.map((k: any) => [k.kind, k.tier]));
  assert.deepEqual(Object.fromEntries(Object.entries(tiers).filter(([k]) => renamed.includes(k))), {
    records_request: 1,
    federal_records_request: 1,
    grand_jury: 1,
    controller_referral: 1,
    public_comment: 1,
    media: 1,
    litigation_support: undefined,
    request_for_comment: undefined,
    other: undefined,
    thanks: 1,
  });
  // A ruling's basis names the entry recording it.
  // canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
  const tieredBases: any = {
    public_comment: "entry gjhe2c",
    brown_act_demand: "entry dt313m",
    party_participation: "entry gyxb5n",
  };
  for (const k of f.action_kinds)
    if (k.tier !== undefined) assert.equal(k.basis, tieredBases[k.kind] ?? "entry 372vkk", k.kind);
  const rr = f.action_kinds.find((k: any) => k.kind === "records_request");
  assert.deepEqual(rr.laws, ["California Public Records Act", "Oakland Sunshine Ordinance"]);
  const d = f.deadlines.find((x: any) => x.rule === "records_response");
  assert.deepEqual(
    [d.applies_to, d.units, d.amount, d.count, d.starts, d.citation],
    ["records_request", "days", 10, "calendar", "received", "Cal. Gov. Code § 7922.535(a)"],
  );

  for (const x of [...f.deadlines, ...f.counterparties] as any[])
    assert.notEqual(x.basis, "UNMEASURED", x.rule || x.role);
  for (const x of f.deadlines) assert.equal(x.status, "researched", x.rule);
  assert.ok(f.counterparties.length >= 3);
  for (const c of f.counterparties)
    assert.ok(
      !/\b[A-Z][a-z]+ [A-Z][a-z]+\b/.test(c.role) || /Controller|Council|Grand Jury|Auditor/.test(c.role),
      `role names an office: ${c.role}`,
    );
  const bodies = f.counterparties.map((c: any) => c.body).join(" | ");
  for (const office of ["Grand Jury", "State Controller", "City Council", "Finance"] as any[])
    assert.ok(bodies.includes(office), office);

  const t: any = get(TEST);
  for (const s of ["standard_sources", "counterparties", "action_kinds", "deadlines"] as any[])
    assert.ok(t[s] && t[s].length, s);
  assert.ok(t.deadlines.some((x: any) => x.applies_to === "claim"));
  assert.ok(t.action_kinds.some((x: any) => x.tier === 3 && !(x.template && x.template.use === "file")));
});

// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("Basis grammar: dated readings and ruling entries joined by '; '", () => {
  for (const b of [
    "2026-10-01 source 1 LEG",
    "entry k00012; entry dc0003",
    "2026-08-03 Cal. Gov. Code §§ 7922.530(a), 7922.535; entry 372vkk",
    "entry d00149",
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.systems[0].basis = b;
      }).ok,
      b,
    );
  for (const b of [
    "LEG M-1",
    "M-1 and M-2",
    "X-1",
    "M-1,,M-2",
    "2026-8-3 page",
    "2026-08-03 page;; entry 372vkk",
    "entry 372vkk page",
    "2026-08-03",
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.systems[0].basis = b;
        }),
        "basis_invalid",
        "systems[0].basis",
      ),
      b,
    );
});

test("Combine errors: two profiles under one id, a list that is not an array, an unknown entry field", () => {
  const other: any = get(TEST);
  other.id = FIRST;
  const two: any = combine([FIRST, other]);
  assert.deepEqual(
    two.errors.map((e: any) => [e.at, e.code]),
    [[1, "invalid_profile"]],
  );
  for (const x of [undefined, null, FIRST, { 0: FIRST, length: 1 }, 3] as any[])
    assert.deepEqual(
      combine(x).errors.map((e: any) => e.code),
      ["not_a_list"],
      String(x),
    );
  const extra: any = sample();
  extra.search_terms[0].weight = 2;
  const c: any = combine([extra]);
  assert.equal(c.ok, false);
  assert.equal(c.errors[0].code, "invalid_profile");
  assert.deepEqual(
    c.errors[0].errors.map((e: any) => [e.path, e.code]),
    [["search_terms[0].weight", "unknown_section"]],
  );
});

test("The view's id is the combined ids joined by '+', and it has a name", () => {
  const v: any = combine([FIRST, TEST]).view;
  assert.equal(v.id, `${FIRST}+${TEST}`);
  assert.equal(combine([TEST, FIRST]).view.id, `${TEST}+${FIRST}`);
  assert.equal(combine([FIRST]).view.id, FIRST);
  assert.ok(typeof v.name === "string" && v.name.includes(get(FIRST).name) && v.name.includes(get(TEST).name));
});

// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("Tier and venue are optional; absent, they are undetermined", () => {
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[0].tier;
      delete p.action_kinds[0].venue;
    }).ok,
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[0].tier;
      delete p.action_kinds[0].venue;
      delete p.action_kinds[0].template;
      delete p.action_kinds[0].laws;
    }).ok,
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].venue = null;
      }),
      "value_invalid",
      "action_kinds[0].venue",
    ),
  );
  const f: any = get(FIRST);
  for (const k of f.action_kinds.filter((x: any) => x.tier === undefined)) assert.equal(k.venue, undefined, k.kind);
});

test("Labels and citations joined with '; ', laws unioned, an extension one value per key", () => {
  const a: any = sample();
  const b: any = sample();
  b.id = "sample-two";
  b.name = "Two";
  b.covers = ["Two"];
  b.records_laws.push({
    ...{ level: "city", name: "Open Town Bylaw", citation: "OTB § 1", basis: "2026-10-01 source 1" },
    binds: { ...b.records_laws[0].binds, levels: ["city"] },
  });
  b.action_kinds[0].label = "request for records";
  b.action_kinds[0].laws = ["Open Town Bylaw", "Records Law"];
  b.deadlines[0].citation = "RL § 2(a)";
  b.deadlines[0].extension = { days: 7, count: "business", when: "busy" };
  const c: any = combine([a, b]);
  const k = c.view.action_kinds.find((x: any) => x.kind === "records_request");
  assert.equal(k.label, "records request; request for records");
  assert.deepEqual(k.labels, ["records request", "request for records"]);
  assert.deepEqual(k.laws, ["Records Law", "Open Town Bylaw"]);
  const d = c.view.deadlines.find((x: any) => x.rule === "answer");
  assert.equal(d.citation, "RL § 2; RL § 2(a)");
  assert.equal(d.extension, undefined);
  assert.deepEqual(
    c.conflicts.map((x: any) => x.at),
    ["deadlines[answer/records_request].extension"],
  );
  const same: any = sample();
  same.id = "sample-three";
  same.name = "Three";
  same.covers = ["Three"];
  const e: any = combine([a, same]);
  assert.equal(e.view.action_kinds[0].label, "records request");
  assert.deepEqual(e.view.deadlines[0].extension, { days: 5, count: "business", when: "busy" });
  assert.equal(e.view.deadlines[0].citation, "RL § 2");
});

const two: any = (fn: any) => {
  const b = sample();
  b.id = "sample-two";
  b.name = "Two";
  b.covers = ["Two"];
  fn(b);
  return b;
};

test("lawLevels: federal, state, county, city in that order, the one vocabulary of records laws and standard sources", () => {
  assert.deepEqual([...lawLevels], ["federal", "state", "county", "city"]);
  assert.ok(Object.isFrozen(lawLevels));

  const levels: any = ["federal", "state", "county", "city", "local", "district", "regional", "FEDERAL", ""];
  for (const level of levels) {
    const ok = lawLevels.includes(level);
    assert.equal(
      breakIt((p: any) => {
        p.records_laws[0].level = level;
      }).ok,
      ok,
      `records_laws ${level}`,
    );
    assert.equal(
      breakIt((p: any) => {
        p.standard_sources[0].level = level;
      }).ok,
      ok,
      `standard_sources ${level}`,
    );
  }

  for (const level of ["state", "county", "city", "district"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.counterparties[0].level = level;
      }).ok,
      level,
    );
  assert.equal(
    breakIt((p: any) => {
      p.counterparties[0].level = "federal";
    }).ok,
    false,
  );

  const v: any = combine([
    sample(),
    two((b: any) => {
      b.records_laws.push({ level: "federal", name: "Federal Act", citation: "F § 1", basis: "2026-10-01 source 1" });
    }),
  ]).view;
  assert.deepEqual(
    v.records_laws.map((l: any) => [l.name, l.level]),
    [
      ["Records Law", "state"],
      ["Federal Act", "federal"],
    ],
  );
});

test("Legal_organisations: name, evaluates (Tier 2 or 3 kinds of the profile), contacts {how, value}", () => {
  assert.ok(validate(sample()).ok);
  for (const how of ["web", "email", "phone", "mail"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.legal_organisations[0].contacts[0].how = how;
      }).ok,
      how,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.legal_organisations[0].evaluates = ["records_request"];
      }),
      "org_kind_unknown",
      "legal_organisations[0].evaluates[0]",
    ),
    "Tier 1 kind",
  );

  assert.ok(
    breakIt((p: any) => {
      p.legal_organisations[0].evaluates = ["records_petition"];
    }).ok,
    "Tier 2 kind",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.legal_organisations[0].evaluates = ["code_complaint", "nowhere"];
      }),
      "org_kind_unknown",
      "legal_organisations[0].evaluates[1]",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.action_kinds[1].tier;
      }),
      "org_kind_unknown",
    ),
    "a kind with no tier is not Tier 2 or 3",
  );

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.legal_organisations[0].evaluates = [];
      }),
      "org_purpose_missing",
      "legal_organisations[0].evaluates",
    ),
  );
  for (const bad of ["code_complaint", null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.legal_organisations[0].evaluates = bad;
        }),
        "value_invalid",
        "legal_organisations[0].evaluates",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.legal_organisations[0].name = "";
      }),
      "value_invalid",
      "legal_organisations[0].name",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.legal_organisations[0].contacts[0].extra = 1;
      }),
      "unknown_section",
      "legal_organisations[0].contacts[0].extra",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.legal_organisations[0].basis;
      }),
      "basis_missing",
      "legal_organisations[0].basis",
    ),
  );
});

test("Holidays: a four-digit year, its closure days {date, name} within it, each once; a listed year is complete", () => {
  assert.ok(validate(sample()).ok, "2024-02-29 is a date");
  for (const year of [26, 20260, "2026", 2026.5, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.holidays[0].year = year;
        }),
        "holiday_invalid",
        "holidays[0].year",
      ),
      String(year),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[1].year = 2026;
        p.holidays[1].days[0].date = "2026-02-28";
      }),
      "holiday_invalid",
      "holidays[1].year",
    ),
    "a year twice",
  );
  assert.ok(
    breakIt((p: any) => {
      p.holidays[2].offices = ["Auditor"];
    }).ok,
    "a year again, for an office",
  );
  for (const date of [
    "2026-02-29",
    "2026-13-01",
    "2026-04-31",
    "2026-1-01",
    "26-01-01",
    "2026/01/01",
    "",
    null,
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.holidays[0].days[0].date = date;
        }),
        "holiday_invalid",
        "holidays[0].days[0].date",
      ),
      String(date),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[0].days[0].date = "2025-12-31";
      }),
      "holiday_invalid",
      "holidays[0].days[0].date",
    ),
    "outside its year",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[0].days[1].date = "2026-01-01";
      }),
      "holiday_invalid",
      "holidays[0].days[1].date",
    ),
    "a date twice",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[0].days[0].name = "";
      }),
      "value_invalid",
      "holidays[0].days[0].name",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.holidays[0].days = [];
    }).ok,
    "a year with no closure day is a complete listing",
  );

  const v: any = combine([TEST]).view;
  assert.deepEqual(
    v.holidays.map((h: any) => h.year),
    get(TEST).holidays.map((h: any) => h.year),
  );
  assert.equal(
    v.holidays.find((h: any) => h.year === 2025),
    undefined,
  );
  assert.deepEqual(
    [
      ...new Set(
        combine([FIRST])
          .view.holidays.filter((h: any) => !h.list)
          .map((h: any) => h.year),
      ),
    ],
    [2026],
    "the first profile's office calendars list only 2026, the year published (its closure lists are named)",
  );
});

test("Combine: legal organisations unioned; a year's holidays one value, withheld and reported when profiles disagree", () => {
  const a: any = sample();
  const same: any = two((b: any) => {
    b.holidays[0].days = b.holidays[0].days.slice().reverse();
    b.holidays[0].basis = "2026-10-01 source 40";
    b.legal_organisations[0].basis = "2026-10-01 source 41";
  });
  const e: any = combine([a, same]);
  assert.deepEqual(e.conflicts, []);
  assert.equal(e.view.legal_organisations.length, 1);
  assert.deepEqual(e.view.legal_organisations[0].bases, [
    { profile: "sample-town", basis: "2026-10-01 source 11" },
    { profile: "sample-two", basis: "2026-10-01 source 41" },
  ]);
  const y = e.view.holidays.find((h: any) => h.year === 2026);
  assert.deepEqual(
    y.days.map((d: any) => d.date),
    ["2026-01-01", "2026-07-04"],
    "order is no disagreement",
  );
  assert.deepEqual(y.bases, [
    { profile: "sample-town", basis: "2026-10-01 source 12" },
    { profile: "sample-two", basis: "2026-10-01 source 40" },
  ]);
  const b: any = two((x: any) => {
    x.holidays[0].days.push({ date: "2026-11-26", name: "Harvest" });
    x.holidays.push({ year: 2027, days: [], status: "researched", basis: "2026-10-01 source 1" });
    x.legal_organisations.push({
      name: "Other Centre",
      evaluates: ["code_complaint"],
      contacts: [{ how: "web", value: "https://o.example" }],
      basis: "2026-10-01 source 1",
    });
  });
  const c: any = combine([a, b]);
  assert.deepEqual(
    c.conflicts.map((x: any) => x.at),
    ["holidays[2026]"],
  );
  assert.ok(c.conflicts[0].values.length === 2 && c.conflicts[0].values.every((v: any) => Array.isArray(v.value)));
  assert.deepEqual(
    c.view.holidays.map((h: any) => [h.year, !!h.offices]),
    [
      [2024, false],
      [2026, true],
      [2027, false],
    ],
    "2026 for all offices withheld; 2026 for the office, on which they agree, and the years only one profile lists are kept",
  );
  assert.deepEqual(
    c.view.legal_organisations.map((o: any) => o.name),
    ["Town Law Centre", "Other Centre"],
  );
});

test("Validate codes for law levels, legal organizations and holidays, and those sections are known", () => {
  const cases: any = {
    level_unknown: [
      (p: any) => {
        p.records_laws[0].level = "local";
      },
      "records_laws[0].level",
    ],
    advisory_not_tier2: [
      (p: any) => {
        p.action_kinds[0].advisory = "Review it.";
      },
      "action_kinds[0].advisory",
    ],
    org_kind_unknown: [
      (p: any) => {
        p.legal_organisations[0].evaluates = ["media"];
      },
      "legal_organisations[0].evaluates[0]",
    ],
    contact_invalid: [
      (p: any) => {
        p.legal_organisations[0].contacts = [];
      },
      "legal_organisations[0].contacts",
    ],
    holiday_invalid: [
      (p: any) => {
        p.holidays[0].year = 99;
      },
      "holidays[0].year",
    ],
  };
  for (const [code, [fn, path]] of Object.entries<any>(cases)) assert.ok(hasError(breakIt(fn), code, path), code);
  for (const [fn, path] of [
    [
      (p: any) => {
        p.legal_organisations[0].contacts[0].how = "fax";
      },
      "legal_organisations[0].contacts[0].how",
    ],
    [
      (p: any) => {
        p.legal_organisations[0].contacts[0].value = "";
      },
      "legal_organisations[0].contacts[0].value",
    ],
    [
      (p: any) => {
        p.legal_organisations[0].contacts[0] = "help@x";
      },
      "legal_organisations[0].contacts[0]",
    ],
    [
      (p: any) => {
        p.legal_organisations[0].contacts = null;
      },
      "legal_organisations[0].contacts",
    ],
  ] as any[])
    assert.ok(hasError(breakIt(fn), "contact_invalid", path), path);
  const v: any = validate(sample());
  assert.ok(!v.errors.some((e: any) => e.code === "unknown_section"));
  for (const sec of ["legal_organisations", "holidays"] as any[]) {
    const p = sample();
    assert.ok(!validate(p).errors.some((e: any) => e.path === sec), sec);
  }
});

test("A kind's advisory and an office's oversight under one role and body are one value per key", () => {
  const a: any = sample();
  const b: any = two((x: any) => {
    x.action_kinds[2].advisory = "Consult counsel.";
    x.counterparties[1].oversight = false;
    x.counterparties[1].basis = "2026-10-01 source 2";
  });
  const c: any = combine([a, b]);
  assert.deepEqual(c.conflicts.map((x: any) => x.at).sort(), [
    "action_kinds[records_petition].advisory",
    "counterparties[Auditor/Sample Town].oversight",
  ]);
  assert.equal(c.view.action_kinds.find((k: any) => k.kind === "records_petition").advisory, undefined);
  const aud = c.view.counterparties.filter((x: any) => x.role === "Auditor");
  assert.equal(aud.length, 1, "the office is kept once; only its marker is withheld");
  assert.equal(aud[0].oversight, undefined);
  assert.deepEqual(aud[0].bases, [
    { profile: "sample-town", basis: "entry dc0002" },
    { profile: "sample-two", basis: "2026-10-01 source 2" },
  ]);

  const d: any = two((x: any) => {
    delete x.counterparties[1].oversight;
  });
  const e: any = combine([a, d]);
  assert.deepEqual(e.conflicts, []);
  assert.equal(e.view.counterparties.find((x: any) => x.role === "Auditor").oversight, true);
  assert.equal(e.view.action_kinds.find((k: any) => k.kind === "records_petition").advisory, "Have it reviewed first.");
});

test("The test profile supplies law levels, oversight, a Tier 2 advisory, evidence with a contestable grade, legal organisations and holidays; the first holds what is measured or named", () => {
  const t: any = get(TEST);
  assert.ok(
    t.action_kinds.some(
      (k: any) =>
        k.evidence &&
        k.evidence.contestable &&
        k.evidence.contestable.length &&
        k.evidence.contestable.every((g: any) => grades.includes(g.grade)),
    ),
    "evidence with a contestable grade",
  );

  assert.deepEqual(
    [...new Set([...t.records_laws, ...t.standard_sources].map((x: any) => x.level).filter(Boolean))].sort(),
    ["city", "county", "federal", "state"],
  );
  assert.ok(t.counterparties.some((c: any) => c.oversight === true));
  assert.ok(t.action_kinds.some((k: any) => k.tier === 2 && typeof k.advisory === "string"));
  assert.ok(t.legal_organisations.length && t.holidays.length);
  const f: any = get(FIRST);

  for (const x of [...f.records_laws, ...f.standard_sources] as any[])
    assert.ok(
      lawLevels.includes(x.level) ||
        (["policy", "commitment", "standard"].includes(x.kind) && !("level" in x) && x.sector),
      x.name || x.source,
    );

  assert.ok(f.action_kinds.filter((k: any) => k.tier === 3).length >= 3);

  assert.deepEqual(f.legal_organisations, [
    {
      name: "Howard Jarvis Taxpayers Association",
      evaluates: ["assessment_challenge", "taxpayer_action"],
      contacts: [{ how: "web", value: "https://www.hjta.org" }],
      basis: "UNMEASURED",
    },
    {
      name: "First Amendment Coalition",
      evaluates: ["constitutional_claim"],
      defends: true,
      contacts: [{ how: "web", value: "https://firstamendmentcoalition.org" }],
      basis: "NOT_YET_REREAD",
    },
  ]);
  const tier3 = new Set(f.action_kinds.filter((k: any) => k.tier === 3).map((k: any) => k.kind));
  for (const o of f.legal_organisations) {
    for (const k of o.evaluates) assert.ok(tier3.has(k), `${o.name} ${k} is a Tier 3 kind`);
    for (const c of o.contacts) assert.equal(new URL(c.value).protocol, "https:", `${o.name} website`);
  }
  assert.ok(!f.legal_organisations.some((o: any) => o.evaluates.includes("consent_decree_motion")));

  const lv: any = combine([FIRST]).view.legal_organisations;
  assert.deepEqual(
    lv.map((o: any) => [o.name, o.profile, o.basis]),
    f.legal_organisations.map((o: any) => [o.name, FIRST, o.basis]),
  );

  const t2 = f.action_kinds.filter((k: any) => k.tier === 2);
  assert.ok(t2.length >= 1 && t2.every((k: any) => /legal review/i.test(k.advisory)));
  for (const k of f.action_kinds.filter((x: any) => x.tier === 3)) assert.equal(k.template, undefined, k.kind);

  assert.deepEqual(
    f.counterparties
      .filter((c: any) => c.oversight === true)
      .map((c: any) => c.role)
      .sort(),
    ["City Auditor", "Civil Grand Jury"],
  );
  assert.ok(f.counterparties.filter((c: any) => c.oversight !== true).every((c: any) => c.oversight === undefined));

  for (const c of f.counterparties.filter((x: any) => x.oversight)) assert.equal(c.basis, "NOT_YET_REREAD", c.role);
});

test("Locale: {value, basis}, one well-formed BCP 47 tag; one value in combine", () => {
  for (const v of ["en", "en-US", "fr-CA", "zh-Hant-TW", "es-419"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.locale.value = v;
      }).ok,
      v,
    );
  for (const v of ["", "en_US", "en-US,fr", "en US", "e", "en--US", "toolonglanguage", 3, null] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.locale.value = v;
        }),
        "value_invalid",
        "locale.value",
      ),
      String(v),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.locale = "en-US";
      }),
      "value_invalid",
      "locale",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.locale.region = "US";
      }),
      "unknown_section",
      "locale.region",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.locale.basis;
      }),
      "basis_missing",
      "locale.basis",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.locale;
    }).ok,
    "locale is optional",
  );
  assert.deepEqual(get(FIRST).locale, { value: "en-US", basis: "UNMEASURED" });
  const one: any = combine([FIRST]).view.locale;
  assert.deepEqual([one.value, one.profile], ["en-US", FIRST]);
  const agree: any = combine([
    sample(),
    two((b: any) => {
      b.locale.basis = "2026-10-01 source 2";
    }),
  ]);
  assert.deepEqual(agree.conflicts, []);
  assert.equal(agree.view.locale.bases.length, 2);
  const c: any = combine([FIRST, TEST]);
  assert.equal(c.view.locale, undefined);
  assert.deepEqual(
    c.conflicts.find((x: any) => x.at === "locale").values.map((v: any) => v.value),
    ["en-US", "en-GB"],
  );
});

test("Systems[].links: {item, file} patterns over path and query; the first profile states the legislative system's link shapes", () => {
  assert.ok(
    breakIt((p: any) => {
      delete p.systems[0].links;
    }).ok,
    "links are optional",
  );
  for (const bad of [null, "x", {}, { item: { re: "a" } }, { file: { re: "a" } }] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.systems[0].links = bad;
        }),
        "value_invalid",
        "systems[0].links",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].links.item = { re: "(" };
      }),
      "pattern_invalid",
      "systems[0].links.item",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].links.file = { re: "a", flags: "g" };
      }),
      "pattern_invalid",
      "systems[0].links.file",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.systems[0].links.meeting = { re: "a" };
      }),
      "unknown_section",
      "systems[0].links.meeting",
    ),
  );

  const v: any = combine([FIRST]).view;
  const sys = v.systems.filter((s: any) => s.links);
  assert.equal(sys.length, 1);
  assert.equal(sys[0].origin, "oakland.legistar");

  assert.ok(
    get(TEST).systems.some((s: any) => s.links),
    "the test profile states shapes too",
  );
});

// canon:r6728c — Every evidence scale shares one A to D scale: A easiest for someone else to check, D a person's word alone
test("Evidence: {standard (at most 200 characters), accepts (non-empty {grade, coattested?}), contestable?, basis}", () => {
  assert.ok(validate(sample()).ok);
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[1].evidence;
    }).ok,
    "evidence is optional",
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[1].evidence.contestable;
    }).ok,
    "contestable is optional",
  );
  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[1].evidence.contestable = [];
    }).ok,
    "contestable may list nothing",
  );
  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[0].evidence = clone(p.action_kinds[1].evidence);
    }).ok,
    "on a kind of any tier",
  );

  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[1].evidence.standard = "x".repeat(200);
    }).ok,
    "200 characters",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].evidence.standard = "x".repeat(201);
      }),
      "value_invalid",
      "action_kinds[1].evidence.standard",
    ),
    "201 characters",
  );
  for (const bad of ["  ", 7, ["rule"]] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[1].evidence.standard = bad;
        }),
        "value_invalid",
        "action_kinds[1].evidence.standard",
      ),
      JSON.stringify(bad),
    );
  for (const fn of [
    (e: any) => {
      delete e.standard;
    },
    (e: any) => {
      e.standard = "";
    },
    (e: any) => {
      e.standard = null;
    },
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => fn(p.action_kinds[1].evidence)),
        "evidence_no_standard",
        "action_kinds[1].evidence.standard",
      ),
    );

  for (const fn of [
    (e: any) => {
      delete e.accepts;
    },
    (e: any) => {
      e.accepts = [];
    },
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => fn(p.action_kinds[1].evidence)),
        "evidence_no_standard",
        "action_kinds[1].evidence.accepts",
      ),
    );
  for (const bad of [null, "A", { grade: "A" }] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[1].evidence.accepts = bad;
        }),
        "value_invalid",
        "action_kinds[1].evidence.accepts",
      ),
      JSON.stringify(bad),
    );
  for (const list of ["accepts", "contestable"] as any[]) {
    const at = `action_kinds[1].evidence.${list}[0]`;
    for (const grade of grades)
      assert.ok(
        breakIt((p: any) => {
          p.action_kinds[1].evidence[list] = [{ grade }];
        }).ok,
        `${list} ${grade}`,
      );
    for (const grade of ["E", "a", "", "AB", 1, null, undefined, "UNMEASURED"] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            p.action_kinds[1].evidence[list] = [{ grade }];
          }),
          "grade_unknown",
          `${at}.grade`,
        ),
        `${list} ${String(grade)}`,
      );
    for (const coattested of [true, false] as any[])
      assert.ok(
        breakIt((p: any) => {
          p.action_kinds[1].evidence[list] = [{ grade: "A", coattested }];
        }).ok,
        `${list} coattested ${coattested}`,
      );
    for (const bad of ["yes", 1, null] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            p.action_kinds[1].evidence[list] = [{ grade: "A", coattested: bad }];
          }),
          "value_invalid",
          `${at}.coattested`,
        ),
        `${list} ${String(bad)}`,
      );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[1].evidence[list] = [{ grade: "A", weight: 1 }];
        }),
        "unknown_section",
        `${at}.weight`,
      ),
    );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[1].evidence[list] = ["A"];
        }),
        "value_invalid",
        at,
      ),
    );
  }
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].evidence.contestable = "C";
      }),
      "value_invalid",
      "action_kinds[1].evidence.contestable",
    ),
  );

  for (const bad of [null, "Rule 902", [], 3] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[1].evidence = bad;
        }),
        "value_invalid",
        "action_kinds[1].evidence",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].evidence.venue = "court";
      }),
      "unknown_section",
      "action_kinds[1].evidence.venue",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete p.action_kinds[1].evidence.basis;
      }),
      "basis_missing",
      "action_kinds[1].evidence.basis",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].evidence.basis = "TEST";
      }),
      "basis_invalid",
      "action_kinds[1].evidence.basis",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].evidence.basis = "Rule 902";
      }),
      "basis_invalid",
      "action_kinds[1].evidence.basis",
    ),
  );

  const r: any = breakIt((p: any) => {
    p.action_kinds[1].evidence = { accepts: [{ grade: "Z" }], contestable: [{ grade: "Q" }] };
  });
  assert.deepEqual(r.errors.map((e: any) => [e.path, e.code]).sort(), [
    ["action_kinds[1].evidence.accepts[0].grade", "grade_unknown"],
    ["action_kinds[1].evidence.basis", "basis_missing"],
    ["action_kinds[1].evidence.contestable[0].grade", "grade_unknown"],
    ["action_kinds[1].evidence.standard", "evidence_no_standard"],
  ]);

  const v: any = combine([sample()]).view;
  const e = v.action_kinds.find((k: any) => k.kind === "code_complaint").evidence;
  assert.deepEqual(
    { ...e, bases: undefined, profile: undefined },
    { ...sample().action_kinds[1].evidence, bases: undefined, profile: undefined },
  );
  assert.deepEqual(
    [e.profile, e.basis, e.bases],
    ["sample-town", "2026-10-01 source 13", [{ profile: "sample-town", basis: "2026-10-01 source 13" }]],
  );
  for (const k of v.action_kinds.filter((x: any) => x.kind !== "code_complaint"))
    assert.equal(k.evidence, undefined, k.kind);

  const t: any = combine([TEST]).view.action_kinds.find((k: any) => k.evidence);
  assert.equal(t.evidence.profile, TEST);
});

test("A kind's evidence is one value per key: withheld and reported when profiles disagree, kept with every giver's basis when they agree", () => {
  const a: any = sample();
  for (const change of [
    (e: any) => {
      e.standard = "Evidence Rule 901";
    },
    (e: any) => {
      e.accepts[0].coattested = false;
    },
    (e: any) => {
      delete e.accepts[0].coattested;
    },
    (e: any) => {
      e.accepts.push({ grade: "C" });
    },
    (e: any) => {
      delete e.contestable;
    },
    (e: any) => {
      e.contestable = [{ grade: "D" }];
    },
  ] as any[]) {
    const c = combine([a, two((b: any) => change(b.action_kinds[1].evidence))]);
    assert.equal(c.ok, true);
    assert.deepEqual(
      c.conflicts.map((x: any) => x.at),
      ["action_kinds[code_complaint].evidence"],
      change.toString(),
    );
    const x = c.conflicts[0];
    assert.deepEqual(
      x.values.map((y: any) => [y.profile, y.basis]),
      [
        ["sample-town", "2026-10-01 source 13"],
        ["sample-two", "2026-10-01 source 13"],
      ],
    );
    assert.equal(x.code, "action_kinds");
    const k = c.view.action_kinds.find((y: any) => y.kind === "code_complaint");
    assert.equal(k.evidence, undefined, "withheld: combine never chooses");
    assert.equal(k.tier, 3, "the kind's other facts stand");
  }

  const e: any = combine([
    a,
    two((b: any) => {
      b.action_kinds[1].evidence.basis = "entry k00009";
    }),
  ]);
  assert.deepEqual(e.conflicts, []);
  const ev = e.view.action_kinds.find((y: any) => y.kind === "code_complaint").evidence;
  assert.deepEqual(ev.bases, [
    { profile: "sample-town", basis: "2026-10-01 source 13" },
    { profile: "sample-two", basis: "entry k00009" },
  ]);
  assert.deepEqual([ev.profile, ev.basis], ["sample-town", "2026-10-01 source 13"]);

  const one: any = combine([
    a,
    two((b: any) => {
      delete b.action_kinds[1].evidence;
    }),
  ]);
  assert.deepEqual(one.conflicts, []);
  assert.equal(
    one.view.action_kinds.find((y: any) => y.kind === "code_complaint").evidence.standard,
    a.action_kinds[1].evidence.standard,
  );
});

const tz: any = (p: any) => p.time_zone;
const clerkHours: any = (p: any) => p.counterparties[0].hours;
const venueHours: any = (p: any) => p.action_kinds[0].venue.hours;

test("A template carries its whole attribution: {id, version, use, text, notes, authored_by, contributors, reviews, sources, basis}, with who approved it and when, or neither", () => {
  assert.ok(validate(sample()).ok);
  const T = "action_kinds[0].template";

  for (const bare of ["Please send {{laws}}.", "", 3, ["x"]] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[0].template = bare;
        }),
        "template_unattributed",
        T,
      ),
      JSON.stringify(bare),
    );

  for (const f of [
    "id",
    "version",
    "use",
    "text",
    "notes",
    "authored_by",
    "contributors",
    "reviews",
    "sources",
    "basis",
  ] as any[]) {
    const r = breakIt((p: any) => {
      delete p.action_kinds[0].template[f];
    });
    assert.ok(hasError(r, "template_unattributed", `${T}.${f}`), f);
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[0].template[f] = null;
        }),
        "template_unattributed",
        `${T}.${f}`,
      ),
      `${f} null`,
    );
  }

  const wrong: any = {
    id: ["tpl-x", "TPL-", "TPL-X", "TPL_x", "TPL--x".slice(0, 4), 7],
    version: [0, -1, 1.5, "1"],
    use: ["filing", "", "File"],
    text: ["", "  ", 3],
    notes: [3, ["n"]],
    authored_by: ["", 3],
    approved_by: ["", 3],
    contributors: ["B", [""], [3]],
    reviews: ["ok", {}],
    approved_at: ["2026-02-30", "2026/09/01", "", 20260901],
  };
  for (const [f, bads] of Object.entries<any>(wrong))
    for (const bad of bads)
      assert.ok(
        hasError(
          breakIt((p: any) => {
            p.action_kinds[0].template[f] = bad;
          }),
          "value_invalid",
          `${T}.${f}`,
        ),
        `${f} ${JSON.stringify(bad)}`,
      );
  for (const good of [
    { id: "TPL-a" },
    { id: "TPL-0-x9" },
    { version: 7 },
    { use: "brief" },
    { notes: "" },
    { contributors: [] },
    { reviews: [] },
    { version: 3, reviews: [{ ...tpl().reviews[0], version: 2 }] },
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        Object.assign(p.action_kinds[0].template, good);
      }).ok,
      JSON.stringify(good),
    );

  assert.ok(
    breakIt((p: any) => {
      const t = p.action_kinds[0].template;
      Object.assign(t, { authored_by: "Civicsmith", contributors: [], reviews: [] });
      delete t.approved_by;
      delete t.approved_at;
    }).ok,
    "one that no person wrote, reviewed or approved is taken",
  );
  for (const [gone, left] of [
    ["approved_by", "approved_at"],
    ["approved_at", "approved_by"],
  ] as any[])
    assert.deepEqual(
      breakIt((p: any) => {
        delete p.action_kinds[0].template[gone];
      }).errors,
      [{ path: `${T}.${gone}`, code: "template_unattributed" }],
      `${left} alone`,
    );

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].template.approved_by = "A. Author";
      }),
      "value_invalid",
      `${T}.approved_by`,
    ),
  );

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[2].template = tpl({ use: "brief" });
      }),
      "value_invalid",
      "action_kinds[2].template.id",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[2].template = tpl({ id: "TPL-other", use: "brief" });
    }).ok,
  );

  const firstReview = `${T}.reviews[0]`;
  for (const f of ["reviewer", "kind", "version", "scope", "outcome", "at"] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          delete p.action_kinds[0].template.reviews[0][f];
        }),
        "template_unattributed",
        `${firstReview}.${f}`,
      ),
      f,
    );
  for (const f of ["organisation", "credential"] as any[])
    assert.ok(
      breakIt((p: any) => {
        delete p.action_kinds[0].template.reviews[0][f];
      }).ok,
      f,
    );
  for (const kind of ["member", "professional", "lawyer"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.action_kinds[0].template.reviews[0].kind = kind;
      }).ok,
      kind,
    );
  for (const outcome of ["no_concerns", "concerns", "changes_requested"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.action_kinds[0].template.reviews[0].outcome = outcome;
      }).ok,
      outcome,
    );
  for (const [f, bad] of [
    ["kind", "peer"],
    ["version", 0],
    ["version", "1"],
    ["version", 2],
    ["outcome", "approved"],
    ["at", "yesterday"],
    ["reviewer", ""],
    ["scope", ""],
    ["organisation", ""],
    ["credential", 3],
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[0].template.reviews[0][f] = bad;
        }),
        "value_invalid",
        `${firstReview}.${f}`,
      ),
      `${f} ${bad}`,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].template.reviews[0].grade = "A";
      }),
      "unknown_section",
      `${firstReview}.grade`,
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].template.reviews = ["fine"];
      }),
      "value_invalid",
      firstReview,
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].template.state = "approved";
      }),
      "unknown_section",
      `${T}.state`,
    ),
  );

  for (const b of ["entry k00921", "entry k00921; entry k00924", "entry k00001; entry k00002"] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.action_kinds[0].template.basis = b;
      }).ok,
      b,
    );
  for (const b of [
    "2026-10-01 source 1",
    "K921",
    "D-149",
    "UNMEASURED",
    "NOT_YET_REREAD",
    "TEST",
    "2026-09-01",
    "K",
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.action_kinds[0].template.basis = b;
        }),
        "basis_invalid",
        `${T}.basis`,
      ),
      b,
    );
  assert.ok(
    breakIt((p: any) => {
      p.test = true;
      p.action_kinds[0].template.basis = "TEST";
    }).ok,
  );

  const all: any = breakIt((p: any) => {
    p.action_kinds[0].template = { id: "x", use: "fax" };
  });
  assert.ok(all.errors.filter((e: any) => e.code === "template_unattributed").length === 8);
  assert.ok(hasError(all, "value_invalid", `${T}.id`) && hasError(all, "value_invalid", `${T}.use`));

  const k: any = combine([sample()]).view.action_kinds.find((x: any) => x.kind === "records_request");
  assert.deepEqual(
    { ...k.template, profile: undefined, bases: undefined },
    { ...tpl(), profile: undefined, bases: undefined },
  );
  assert.deepEqual(
    [k.template.profile, k.template.bases],
    ["sample-town", [{ profile: "sample-town", basis: "entry k00921" }]],
  );
});

test("Template_tier3 refuses only a use: file template on a Tier 3 kind; a brief serves any tier", () => {
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[1].template = tpl({ id: "TPL-sample-sue" });
      }),
      "template_tier3",
      "action_kinds[1].template",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      p.action_kinds[1].template = tpl({ id: "TPL-sample-sue", use: "brief" });
    }).ok,
    "a brief on Tier 3",
  );
  for (const tier of [1, 2] as any[])
    for (const use of ["file", "brief"] as any[])
      assert.ok(
        breakIt((p: any) => {
          delete p.action_kinds[2].advisory;
          p.action_kinds[2].tier = tier;
          p.action_kinds[2].template = tpl({ id: "TPL-sample-x", use });
        }).ok,
        `${tier} ${use}`,
      );
  assert.ok(
    breakIt((p: any) => {
      delete p.action_kinds[0].tier;
    }).ok,
    "an undetermined tier takes a file template",
  );
  assert.ok(
    !hasError(
      breakIt((p: any) => {
        p.action_kinds[1].template = "bare";
      }),
      "template_tier3",
    ),
    "bare text is unattributed, its use unknown",
  );
});

test("Time_zone: {value, status, basis}, an IANA name (Area/Location or UTC); one value in combine", () => {
  for (const v of [
    "America/Los_Angeles",
    "Europe/London",
    "America/Argentina/Buenos_Aires",
    "UTC",
    "Etc/GMT+5",
    "Pacific/Honolulu",
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        tz(p).value = v;
      }).ok,
      v,
    );
  for (const v of [
    "",
    "PST",
    "EST",
    "GMT",
    "utc",
    "America/Nowhere",
    "Los_Angeles",
    "America/",
    "/London",
    "+05:00",
    5,
    null,
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          tz(p).value = v;
        }),
        "value_invalid",
        "time_zone.value",
      ),
      String(v),
    );
  for (const bad of ["America/Toronto", null, ["UTC"]] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.time_zone = bad;
        }),
        "value_invalid",
        "time_zone",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        tz(p).offset = -5;
      }),
      "unknown_section",
      "time_zone.offset",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        delete tz(p).basis;
      }),
      "basis_missing",
      "time_zone.basis",
    ),
  );
  assert.ok(
    breakIt((p: any) => {
      delete p.time_zone;
    }).ok,
    "optional: absent, the time of day is undetermined",
  );
  assert.ok(!validate(sample()).errors.some((e: any) => e.code === "unknown_section"), "a known section");

  const same: any = combine([
    sample(),
    two((b: any) => {
      tz(b).basis = "2026-10-01 source 99";
    }),
  ]);
  assert.deepEqual(same.conflicts, []);
  assert.deepEqual(
    [same.view.time_zone.value, same.view.time_zone.status, same.view.time_zone.profile],
    ["America/Toronto", "researched", "sample-town"],
  );
  assert.deepEqual(same.view.time_zone.bases, [
    { profile: "sample-town", basis: "2026-10-01 source 14" },
    { profile: "sample-two", basis: "2026-10-01 source 99" },
  ]);
  for (const change of [
    (z: any) => {
      z.value = "America/Chicago";
    },
    (z: any) => {
      z.status = "ruled";
      z.basis = "entry k00001";
    },
  ] as any[]) {
    const c = combine([sample(), two((b: any) => change(tz(b)))]);
    assert.equal(c.view.time_zone, undefined);
    assert.deepEqual(
      c.conflicts.map((x: any) => x.at),
      ["time_zone"],
    );
    assert.ok(c.conflicts[0].values.length === 2 && c.conflicts[0].code === "time_zone");
  }
  assert.equal(
    combine([
      sample(),
      two((b: any) => {
        delete b.time_zone;
      }),
    ]).view.time_zone.value,
    "America/Toronto",
    "one giver: kept",
  );
});

test("Hours: {weekly: [{day, open, close}], status, basis} on a counterparty or a venue; split hours, never overlapping; a day not listed is closed", () => {
  assert.ok(validate(sample()).ok, "split hours on one day are allowed");
  for (const [at, get] of [
    ["counterparties[0].hours", clerkHours],
    ["action_kinds[0].venue.hours", venueHours],
  ] as any[]) {
    for (const day of ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as any[])
      assert.ok(
        breakIt((p: any) => {
          get(p).weekly = [{ day, open: "00:00", close: "23:59" }];
        }).ok,
        day,
      );
    assert.ok(
      breakIt((p: any) => {
        get(p).weekly = [];
      }).ok,
      "every day closed",
    );
    assert.ok(
      breakIt((p: any) => {
        get(p).weekly = [
          { day: "mon", open: "09:00", close: "12:00" },
          { day: "mon", open: "12:00", close: "13:00" },
        ];
      }).ok,
      "touching spans",
    );
    const bad = (fn: any, path: any, why: any) =>
      assert.ok(
        hasError(
          breakIt((p: any) => fn(get(p))),
          "hours_invalid",
          path,
        ),
        `${at} ${why}`,
      );
    for (const day of ["Mon", "monday", "", 1, null] as any[])
      bad(
        (h: any) => {
          h.weekly[0].day = day;
        },
        `${at}.weekly[0].day`,
        `day ${day}`,
      );
    for (const t of ["9:00", "24:00", "09:60", "0900", "", 900, null] as any[]) {
      bad(
        (h: any) => {
          h.weekly[0].open = t;
        },
        `${at}.weekly[0].open`,
        `open ${t}`,
      );
      bad(
        (h: any) => {
          h.weekly[0].close = t;
        },
        `${at}.weekly[0].close`,
        `close ${t}`,
      );
    }
    bad(
      (h: any) => {
        h.weekly[0].close = h.weekly[0].open;
      },
      `${at}.weekly[0]`,
      "open equals close",
    );
    bad(
      (h: any) => {
        h.weekly[0] = { day: "mon", open: "17:00", close: "09:00" };
      },
      `${at}.weekly[0]`,
      "open after close",
    );
    bad(
      (h: any) => {
        h.weekly = [
          { day: "tue", open: "09:00", close: "13:00" },
          { day: "tue", open: "12:59", close: "15:00" },
        ];
      },
      `${at}.weekly[1]`,
      "overlap",
    );
    bad(
      (h: any) => {
        h.weekly = [
          { day: "tue", open: "09:00", close: "17:00" },
          { day: "tue", open: "10:00", close: "11:00" },
        ];
      },
      `${at}.weekly[1]`,
      "inside",
    );
    bad(
      (h: any) => {
        h.weekly = "Mon–Fri 9–5";
      },
      `${at}.weekly`,
      "weekly not a list",
    );
    bad(
      (h: any) => {
        h.weekly = ["mon"];
      },
      `${at}.weekly[0]`,
      "span not an object",
    );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          get(p).weekly[0].note = "x";
        }),
        "unknown_section",
        `${at}.weekly[0].note`,
      ),
    );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          get(p).closed_note = "x";
        }),
        "unknown_section",
        `${at}.closed_note`,
      ),
    );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          delete get(p).basis;
        }),
        "basis_missing",
        `${at}.basis`,
      ),
    );

    assert.ok(
      breakIt((p: any) => {
        get(p).weekly = [
          { day: "mon", open: "09:00", close: "17:00" },
          { day: "tue", open: "09:00", close: "17:00" },
        ];
      }).ok,
    );
  }
  for (const bad of ["9-5", null, []] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.counterparties[0].hours = bad;
        }),
        "hours_invalid",
        "counterparties[0].hours",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    breakIt((p: any) => {
      delete p.counterparties[0].hours;
      delete p.action_kinds[0].venue.hours;
    }).ok,
    "optional: absent, undetermined",
  );

  const v: any = combine([sample()]).view;
  const clerk = v.counterparties.find((c: any) => c.role === "Clerk");
  assert.deepEqual(clerk.hours.weekly, sample().counterparties[0].hours.weekly);
  assert.deepEqual(
    [clerk.hours.status, clerk.hours.basis, clerk.hours.profile],
    ["researched", "2026-10-01 source 15", "sample-town"],
  );
  assert.equal(v.counterparties.find((c: any) => c.role === "Auditor").hours, undefined);
  const venue = v.action_kinds.find((k: any) => k.kind === "records_request").venue;
  assert.deepEqual(
    [venue.hours.status, venue.hours.basis, venue.hours.bases],
    ["ruled", "entry k00005", [{ profile: "sample-town", basis: "entry k00005" }]],
  );
  assert.equal(v.action_kinds.find((k: any) => k.kind === "code_complaint").venue.hours, undefined);
});

test("A holiday entry's offices: counterparty roles or {venue: <kind>}; a year once for all offices and once per distinct list", () => {
  assert.ok(validate(sample()).ok);
  const H = "holidays[2]";
  for (const offices of [
    ["Clerk"],
    ["Auditor", "Clerk"],
    [{ venue: "code_complaint" }],
    [{ venue: "records_request" }, "Auditor"],
  ] as any[])
    assert.ok(
      breakIt((p: any) => {
        p.holidays[2].offices = offices;
      }).ok,
      JSON.stringify(offices),
    );
  for (const offices of [[], "Clerk", null, {}] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.holidays[2].offices = offices;
        }),
        "holiday_invalid",
        `${H}.offices`,
      ),
      JSON.stringify(offices),
    );
  for (const [o, why] of [
    ["Mayor", "no such role"],
    ["clerk", "roles are exact"],
    [{ venue: "records_petition" }, "a kind with no venue"],
    [{ venue: "appeal" }, "no such kind"],
    [{ role: "Clerk" }, "not an office form"],
    [{ venue: "code_complaint", extra: 1 }, "extra field"],
    [3, "a number"],
  ] as any[])
    assert.ok(
      hasError(
        breakIt((p: any) => {
          p.holidays[2].offices = [o];
        }),
        "holiday_invalid",
        `${H}.offices[0]`,
      ),
      why,
    );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[2].offices = ["Clerk", "Clerk"];
      }),
      "holiday_invalid",
      `${H}.offices[1]`,
    ),
    "an office twice",
  );

  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays.push({ ...clone(p.holidays[2]), offices: [{ venue: "code_complaint" }, "Clerk"] });
      }),
      "holiday_invalid",
      "holidays[3].year",
    ),
    "same list, other order",
  );
  assert.ok(
    breakIt((p: any) => {
      p.holidays.push({ ...clone(p.holidays[2]), offices: ["Clerk"] });
    }).ok,
    "a different list",
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays.push({ ...clone(p.holidays[0]) });
      }),
      "holiday_invalid",
      "holidays[3].year",
    ),
    "all offices twice",
  );

  const v: any = combine([sample()]).view;
  const y2026 = v.holidays.filter((h: any) => h.year === 2026);
  assert.deepEqual(
    y2026.map((h: any) => h.offices || null),
    [null, ["Clerk", { venue: "code_complaint" }]],
  );
  const forOffice = (role: any) =>
    new Set(
      y2026
        .filter((h: any) => !h.offices || h.offices.includes(role))
        .flatMap((h: any) => h.days.map((d: any) => d.date)),
    );
  assert.deepEqual([...forOffice("Clerk")].sort(), ["2026-01-01", "2026-03-02", "2026-07-04"]);
  assert.deepEqual([...forOffice("Auditor")].sort(), ["2026-01-01", "2026-07-04"]);
});

test("Combine keys a year's holidays by year and offices: each is one value, withheld only where profiles disagree", () => {
  const a: any = sample();

  const same: any = two((b: any) => {
    b.holidays[2].offices.reverse();
    b.holidays[2].basis = "entry k00007";
  });
  const e: any = combine([a, same]);
  assert.deepEqual(e.conflicts, []);
  const office = e.view.holidays.find((h: any) => h.offices);
  assert.deepEqual(office.bases, [
    { profile: "sample-town", basis: "entry k00006" },
    { profile: "sample-two", basis: "entry k00007" },
  ]);
  assert.equal(office.status, "ruled");

  const c: any = combine([
    a,
    two((b: any) => {
      b.holidays[2].days.push({ date: "2026-03-03", name: "Second day" });
    }),
  ]);
  assert.equal(c.conflicts.length, 1);
  assert.match(c.conflicts[0].at, /^holidays\[2026 offices=/);
  assert.ok(c.conflicts[0].values.every((x: any) => Array.isArray(x.value) && x.status && x.basis));
  assert.deepEqual(
    c.view.holidays.map((h: any) => [h.year, !!h.offices]),
    [
      [2026, false],
      [2024, false],
    ],
  );

  const s: any = combine([
    a,
    two((b: any) => {
      b.holidays[0].status = "ruled";
      b.holidays[0].basis = "entry k00008";
    }),
  ]);
  assert.deepEqual(
    s.conflicts.map((x: any) => x.at),
    ["holidays[2026]"],
  );

  const o: any = combine([
    a,
    two((b: any) => {
      b.holidays[2].offices = ["Auditor"];
    }),
  ]);
  assert.deepEqual(o.conflicts, []);
  assert.equal(o.view.holidays.filter((h: any) => h.year === 2026 && h.offices).length, 2);
});

// canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("Status on every holiday entry, hours and time_zone: researched on a dated reading, ruled on a ruling's entry; UNMEASURED never", () => {
  const facts: any = [
    ["time_zone", tz],
    ["counterparties[0].hours", clerkHours],
    ["action_kinds[0].venue.hours", venueHours],
    ["holidays[0]", (p: any) => p.holidays[0]],
  ];
  for (const [at, get] of facts) {
    for (const b of [
      "2026-10-01 source 187",
      "2026-10-01 source 1; 2026-10-01 source 2",
      "2026-10-01 https://www.oaklandca.gov/holidays (2)",
      "NOT_YET_REREAD",
    ] as any[])
      assert.ok(
        breakIt((p: any) => {
          get(p).status = "researched";
          get(p).basis = b;
        }).ok,
        `${at} researched ${b}`,
      );
    for (const b of ["entry k00925", "entry d00001", "entry dc0002", "entry k00001; entry d00002"] as any[])
      assert.ok(
        breakIt((p: any) => {
          get(p).status = "ruled";
          get(p).basis = b;
        }).ok,
        `${at} ruled ${b}`,
      );
    for (const b of [
      "entry k00925",
      "entry d00001",
      "2026-10-01 source 1; entry k00002",
      "2026-10-01",
      "M-187",
    ] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            get(p).status = "researched";
            get(p).basis = b;
          }),
          "basis_invalid",
          `${at}.basis`,
        ),
        `${at} researched ${b}`,
      );
    for (const b of ["2026-10-01 source 187", "NOT_YET_REREAD", "K925", "entry k00001; 2026-10-01 source 2"] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            get(p).status = "ruled";
            get(p).basis = b;
          }),
          "basis_invalid",
          `${at}.basis`,
        ),
        `${at} ruled ${b}`,
      );
    for (const status of ["researched", "ruled"] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            get(p).status = status;
            get(p).basis = "UNMEASURED";
          }),
          "basis_invalid",
          `${at}.basis`,
        ),
        `${at} ${status} UNMEASURED`,
      );
    for (const status of ["confirmed", "measured", "", null, undefined, 1] as any[])
      assert.ok(
        hasError(
          breakIt((p: any) => {
            get(p).status = status;
          }),
          "basis_invalid",
          `${at}.status`,
        ),
        `${at} status ${status}`,
      );
    assert.ok(
      hasError(
        breakIt((p: any) => {
          delete get(p).status;
        }),
        "basis_invalid",
        `${at}.status`,
      ),
      `${at} no status`,
    );

    for (const status of ["researched", "ruled"] as any[]) {
      assert.ok(
        breakIt((p: any) => {
          p.test = true;
          get(p).status = status;
          get(p).basis = "TEST";
        }).ok,
        `${at} test ${status}`,
      );
      assert.ok(
        hasError(
          breakIt((p: any) => {
            get(p).status = status;
            get(p).basis = "TEST";
          }),
          "basis_invalid",
          `${at}.basis`,
        ),
        `${at} TEST outside`,
      );
    }
  }

  assert.ok(
    breakIt((p: any) => {
      p.counterparties[0].basis = "UNMEASURED";
      p.action_kinds[0].venue.basis = "UNMEASURED";
    }).ok,
  );
});

test("The test profile supplies templates, hours, zones and holidays; the first holds the calendar only as researched, and no template", () => {
  const t: any = get(TEST);

  const tpls = t.action_kinds.filter((k: any) => k.template);
  assert.ok(tpls.some((k: any) => [1, 2].includes(k.tier) && k.template.use === "file"));
  assert.ok(tpls.some((k: any) => k.tier === 3 && k.template.use === "brief"));
  for (const k of tpls) {
    assert.ok(
      validate({ ...t, action_kinds: [k] }).errors.every((e: any) => !e.path.includes("template")),
      k.kind,
    );
    assert.ok(k.template.sources.length && k.template.authored_by !== k.template.approved_by, k.kind);
  }

  assert.ok(t.time_zone && t.time_zone.value);
  assert.ok(t.counterparties.some((c: any) => c.hours && c.hours.weekly.length));
  assert.ok(t.action_kinds.some((k: any) => k.venue && k.venue.hours && k.venue.hours.weekly.length));
  const all = t.holidays.filter((h: any) => !h.offices).map((h: any) => h.year);
  assert.ok(t.holidays.some((h: any) => h.offices && h.offices.length === 1 && all.includes(h.year)));
  assert.ok(
    t.holidays.some((h: any) => h.offices && h.offices.some((o: any) => typeof o === "object" && o.venue)),
    "an entry for a venue too",
  );
  const statuses = new Set(
    [
      t.time_zone,
      ...t.holidays,
      ...t.counterparties.map((c: any) => c.hours),
      ...t.action_kinds.map((k: any) => k.venue && k.venue.hours),
    ]
      .filter(Boolean)
      .map((x: any) => x.status),
  );
  assert.deepEqual([...statuses].sort(), ["researched", "ruled"]);

  const tv: any = combine([TEST]).view;
  assert.deepEqual(
    [tv.time_zone.value, tv.time_zone.status, tv.time_zone.basis],
    [t.time_zone.value, "researched", "TEST"],
  );
  assert.equal(tv.holidays.length, t.holidays.length);
  for (const h of tv.holidays) assert.ok(h.status && h.basis === "TEST" && h.profile === TEST);

  const f: any = get(FIRST);

  assert.ok(f.action_kinds.every((k: any) => k.template === undefined));

  assert.deepEqual(f.time_zone, { value: "America/Los_Angeles", status: "researched", basis: "NOT_YET_REREAD" });
  const auditor = f.counterparties.find((c: any) => c.role === "City Auditor");
  assert.deepEqual(auditor.hours, {
    weekly: ["mon", "tue", "wed", "thu", "fri"].map((day: any) => ({ day, open: "08:30", close: "17:00" })),
    status: "researched",
    basis: "NOT_YET_REREAD",
  });
  for (const role of ["Controller", "City Council", "Civil Grand Jury", "State Controller"] as any[])
    assert.equal(
      f.counterparties.find((c: any) => c.role === role).hours,
      undefined,
      `${role}: no published hours (M-194–M-196), absent`,
    );
  const court = f.action_kinds.find((k: any) => k.kind === "records_petition").venue;
  assert.deepEqual(court.hours, {
    weekly: [
      ...["mon", "tue", "wed", "thu"].map((day: any) => ({ day, open: "08:30", close: "15:00" })),
      { day: "fri", open: "08:30", close: "14:00" },
    ],
    status: "researched",
    basis: "NOT_YET_REREAD",
  });
  assert.equal(
    f.action_kinds.find((k: any) => k.kind === "records_request").venue.hours,
    undefined,
    "the portal: none researched",
  );
  const dates = (h: any) => h.days.map((d: any) => d.date.slice(5));

  const office = (o: any) => (typeof o === "string" ? o : `venue:${o.venue}`);
  const byOffices = Object.fromEntries(
    f.holidays.filter((h: any) => !h.list).map((h: any) => [h.offices.map(office).join(","), h]),
  );
  const PETITION = "venue:records_petition",
    CITY = "Controller,City Council,City Auditor",
    STATE = "State Controller";
  assert.deepEqual(
    Object.keys(byOffices).sort(),
    [CITY, STATE, PETITION].sort(),
    "the county's list governs no office",
  );
  assert.deepEqual(
    [CITY, STATE, PETITION].map((o) => byOffices[o].basis === "NOT_YET_REREAD"),
    [false, true, true],
    "only the City's has been read again",
  );
  assert.ok(
    f.holidays.filter((h: any) => !h.list).every((h: any) => h.year === 2026 && h.status === "researched"),
    "2026 only, researched; 2027 not published",
  );
  assert.deepEqual(byOffices[PETITION].offices, [{ venue: "records_petition" }]);
  assert.deepEqual(dates(byOffices[PETITION]), [
    "01-01",
    "01-19",
    "02-12",
    "02-16",
    "03-31",
    "05-25",
    "06-19",
    "07-03",
    "09-07",
    "09-25",
    "11-11",
    "11-26",
    "11-27",
    "12-25",
  ]);
  assert.deepEqual(byOffices[CITY].offices, ["Controller", "City Council", "City Auditor"]);
  assert.deepEqual(
    dates(byOffices[CITY]),
    "01-01 01-19 02-16 03-31 05-25 06-19 07-04 09-07 09-09 11-11 11-26 11-27 12-25".split(" "),
    "09-09 and 11-11, which the City lists for its staff and its streets alike; 07-04 with no weekday in its place",
  );
  assert.deepEqual(byOffices[STATE].offices, ["State Controller"]);
  assert.deepEqual(dates(byOffices[STATE]), [
    "01-01",
    "01-19",
    "02-16",
    "03-31",
    "05-25",
    "07-04",
    "09-07",
    "11-11",
    "11-26",
    "11-27",
    "12-25",
  ]);
  assert.ok(!f.holidays.some((h: any) => !h.offices && !h.list), "no entry closes every office");
  assert.ok(
    !f.holidays.some((h: any) => h.offices && h.offices.includes("Civil Grand Jury")),
    "the grand jury's list is undetermined",
  );

  const fv: any = combine([FIRST]).view;
  assert.deepEqual(
    [fv.time_zone.status, fv.time_zone.basis, fv.time_zone.profile],
    ["researched", "NOT_YET_REREAD", FIRST],
  );
  assert.deepEqual(fv.counterparties.find((c: any) => c.role === "City Auditor").hours.bases, [
    { profile: FIRST, basis: "NOT_YET_REREAD" },
  ]);
  assert.deepEqual(fv.action_kinds.find((k: any) => k.kind === "records_petition").venue.hours.basis, "NOT_YET_REREAD");
  assert.deepEqual(
    fv.holidays.filter((h: any) => !h.list).map((h: any) => [h.basis, h.status, h.profile]),
    [
      ["NOT_YET_REREAD", "researched", FIRST],
      [byOffices[CITY].basis, "researched", FIRST],
      ["NOT_YET_REREAD", "researched", FIRST],
    ],
  );
});

test("A kind's template, an office's hours and a venue's hours are one value per key", () => {
  const a: any = sample();
  const changes: any = {
    "action_kinds[records_request].template": (b: any) => {
      b.action_kinds[0].template.approved_at = "2026-09-02";
    },
    "counterparties[Clerk/Sample Town].hours": (b: any) => {
      b.counterparties[0].hours.weekly.pop();
    },
    "action_kinds[records_request].venue.hours": (b: any) => {
      b.action_kinds[0].venue.hours.status = "researched";
      b.action_kinds[0].venue.hours.basis = "2026-10-01 source 3";
    },
  };
  for (const [at, fn] of Object.entries<any>(changes)) {
    const c = combine([a, two(fn)]);
    assert.deepEqual(
      c.conflicts.map((x: any) => x.at),
      [at],
      at,
    );
    assert.ok(c.conflicts[0].values.length === 2 && c.conflicts[0].values.every((v: any) => v.profile && v.basis));
  }
  const c: any = combine([a, two(changes["counterparties[Clerk/Sample Town].hours"])]);
  const clerk = c.view.counterparties.filter((x: any) => x.role === "Clerk");
  assert.equal(clerk.length, 1, "the office is kept once; only its hours are withheld");
  assert.equal(clerk[0].hours, undefined);
  const k: any = combine([a, two(changes["action_kinds[records_request].venue.hours"])]).view.action_kinds.find(
    (x: any) => x.kind === "records_request",
  );
  assert.equal(k.venue.how, "email", "the venue stands");
  assert.equal(k.venue.hours, undefined, "its hours withheld");
  assert.equal(
    combine([a, two(changes["action_kinds[records_request].template"])]).view.action_kinds[0].template,
    undefined,
  );

  const e: any = combine([
    a,
    two((b: any) => {
      b.action_kinds[0].template.basis = "entry k00924";
      b.counterparties[0].hours.basis = "2026-10-01 source 77";
    }),
  ]);
  assert.deepEqual(e.conflicts, []);
  assert.deepEqual(e.view.action_kinds[0].template.bases, [
    { profile: "sample-town", basis: "entry k00921" },
    { profile: "sample-two", basis: "entry k00924" },
  ]);
  assert.deepEqual(e.view.counterparties[0].hours.bases, [
    { profile: "sample-town", basis: "2026-10-01 source 15" },
    { profile: "sample-two", basis: "2026-10-01 source 77" },
  ]);
  const one: any = combine([
    a,
    two((b: any) => {
      delete b.counterparties[0].hours;
      delete b.action_kinds[0].venue.hours;
      delete b.action_kinds[0].template;
    }),
  ]);
  assert.deepEqual(one.conflicts, []);
  assert.equal(one.view.counterparties[0].hours.basis, "2026-10-01 source 15");
  assert.equal(one.view.action_kinds[0].venue.hours.basis, "entry k00005");
  assert.equal(one.view.action_kinds[0].template.id, "TPL-sample-request");
});

test("Template_unattributed and hours_invalid; time_zone a known section", () => {
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.action_kinds[0].template = "Please send it.";
      }),
      "template_unattributed",
      "action_kinds[0].template",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.counterparties[0].hours.weekly[0].day = "funday";
      }),
      "hours_invalid",
      "counterparties[0].hours.weekly[0].day",
    ),
  );
  assert.ok(
    hasError(
      breakIt((p: any) => {
        p.holidays[2].offices = ["Nobody"];
      }),
      "holiday_invalid",
      "holidays[2].offices[0]",
    ),
  );
  assert.ok(!validate(sample()).errors.some((e: any) => e.path === "time_zone"));
});
