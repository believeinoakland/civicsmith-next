import assert from "node:assert/strict";
import { test } from "node:test";
import { FACTS } from "./fixtures/actions-law.ts";
import { BROWN_72, FIXTURES, OMC_48 } from "./fixtures/time-law.ts";
import { combine, get, sections, validate, walkFacts } from "./support.ts";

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
const dl: any = (p: any, rule: any) => p.deadlines.find((d: any) => d.rule === rule);
const venue: any = (p: any) => p.action_kinds.find((k: any) => k.kind === "records_request").venue;

test("Spaces: account, object, vendor, proceeding and person are known spaces with their forms", () => {
  const t: any = get(TEST);
  for (const sp of ["account", "object", "vendor", "proceeding", "person"] as any[]) {
    assert.ok(t.spaces[sp] && t.spaces[sp].forms.length, sp);
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.spaces[sp].forms[0].pattern = { re: "(" };
        }),
        "pattern_invalid",
        `spaces.${sp}.forms[0].pattern`,
      ),
      `${sp} is judged as a space`,
    );
  }
  assert.ok(validate(t).ok);
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.spaces.licence = p.spaces.person;
      }),
      "unknown_space",
      "spaces.licence",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.spaces.person.kinds = [];
      }),
      "unknown_section",
      "spaces.person.kinds",
    ),
    "kinds are enactment's only",
  );

  assert.deepEqual(
    t.spaces.person.forms.map((f: any) => f.form),
    ["minute-person", "bar-number"],
  );
  assert.deepEqual(
    get(FIRST).spaces.person.forms.map((f: any) => f.form),
    ["legistar-person"],
  );

  const v: any = combine([TEST]).view;
  for (const sp of ["account", "object", "vendor", "proceeding", "person"] as any[]) assert.ok(v.spaces[sp], sp);
});

test("Vocabulary: a code's copy and sections; amending, meeting_markers, body_variants, roster words, headers and staff titles", () => {
  for (const key of [
    "amending",
    "meeting_markers",
    "body_variants",
    "roster_words",
    "roster_headers",
    "staff_titles",
  ] as any[]) {
    assert.ok(get(TEST).vocabulary[key].length, key);
    assert.ok(!hasError(validate(get(TEST)), "unknown_vocabulary"), key);
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key][0].pattern = { re: ")" };
        }),
        "pattern_invalid",
        `vocabulary.${key}[0].pattern`,
      ),
      key,
    );
  }
  const C = "vocabulary.codes[0]";
  for (const copy of ["official", "codifier", "undetermined"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.codes[0].copy = copy;
      }).ok,
      copy,
    );
  for (const bad of ["unofficial", "", 1] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.codes[0].copy = bad;
        }),
        "copy_unknown",
        `${C}.copy`,
      ),
      String(bad),
    );
  assert.ok(
    breakT((p: any) => {
      delete p.vocabulary.codes[0].copy;
      delete p.vocabulary.codes[0].sections;
    }).ok,
    "both optional",
  );
  for (const markers of [["letter"], ["roman", "paren_numeral", "numeral", "paren_letter", "letter"]] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.codes[0].sections.markers = markers;
      }).ok,
    );
  assert.ok(
    breakT((p: any) => {
      p.vocabulary.codes[0].sections.markers = [];
    }).ok,
    "no markers",
  );
  assert.ok(
    breakT((p: any) => {
      p.vocabulary.codes[0].sections.markers = ["letter", "numeral", "letter", "roman", "paren_numeral"];
    }).ok,
    "a kind recurs at a deeper level",
  );
  assert.ok(
    breakT((p: any) => {
      p.vocabulary.codes[0].sections.separators = "";
    }).ok,
    "a one-part number",
  );
  for (const markers of [["bullet"], "letter", ["letter", 1]] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.codes[0].sections.markers = markers;
        }),
        "value_invalid",
        `${C}.sections.markers`,
      ),
      JSON.stringify(markers),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.codes[0].sections.number = { re: "(" };
      }),
      "pattern_invalid",
      `${C}.sections.number`,
    ),
  );
  for (const sep of [" ", "- ", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.codes[0].sections.separators = sep;
        }),
        "value_invalid",
        `${C}.sections.separators`,
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.codes[0].sections.depth = 3;
      }),
      "unknown_section",
      `${C}.sections.depth`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.codes[0].sections = "1.2.3";
      }),
      "value_invalid",
      `${C}.sections`,
    ),
  );
  for (const relation of ["amends", "adds", "repeals", "renumbers", "recodifies"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.amending[0].relation = relation;
      }).ok,
    );
  for (const bad of ["supersedes", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.amending[0].relation = bad;
        }),
        "value_invalid",
        "vocabulary.amending[0].relation",
      ),
    );
  for (const marker of ["cancelled", "special", "concurrent"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.meeting_markers[0].marker = marker;
      }).ok,
    );
  for (const bad of ["postponed", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.meeting_markers[0].marker = bad;
        }),
        "value_invalid",
        "vocabulary.meeting_markers[0].marker",
      ),
    );
  for (const bad of ["City Council", "", undefined, "1st"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.body_variants[0].organisation = bad;
        }),
        "value_invalid",
        "vocabulary.body_variants[0].organisation",
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.roster_words[0].organisation = "x";
      }),
      "unknown_section",
      "vocabulary.roster_words[0].organisation",
    ),
  );

  const f: any = get(FIRST).vocabulary;
  const rx = (e: any) => new RegExp(e.pattern.re, e.pattern.flags || "");
  const marker = (name: any) =>
    f.meeting_markers
      .filter((e: any) => rx(e).test(name))
      .map((e: any) => e.marker)
      .sort();
  assert.deepEqual(marker("*Finance and Management Committee - CANCELLED"), ["cancelled"]);
  assert.deepEqual(marker("Meeting of the Oakland City Council  - CANCELLATION"), ["cancelled"]);
  assert.deepEqual(marker("*Special Concurrent Meeting of the Oakland Redevelopment Agency/City Council"), [
    "concurrent",
    "special",
  ]);
  assert.deepEqual(marker("*Life Enrichment Committee"), []);
  const org = (name: any) => (f.body_variants.find((e: any) => rx(e).test(name)) || {}).organisation;
  assert.equal(org("*Finance & Management Committee"), org("*Finance and Management Committee - CANCELLED"));
  assert.equal(org("*Rules & Legislation Committee"), "rules_committee");
  assert.equal(org("*Special Rules and Legislation Committee"), "rules_committee");
  assert.equal(org("* Public Works And Transportation Committee"), "public_works_committee");
  assert.equal(org("Meeting of the Oakland City Council  - CANCELLATION"), "city_council");
  assert.equal(org("Office of the Mayor Annual Recess Agenda"), undefined);
  assert.equal(get(FIRST).vocabulary.codes[0].copy, "codifier", "the OMC is served by its codifier (time-law §4)");
  assert.ok(new RegExp(`^(?:${get(FIRST).vocabulary.codes[0].sections.number.re})$`).test("2.20.070"));

  const codes = Object.fromEntries(get(FIRST).vocabulary.codes.map((c: any) => [c.key, c.sections]));
  assert.deepEqual(codes.omc.markers, ["letter", "numeral", "letter", "roman", "paren_numeral"]);
  assert.deepEqual(
    [codes.charter.separators, codes.charter.markers],
    ["", ["paren_letter", "paren_numeral", "paren_letter", "roman"]],
  );
  assert.ok(new RegExp(`^(?:${codes.charter.number.re})$`).test("200"));
});

test("Practice: minutes_due_days with count calendar or business, or unstated; the first profile's OMC 2.20.160", () => {
  for (const count of ["calendar", "business"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.practice.minutes_due_days.count = count;
      }).ok,
      count,
    );
  assert.ok(
    breakT((p: any) => {
      delete p.practice.minutes_due_days.count;
    }).ok,
    "count is optional",
  );
  for (const [bad, code, at] of [
    [undefined, "value_invalid", ""],
    [[], "value_invalid", ""],
    [["realm"], "level_unknown", "[0]"],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.practice.minutes_due_days.bodies = bad;
        }),
        code,
        `practice.minutes_due_days.bodies${at}`,
      ),
      "whose practice it is is always said",
    );
  for (const bad of ["working", "", 1] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.practice.minutes_due_days.count = bad;
        }),
        "count_unknown",
        "practice.minutes_due_days.count",
      ),
    );
  assert.deepEqual(get(FIRST).practice.minutes_due_days, {
    value: 10,
    bodies: ["city"],
    count: "business",
    closures: "city",
    basis: "NOT_YET_REREAD",
  });

  assert.ok(
    breakT((p: any) => {
      p.practice.minutes_due_days.closures = "court";
    }).ok,
  );
  assert.ok(
    breakT((p: any) => {
      delete p.practice.minutes_due_days.closures;
    }).ok,
    "absent: a business count's due is undetermined",
  );
  for (const bad of ["nowhere", "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.practice.minutes_due_days.closures = bad;
        }),
        "value_invalid",
        "practice.minutes_due_days.closures",
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.holidays = p.holidays.filter((h: any) => h.list !== "town");
      }),
      "value_invalid",
      "practice.minutes_due_days.closures",
    ),
  );
  assert.equal(combine([FIRST]).view.practice.minutes_due_days.closures, "city");
  const cl: any = combine([
    TEST,
    other((b: any) => {
      b.practice.minutes_due_days.closures = "court";
    }),
  ]);
  assert.ok(
    cl.conflicts.some((x: any) => x.at === "practice.minutes_due_days"),
    "one value, its closures part of it",
  );

  const c: any = combine([
    TEST,
    other((b: any) => {
      b.practice.minutes_due_days.count = "business";
    }),
  ]);
  assert.deepEqual(
    c.conflicts.map((x: any) => x.at),
    ["practice.minutes_due_days"],
  );
  assert.equal(c.view.practice.minutes_due_days, undefined);
  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  const silent: any = combine([
    TEST,
    other((b: any) => {
      delete b.practice.minutes_due_days.count;
    }),
  ]);
  const unstated: any = silent.conflicts.find((x: any) => x.at === "practice.minutes_due_days");
  assert.ok(unstated, "a count left unstated is not read as calendar, so it does not agree with one stated");
  assert.deepEqual(
    unstated.values.map((x: any) => x.count),
    ["calendar", undefined],
    "a conflict reports only the counts the profiles state",
  );
  assert.deepEqual(
    [combine([FIRST]).view.practice.minutes_due_days.value, combine([FIRST]).view.practice.minutes_due_days.count],
    [10, "business"],
  );
});

test("Deadlines: units and amount (days: n read as days), count with days only, direction, the anchors, roll, closures, computation, extension, tolling, observed, status", () => {
  const t: any = get(TEST);
  assert.ok(validate(t).ok);
  const D = "deadlines[1]";
  for (const units of ["days", "hours", "business_hours", "months", "years"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.deadlines[1].units = units;
        delete p.deadlines[1].count;
      }).ok,
      units,
    );
  for (const bad of ["weeks", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[1].units = bad;
        }),
        "unit_unknown",
        `${D}.units`,
      ),
      String(bad),
    );
  for (const bad of [0, -2, 1.5, "90", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[1].amount = bad;
        }),
        "value_invalid",
        `${D}.amount`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].units = "hours";
      }),
      "unit_unknown",
      `${D}.count`,
    ),
    "count with units other than days",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].days = 90;
      }),
      "value_invalid",
      `${D}.days`,
    ),
    "both forms at once",
  );

  assert.equal(t.deadlines[0].days, 5);
  assert.ok(!own(t.deadlines[0], "units"));
  for (const direction of ["forward", "backward"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.deadlines[1].direction = direction;
      }).ok,
    );
  assert.ok(
    breakT((p: any) => {
      delete p.deadlines[1].direction;
    }).ok,
    "forward when absent",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].direction = "back";
      }),
      "direction_unknown",
      `${D}.direction`,
    ),
  );
  for (const starts of ["received", "filed", "act", "known", "entered", "served", "hearing"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.deadlines[1].starts = starts;
      }).ok,
      starts,
    );
  for (const bad of ["sent", "accrual", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[1].starts = bad;
        }),
        "anchor_unknown",
        `${D}.starts`,
      ),
      String(bad),
    );
  for (const bad of ["yes", 1, null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[1].roll = bad;
        }),
        "value_invalid",
        `${D}.roll`,
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].closures = "harbour";
      }),
      "closures_unknown",
      `${D}.closures`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.holidays = p.holidays.filter((h: any) => h.list !== "court");
      }),
      "closures_unknown",
      `${D}.closures`,
    ),
    "a list with no entry",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].computation = "ccp_12";
      }),
      "computation_unknown",
      `${D}.computation`,
    ),
  );

  assert.ok(
    breakT((p: any) => {
      delete p.deadlines[0].extension.citation;
    }).ok,
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[0].extension.citation = "";
      }),
      "value_invalid",
      "deadlines[0].extension.citation",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[0].extension.from = "day 10";
      }),
      "unknown_section",
      "deadlines[0].extension.from",
    ),
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].tolling = [{ when: "x" }];
      }),
      "value_invalid",
      `${D}.tolling[0].citation`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].tolling = "minors";
      }),
      "value_invalid",
      `${D}.tolling`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[1].tolling[0].days = 3;
      }),
      "unknown_section",
      `${D}.tolling[0].days`,
    ),
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[0].observed.closures = "nowhere";
      }),
      "closures_unknown",
      "deadlines[0].observed.closures",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[0].observed = "town";
      }),
      "value_invalid",
      "deadlines[0].observed",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.deadlines[0].observed.status;
      }),
      "basis_invalid",
      "deadlines[0].observed.status",
    ),
  );

  const seen: any = { units: new Set<any>(), starts: new Set<any>(), direction: new Set<any>() };
  for (const d of t.deadlines) {
    seen.units.add(d.units || "days");
    seen.starts.add(d.starts);
    seen.direction.add(d.direction || "forward");
  }
  assert.deepEqual([...seen.units].sort(), ["business_hours", "days", "hours", "months", "years"]);

  assert.deepEqual([...seen.starts].sort(), [
    "act",
    "entered",
    "filed",
    "hearing",
    "known",
    "received",
    "served",
    "third_party",
  ]);
  assert.deepEqual([...seen.direction].sort(), ["backward", "forward"]);
});

const own: any = (o: any, k: any) => Object.prototype.hasOwnProperty.call(o, k);

// canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
// canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
test("Every deadline and calendar fact carries status and a sourced basis; UNMEASURED is basis_invalid there", () => {
  const facts: any = [
    ["deadlines[1]", (p: any) => p.deadlines[1]],
    ["deadlines[0].observed", (p: any) => p.deadlines[0].observed],
    ["weekend", (p: any) => p.weekend],
    ["week_start", (p: any) => p.week_start],
    ["computation[0]", (p: any) => p.computation[0]],
    ["holidays[4]", (p: any) => p.holidays[4]],
    ["action_kinds[0].venue.cutoff", (p: any) => venue(p).cutoff],
    ["action_kinds[0].venue.outages[0]", (p: any) => venue(p).outages[0]],
    ["action_kinds[0].venue.receipt", (p: any) => venue(p).receipt],
    ["fiscal_year[0]", (p: any) => p.fiscal_year[0]],
    ["recurrences[0]", (p: any) => p.recurrences[0]],
    ["lawful_demands[0]", (p: any) => p.lawful_demands[0]],
  ];
  for (const [at, of] of facts) {
    for (const status of ["researched", "ruled"] as any[]) {
      assert.ok(
        breakT((p: any) => {
          of(p).status = status;
        }).ok,
        `${at} ${status} TEST`,
      );
      assert.ok(
        hasError(
          breakT((p: any) => {
            of(p).status = status;
            of(p).basis = "UNMEASURED";
          }),
          "basis_invalid",
          `${at}.basis`,
        ),
        `${at} ${status} UNMEASURED`,
      );
    }
    for (const bad of ["measured", "", undefined] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            of(p).status = bad;
          }),
          "basis_invalid",
          `${at}.status`,
        ),
        `${at} ${String(bad)}`,
      );
    assert.ok(
      hasError(
        breakT((p: any) => {
          delete of(p).basis;
        }),
        "basis_missing",
        `${at}.basis`,
      ),
      `${at} no basis`,
    );
  }

  const F = (fn: any) => breakF(fn);
  assert.ok(
    F((p: any) => {
      dl(p, "records_response").basis = "2026-10-01 source 190";
    }).ok,
  );
  assert.ok(
    hasError(
      F((p: any) => {
        dl(p, "records_response").basis = "entry k01504";
      }),
      "basis_invalid",
      "deadlines[0].basis",
    ),
  );
  assert.ok(
    F((p: any) => {
      dl(p, "records_response").status = "ruled";
      dl(p, "records_response").basis = "entry k01504";
    }).ok,
  );
  assert.ok(
    hasError(
      F((p: any) => {
        dl(p, "records_response").basis = "UNMEASURED";
      }),
      "basis_invalid",
      "deadlines[0].basis",
    ),
  );
  assert.ok(
    hasError(
      F((p: any) => {
        delete dl(p, "records_response").status;
      }),
      "basis_invalid",
      "deadlines[0].status",
    ),
  );
  assert.ok(
    hasError(
      F((p: any) => {
        p.weekend.basis = "TEST";
      }),
      "basis_invalid",
      "weekend.basis",
    ),
  );
});

test("Time-law codes: each is reported for its fault, and those sections are known", () => {
  const cases: any = {
    unit_unknown: [
      (p: any) => {
        p.deadlines[1].units = "fortnights";
      },
      "deadlines[1].units",
    ],
    direction_unknown: [
      (p: any) => {
        p.deadlines[1].direction = "sideways";
      },
      "deadlines[1].direction",
    ],
    anchor_unknown: [
      (p: any) => {
        p.deadlines[1].starts = "mailed";
      },
      "deadlines[1].starts",
    ],
    closures_unknown: [
      (p: any) => {
        p.deadlines[1].closures = "none";
      },
      "deadlines[1].closures",
    ],
    computation_unknown: [
      (p: any) => {
        p.deadlines[1].computation = "none";
      },
      "deadlines[1].computation",
    ],
    weekend_invalid: [
      (p: any) => {
        p.weekend.days = ["sunday"];
      },
      "weekend.days",
    ],
    week_start_invalid: [
      (p: any) => {
        p.week_start.day = "monday";
      },
      "week_start.day",
    ],
    channel_invalid: [
      (p: any) => {
        venue(p).cutoff.time = "5pm";
      },
      "action_kinds[0].venue.cutoff.time",
    ],
    fiscal_year_invalid: [
      (p: any) => {
        p.fiscal_year[0].start = "13-01";
      },
      "fiscal_year[0].start",
    ],
    rank_invalid: [
      (p: any) => {
        p.law_ranks[0].rank = 0;
      },
      "law_ranks[0].rank",
    ],
    copy_unknown: [
      (p: any) => {
        p.vocabulary.codes[0].copy = "draft";
      },
      "vocabulary.codes[0].copy",
    ],
    flow_invalid: [
      (p: any) => {
        p.proceeding_flows[0].kind = "nothing";
      },
      "proceeding_flows[0].kind",
    ],
    scheme_invalid: [
      (p: any) => {
        p.identifier_schemes[0].space = "nowhere";
      },
      "identifier_schemes[0].space",
    ],
    demand_invalid: [
      (p: any) => {
        p.lawful_demands[0].covers = ["email"];
      },
      "lawful_demands[0].covers",
    ],
    recurrence_invalid: [
      (p: any) => {
        p.recurrences[0].rrule = "FREQ=DAILY";
      },
      "recurrences[0].rrule",
    ],
  };
  for (const [code, [fn, path]] of Object.entries<any>(cases)) assert.ok(hasError(breakT(fn), code, path), code);
  for (const sec of [
    "weekend",
    "week_start",
    "computation",
    "fiscal_year",
    "law_ranks",
    "instrument_key",
    "proceeding_kinds",
    "proceeding_flows",
    "identifier_schemes",
    "classification_schemes",
    "lawful_demands",
    "recurrences",
  ] as any[]) {
    assert.ok(sections.includes(sec), sec);
    assert.ok(own(get(TEST), sec), sec);
  }
  assert.ok(!validate(get(TEST)).errors.some((e: any) => e.code === "unknown_section"));
});

test("Weekend {days, citation, status, basis} and computation [{key, rule, citation, status, basis}]", () => {
  for (const days of [["sat", "sun"], ["sun"], ["fri", "sat"]] as any[])
    assert.ok(
      breakT((p: any) => {
        p.weekend.days = days;
      }).ok,
      days.join(),
    );
  for (const days of [[], ["sun", "sun"], ["Sun"], "sun", ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.weekend.days = days;
        }),
        "weekend_invalid",
        "weekend.days",
      ),
      JSON.stringify(days),
    );
  for (const bad of ["sat,sun", null, []] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.weekend = bad;
        }),
        "weekend_invalid",
        "weekend",
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.weekend.citation;
      }),
      "value_invalid",
      "weekend.citation",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.weekend.from = "2026";
      }),
      "unknown_section",
      "weekend.from",
    ),
  );
  assert.ok(
    breakT((p: any) => {
      delete p.weekend;
    }).ok,
    "absent: a business count is undetermined, never assumed",
  );
  assert.equal(combine([FIRST]).view.weekend.days.join(), "sat,sun");
  assert.match(get(FIRST).weekend.citation, /12a/);

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.computation[0].rule = "include_both";
      }),
      "value_invalid",
      "computation[0].rule",
    ),
  );
  for (const bad of ["CCP-12", "", "1x"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.computation[0].key = bad;
        }),
        "value_invalid",
        "computation[0].key",
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.computation.push({ ...p.computation[0] });
      }),
      "value_invalid",
      "computation[1].key",
    ),
    "a key twice",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.computation[0].citation;
      }),
      "value_invalid",
      "computation[0].citation",
    ),
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.computation[0].rule = "monday_prior_friday_noon";
      }),
      "value_invalid",
      "computation[0].rule",
    ),
  );
  assert.deepEqual(
    get(FIRST).computation.map((c: any) => [c.key, c.rule, c.citation]),
    [["ccp_12", "exclude_first_include_last", "Cal. Code Civ. Proc. § 12; Cal. Gov. Code § 6800"]],
  );
});

test("Closure lists: a holiday entry's list and citation; a year once per list and offices; a rule's closures and observed name lists", () => {
  const t: any = get(TEST);
  assert.deepEqual(
    t.holidays.filter((h: any) => h.list).map((h: any) => h.list),
    ["court", "town"],
  );
  for (const bad of ["Court", "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.holidays[4].list = bad;
        }),
        "holiday_invalid",
        "holidays[4].list",
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.holidays[4].citation;
      }),
      "value_invalid",
      "holidays[4].citation",
    ),
    "a list cites what makes it",
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.holidays.push({ ...p.holidays[4] });
      }),
      "holiday_invalid",
      "holidays[6].year",
    ),
  );
  assert.ok(
    breakT((p: any) => {
      p.holidays.push({ ...p.holidays[4], list: "registry" });
    }).ok,
  );
  assert.ok(
    breakT((p: any) => {
      p.holidays.push({ ...p.holidays[4], offices: ["Town Clerk"] });
    }).ok,
    "a list's year for one office",
  );

  const r: any = dl(t, "records_answer");
  assert.deepEqual([r.closures, r.observed.closures], ["town", "court"]);
  const f: any = get(FIRST);
  const cpra: any = dl(f, "records_response");
  assert.deepEqual(
    [cpra.closures, cpra.observed.closures],
    ["judicial", "city"],
    "the law's list, the portal's beside it",
  );

  const v: any = combine([FIRST]).view;
  const lists = v.holidays.filter((h: any) => h.list).map((h: any) => [h.list, h.year, h.citation]);

  assert.deepEqual(
    lists.map((x: any) => `${x[0]} ${x[1]}`),
    [
      "judicial 2026",
      "city 2026",
      "federal 2026",
      "federal_observed 2026",
      "federal 2027",
      "federal_observed 2027",
      "city 2027",
      "judicial 2027",
      "judicial 2018",
      "judicial 2020",
    ],
  );
  assert.ok(lists.every((x: any) => typeof x[2] === "string" && x[2].length));
  assert.deepEqual(v.deadlines.find((d: any) => d.rule === "records_response").observed.closures, "city");
});

test("A venue's channel facts: cutoff {time, citation, status, basis}, outages [{from, to}], receipt {rule: next_business_day, citation}", () => {
  const V = "action_kinds[0].venue";
  for (const time of ["00:00", "16:30", "23:59"] as any[])
    assert.ok(
      breakT((p: any) => {
        venue(p).cutoff.time = time;
      }).ok,
      time,
    );
  for (const time of ["24:00", "4:30", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          venue(p).cutoff.time = time;
        }),
        "channel_invalid",
        `${V}.cutoff.time`,
      ),
      String(time),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        venue(p).cutoff.citation = "";
      }),
      "channel_invalid",
      `${V}.cutoff.citation`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        venue(p).cutoff = "16:30";
      }),
      "channel_invalid",
      `${V}.cutoff`,
    ),
  );
  for (const [f, t] of [
    ["2026-03-02T09:00:00Z", "2026-03-02T09:00:00Z"],
    ["2026-03-02T10:00Z", "2026-03-02T09:00Z"],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          Object.assign(venue(p).outages[0], { from: f, to: t });
        }),
        "channel_invalid",
        `${V}.outages[0]`,
      ),
      `${f} ${t}`,
    );
  for (const bad of ["2026-03-02", "2026-03-02T09:00", "2026-02-30T09:00Z", "yesterday"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          venue(p).outages[0].from = bad;
        }),
        "channel_invalid",
        `${V}.outages[0].from`,
      ),
      bad,
    );
  assert.ok(
    breakT((p: any) => {
      venue(p).outages[0].to = "2026-03-02T17:30:00.5+00:00";
    }).ok,
    "an offset other than the zone's",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        venue(p).outages = {};
      }),
      "channel_invalid",
      `${V}.outages`,
    ),
  );
  for (const bad of ["actual_day", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          venue(p).receipt.rule = bad;
        }),
        "channel_invalid",
        `${V}.receipt.rule`,
      ),
    );
  for (const fact of ["cutoff", "receipt"])
    assert.ok(
      hasError(
        breakT((p: any) => {
          delete venue(p)[fact].set_by;
        }),
        "channel_invalid",
        `${V}.${fact}.set_by`,
      ),
      "whether the law sets it or the body is always said",
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete venue(p).receipt.citation;
      }),
      "channel_invalid",
      `${V}.receipt.citation`,
    ),
  );
  for (const bad of ["nowhere", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          venue(p).receipt.closures = bad;
        }),
        "closures_unknown",
        `${V}.receipt.closures`,
      ),
      "on whose closed days a request waits is always said",
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete venue(p).receipt;
      }),
      "channel_invalid",
      `${V}.receipt`,
    ),
    "a cutoff says nothing of the next open day without a receipt rule",
  );
  assert.ok(
    breakT((p: any) => {
      delete venue(p).cutoff;
      delete venue(p).outages;
      delete venue(p).receipt;
    }).ok,
    "absent: the actual day and instant stand",
  );

  const fv: any = venue(get(FIRST));
  assert.deepEqual([fv.receipt.rule, fv.receipt.status], ["next_business_day", "researched"]);
  assert.match(fv.receipt.citation, /2025-04-29/);
  assert.equal(fv.cutoff, undefined);

  const tv: any = combine([TEST]).view.action_kinds.find((k: any) => k.kind === "records_request").venue;
  assert.deepEqual(
    [tv.cutoff.time, tv.receipt.rule, tv.outages.length, tv.how],
    ["16:30", "next_business_day", 1, "email"],
  );
});

test("Fiscal_year: per body (a counterparty body or *), start MM-DD, named_by start or end, a label template", () => {
  assert.ok(validate(get(TEST)).ok);
  const at = "fiscal_year[1]";
  for (const bad of ["Nowhere Board", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.fiscal_year[1].body = bad;
        }),
        "fiscal_year_invalid",
        `${at}.body`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.fiscal_year[1].body = "*";
      }),
      "fiscal_year_invalid",
      `${at}.body`,
    ),
    "a body keeps one fiscal year",
  );
  for (const bad of ["02-30", "7-1", "07/01", "13-01", ""] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.fiscal_year[1].start = bad;
        }),
        "fiscal_year_invalid",
        `${at}.start`,
      ),
      bad,
    );
  assert.ok(
    breakT((p: any) => {
      p.fiscal_year[1].start = "02-29";
    }).ok,
    "a day some year has",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.fiscal_year[1].named_by = "middle";
      }),
      "fiscal_year_invalid",
      `${at}.named_by`,
    ),
  );
  for (const bad of ["FY", "FY{year}", "", 2026] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.fiscal_year[1].label = bad;
        }),
        "fiscal_year_invalid",
        `${at}.label`,
      ),
      String(bad),
    );
  for (const good of ["FY{end}", "{start}-{end2}", "{start2}/{end2}"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.fiscal_year[1].label = good;
      }).ok,
      good,
    );
});

test("Law_ranks, instrument_key and a standard source's key", () => {
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.law_ranks.push({ ...p.law_ranks[0], rank: 4 });
      }),
      "rank_invalid",
      "law_ranks[3]",
    ),
    "a kind and level twice",
  );
  assert.ok(
    breakT((p: any) => {
      p.law_ranks.push({ ...p.law_ranks[0], level: "federal" });
    }).ok,
  );
  for (const [f, bad] of [
    ["kind", "custom"],
    ["level", "local"],
    ["rank", 1.5],
    ["rank", "1"],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.law_ranks[0][f] = bad;
        }),
        "rank_invalid",
        `law_ranks[0].${f}`,
      ),
      `${f} ${bad}`,
    );
  for (const bad of ["XX-Port", "", "-x"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.instrument_key.jurisdiction = bad;
        }),
        "value_invalid",
        "instrument_key.jurisdiction",
      ),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.instrument_key = "xx";
      }),
      "value_invalid",
      "instrument_key",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.instrument_key.basis;
      }),
      "basis_missing",
      "instrument_key.basis",
    ),
  );
  for (const bad of ["Selectboard", "", "a b"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.standard_sources[0].key = bad;
        }),
        "value_invalid",
        "standard_sources[0].key",
      ),
    );
  const v: any = combine([TEST]).view;
  assert.deepEqual([v.instrument_key.jurisdiction, v.instrument_key.profile], ["xx-port-ellery", TEST]);
  assert.equal(v.standard_sources[0].key, "selectboard");
});

test("Proceeding_kinds and proceeding_flows: ordered stages, each reached by event kinds", () => {
  for (const fk of ["court", "commission", "grand_jury", "auditor", "other"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.proceeding_kinds[0].forum_kind = fk;
      }).ok,
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_kinds[0].forum_kind = "tribunal";
      }),
      "value_invalid",
      "proceeding_kinds[0].forum_kind",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_kinds[1].kind = "commitment_suit";
      }),
      "duplicate_kind",
      "proceeding_kinds[1].kind",
    ),
  );
  const F = "proceeding_flows[0]";
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_flows.push({ ...p.proceeding_flows[0] });
      }),
      "flow_invalid",
      "proceeding_flows[1].kind",
    ),
    "one flow per kind",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_flows[0].stages[2].stage = "filed";
      }),
      "flow_invalid",
      `${F}.stages[2].stage`,
    ),
    "a stage twice",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_flows[0].stages = [];
      }),
      "flow_invalid",
      `${F}.stages`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.proceeding_flows[0].stages[0].reached_by = [];
      }),
      "flow_invalid",
      `${F}.stages[0].reached_by`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.proceeding_flows[0].stages[0].label;
      }),
      "flow_invalid",
      `${F}.stages[0].label`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.proceeding_kinds;
      }),
      "flow_invalid",
      `${F}.kind`,
    ),
    "a flow for no kind",
  );
  assert.deepEqual(
    combine([TEST]).view.proceeding_flows[0].stages.map((s: any) => s.stage),
    ["filed", "heard", "decided"],
    "order kept",
  );
});

// canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
test("Identifier_schemes name a space, form and systems of the profile; classification_schemes a kind and codes", () => {
  const I = "identifier_schemes[0]";
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.identifier_schemes[0].form = "nothing";
      }),
      "scheme_invalid",
      `${I}.form`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.identifier_schemes[0].systems = ["nowhere.record"];
      }),
      "scheme_invalid",
      `${I}.systems[0]`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.identifier_schemes[0].entity_kinds = [];
      }),
      "scheme_invalid",
      `${I}.entity_kinds`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.identifier_schemes[1].scheme = "ellery_person";
      }),
      "scheme_invalid",
      "identifier_schemes[1].scheme",
    ),
  );
  assert.ok(
    breakT((p: any) => {
      delete p.identifier_schemes[0].form;
      delete p.identifier_schemes[0].systems;
    }).ok,
  );
  const C = "classification_schemes[0]";
  for (const kind of ["fund", "organisation", "account", "object", "program", "function"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.classification_schemes[0].kind = kind;
      }).ok,
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.classification_schemes[0].kind = "department";
      }),
      "scheme_invalid",
      `${C}.kind`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.classification_schemes[0].codes.push({ code: "100-01", label: "Again" });
      }),
      "scheme_invalid",
      `${C}.codes[2].code`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.classification_schemes[0].codes[0] = { code: "1" };
      }),
      "scheme_invalid",
      `${C}.codes[0]`,
    ),
  );

  assert.deepEqual(get(FIRST).identifier_schemes[0], {
    scheme: "legistar_person_id",
    label: "Legistar PersonId",
    entity_kinds: ["person"],
    space: "person",
    form: "legistar-person",
    systems: ["oakland.legistar"],
    basis: "NOT_YET_REREAD",
  });
});

test("Lawful_demands: kind, label, covers from home_address, phone, other, within in period units, citation", () => {
  const D = "lawful_demands[0]";
  for (const bad of [[], ["home_address", "home_address"], ["photo"]] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.lawful_demands[0].covers = bad;
        }),
        "demand_invalid",
        `${D}.covers`,
      ),
    );
  for (const bad of [
    { amount: 0, units: "days" },
    { amount: 2, units: "weeks" },
    { amount: 2 },
    "48h",
    { amount: 2, units: "days", count: "business" },
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.lawful_demands[0].within = bad;
        }),
        "demand_invalid",
        `${D}.within`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.lawful_demands.push({ ...p.lawful_demands[0] });
      }),
      "demand_invalid",
      "lawful_demands[1].kind",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.lawful_demands[0].kind = "Officer";
      }),
      "demand_invalid",
      `${D}.kind`,
    ),
  );

  assert.deepEqual(
    get(FIRST).lawful_demands.map((d: any) => [d.kind, d.citation, d.covers, d.within, d.status]),
    [
      ["safe_at_home", "Cal. Gov. Code § 6208.1(b)", ["home_address", "phone"], undefined, "researched"],
      ["health_care_services", "Cal. Gov. Code § 6218(b)", ["home_address", "phone", "other"], undefined, "researched"],
    ],
    "each cites a section that stands, and neither section states a time",
  );
});

test("Recurrences: an RRULE in civil-time's subset, dtstart a local date-time, with citation and status", () => {
  const R = "recurrences[0]";
  for (const rr of [
    "FREQ=WEEKLY",
    "FREQ=MONTHLY;BYDAY=-1FR",
    "FREQ=MONTHLY;BYMONTHDAY=1,15",
    "FREQ=MONTHLY;BYDAY=MO,TU;BYSETPOS=1",
    "FREQ=YEARLY;INTERVAL=1;UNTIL=20270101T000000Z",
    "RRULE:FREQ=WEEKLY;BYDAY=TU",
  ] as any[])
    assert.ok(
      breakT((p: any) => {
        p.recurrences[0].rrule = rr;
      }).ok,
      rr,
    );
  for (const rr of [
    "FREQ=DAILY",
    "FREQ=WEEKLY;COUNT=10",
    "FREQ=WEEKLY;BYHOUR=9",
    "FREQ=WEEKLY;BYMONTH=1",
    "BYDAY=TU",
    "FREQ=WEEKLY;FREQ=MONTHLY",
    "FREQ=WEEKLY;INTERVAL=0",
    "FREQ=WEEKLY;BYDAY=TUE",
    "FREQ=MONTHLY;BYMONTHDAY=32",
    "FREQ=WEEKLY;UNTIL=soon",
    "",
    "FREQ",
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.recurrences[0].rrule = rr;
        }),
        "recurrence_invalid",
        `${R}.rrule`,
      ),
      rr,
    );
  for (const bad of ["2026-01-13", "2026-01-13T19:00Z", "2026-02-30T19:00", "19:00"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.recurrences[0].dtstart = bad;
        }),
        "recurrence_invalid",
        `${R}.dtstart`,
      ),
      bad,
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.recurrences[0].citation;
      }),
      "value_invalid",
      `${R}.citation`,
    ),
  );
});

test("Combine: time-law one-value facts withheld and reported when profiles disagree, kept with every basis when they agree; the rest unioned", () => {
  const same: any = combine([
    TEST,
    other((b: any) => {
      b.weekend.basis = "TEST";
    }),
  ]);
  assert.deepEqual(same.conflicts, [], JSON.stringify(same.conflicts.map((c: any) => c.at)));
  assert.deepEqual(
    same.view.weekend.bases.map((x: any) => x.profile),
    [TEST, "test-other"],
  );
  assert.equal(same.view.recurrences.length, get(TEST).recurrences.length, "equal entries kept once");
  const changes: any = {
    weekend: (b: any) => {
      b.weekend.days = ["sat", "sun"];
    },
    week_start: (b: any) => {
      b.week_start.day = "sun";
    },
    "computation[clear_days]": (b: any) => {
      b.computation[0].citation = "Other § 1";
    },
    "holidays[2026 list=court]": (b: any) => {
      b.holidays[4].days.pop();
    },
    "action_kinds[records_request].venue.cutoff": (b: any) => {
      venue(b).cutoff.time = "17:00";
    },
    "action_kinds[records_request].venue.receipt": (b: any) => {
      venue(b).receipt.citation = "Other § 2";
    },
    "fiscal_year[*]": (b: any) => {
      b.fiscal_year[0].start = "07-01";
    },
    "law_ranks[statute/state]": (b: any) => {
      b.law_ranks[0].rank = 2;
    },
    instrument_key: (b: any) => {
      b.instrument_key.jurisdiction = "xx-other";
    },
    "proceeding_flows[commitment_suit]": (b: any) => {
      b.proceeding_flows[0].stages.pop();
    },
    "lawful_demands[officer_privacy]": (b: any) => {
      b.lawful_demands[0].within.amount = 10;
    },
    "deadlines[claim_notice/claim].roll": (b: any) => {
      dl(b, "claim_notice").roll = false;
    },
    "deadlines[claim_notice/claim].closures": (b: any) => {
      dl(b, "claim_notice").closures = "town";
    },
    "deadlines[claim_notice/claim].tolling": (b: any) => {
      dl(b, "claim_notice").tolling = [];
    },
    "deadlines[claim_notice/claim].units": (b: any) => {
      const d = dl(b, "claim_notice");
      d.units = "months";
      d.amount = 3;
      delete d.count;
    },
    "deadlines[records_answer/records_request].observed": (b: any) => {
      dl(b, "records_answer").observed.closures = "town";
    },
    "deadlines[claim_notice/claim].status": (b: any) => {
      dl(b, "claim_notice").status = "researched";
    },
  };
  for (const [at, fn] of Object.entries<any>(changes)) {
    const c = combine([TEST, other(fn)]);
    assert.ok(c.ok, at);
    assert.ok(
      c.conflicts.some((x: any) => x.at === at),
      `${at}: ${c.conflicts.map((x: any) => x.at)}`,
    );
    for (const x of c.conflicts) assert.ok(x.values.length >= 2 && x.at.startsWith(x.code), x.at);
  }
  const w: any = combine([TEST, other(changes.weekend)]);
  assert.equal(w.view.weekend, undefined);
  const f: any = combine([TEST, other(changes["fiscal_year[*]"])]);
  assert.deepEqual(
    f.view.fiscal_year.map((x: any) => x.body),
    ["Port Ellery Harbour District"],
    "the other body's agreed year stands",
  );
  const d: any = combine([TEST, other(changes["deadlines[claim_notice/claim].roll"])]).view.deadlines.find(
    (x: any) => x.rule === "claim_notice",
  );
  assert.equal(d.roll, undefined);
  assert.equal(d.amount, 90, "the rule's other facts stand");

  const u: any = combine([
    TEST,
    other((b: any) => {
      venue(b).outages.push({
        from: "2026-04-01T09:00Z",
        to: "2026-04-01T10:00Z",
        status: "researched",
        basis: "TEST",
      });
      b.proceeding_kinds.push({ kind: "other_suit", label: "other", forum_kind: "other", basis: "TEST" });
      b.identifier_schemes.push({
        scheme: "other_scheme",
        label: "other",
        entity_kinds: ["person"],
        space: "person",
        basis: "TEST",
      });
      b.classification_schemes.push({ scheme: "other_codes", label: "other", kind: "program", basis: "TEST" });
      b.recurrences.push({
        body: "Selectboard",
        rrule: "FREQ=YEARLY",
        dtstart: "2026-05-01T10:00",
        citation: "x",
        status: "ruled",
        basis: "TEST",
      });
      b.vocabulary.roster_words.push({ pattern: { re: "Officers" }, basis: "TEST" });
    }),
  ]);
  assert.deepEqual(u.conflicts, []);
  const uv = u.view;
  assert.equal(uv.action_kinds.find((k: any) => k.kind === "records_request").venue.outages.length, 2);
  const t0: any = get(TEST);
  for (const sec of ["proceeding_kinds", "identifier_schemes", "classification_schemes", "recurrences"] as any[])
    assert.equal(uv[sec].length, t0[sec].length + 1, sec);
  assert.equal(uv.vocabulary.roster_words.length, get(TEST).vocabulary.roster_words.length + 1);

  const legacy: any = combine([
    TEST,
    other((b: any) => {
      const r = dl(b, "records_answer");
      delete r.days;
      r.units = "days";
      r.amount = 5;
    }),
  ]);
  assert.ok(!legacy.conflicts.some((x: any) => x.at.startsWith("deadlines[records_answer")));
  const ra = legacy.view.deadlines.find((x: any) => x.rule === "records_answer");
  assert.deepEqual([ra.units, ra.amount, ra.days], ["days", 5, 5]);

  walkFacts(combine([FIRST, TEST]).view, (fact: any, path: any) =>
    assert.ok(fact.profile && Array.isArray(fact.bases), path),
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("A deadline whose law changes names the day, what then reads otherwise, and its citation and basis", () => {
  const good = {
    from: "2027-01-01",
    amount: 12,
    count: "business",
    extension: { days: 3, count: "business", when: "by notice" },
    citation: "T.S. § 9",
    status: "researched",
    basis: "TEST",
  };
  const faults = (amended: unknown) => {
    const p: any = get(TEST);
    const i = p.deadlines.findIndex((d: any) => d.rule === "records_answer");
    p.deadlines[i].amended = amended;
    return (validate(p).errors ?? []).map((e: any) => [e.path.replace(`deadlines[${i}].amended`, ""), e.code]);
  };
  assert.deepEqual(faults(good), []);
  assert.deepEqual(faults("2027-01-01"), [["", "value_invalid"]]);
  for (const [over, path, code] of [
    [{ from: "2027-02-30" }, ".from", "value_invalid"],
    [{ from: undefined }, ".from", "value_invalid"],
    [{ amount: 0 }, ".amount", "value_invalid"],
    [{ count: "working" }, ".count", "count_unknown"],
    [{ business_days: "judicial" }, ".business_days", "value_invalid"],
    [{ business_days: "unstated", count: "calendar" }, ".business_days", "value_invalid"],
    [{ extension: { ...good.extension, days: 0 } }, ".extension.days", "value_invalid"],
    [{ citation: "" }, ".citation", "value_invalid"],
    [{ basis: undefined }, ".basis", "basis_missing"],
    [{ starts: "act" }, ".starts", "unknown_section"],
  ] as any[])
    assert.deepEqual(faults({ ...good, ...over }), [[path, code]], path);
});

test("The first profile's sourced rule set: each rule with its primary source, researched, not yet re-read since shipped but for the federal one", () => {
  const f: any = get(FIRST);
  const rows = Object.fromEntries(f.deadlines.map((d: any) => [d.rule, d]));
  const want: any = {
    records_response: ["records_request", "days", 10, "calendar", "forward", "received", /7922\.535\(a\)/],
    immediate_disclosure: ["records_request", "days", 3, "business", "forward", "received", /2\.20\.230/],
    agenda_posting_regular: ["public_comment", "hours", 72, undefined, "backward", "act", /54954\.2\(a\)\(1\)/],
    special_meeting_notice: ["public_comment", "hours", 24, undefined, "backward", "act", /54956\(a\)/],
    omc_special_meeting_notice: ["public_comment", "business_hours", 48, undefined, "backward", "act", /2\.20\.070$/],
    omc_special_meeting_monday: ["public_comment", "days", 3, "calendar", "backward", "act", /2\.20\.070\(C\)/],
    claim_presentation_injury: ["claim", "months", 6, undefined, "forward", "act", /911\.2\(a\)/],
    claim_presentation_other: ["claim", "years", 1, undefined, "forward", "act", /911\.2\(a\)/],
    claim_suit_after_rejection: ["claim", "months", 6, undefined, "forward", "served", /945\.6\(a\)\(1\)/],
    foia_response: [
      "federal_records_request",
      "days",
      20,
      "business",
      "forward",
      "received",
      /552\(a\)\(6\)\(A\)\(i\)/,
    ],
  };

  const factRules = FACTS.filter((x: any) => x.at === "deadlines").map((x: any) => x.rule);
  assert.deepEqual(Object.keys(rows).sort(), [...Object.keys(want), ...factRules].sort());
  for (const [rule, [applies, units, amount, count, direction, starts, cite]] of Object.entries<any>(want)) {
    const d = rows[rule];
    assert.deepEqual(
      [d.applies_to, d.units, d.amount, d.count, d.direction, d.starts],
      [applies, units, amount, count, direction, starts],
      rule,
    );
    assert.match(d.citation, cite, rule);

    const read = rule === "foia_response" ? "2026-12-26 https://uscode.house.gov/us/usc/t5/s552" : "NOT_YET_REREAD";
    assert.deepEqual([d.status, d.basis], ["researched", read], rule);
  }

  const cpra = rows.records_response;
  assert.deepEqual([cpra.roll, cpra.closures, cpra.computation], [true, "judicial", "ccp_12"]);
  assert.deepEqual([cpra.extension.days, cpra.extension.count], [14, "calendar"]);
  assert.match(cpra.extension.citation, /7922\.535\(b\)/);
  const later = cpra.amended;
  assert.deepEqual(
    [later.from, later.count, later.extension.days, later.extension.count, "amount" in later],
    ["2027-01-01", "business", 14, "business", false],
    "ten and fourteen days, counted as business days from the day the amended text takes effect",
  );
  assert.deepEqual(combine([FIRST]).view!.deadlines!.find((d: any) => d.rule === "records_response").amended, later);
  assert.equal(cpra.observed.closures, "city");
  assert.equal(rows.omc_special_meeting_notice.closures, "city", "an Oakland ordinance's holidays are the City's list");

  assert.deepEqual(
    [rows.omc_special_meeting_monday.applies_on, rows.omc_special_meeting_monday.due_at],
    [["mon"], "12:00"],
  );
  assert.equal(rows.immediate_disclosure.closures, "city");
  assert.deepEqual(
    [rows.foia_response.closures, rows.foia_response.extension.days, rows.foia_response.extension.count],
    ["federal", 10, "business"],
  );
  assert.equal(rows.foia_response.tolling.length, 2);
  for (const r of ["agenda_posting_regular", "special_meeting_notice"] as any[])
    assert.equal(rows[r].roll, undefined, `${r}: clock hours do not roll`);

  const lists = Object.fromEntries(
    f.holidays.filter((h: any) => h.list && h.year === 2026).map((h: any) => [h.list, h]),
  );
  assert.match(lists.judicial.citation, /§ 135/);
  assert.match(lists.federal.citation, /6103\(a\)/);
  const dates = (h: any) => h.days.map((d: any) => d.date.slice(5));
  assert.ok(!dates(lists.judicial).includes("10-12"), "Columbus Day is no judicial holiday (AB 268)");
  assert.ok(dates(lists.judicial).includes("09-25"), "Native American Day is one");
  assert.ok(
    !dates(lists.city).includes("09-25") && !dates(lists.city).includes("10-12"),
    "the City's list has neither",
  );
  assert.ok(dates(lists.federal).includes("10-12") && dates(lists.federal).includes("11-11"));
  assert.deepEqual(
    dates(lists.city),
    dates(f.holidays.find((h: any) => !h.list && h.offices && h.offices.includes("City Council"))),
    "the City list is the City offices' days",
  );

  for (const c of f.counterparties) assert.equal(c.basis, "NOT_YET_REREAD", c.role);
  assert.equal(f.action_kinds.find((x: any) => x.kind === "records_petition").venue.basis, "NOT_YET_REREAD");
  assert.match(venue(f).basis, /^\d{4}-\d{2}-\d{2} https:\/\/www\.oaklandca\.gov\//);
  assert.match(venue(f).receipt.basis, /^\d{4}-\d{2}-\d{2} https:\/\/www\.oaklandca\.gov\//);
  assert.equal(venue(f).receipt.rule, "next_business_day");

  walkFacts(f, (fact: any, path: any) => {
    if (fact.status) assert.notEqual(fact.basis, "UNMEASURED", path);
  });
});

test("The test profile supplies every time-law section and field, unlike the first profile's", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  for (const sec of [
    "weekend",
    "week_start",
    "computation",
    "fiscal_year",
    "law_ranks",
    "instrument_key",
    "proceeding_kinds",
    "proceeding_flows",
    "identifier_schemes",
    "classification_schemes",
    "lawful_demands",
    "recurrences",
  ] as any[]) {
    assert.ok(own(t, sec), sec);
    if (own(f, sec)) assert.notDeepEqual(t[sec], f[sec], sec);
  }
  for (const key of [
    "amending",
    "meeting_markers",
    "body_variants",
    "roster_words",
    "roster_headers",
    "staff_titles",
  ] as any[])
    assert.ok(t.vocabulary[key].length, key);
  for (const field of [
    "units",
    "amount",
    "count",
    "direction",
    "roll",
    "closures",
    "computation",
    "extension",
    "tolling",
    "observed",
  ] as any[])
    assert.ok(
      t.deadlines.some((d: any) => own(d, field)),
      field,
    );
  assert.ok(t.deadlines.some((d: any) => own(d, "extension") && own(d.extension, "citation")));
  assert.ok(t.holidays.filter((h: any) => h.list).length >= 2, "two closure lists");
  assert.ok(
    t.deadlines.some((d: any) => d.closures && d.observed && d.closures !== d.observed.closures),
    "a rule naming one list, observing the other",
  );
  const v: any = venue(t);
  for (const f2 of ["cutoff", "outages", "receipt"] as any[]) assert.ok(own(v, f2), f2);
  assert.ok(t.lawful_demands.length >= 1);
  assert.ok(t.vocabulary.codes.some((c: any) => c.copy && c.sections));
  assert.ok(t.standard_sources.some((s: any) => s.key));
  for (const sp of ["account", "object", "vendor", "proceeding", "person"] as any[]) assert.ok(t.spaces[sp], sp);
  assert.notDeepEqual(t.weekend.days, f.weekend.days);
  walkFacts(t, (fact: any, path: any) => assert.equal(fact.basis, "TEST", path));
});

test("The worked fixtures: held with their sources; the first profile supplies, with a citation, every fact each needs", () => {
  const ids = FIXTURES.map((x: any) => x.id);
  assert.deepEqual(ids, [
    "P1",
    "P2",
    "P3",
    "P4",
    "P5",
    "P6",
    "E1",
    "E2",
    "R1",
    "C1",
    "O1",
    "O2",
    "O3",
    "O4",
    "O5",
    "O6",
    "N6",
    "F1",
    "F2",
    "F3",
  ]);
  for (const x of FIXTURES) {
    assert.ok(typeof x.source === "string" && x.source.length > 5, x.id);
    if (x.kind === "E") assert.equal(x.expected, null, `${x.id} is a negative only`);
    else assert.ok(x.expected, x.id);
    if (x.id !== "O6")
      assert.ok(
        x.negative && x.negative !== x.expected && x.negative !== x.statutory,
        `${x.id} has its negative control`,
      );
    if (/^F/.test(x.id)) assert.equal(x.derived, true, `${x.id} is labelled derived`);
  }
  const o6 = FIXTURES.find((x: any) => x.id === "O6"),
    n6 = FIXTURES.find((x: any) => x.id === "N6");
  assert.equal(o6.practice, true);
  assert.equal(n6.negative, o6.expected, "the practice answer is the law's negative");
  const f: any = get(FIRST);
  const view: any = combine([FIRST]).view;
  const listYears = (name: any) => view.holidays.filter((h: any) => h.list === name).map((h: any) => h.year);
  const gaps: any[] = [];
  for (const x of [...FIXTURES, OMC_48, BROWN_72] as any[]) {
    const rule = x.rule ? view.deadlines.find((d: any) => d.rule === x.rule) : x.court_rule;
    assert.ok(rule && rule.citation, `${x.id}: its rule, cited`);
    const n = x.needs;
    if (n.weekend) assert.ok(view.weekend && view.weekend.citation, `${x.id}: the weekend`);
    if (n.computation)
      assert.ok(
        view.computation.some((c: any) => c.key === n.computation && c.citation),
        `${x.id}: ${n.computation}`,
      );
    if (x.rule && n.closures && !(n.observed && x.kind !== "D" && rule.closures !== n.closures))
      assert.ok(
        [rule.closures, rule.observed && rule.observed.closures].includes(n.closures),
        `${x.id}: its rule names ${n.closures}`,
      );
    if (n.observed)
      assert.equal(rule.observed.closures, n.closures, `${x.id}: the portal's practice is held beside the rule`);
    if (n.closures) {
      const list = view.holidays.find((h: any) => h.list === n.closures);
      assert.ok(list && list.citation, `${x.id}: the ${n.closures} list, cited`);

      for (const y of n.years) if (!listYears(n.closures).includes(y)) gaps.push(`${x.id} ${n.closures} ${y}`);
    }
  }

  assert.deepEqual(gaps, ["R1 judicial 2024"], "the one year still to be measured; every other fact is held");

  assert.equal(venue(f).receipt.rule, "next_business_day");
});

test("The OMC 48-business-hour fixture, re-derived from the code's text and the City's list", () => {
  const f: any = get(FIRST);
  const rule: any = dl(f, OMC_48.rule);
  assert.match(OMC_48.text, /excluding Saturdays, Sundays and holidays/);
  assert.deepEqual(
    [rule.units, rule.amount, rule.direction, rule.closures],
    ["business_hours", 48, "backward", "city"],
  );
  const city = new Set(f.holidays.find((h: any) => h.list === "city" && h.year === 2026).days.map((d: any) => d.date));
  assert.equal(city.has("2026-10-12"), false, "2026-10-12 checked against the City list: not a closure");

  const weekend = new Set(f.weekend.days);
  const dayName = (d: any) => ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getUTCDay()];
  const openHours = (from: any, to: any) => {
    let h = 0;
    for (let t = Date.parse(`${from}Z`); t < Date.parse(`${to}Z`); t += 60000) {
      const d = new Date(t);
      if (!weekend.has(dayName(d)) && !city.has(d.toISOString().slice(0, 10))) h += 1 / 60;
    }
    return Math.round(h * 1000) / 1000;
  };
  assert.equal(openHours(OMC_48.expected, OMC_48.start), 48);
  for (const n of OMC_48.negatives) assert.notEqual(openHours(n.at, OMC_48.start), 48, n.why);

  city.add("2026-10-12");
  assert.equal(openHours(OMC_48.negatives[0].at, OMC_48.start), 48);
});

test("Applies_on (the anchor's weekdays) and due_at (close_of_business or HH:MM); one value per key in combine", () => {
  const i: any = get(TEST).deadlines.findIndex((d: any) => d.rule === "notice_of_sitting_friday");
  const D = `deadlines[${i}]`;
  for (const on of [["mon"], ["sat", "sun"], ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]] as any[])
    assert.ok(
      breakT((p: any) => {
        p.deadlines[i].applies_on = on;
      }).ok,
      on.join(),
    );
  for (const bad of [[], ["Mon"], ["mon", "mon"], "mon", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[i].applies_on = bad;
        }),
        "value_invalid",
        `${D}.applies_on`,
      ),
      JSON.stringify(bad),
    );
  for (const at of ["close_of_business", "00:00", "12:00", "23:59"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.deadlines[i].due_at = at;
      }).ok,
      at,
    );
  for (const bad of ["noon", "12", "24:00", "close of business", 12, null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[i].due_at = bad;
        }),
        "value_invalid",
        `${D}.due_at`,
      ),
      String(bad),
    );
  assert.ok(
    breakT((p: any) => {
      delete p.deadlines[i].applies_on;
      delete p.deadlines[i].due_at;
    }).ok,
    "both optional",
  );
  for (const [f, v] of [
    ["applies_on", ["fri"]],
    ["due_at", "16:00"],
  ] as any[]) {
    const c = combine([
      TEST,
      other((b: any) => {
        dl(b, "notice_of_sitting_friday")[f] = v;
      }),
    ]);
    assert.ok(
      c.conflicts.some((x: any) => x.at === `deadlines[notice_of_sitting_friday/bylaw_complaint].${f}`),
      f,
    );
    assert.equal(c.view.deadlines.find((d: any) => d.rule === "notice_of_sitting_friday")[f], undefined, f);
  }

  const f: any = get(FIRST);
  const mon: any = dl(f, "omc_special_meeting_monday");
  assert.deepEqual(
    [mon.units, mon.amount, mon.count, mon.direction, mon.applies_on, mon.due_at],
    ["days", 3, "calendar", "backward", ["mon"], "12:00"],
  );
  assert.ok(dl(f, "omc_special_meeting_notice"), "the general rule stands beside it");
  assert.equal(FIXTURES.find((x: any) => x.id === "C1").rule, "omc_special_meeting_monday");
});

test("Roster words with a kind, roster headers with a role, and the budget readers' keys", () => {
  for (const kind of ["roster", "chart"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.roster_words[0].kind = kind;
      }).ok,
      kind,
    );
  assert.ok(
    breakT((p: any) => {
      delete p.vocabulary.roster_words[0].kind;
    }).ok,
    "absent: both",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.vocabulary.roster_words[0].kind = "list";
      }),
      "value_invalid",
      "vocabulary.roster_words[0].kind",
    ),
  );
  for (const role of [
    "name",
    "title",
    "unit",
    "start",
    "end",
    "as_of",
    "employee_id",
    "address",
    "town",
    "region",
    "postal_code",
    "contact",
  ] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.roster_headers[0].role = role;
      }).ok,
      role,
    );
  for (const bad of ["term", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.roster_headers[0].role = bad;
        }),
        "value_invalid",
        "vocabulary.roster_headers[0].role",
      ),
    );
  for (const col of [
    "fund",
    "org",
    "department",
    "department_code",
    "program",
    "project",
    "account",
    "amount",
    "period",
    "phase",
  ] as any[])
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.budget_headers[0].column = col;
      }).ok,
      col,
    );
  for (const bad of ["total", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.budget_headers[0].column = bad;
        }),
        "value_invalid",
        "vocabulary.budget_headers[0].column",
      ),
    );
  for (const key of [
    "financial_report_titles",
    "budget_book_titles",
    "financial_headings",
    "fiscal_year_forms",
    "budget_headers",
  ] as any[]) {
    assert.ok(get(TEST).vocabulary[key].length && get(FIRST).vocabulary[key].length, key);
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary[key][0].pattern = { re: "(" };
        }),
        "pattern_invalid",
        `vocabulary.${key}[0].pattern`,
      ),
      key,
    );
  }
  assert.deepEqual([...new Set(get(TEST).vocabulary.roster_headers.map((h: any) => h.role))].sort(), [
    "address",
    "as_of",
    "contact",
    "employee_id",
    "end",
    "name",
    "postal_code",
    "region",
    "start",
    "title",
    "town",
    "unit",
  ]);

  const v: any = get(FIRST).vocabulary;
  const rx = (e: any) => new RegExp(e.pattern.re, e.pattern.flags || "");
  const any = (key: any, line: any) => v[key].filter((e: any) => rx(e).test(line));
  assert.deepEqual(
    any("roster_words", "COMMITTEE MEMBER ROSTER AND ASSIGNED STAFF").map((e: any) => e.kind),
    ["roster"],
  );
  assert.deepEqual(
    any("roster_words", "Organizational Chart").map((e: any) => e.kind),
    ["chart"],
  );
  for (const t of [
    "Vice Chair",
    "Co-Chair",
    "Assistant City Administrator",
    "City Clerk",
    "Parliamentarians",
    "Intern",
  ] as any[])
    assert.ok(any("staff_titles", t).length, t);
  assert.equal(any("staff_titles", "Councilmember").length, 0);
  const role = (h: any) => (v.roster_headers.find((e: any) => rx(e).test(h)) || {}).role;
  assert.deepEqual(["Full Name", "Job Title", "Division", "Employee ID", "Email", "Term"].map(role), [
    "name",
    "title",
    "unit",
    "employee_id",
    "contact",
    undefined,
  ]);
  assert.ok(any("financial_report_titles", "2024 Annual Comprehensive Financial Report").length);
  assert.ok(any("financial_report_titles", "Comprehensive Annual Financial Report 2012").length);
  assert.ok(any("budget_book_titles", "FY 2023-25 Adopted Policy Budget").length);
  assert.ok(
    any("financial_headings", "Primary Gove rnme nt Statement of Ne t Position").length,
    "letter-spaced headings",
  );
  assert.ok(any("fiscal_year_forms", "FY13-15").length && any("fiscal_year_forms", "FY2024").length);

  const column = (h: any) => (v.budget_headers.find((e: any) => rx(e).test(h)) || {}).column;
  const cycles: any = {
    "FY2013-15": [
      ["budget", "period"],
      ["department", "department"],
      ["org_code", "org"],
      ["fund_code", "fund"],
      ["project_code", "project"],
      ["program_code", "program"],
      ["account_code", "account"],
      ["amount", "amount"],
    ],
    "FY2015-17": [
      ["budget_year_name", "period"],
      ["org", "org"],
      ["fund", "fund"],
      ["project", "project"],
      ["program", "program"],
      ["account", "account"],
      ["amt", "amount"],
    ],
    "FY2019-21": [
      ["fund", "fund"],
      ["prog", "program"],
      ["acct", "account"],
      ["fy17_18_actuals_final_year", "amount"],
      ["fy18_19_midcycle_adopted", "amount"],
      ["fy19_20_biennial_working", "amount"],
    ],
  };
  for (const [cycle, rows] of Object.entries<any>(cycles))
    for (const [h, want] of rows) assert.equal(column(h), want, `${cycle} ${h}`);
  for (const h of ["description", "fund_name", "fy2019", "budgets"] as any[]) assert.equal(column(h), undefined, h);
  for (const h of ["General Purpose Fund Revenue", "Expenditures By Fund"] as any[])
    assert.ok(any("financial_headings", h).length, h);
});

test("Classification_schemes: forms and the project kind; the first profile's fund, org, department, program, account and project codes", () => {
  const i: any = get(TEST).classification_schemes.findIndex((x: any) => x.kind === "project");
  assert.ok(i >= 0, "a project scheme");
  const C = `classification_schemes[${i}]`;
  for (const [bad, at] of [
    [[], `${C}.forms`],
    [[{ re: "(" }], `${C}.forms[0]`],
    ["WO", `${C}.forms`],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.classification_schemes[i].forms = bad;
        }),
        "scheme_invalid",
        at,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.classification_schemes[i].forms = [{ re: "(" }];
      }),
      "scheme_invalid",
      `${C}.forms[0]`,
    ),
  );
  const f: any = get(FIRST).classification_schemes;
  assert.deepEqual(
    f.map((x: any) => x.kind),
    ["fund", "organisation", "organisation", "program", "account", "project"],
  );
  const reads = (scheme: any, value: any) =>
    f.find((x: any) => x.scheme === scheme).forms.some((p: any) => new RegExp(p.re, p.flags || "").test(value));
  assert.ok(reads("oakland_fund", "FD_1010") && reads("oakland_fund", "1010"));
  assert.ok(
    reads("oakland_org", "OR_01111") && reads("oakland_program", "PG_IP01") && reads("oakland_account", "51111"),
  );
  assert.ok(
    reads("oakland_org", "11") &&
      reads("oakland_org", "1111") &&
      !reads("oakland_org", "1") &&
      !reads("oakland_org", "OR_1"),
    "FY2013-15's bare org codes",
  );
  assert.ok(reads("oakland_project", "PJ_1000001") && reads("oakland_project", "1003439"));
  assert.ok(
    reads("oakland_department", "DP1000") &&
      reads("oakland_department", "DPCC0") &&
      !reads("oakland_department", "DP1"),
  );
  assert.equal(f[0].codes.find((c: any) => c.code === "1010").label, "General Purpose Fund");
});

test("The court registers as systems, with their proceeding number forms, in both profiles", () => {
  for (const id of [FIRST, TEST] as any[]) {
    const p = get(id);
    assert.deepEqual(
      ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"].filter((o: any) =>
        p.systems.some((s: any) => s.origin === o),
      ),
      ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"],
      id,
    );
    assert.ok(p.spaces.proceeding.forms.length >= 3, id);
  }
  const view: any = combine([FIRST]).view;
  const sys = (url: any) => {
    const u = new URL(url);
    return (
      view.systems.find(
        (s: any) =>
          s.hosts.includes(u.hostname) &&
          (!s.path || new RegExp(s.path.re, s.path.flags || "").test(u.pathname + u.search)),
      ) || {}
    ).origin;
  };
  assert.equal(sys("https://www.courtlistener.com/docket/4214664/some-case/"), "courtlistener_docket");
  assert.equal(sys("https://www.courtlistener.com/opinion/1/x/"), undefined);
  assert.equal(
    sys("https://apps.cpuc.ca.gov/apex/f?p=401:56:0::NO:RP,57,RIR:P5_PROCEEDING_SELECT:A2106021"),
    "cpuc_proceeding",
  );
  assert.equal(sys("https://eportal.alameda.courts.ca.gov/?q=node/388"), "ecourt_roa");
  const forms = view.spaces.proceeding.forms;
  const read = (value: any) =>
    (forms.find((f: any) => new RegExp(f.pattern.re, f.pattern.flags || "").test(value)) || {}).form || null;
  assert.equal(read("22CV013018"), "alameda-civil");
  assert.equal(read("RG21105389"), "alameda-legacy");
  assert.equal(read("3:20-cv-05640-EMC"), "federal-district");
  assert.equal(read("A2106021"), "cpuc");
  assert.equal(read("A.21-06-021"), "cpuc");
  assert.equal(read("CV013018"), null);
});

test("The judicial lists of 2018 and 2020 (courts' published lists): Columbus Day then a judicial holiday", () => {
  const f: any = get(FIRST);
  const year = (y: any) => f.holidays.find((h: any) => h.list === "judicial" && h.year === y);
  for (const y of [2018, 2020] as any[]) {
    assert.ok(year(y), String(y));
    assert.match(year(y).citation, /§ 135/);
    assert.deepEqual([year(y).status, year(y).basis], ["researched", "NOT_YET_REREAD"]);
  }
  const dates = (y: any) => new Set(year(y).days.map((d: any) => d.date));
  assert.ok(dates(2018).has("2018-05-28"), "P1's Memorial Day");
  assert.ok(dates(2020).has("2020-10-12"), "P6: Columbus Day 2020");
  assert.ok(!dates(2026).has("2026-10-12"));

  const weekend = new Set(f.weekend.days);
  const back = (from: any, n: any, y: any) => {
    let d = new Date(`${from}T00:00Z`),
      k = 0;
    while (k < n) {
      d = new Date(d.getTime() - 864e5);
      const iso = d.toISOString().slice(0, 10);
      if (!weekend.has(["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getUTCDay()]) && !dates(y).has(iso)) k++;
    }
    return d.toISOString().slice(0, 10);
  };
  for (const id of ["P1", "P6"] as any[]) {
    const x = FIXTURES.find((r: any) => r.id === id);
    assert.equal(back(x.start, 16, Number(x.start.slice(0, 4))), x.expected, id);
  }

  const fed = new Set(f.holidays.find((h: any) => h.list === "federal").days.map((d: any) => d.date));
  assert.ok(fed.has("2026-10-12") && fed.has("2026-11-11"));
});
