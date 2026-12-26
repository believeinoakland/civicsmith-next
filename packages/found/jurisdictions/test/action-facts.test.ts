import assert from "node:assert/strict";
import { test } from "node:test";
import { EXAMPLES, FACTS, SOURCES } from "./fixtures/actions-law.ts";
import { GUIDES_LAW } from "./fixtures/guides-law.ts";
import {
  combine,
  dutyHolders,
  get,
  kindShapes,
  legalFactTriggers,
  periodStarts,
  periodUnits,
  phrasingKinds,
  rereadDue,
  sections,
  validate,
  venueFacts,
  walkFacts,
} from "./support.ts";

const FIRST: any = "oakland-alameda";
const TEST: any = "test-port-ellery";
const M: any = "NOT_YET_REREAD";
const FOIA_READ = "2026-12-26 https://uscode.house.gov/us/usc/t5/s552";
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
const ix: any = (arr: any, pred: any) => arr.findIndex(pred);
const kindAt: any = (p: any, kind: any) => ix(p.action_kinds, (k: any) => k.kind === kind);
const ruleAt: any = (p: any, rule: any) => ix(p.deadlines, (d: any) => d.rule === rule);
const cpAt: any = (p: any, role: any) => ix(p.counterparties, (c: any) => c.role === role);
const lawAt: any = (p: any, name: any) => ix(p.records_laws, (l: any) => l.name === name);
const conflictsAt: any = (r: any) => r.conflicts.map((c: any) => c.at);

const against: any = (fn: any) => combine([TEST, other(fn)]);

test("A counterparty's or a venue's own time_zone, with the profile zone's form and status; one value per office and per venue", () => {
  const t: any = get(TEST);
  const ex: any = cpAt(t, "Examiner of Accounts"),
    cc = kindAt(t, "commitment_claim");
  const C = `counterparties[${ex}].time_zone`,
    V = `action_kinds[${cc}].venue.time_zone`;
  assert.equal(t.counterparties[ex].time_zone.value, "America/St_Johns");
  assert.notEqual(
    t.counterparties[ex].time_zone.value,
    t.time_zone.value,
    "the office's own zone, unlike the profile's",
  );
  assert.equal(t.action_kinds[cc].venue.time_zone.value, "America/Glace_Bay");
  for (const [path, of] of [
    [C, (p: any) => p.counterparties[ex]],
    [V, (p: any) => p.action_kinds[cc].venue],
  ] as any[]) {
    for (const good of ["UTC", "Europe/London", "America/Argentina/Buenos_Aires"] as any[])
      assert.ok(
        breakT((p: any) => {
          of(p).time_zone.value = good;
        }).ok,
        good,
      );
    for (const bad of ["Mars/Base", "pacific", "", 3] as any[])
      assert.ok(
        hasError(
          breakT((p: any) => {
            of(p).time_zone.value = bad;
          }),
          "value_invalid",
          `${path}.value`,
        ),
        String(bad),
      );
    assert.ok(
      hasError(
        breakT((p: any) => {
          of(p).time_zone = "UTC";
        }),
        "value_invalid",
        path,
      ),
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          delete of(p).time_zone.status;
        }),
        "basis_invalid",
        `${path}.status`,
      ),
    );
    assert.ok(
      hasError(
        breakT((p: any) => {
          of(p).time_zone.extra = 1;
        }),
        "unknown_section",
        `${path}.extra`,
      ),
    );
  }

  const sf = (z: any) =>
    breakF((p: any) => {
      p.counterparties[0].time_zone = z;
    });
  assert.ok(sf({ value: "America/Los_Angeles", status: "researched", basis: "2026-10-01 source 187" }).ok);
  assert.ok(
    hasError(
      sf({ value: "America/Los_Angeles", status: "researched", basis: "UNMEASURED" }),
      "basis_invalid",
      "counterparties[0].time_zone.basis",
    ),
  );

  const same: any = against(() => {});
  assert.deepEqual(
    same.conflicts.filter((c: any) => /time_zone/.test(c.at)),
    [],
  );
  const v = same.view.counterparties.find((c: any) => c.role === "Examiner of Accounts").time_zone;
  assert.deepEqual([v.value, v.bases.map((b: any) => b.profile)], ["America/St_Johns", [TEST, "test-other"]]);
  const d1: any = against((b: any) => {
    b.counterparties[ex].time_zone.value = "UTC";
  });
  assert.deepEqual(conflictsAt(d1), ["counterparties[Examiner of Accounts/Marlow County Audit Office].time_zone"]);
  assert.equal(d1.view.counterparties.find((c: any) => c.role === "Examiner of Accounts").time_zone, undefined);
  const d2: any = against((b: any) => {
    b.action_kinds[cc].venue.time_zone.value = "UTC";
  });
  assert.deepEqual(
    conflictsAt(d2),
    ["action_kinds[commitment_claim].venue.time_zone"],
    "the zone alone, never the whole venue",
  );
  const venue = d2.view.action_kinds.find((k: any) => k.kind === "commitment_claim").venue;
  assert.ok(venue && venue.time_zone === undefined);
});

test("A deadline's owed_by and consequence; a start by a third party's act names its starter; one value per rule", () => {
  const t: any = get(TEST);
  const cp: any = ruleAt(t, "complaint_particulars"),
    er = ruleAt(t, "examiner_reply");
  const D = `deadlines[${cp}]`,
    E = `deadlines[${er}]`;
  assert.deepEqual(dutyHolders, ["body", "group"]);
  assert.ok(Object.isFrozen(dutyHolders) && periodStarts.includes("third_party"));
  assert.equal(t.deadlines[cp].owed_by, "group");
  assert.deepEqual(t.deadlines[cp].consequence, {
    text: "the claim shall be considered withdrawn",
    citation: "P.E.B.L. § 9(3)",
  });
  for (const ob of dutyHolders)
    assert.ok(
      breakT((p: any) => {
        p.deadlines[cp].owed_by = ob;
      }).ok,
      ob,
    );
  for (const bad of ["office", "", true] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[cp].owed_by = bad;
        }),
        "value_invalid",
        `${D}.owed_by`,
      ),
      String(bad),
    );
  assert.ok(
    breakT((p: any) => {
      delete p.deadlines[cp].owed_by;
    }).ok,
    "absent: undetermined, never refused",
  );
  for (const [bad, at] of [
    ["deemed denied", ""],
    [{ text: "deemed denied" }, ".citation"],
    [{ citation: "§ 1" }, ".text"],
    [{ text: "", citation: "§ 1" }, ".text"],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[cp].consequence = bad;
        }),
        "value_invalid",
        `${D}.consequence${at}`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[cp].consequence.extra = 1;
      }),
      "unknown_section",
      `${D}.consequence.extra`,
    ),
  );

  assert.deepEqual(t.deadlines[er].starter, { role: "Examiner of Accounts", body: "Marlow County Audit Office" });
  for (const bad of [
    undefined,
    { role: "Examiner of Accounts", body: "Elsewhere" },
    { role: "Nobody", body: "Marlow County Audit Office" },
    "Examiner of Accounts",
    { role: "Examiner of Accounts", body: "Marlow County Audit Office", x: 1 },
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[er].starter = bad;
          if (bad === undefined) delete p.deadlines[er].starter;
        }),
        "anchor_unknown",
        `${E}.starter`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.deadlines[cp].starter = { role: "Town Clerk", body: "City of Port Ellery" };
      }),
      "value_invalid",
      `${D}.starter`,
    ),
    "a starter only with third_party",
  );
  assert.ok(
    breakT((p: any) => {
      p.deadlines[cp].starts = "third_party";
      p.deadlines[cp].starter = { role: "Town Clerk", body: "City of Port Ellery" };
    }).ok,
  );

  for (const [f, fn] of [
    [
      "owed_by",
      (d: any) => {
        d.owed_by = "body";
      },
    ],
    [
      "consequence",
      (d: any) => {
        d.consequence.text = "deemed refused";
      },
    ],
    ["starter", null],
  ] as any[]) {
    const r =
      f === "starter"
        ? against((b: any) => {
            b.deadlines[er].starter = { role: "Town Clerk", body: "City of Port Ellery" };
          })
        : against((b: any) => fn(b.deadlines[cp]));
    const rule = f === "starter" ? "examiner_reply/claim" : "complaint_particulars/claim";
    assert.deepEqual(conflictsAt(r), [`deadlines[${rule}].${f}`], f);
    assert.equal(
      r.view.deadlines.find((d: any) => `${d.rule}/${d.applies_to}` === rule)[f],
      undefined,
      `${f} withheld`,
    );
  }
  const kept: any = against(() => {}).view.deadlines.find((d: any) => d.rule === "complaint_particulars");
  assert.deepEqual([kept.owed_by, kept.consequence.citation], ["group", "P.E.B.L. § 9(3)"]);
});

test("A records law's stages in its order (a stage it lacks absent) and who may request; one value per law", () => {
  const t: any = get(TEST);
  const li: any = lawAt(t, "Freedom of Records Act (test)"),
    L = `records_laws[${li}]`;
  assert.deepEqual(
    t.records_laws[li].stages.map((s: any) => s.stage),
    ["request", "denial", "appeal", "appeal_decision"],
  );
  assert.ok(
    !t.records_laws[li].stages.some((s: any) => s.stage === "fee_waiver_request"),
    "the law lacks a fee waiver: absent",
  );
  assert.ok(
    breakT((p: any) => {
      delete p.records_laws[li].stages;
    }).ok,
    "absent: which stages it has is undetermined",
  );
  for (const bad of [[], "request", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.records_laws[li].stages = bad;
        }),
        "value_invalid",
        `${L}.stages`,
      ),
      JSON.stringify(bad),
    );
  for (const bad of ["Fee Waiver", "1st", ""] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.records_laws[li].stages[0].stage = bad;
        }),
        "value_invalid",
        `${L}.stages[0].stage`,
      ),
      bad,
    );
  assert.ok(
    breakT((p: any) => {
      p.records_laws[li].stages[0].stage = "a_stage_grammar_does_not_know";
    }).ok,
    "whether action-grammar knows it is that module's check",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.records_laws[li].stages[1].stage = "request";
      }),
      "value_invalid",
      `${L}.stages[1].stage`,
    ),
    "twice",
  );
  for (const f of ["label", "citation"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.records_laws[li].stages[0][f] = "";
        }),
        "value_invalid",
        `${L}.stages[0].${f}`,
      ),
      f,
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.records_laws[li].stages[0].rank = 1;
      }),
      "unknown_section",
      `${L}.stages[0].rank`,
    ),
  );

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.records_laws[li].requesters.text = "";
      }),
      "value_invalid",
      `${L}.requesters.text`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.records_laws[li].requesters.status;
      }),
      "basis_invalid",
      `${L}.requesters.status`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.records_laws[li].requesters = "anyone";
      }),
      "value_invalid",
      `${L}.requesters`,
    ),
  );
  assert.ok(
    hasError(
      breakF((p: any) => {
        p.records_laws[0].requesters.basis = "UNMEASURED";
      }),
      "basis_invalid",
      "records_laws[0].requesters.basis",
    ),
  );

  const same: any = against(() => {});
  const law = same.view.records_laws.find((l: any) => l.name === "Freedom of Records Act (test)");
  assert.deepEqual(
    [
      law.stages.length,
      law.requesters.bases.length,
      same.conflicts.filter((c: any) => c.at.startsWith("records_laws")).length,
    ],
    [4, 2, 0],
  );
  const d: any = against((b: any) => {
    b.records_laws[li].stages.splice(1, 1);
  });
  assert.deepEqual(conflictsAt(d), ["records_laws[Freedom of Records Act (test)].stages"]);
  assert.equal(d.view.records_laws.find((l: any) => l.name === "Freedom of Records Act (test)").stages, undefined);
  const r: any = against((b: any) => {
    b.records_laws[li].requesters.text = "anyone at all";
  });
  assert.deepEqual(conflictsAt(r), ["records_laws[Freedom of Records Act (test)].requesters"]);
});

test("A response status may name the kind whose venue reports in it; kind_invalid otherwise; unioned", () => {
  const t: any = get(TEST);
  const rs = t.vocabulary.response_statuses;
  const i: any = ix(rs, (e: any) => e.applies_to === "bylaw_complaint"),
    A = `vocabulary.response_statuses[${i}].applies_to`;
  assert.ok(i >= 0 && rs.some((e: any) => !("applies_to" in e)), "one for a kind, others for every kind");
  for (const k of t.action_kinds.map((x: any) => x.kind))
    assert.ok(
      breakT((p: any) => {
        p.vocabulary.response_statuses[i].applies_to = k;
      }).ok,
      k,
    );
  for (const bad of ["nowhere", "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.vocabulary.response_statuses[i].applies_to = bad;
        }),
        "kind_invalid",
        A,
      ),
      String(bad),
    );
  const v: any = combine([
    TEST,
    other((b: any) => {
      b.vocabulary.response_statuses[i].applies_to = "commitment_claim";
    }),
  ]);
  assert.deepEqual(v.conflicts, [], "unioned, never a conflict");
  assert.deepEqual(
    v.view.vocabulary.response_statuses.filter((e: any) => e.status === rs[i].status).map((e: any) => e.applies_to),
    ["bylaw_complaint", "commitment_claim"],
  );
});

test("Legal_organisations evaluate Tier 2 or 3 kinds, or defend a group (defends: true); org_purpose_missing with neither", () => {
  const t: any = get(TEST);
  const d: any = ix(t.legal_organisations, (o: any) => o.defends === true),
    O = `legal_organisations[${d}]`;
  assert.equal(t.legal_organisations[d].defends, true);
  assert.ok(
    breakT((p: any) => {
      p.legal_organisations[d].evaluates = [];
    }).ok,
    "defends with no kind evaluated",
  );
  assert.ok(
    breakT((p: any) => {
      delete p.legal_organisations[d].evaluates;
    }).ok,
    "defends alone",
  );
  assert.ok(
    breakT((p: any) => {
      p.legal_organisations[d].evaluates = ["records_request"];
    }).ok,
    "a Tier 2 kind (records_request is Tier 2 here)",
  );
  assert.ok(
    breakT((p: any) => {
      p.legal_organisations[d].evaluates = ["commitment_claim", "records_request"];
      p.legal_organisations[d].defends = false;
    }).ok,
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.legal_organisations[d].evaluates = ["bylaw_complaint"];
      }),
      "org_kind_unknown",
      `${O}.evaluates[0]`,
    ),
    "Tier 1",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.legal_organisations[d].evaluates = ["nowhere"];
      }),
      "org_kind_unknown",
      `${O}.evaluates[0]`,
    ),
  );
  for (const fn of [
    (o: any) => {
      o.evaluates = [];
      o.defends = false;
    },
    (o: any) => {
      o.evaluates = [];
      delete o.defends;
    },
    (o: any) => {
      delete o.defends;
      delete o.evaluates;
    },
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => fn(p.legal_organisations[d])),
        "org_purpose_missing",
        `${O}.evaluates`,
      ),
    );
  for (const bad of ["yes", 1, null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_organisations[d].defends = bad;
        }),
        "value_invalid",
        `${O}.defends`,
      ),
      String(bad),
    );

  const u: any = against((b: any) => {
    b.legal_organisations[d].defends = false;
    b.legal_organisations[d].evaluates = ["commitment_claim"];
  });
  assert.deepEqual(
    u.conflicts.filter((c: any) => c.at.startsWith("legal_organisations")),
    [],
  );
  assert.equal(u.view.legal_organisations.filter((o: any) => o.name === t.legal_organisations[d].name).length, 2);
});

test("Legal_facts: key, a trigger of legalFactTriggers, statement, citation, threshold, applies_to, a sourced status; one value per key", () => {
  assert.deepEqual(legalFactTriggers, [
    "paid_attendee",
    "recording",
    "threat_letter",
    "pending_measure_or_candidate",
    "serial_meeting",
  ]);
  assert.ok(Object.isFrozen(legalFactTriggers) && sections.includes("legal_facts"));
  const t: any = get(TEST);
  const L = "legal_facts[0]";
  for (const trigger of legalFactTriggers)
    assert.ok(
      breakT((p: any) => {
        p.legal_facts[0].trigger = trigger;
      }).ok,
      trigger,
    );
  for (const bad of ["meeting", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_facts[0].trigger = bad;
        }),
        "trigger_unknown",
        `${L}.trigger`,
      ),
      String(bad),
    );
  for (const bad of ["Key", "1x", ""] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_facts[0].key = bad;
        }),
        "value_invalid",
        `${L}.key`,
      ),
      bad,
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.legal_facts[1].key = p.legal_facts[0].key;
      }),
      "value_invalid",
      "legal_facts[1].key",
    ),
    "twice",
  );
  for (const f of ["statement", "citation"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_facts[0][f] = " ";
        }),
        "value_invalid",
        `${L}.${f}`,
      ),
      f,
    );
  assert.ok(
    breakT((p: any) => {
      p.legal_facts[0].threshold = { amount: 99.5, unit: "GBP" };
    }).ok,
  );
  for (const bad of [
    { amount: 0, unit: "GBP" },
    { amount: 5 },
    { amount: "5", unit: "GBP" },
    { amount: 5, unit: "GBP", per: "year" },
    5,
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_facts[0].threshold = bad;
        }),
        "value_invalid",
        `${L}.threshold`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    breakT((p: any) => {
      p.legal_facts[0].applies_to = ["bylaw_complaint", "records_request"];
    }).ok,
  );
  for (const [bad, at] of [
    [[], ""],
    [["nowhere"], "[0]"],
    ["bylaw_complaint", ""],
  ] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.legal_facts[0].applies_to = bad;
        }),
        "value_invalid",
        `${L}.applies_to${at}`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.legal_facts[0].status;
      }),
      "basis_invalid",
      `${L}.status`,
    ),
  );
  assert.ok(
    hasError(
      breakF((p: any) => {
        p.legal_facts[0].basis = "UNMEASURED";
      }),
      "basis_invalid",
      "legal_facts[0].basis",
    ),
    "a legal fact is sourced",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.legal_facts[0].rank = 1;
      }),
      "unknown_section",
      `${L}.rank`,
    ),
  );

  const same: any = against(() => {});
  assert.deepEqual(
    same.view.legal_facts.map((f: any) => [f.key, f.bases.length]),
    t.legal_facts.map((f: any) => [f.key, 2]),
  );
  const d: any = against((b: any) => {
    b.legal_facts[0].statement = "Something else.";
  });
  assert.deepEqual(conflictsAt(d), [`legal_facts[${t.legal_facts[0].key}]`]);
  assert.ok(!d.view.legal_facts.some((f: any) => f.key === t.legal_facts[0].key), "withheld");
});

test("Procedure_guides: one sourced guide per kind, items in the profile's order with no rank, each cited, an item's after", () => {
  assert.ok(sections.includes("procedure_guides"));
  const t: any = get(TEST);
  const G = "procedure_guides[0]";
  assert.ok(breakT(() => {}).ok);
  for (const bad of ["nowhere", "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.procedure_guides[0].kind = bad;
        }),
        "kind_invalid",
        `${G}.kind`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.procedure_guides.push({ ...p.procedure_guides[0] });
      }),
      "value_invalid",
      "procedure_guides[1].kind",
    ),
    "one guide per kind",
  );
  for (const bad of [[], "route", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.procedure_guides[0].items = bad;
        }),
        "value_invalid",
        `${G}.items`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.procedure_guides[0].items[0].citation;
      }),
      "value_invalid",
      `${G}.items[0].citation`,
    ),
    "each item cited",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.procedure_guides[0].items[0].route = "";
      }),
      "value_invalid",
      `${G}.items[0].route`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.procedure_guides[0].items[0].expect = "";
      }),
      "value_invalid",
      `${G}.items[0].expect`,
    ),
  );
  assert.ok(
    breakT((p: any) => {
      delete p.procedure_guides[0].items[0].expect;
    }).ok,
    "expect is optional",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.procedure_guides[0].items[0].rank = 1;
      }),
      "unknown_section",
      `${G}.items[0].rank`,
    ),
    "no rank field",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.procedure_guides[0].status;
      }),
      "basis_invalid",
      `${G}.status`,
    ),
  );

  assert.deepEqual(t.procedure_guides[0].items[1].after, ["denied", "none_stated"]);
  assert.ok(
    breakT((p: any) => {
      p.procedure_guides[0].items[1].after = ["an_outcome_grammar_does_not_know"];
    }).ok,
    "action-grammar's check, not this module's",
  );
  for (const bad of [[], ["Denied"], ["denied", "denied"], "denied"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.procedure_guides[0].items[1].after = bad;
        }),
        "value_invalid",
        `${G}.items[1].after`,
      ),
      JSON.stringify(bad),
    );

  const same: any = against(() => {});
  assert.deepEqual(
    same.view.procedure_guides[0].items.map((x: any) => x.route),
    t.procedure_guides[0].items.map((x: any) => x.route),
  );
  const d: any = against((b: any) => {
    b.procedure_guides[0].items.reverse();
  });
  assert.deepEqual(conflictsAt(d), ["procedure_guides[bylaw_complaint]"], "another order is another guide");
  assert.deepEqual(d.view.procedure_guides, []);
});

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
test("A view says of each kind of action whether it holds its guide, misses it, withholds it, or needs none", () => {
  const guideOf = (combined: any, kind: string): string =>
    combined.view.action_kinds.find((k: any) => k.kind === kind).guide;
  const alone: any = combine([TEST]);
  assert.equal(guideOf(alone, "bylaw_complaint"), "held");
  assert.equal(guideOf(alone, "records_request"), "missing", "a kind of which nothing is said follows a procedure");
  const none = (kind: string) => (b: any) => {
    b.action_kinds.find((k: any) => k.kind === kind).procedure = "none";
    b.procedure_guides = b.procedure_guides.filter((g: any) => g.kind !== kind);
  };
  const both: any = combine([
    other(none("records_request")),
    other((b: any) => {
      none("records_request")(b);
      b.id = "test-third";
    }),
  ]);
  assert.equal(guideOf(both, "records_request"), "none");
  // Whether a kind follows a procedure holds one value: a profile that says none differs from one that holds a guide,
  // and from one that says nothing.
  for (const kind of ["records_request", "bylaw_complaint"]) {
    const differ: any = against(none(kind));
    assert.equal(guideOf(differ, kind), "withheld", kind);
    const said = differ.conflicts.filter((c: any) => JSON.stringify(c).includes(`action_kinds[${kind}].procedure`));
    assert.equal(said.length, 1, kind);
    assert.ok(!differ.view.procedure_guides.some((g: any) => g.kind === kind));
  }
  const parted: any = against((b: any) => {
    b.procedure_guides[0].items.reverse();
  });
  assert.equal(guideOf(parted, "bylaw_complaint"), "withheld", "a guide disagreed on is not one nobody wrote");

  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[0].procedure = "followed";
      }),
      "value_invalid",
      "action_kinds[0].procedure",
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds.find((k: any) => k.kind === p.procedure_guides[0].kind).procedure = "none";
      }),
      "kind_invalid",
      "procedure_guides[0].kind",
    ),
    "a kind that follows no procedure has no guide",
  );

  const first: any = combine([FIRST]);
  const kindsBy = (state: string): string[] =>
    first.view.action_kinds.filter((k: any) => k.guide === state).map((k: any) => k.kind);
  assert.deepEqual(kindsBy("none"), ["media", "request_for_comment", "other", "thanks"]);
  assert.deepEqual(kindsBy("missing"), []);
});

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
test("A procedure guide may name a date to confirm it by, kept beside its giver's basis; every shipped guide that states a dated event names one", () => {
  const dated = (date: unknown) => (p: any) => {
    p.procedure_guides[0].confirm_by = date;
  };
  assert.equal(breakT(dated("2027-03-01")).ok, true);
  for (const bad of ["2027-02-30", "soon", null])
    assert.ok(hasError(breakT(dated(bad)), "value_invalid", "procedure_guides[0].confirm_by"), String(bad));

  // Two profiles that write one guide agree, whichever dates they name, and each keeps its own.
  const both: any = against(dated("2027-03-01"));
  assert.deepEqual(both.conflicts, []);
  assert.deepEqual(
    both.view.procedure_guides[0].bases.map((b: any) => b.confirm_by ?? null),
    [null, "2027-03-01"],
  );

  const guides: any[] = get(FIRST).procedure_guides;
  const statesYear = (g: any) => g.items.some((it: any) => /\b(?:19|20)\d{2}\b/.test(`${it.route} ${it.expect ?? ""}`));
  assert.deepEqual(
    guides.filter(statesYear).map((g: any) => [g.kind, g.confirm_by, rereadDue(g)]),
    [
      ["records_request", "2027-01-01", { due: "now" }],
      ["consent_decree_motion", "2027-03-22", { due: "on", date: "2027-03-22" }],
    ],
  );
});

test("A kind's templates: each attributed, with purpose (once per kind), name and sources; template_tier3 for each; one value per purpose", () => {
  const t: any = get(TEST);
  const hp: any = kindAt(t, "recognition_letter"),
    K = `action_kinds[${hp}]`;
  assert.deepEqual(
    t.action_kinds[hp].templates.map((x: any) => x.purpose),
    ["initial", "follow_up"],
  );
  for (const bad of ["Initial", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.action_kinds[hp].templates[0].purpose = bad;
        }),
        "value_invalid",
        `${K}.templates[0].purpose`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[hp].templates[1].purpose = "initial";
      }),
      "value_invalid",
      `${K}.templates[1].purpose`,
    ),
    "once per kind",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[hp].templates = [];
      }),
      "value_invalid",
      `${K}.templates`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[hp].template = p.action_kinds[hp].templates[0];
        delete p.action_kinds[hp].template.purpose;
      }),
      "value_invalid",
      `${K}.templates`,
    ),
    "template or templates, not both",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.action_kinds[hp].templates[1].approved_by;
      }),
      "template_unattributed",
      `${K}.templates[1].approved_by`,
    ),
    "the day of an approval names who gave it",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[hp].templates[1].id = p.action_kinds[hp].templates[0].id;
      }),
      "value_invalid",
      `${K}.templates[1].id`,
    ),
    "an id once in the profile",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[hp].tier = 3;
      }),
      "template_tier3",
      `${K}.templates[0]`,
    ),
    "for each template",
  );
  assert.ok(
    breakT((p: any) => {
      p.action_kinds[hp].tier = 3;
      for (const x of p.action_kinds[hp].templates) x.use = "brief";
    }).ok,
    "a brief may serve Tier 3",
  );

  assert.ok(
    breakT((p: any) => {
      p.action_kinds[hp].templates[0].name = "x".repeat(120);
    }).ok,
  );
  for (const bad of ["x".repeat(121), "two\nlines", "", undefined] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.action_kinds[hp].templates[0].name = bad;
          if (bad === undefined) delete p.action_kinds[hp].templates[0].name;
        }),
        "value_invalid",
        `${K}.templates[0].name`,
      ),
      JSON.stringify(bad),
    );
  for (const bad of [[], undefined, "P.E.B.L. § 11"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.action_kinds[hp].templates[0].sources = bad;
          if (bad === undefined) delete p.action_kinds[hp].templates[0].sources;
        }),
        bad === undefined ? "template_unattributed" : "value_invalid",
        `${K}.templates[0].sources`,
      ),
      JSON.stringify(bad),
    );
  for (const bad of [{ citation: "" }, { url: "x" }, "§ 11"] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.action_kinds[hp].templates[0].sources = [bad];
        }),
        "value_invalid",
        `${K}.templates[0].sources[0]`,
      ),
      JSON.stringify(bad),
    );

  const br: any = kindAt(t, "bylaw_complaint");
  assert.ok(
    breakT((p: any) => {
      p.action_kinds[br].template.name = "Complaint";
      p.action_kinds[br].template.sources = [{ citation: "P.E.B.L. § 9", basis: "TEST" }];
    }).ok,
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[br].template.purpose = "initial";
      }),
      "unknown_section",
      `action_kinds[${br}].template.purpose`,
    ),
  );
  const same: any = against(() => {});
  const vbr = same.view.action_kinds.find((k: any) => k.kind === "bylaw_complaint");
  assert.deepEqual(
    [vbr.templates.length, vbr.templates[0].purpose, vbr.templates[0].id],
    [1, "initial", vbr.template.id],
  );
  const vhp = same.view.action_kinds.find((k: any) => k.kind === "recognition_letter");
  assert.deepEqual(
    vhp.templates.map((x: any) => [x.purpose, x.name, x.bases.length]),
    [
      ["initial", "Letter of recognition", 2],
      ["follow_up", "Follow-up letter of recognition", 2],
    ],
  );

  const d: any = against((b: any) => {
    b.action_kinds[hp].templates[1].sources.pop();
  });
  assert.deepEqual(conflictsAt(d), ["action_kinds[recognition_letter].templates[follow_up]"]);
  assert.deepEqual(
    d.view.action_kinds.find((k: any) => k.kind === "recognition_letter").templates.map((x: any) => x.purpose),
    ["initial"],
  );

  const m: any = combine([
    TEST,
    other((b: any) => {
      b.action_kinds[br].templates = [
        { ...b.action_kinds[br].template, purpose: "initial", name: "N", sources: [{ citation: "C", basis: "TEST" }] },
      ];
      delete b.action_kinds[br].template;
    }),
  ]);
  assert.deepEqual(conflictsAt(m), ["action_kinds[bylaw_complaint].templates[initial]"]);
  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  const withheld = m.view.action_kinds.find((k: any) => k.kind === "bylaw_complaint");
  assert.deepEqual([withheld.template, withheld.templates], [undefined, []]);
});

test("A venue's facts: fact of venueFacts (delivery_point among them), value ≤ 500, amount in period units, cited, sourced; one value per kind and fact", () => {
  assert.deepEqual(venueFacts, [
    "how_to_submit",
    "anonymity",
    "publishes",
    "public_listing",
    "speaker_limit",
    "comment_cutoff",
    "page_limit",
    "interpreter_lead",
    "delivery_point",
  ]);
  assert.ok(Object.isFrozen(venueFacts));
  const t: any = get(TEST);
  const br: any = kindAt(t, "bylaw_complaint"),
    F = `action_kinds[${br}].venue.facts`;
  const facts = (p: any) => p.action_kinds[br].venue.facts;
  assert.ok(
    facts(t).some((f: any) => f.fact === "delivery_point"),
    "a delivery point, held on the venue, never as the addressee",
  );
  for (const fact of venueFacts)
    assert.ok(
      breakT((p: any) => {
        facts(p)[0].fact = fact;
        if (fact !== "speaker_limit") facts(p).splice(1, 2);
      }).ok,
      fact,
    );
  for (const bad of ["addressee", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          facts(p)[0].fact = bad;
        }),
        "value_invalid",
        `${F}[0].fact`,
      ),
      String(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        facts(p)[1].fact = facts(p)[0].fact;
      }),
      "value_invalid",
      `${F}[1].fact`,
    ),
    "once per venue",
  );
  assert.ok(
    breakT((p: any) => {
      facts(p)[0].value = "x".repeat(500);
    }).ok,
  );
  for (const bad of ["x".repeat(501), "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          facts(p)[0].value = bad;
        }),
        "value_invalid",
        `${F}[0].value`,
      ),
      String(bad).slice(0, 9),
    );
  for (const units of periodUnits)
    assert.ok(
      breakT((p: any) => {
        facts(p)[1].amount = { amount: 2, units };
      }).ok,
      units,
    );
  for (const bad of [{ amount: 2, units: "minutes" }, { amount: 0, units: "hours" }, { amount: 2 }, 2] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          facts(p)[1].amount = bad;
        }),
        "value_invalid",
        `${F}[1].amount`,
      ),
      JSON.stringify(bad),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        facts(p)[0].citation = "";
      }),
      "value_invalid",
      `${F}[0].citation`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete facts(p)[0].status;
      }),
      "basis_invalid",
      `${F}[0].status`,
    ),
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.action_kinds[br].venue.facts = {};
      }),
      "value_invalid",
      F,
    ),
  );
  assert.ok(
    hasError(
      breakF((p: any) => {
        p.action_kinds[0].venue.facts = [
          { fact: "anonymity", value: "v", citation: "c", status: "researched", basis: "UNMEASURED" },
        ];
      }),
      "basis_invalid",
      "action_kinds[0].venue.facts[0].basis",
    ),
  );

  const d: any = against((b: any) => {
    facts(b)[0].value = "five minutes";
  });
  assert.deepEqual(conflictsAt(d), ["action_kinds[bylaw_complaint].venue.facts[speaker_limit]"]);
  const v = d.view.action_kinds.find((k: any) => k.kind === "bylaw_complaint").venue;
  assert.deepEqual(
    v.facts.map((f: any) => f.fact),
    ["comment_cutoff", "delivery_point"],
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("No action fact names a state or assumes one state's law, and the package supplies no default for any of them", () => {
  const PLACE = /oakland|alameda|california|cal\.|marlow|ellery|u\.s\.c|federal|state/i;
  for (const list of [dutyHolders, legalFactTriggers, venueFacts, phrasingKinds, kindShapes, periodStarts] as any[])
    for (const w of list) assert.ok(!PLACE.test(w), w);

  const bare: any = get(TEST);
  bare.id = "test-bare";
  for (const s of ["legal_facts", "procedure_guides", "phrasings"] as any[]) delete bare[s];
  for (const d of bare.deadlines)
    for (const f of ["owed_by", "consequence", "defends", "starter"] as any[]) delete d[f];
  bare.deadlines = bare.deadlines.filter((d: any) => d.starts !== "third_party");
  for (const l of bare.records_laws) {
    delete l.stages;
    delete l.requesters;
  }
  for (const c of bare.counterparties) delete c.time_zone;
  for (const k of bare.action_kinds) {
    delete k.shape;
    delete k.templates;
    if (k.venue) {
      delete k.venue.facts;
      delete k.venue.time_zone;
    }
  }
  for (const o of bare.legal_organisations)
    if (o.defends) {
      delete o.defends;
      o.evaluates = ["commitment_claim"];
    }
  for (const e of bare.vocabulary.response_statuses) delete e.applies_to;
  assert.deepEqual(validate(bare), { ok: true, errors: [] });
  const v: any = combine([bare]).view;
  for (const s of ["legal_facts", "procedure_guides", "phrasings"] as any[]) assert.equal(v[s], undefined, s);
  for (const d of v.deadlines)
    for (const f of ["owed_by", "consequence", "defends", "starter"] as any[]) assert.ok(!(f in d), `${d.rule}.${f}`);
  for (const l of v.records_laws) assert.ok(!("stages" in l) && !("requesters" in l), l.name);
  for (const c of v.counterparties) assert.ok(!("time_zone" in c), c.role);
  for (const k of v.action_kinds) {
    assert.ok(!("shape" in k), k.kind);
    if (k.venue) assert.ok(!("facts" in k.venue) && !("time_zone" in k.venue), k.kind);
  }
  assert.ok(v.legal_organisations.every((o: any) => !("defends" in o)));
  assert.ok(v.vocabulary.response_statuses.every((e: any) => !("applies_to" in e)));

  const e: any = combine([]).view;
  for (const s of ["legal_facts", "procedure_guides", "phrasings", "deadlines", "records_laws"] as any[])
    assert.equal(e[s], undefined, s);
});

test("The test profile supplies every action fact, with values differing from the first profile's, every basis TEST", () => {
  const t: any = get(TEST),
    f = get(FIRST);
  assert.ok(
    t.counterparties.some((c: any) => c.time_zone) && t.action_kinds.some((k: any) => k.venue && k.venue.time_zone),
    "own zones",
  );
  assert.ok(
    t.deadlines.some((d: any) => d.owed_by === "group" && d.consequence),
    "owed by the group, with a consequence",
  );
  assert.ok(
    t.deadlines.some((d: any) => d.owed_by === "body"),
    "owed by a body",
  );
  assert.ok(
    t.deadlines.some((d: any) => d.starts === "third_party" && d.starter),
    "a third party's start",
  );
  assert.ok(
    t.records_laws.some(
      (l: any) => l.stages && !l.stages.some((s: any) => s.stage === "fee_waiver_request") && l.requesters,
    ),
    "stages omitting one",
  );
  assert.ok(
    t.vocabulary.response_statuses.some((e: any) => e.applies_to),
    "statuses for one kind",
  );
  assert.ok(
    t.legal_organisations.some((o: any) => o.defends === true),
    "a defending organisation",
  );
  assert.deepEqual(
    [...new Set(t.legal_facts.map((x: any) => x.trigger))].sort(),
    [...legalFactTriggers].sort(),
    "one legal fact per trigger",
  );
  assert.ok(
    t.procedure_guides.length && t.procedure_guides.some((g: any) => g.items.some((i: any) => i.after)),
    "guide items with after",
  );
  assert.ok(
    t.action_kinds.some((k: any) => k.templates && k.templates.length === 2),
    "a kind with two templates",
  );
  assert.ok(
    t.action_kinds.some(
      (k: any) => k.venue && k.venue.facts && k.venue.facts.some((x: any) => x.fact === "delivery_point"),
    ),
    "venue facts",
  );
  assert.deepEqual(
    [...new Set(t.phrasings.map((x: any) => x.kind))].sort(),
    [...phrasingKinds].sort(),
    "every phrasing kind",
  );
  assert.ok(
    t.action_kinds.some((k: any) => k.shape === "recognition"),
    "a recognition kind",
  );
  assert.ok(
    t.deadlines.some((d: any) => d.defends === true),
    "a deadline met in the team's own defense",
  );

  const keys = (p: any, s: any, k: any) => new Set((p[s] || []).map((x: any) => x[k]));
  for (const [s, k] of [
    ["legal_facts", "key"],
    ["procedure_guides", "kind"],
    ["phrasings", "phrase"],
  ] as any[])
    for (const v of keys(t, s, k)) assert.ok(!keys(f, s, k).has(v), `${s} ${v}`);
  for (const r of t.deadlines.filter((d: any) => d.owed_by))
    assert.ok(!f.deadlines.some((d: any) => d.rule === r.rule), r.rule);
  const zones = (p: any) =>
    [
      ...p.counterparties.map((c: any) => c.time_zone && c.time_zone.value),
      ...p.action_kinds.map((k: any) => k.venue && k.venue.time_zone && k.venue.time_zone.value),
    ].filter(Boolean);
  for (const z of zones(t)) assert.ok(!zones(f).includes(z) && z !== f.time_zone.value, z);

  walkFacts(t, (fact: any, path: any) => assert.equal(fact.basis, "TEST", path));
  const factPaths =
    /time_zone$|requesters$|templates\[\d+\]$|venue\.facts\[\d+\]$|^legal_facts|^procedure_guides|^phrasings/;
  let n = 0;
  walkFacts(get(TEST), (fact: any, path: any) => {
    if (!factPaths.test(path) || path === "time_zone") return;
    n++;
    const r = breakT((p: any) => {
      delete walkFacts.at(p, path).basis;
    });
    assert.ok(
      hasError(r, /templates\[\d+\]$/.test(path) ? "template_unattributed" : "basis_missing", `${path}.basis`),
      path,
    );
  });
  assert.ok(n >= 16, `${n} action facts`);
  const both: any = combine([FIRST, TEST]);
  assert.ok(both.ok);
  assert.ok(
    !both.conflicts.some((c: any) =>
      /legal_facts|procedure_guides|phrasings|facts\[|time_zone\]|records_laws|owed_by|consequence|starter|defends|shape/.test(
        c.at,
      ),
    ),
    JSON.stringify(both.conflicts.map((c: any) => c.at)),
  );
  assert.deepEqual(
    both.conflicts.map((c: any) => c.at).filter((at: string) => /templates/.test(at)),
    ["action_kinds[records_request].templates[initial]"],
    "each holds its own letter for one purpose",
  );
});

/** A guide's words, each route with what to expect of it. */
const textsOf = (guide: any): string => guide.items.map((it: any) => `${it.route}: ${it.expect ?? ""}`).join("\n");

/** The kinds whose guides rest on the texts quoted in `fixtures/guides-law.ts`, not on what the profile cites
 *  elsewhere. */
const QUOTED = [
  "controller_referral",
  "litigation_support",
  "party_participation",
  "assessment_challenge",
  "taxpayer_action",
  "consent_decree_motion",
  "constitutional_claim",
];

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
test("The first profile's procedure guides: every route rests on a law the profile cites, and its days are the profile's own", () => {
  const f: any = get(FIRST);
  const guide = (kind: string) => f.procedure_guides.find((g: any) => g.kind === kind);
  assert.deepEqual(
    f.procedure_guides.map((g: any) => g.kind),
    [
      "records_request",
      "federal_records_request",
      "grand_jury",
      "public_comment",
      "records_petition",
      "brown_act_demand",
      ...QUOTED,
    ],
  );
  const { procedure_guides: every, ...rest } = f;
  const guides = every.filter((g: any) => !QUOTED.includes(g.kind));
  const cited = new Set<string>();
  const collect = (v: any): void => {
    if (v === null || typeof v !== "object") return;
    if (typeof v.citation === "string") for (const c of [v.citation, ...v.citation.split("; ")]) cited.add(c);
    Object.values(v).forEach(collect);
  };
  collect(rest);
  // What the profile cites nowhere else is read in the source its deadlines were read from.
  for (const [citation, source, text] of [
    ["Cal. Gov. Code § 54960.1(c)(4)", "gov_54960_1", "(4) Within 15 days of receipt of the written notice"],
    ["Oakland Mun. Code § 2.20.270(C)", "omc_2_20", "(C) Mediation"],
  ] as const) {
    assert.ok(SOURCES[source].quote.includes(text), citation);
    cited.add(citation);
  }
  for (const g of guides) {
    assert.deepEqual([g.status, g.basis], ["researched", g.kind === "federal_records_request" ? FOIA_READ : M], g.kind);
    for (const it of g.items)
      for (const c of it.citation.split("; ")) assert.ok(cited.has(c), `${g.kind}: ${c} is cited in the profile`);
  }

  // Every period of a guided kind's deadlines, written as its guide must write it: its amount, unit and count of days.
  const WORDS: any = { 3: "three", 6: "six" };
  const period = (amount: number, units: string, count?: string): string[] =>
    (count === "business" ? [`working ${units}`, `business ${units}`] : [units]).flatMap((u) => [
      `${amount} ${u}`,
      `${WORDS[amount] ?? amount} ${u}`,
    ]);
  const PERIOD =
    /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:(?:working|business)\s+)?(?:hours|days|months)\b/g;
  // The deadline by its rule, and the citation of the route that states it.
  const STATED: any = {
    records_response: "§ 7922.535(a)",
    immediate_disclosure: "§ 2.20.230(A)",
    foia_response: "§ 552(a)(3)(A)",
    foia_appeal_response: "§ 552(a)(6)(A)(ii)",
    grand_jury_body_comment: "§ 933(c)",
    grand_jury_officer_comment: "§ 933(c)",
    grand_jury_further_analysis: "§ 933.05(b)(3)",
    agenda_posting_regular: "§ 54954.2(a)(1)",
    special_meeting_notice: "§ 54956(a)",
    omc_special_meeting_notice: "§ 2.20.070",
    omc_special_meeting_monday: "§ 2.20.070(C)",
    brown_act_demand: "§ 54960.1(c)(1)",
    brown_act_demand_agenda: "§ 54960.1(c)(1)",
    brown_act_cure: "§ 54960.1(c)(2)",
  };
  const deadlines = f.deadlines.filter((d: any) => guide(d.applies_to));
  assert.deepEqual(deadlines.map((d: any) => d.rule).sort(), Object.keys(STATED).sort());
  // Two periods are held in no deadline and are read in their source.
  const allowed = new Set<string>(["14 days", "15 days"]);
  assert.match(SOURCES.omc_2_20.quote, /any later than fourteen \(14\) days after the written determination/);
  assert.match(textsOf(guide("records_request")), /no event later than 14 days after the written determination/);
  assert.match(textsOf(guide("brown_act_demand")), /within 15 days of receiving the body's written decision/);
  for (const d of deadlines) {
    const texts = guide(d.applies_to)
      .items.filter((it: any) => it.citation.includes(STATED[d.rule]))
      .map((it: any) => `${it.route}: ${it.expect}`);
    const states = (ways: string[]): void => {
      assert.ok(
        texts.some((t: string) => ways.some((w) => new RegExp(`\\b${w}\\b`).test(t))),
        `${d.rule}: ${ways.join(" or ")}`,
      );
      for (const w of ways) allowed.add(w);
    };
    if (d.applies_on) {
      assert.deepEqual([d.applies_on, d.amount, d.units, d.count, d.due_at], [["mon"], 3, "days", "calendar", "12:00"]);
      states(["for a meeting on a Monday, by noon on the Friday before"]);
    } else if (d.units === "business_hours")
      states(
        period(d.amount, "hours").map((w) => `${w} before the meeting, not counting Saturdays, Sundays and holidays`),
      );
    else states(period(d.amount, d.units, d.count));
    if (d.extension)
      states(period(d.extension.days, "days", d.extension.count).map((w) => `extending that time by up to ${w}`));
    if (d.amended) {
      const [year, month, day] = d.amended.from.split("-").map(Number);
      assert.deepEqual([month, day], [1, 1]);
      states(
        period(d.amended.amount ?? d.amount, d.units, d.amended.count).map(
          (w) => `from 1 January ${year}, within ${w}`,
        ),
      );
      for (const w of period(d.amended.amount ?? d.amount, d.units, d.amended.count)) allowed.add(w);
      states(
        period(d.amended.extension.days, "days", d.amended.extension.count).map(
          (w) => `a notice extending that time by up to ${w}`,
        ),
      );
      for (const w of period(d.amended.extension.days, "days", d.amended.extension.count)) allowed.add(w);
    }
  }
  const answers = (whose: string): string =>
    guide("grand_jury").items.find((it: any) => it.citation.includes("§ 933(c)") && it.route.includes(whose)).expect;
  assert.match(answers("governing body"), /\b90 days\b/);
  assert.match(answers("elected county officer or agency head"), /\bwithin 60 days\b/);
  // No guide states a period that is none of these.
  for (const g of guides)
    for (const [stated] of textsOf(g).matchAll(PERIOD))
      assert.ok(
        [...allowed].some((w) => new RegExp(`(?:^|\\s)${stated}(?:\\s|$)`).test(w)),
        `${g.kind}: ${stated}`,
      );

  // An agency's silence opens the court, and `after` can hang a route only on a reply that came.
  for (const [kind, citation] of [
    ["records_request", "§§ 7923.000, 7923.100"],
    ["records_request", "§ 2.20.270(B)(1)"],
    ["federal_records_request", "§ 552(a)(6)(C)(i)"],
    ["brown_act_demand", "§ 54960.1(c)(4)"],
  ] as const) {
    const it = guide(kind).items.find((x: any) => x.citation.includes(citation));
    assert.equal(it.after, undefined, citation);
    assert.match(it.route, /no answer came|has not answered|never answers/, citation);
  }

  // A correspondence entry's outcomes, as an action's own vocabulary has them.
  const outcomes = ["granted", "denied", "partial", "reversed", "affirmed", "none_stated"];
  for (const g of guides) for (const it of g.items) for (const o of it.after ?? []) assert.ok(outcomes.includes(o), o);
});

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
test("The guides read on a dated day: every citation has its text as opened, and every period stated is in a text cited for it", () => {
  const f: any = get(FIRST);
  const guides = f.procedure_guides.filter((g: any) => QUOTED.includes(g.kind));
  assert.equal(guides.length, QUOTED.length);
  const PERIOD = /\b(\d+|two|six|seven|nine|one)[ -](days?|months?|years?|pages?)\b/g;
  const NUMBERS: any = { one: "1", two: "2", six: "6", seven: "7", nine: "9" };
  const periods = (text: string): string[] =>
    [...text.matchAll(PERIOD)].map(([, n, unit]: any) => `${NUMBERS[n] ?? n} ${unit.replace(/s$/, "")}`);
  const cited = new Set<string>();
  for (const g of guides) {
    assert.equal(g.status, "researched", g.kind);
    const read = g.basis.split("; ");
    for (const part of read) assert.match(part, /^2026-12-22 https:\/\//, g.kind);
    const addresses = new Set<string>();
    for (const it of g.items) {
      const texts = it.citation.split("; ").map((c: string) => {
        const source = GUIDES_LAW[c];
        assert.ok(source, `${g.kind}: ${c} has its text`);
        assert.match(source.sha256, /^[0-9a-f]{64}$/, c);
        cited.add(c);
        addresses.add(source.url);
        return source.quote;
      });
      const held = periods(texts.join(" "));
      for (const stated of periods(`${it.route}: ${it.expect ?? ""}`))
        assert.ok(held.includes(stated), `${g.kind}: ${stated} is in ${it.citation}`);
    }
    // The basis names the very addresses its texts were opened at, and no other.
    const opened = [...addresses].map((url) => url.replace(/#.*$/, ""));
    assert.deepEqual([...new Set(opened)].sort(), read.map((part: string) => part.slice(11)).sort(), g.kind);
  }
  assert.deepEqual([...cited].sort(), Object.keys(GUIDES_LAW).sort(), "no text is held that no guide cites");
});

/** Each time limit a quoted guide states, by its kind: the guide's words for it, then its source's, each with what the
 *  time runs from or to. */
const TIMES: Readonly<Record<string, readonly (readonly [stated: string, source: string])[]>> = {
  controller_referral: [
    ["within seven months after the fiscal year closes", "within seven months after the close of each fiscal year"],
    [
      "has not filed it within 10 months",
      "fails or refuses to make and file their report within 10 months after the end of the local agency's fiscal year",
    ],
    [
      "within nine months after the end of the period audited",
      "within nine months after the end of the period audited",
    ],
    ["gives it a reasonable time", "give the local agency a reasonable amount of time to submit the report"],
    ["by November 1 of each year", "on or before November 1 of each year"],
  ],
  litigation_support: [
    [
      "no earlier than 20 days after the subpoena was issued or 15 days after it was served",
      "no earlier than 20 days after the issuance, or 15 days after the service, of the deposition subpoena",
    ],
    [
      "before the time it sets for compliance or 14 days after it was served, whichever is earlier",
      "before the earlier of the time specified for compliance or 14 days after the subpoena is served",
    ],
    ["allows no reasonable time", "fails to allow a reasonable time to comply"],
    ["within 14 days after the last appellant's reply brief", "Within 14 days after the last appellant's reply brief"],
    [
      "where no respondent's brief is filed, within 34 days after it could have been",
      "within 34 days after the respondent's brief could have been filed",
    ],
    ["no later than 30 days after all the parties' briefs", "no later than 30 days after all briefs that the parties"],
    [
      "may answer within 30 days after the court rules on the last timely application",
      "The answer must be filed within 30 days after either the court rules on the last timely filed application",
    ],
  ],
  party_participation: [
    ["pleading by a party within 30 days after service", "Within 30 days after service of a complaint in intervention"],
    [
      "as early as practicable before the hearing and",
      "The motion is made as early as practicable in advance of the hearing",
    ],
    [
      "where there is a prehearing conference, before that conference",
      "If there is a prehearing conference, the motion shall be made in advance of the prehearing conference",
    ],
    [
      "an order as early as practicable before the hearing",
      "As early as practicable in advance of the hearing the presiding officer shall issue an order",
    ],
  ],
  assessment_challenge: [
    [
      "a public hearing at least 45 days after the notice was mailed; no assessment",
      "a public hearing upon the proposed assessment not less than 45 days after mailing the notice",
    ],
    [
      "a public hearing at least 45 days after the notice was mailed; no fee or charge",
      "public hearing upon the proposed fee or charge not less than 45 days after mailing the notice",
    ],
    ["at least 45 days to object", "Provides at least 45 days for a property owner to review the proposed fee"],
    [
      "an election at least 45 days after the public hearing",
      "The election shall be conducted not less than 45 days after the public hearing",
    ],
    [
      "within 120 days of its effective date or its final passage",
      "within 120 days of the effective date or of the date of the final passage",
    ],
    [
      "if the summons is not published and proof of it filed within 60 days of the complaint",
      "to file proof thereof in the action within 60 days from the filing of his complaint",
    ],
  ],
  taxpayer_action: [
    ["has paid one within one year before", "within one year before the commencement of the action, has paid"],
    ["or debts, within 60 days of it", "for 60 days thereafter, bring an action"],
    [
      "if the summons is not published and proof of it filed within 60 days of the complaint",
      "to file proof thereof in the action within 60 days from the filing of his complaint",
    ],
    ["may stay sealed for up to 60 days", "may remain under seal for up to 60 days"],
    [
      "within 15 days after the Attorney General receives the complaint",
      "Within 15 days after receiving a complaint alleging violations that exclusively involve political subdivision funds, the Attorney General shall forward copies",
    ],
    [
      "within 15 days after the Attorney General receives the complaint",
      "Within 15 days after receiving a complaint alleging violations that involve both state and political subdivision funds, the Attorney General shall forward copies",
    ],
    [
      "where no other money is, 45 days from the forwarding for that authority to decide",
      "Within 45 days after the Attorney General forwards the complaint and written disclosure pursuant to subparagraph (A), the prosecuting authority may elect",
    ],
  ],
  consent_decree_motion: [
    ["within a reasonable time", "must be made within a reasonable time"],
    ["one document of at most 25 pages", "In one filed document not exceeding 25 pages in length, a motion"],
    ["at least 35 days after it is filed", "not less than 35 days after filing of the motion"],
    [
      "an opposition, or a statement that there is none, within 14 days after the motion was filed",
      "The opposition must be filed and served not more than 14 days after the motion was filed",
    ],
    [
      "a reply is due within 7 days after the opposition was due",
      "The reply to an opposition must be filed and served not more than 7 days after the opposition was due",
    ],
  ],
  constitutional_claim: [
    [
      "within six months for death or an injury to a person, personal property or growing crops",
      "A claim relating to a cause of action for death or for injury to person or to personal property or growing crops shall be presented as provided in Article 2 (commencing with Section 915) not later than six months",
    ],
    [
      "within one year for any other",
      "A claim relating to any other cause of action shall be presented as provided in Article 2 (commencing with Section 915) not later than one year",
    ],
    ["action on the claim within 45 days", "within 45 days after the claim has been presented"],
    [
      "a claim that was due within six months",
      "required by Section 911.2 to be presented not later than six months after the accrual",
    ],
    [
      "within a reasonable time that is not over one year after the cause of action accrued",
      "within a reasonable time not to exceed one year after the accrual of the cause of action",
    ],
    ["does not count certain times of incapacity or dependency in that year", "In computing the one-year period"],
    ["leave, or its denial, within 45 days", "grant or deny the application within 45 days"],
    [
      "within six months after the application for leave was denied, or deemed denied",
      "within six months after the application to the board is denied or deemed to be denied",
    ],
    ["the application was made within a reasonable time", "under Section 911.4 was made within a reasonable time"],
    ["within 30 days after the order", "shall be filed with the court within 30 days thereafter"],
    [
      "within six months after the written notice of it was delivered or mailed",
      "not later than six months after the date such notice is personally delivered or deposited in the mail",
    ],
    [
      "within two years after the cause of action accrued where no such notice was given",
      "If written notice is not given in accordance with Section 913, within two years from the accrual",
    ],
    [
      "may intervene within 60 days after the notice is filed",
      "may intervene within 60 days after the notice is filed",
    ],
  ],
};

/** The time limits the texts cited hold that no guide states, each left out on purpose. */
const TIMES_LEFT_OUT = [
  // When the Controller owes the reports to the Legislature.
  "available upon request to the Legislature and its agents, on or before April 1 of each year",
  // The objection's 45 days, said again of the date the agency sets.
  "which shall be no less than 45 days after notice is provided",
  // What the two authorities owe each other or the court within the seal, whose length the guide states.
  "Before the expiration of the 60-day period or any extensions obtained under",
  "Before the expiration of the 45-day period or any extensions obtained under",
  "Within 60 days after receiving a complaint and written disclosure of material evidence and information alleging violations that involve both state and political subdivision funds",
  // How long the oversight and a term of office lasted, which are no time limits.
  "After 23 years",
  "When I took office 16 months ago",
  // The length of the other side's brief, and of a reply.
  "such brief or memorandum may not exceed 25 pages of text",
  "the reply brief or memorandum may not exceed 15 pages of text",
  // A claim that is amended.
  "within 45 days after the amended claim is presented",
  // Grounds of relief for a minor or for one who was incapacitated, of which the guide says that the law lists them.
  "within six months of the person turning 18 years of age",
  "within six months of the person no longer being physically or mentally incapacitated",
];

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
test("The guides read on a dated day: each time limit is its source's, running from the same event, and none in a text cited is left out unsaid", () => {
  const f: any = get(FIRST);
  const PERIOD = /\b(?:\d+|one|two|six|seven|nine)[ -](?:days?|months?|years?|pages?)\b/gi;
  const LIMIT = new RegExp(
    `${PERIOD.source}|\\bin advance of\\b|\\bon or before\\b|\\breasonable (?:amount of )?time\\b`,
    "gi",
  );
  const NUMBERS: any = { one: "1", two: "2", six: "6", seven: "7", nine: "9" };
  const periods = (text: string): string[] =>
    [...text.matchAll(PERIOD)].map(([found]) =>
      found
        .toLowerCase()
        .replace(/s$/, "")
        .replace(/^[a-z]+/, (n) => NUMBERS[n] ?? n)
        .replace("-", " "),
    );
  /** The matches in a text that lie inside none of the phrases. */
  const outside = (text: string, pattern: RegExp, phrases: readonly string[]): string[] => {
    const spans = phrases.flatMap((phrase) => {
      const at = [];
      for (let i = text.indexOf(phrase); i >= 0; i = text.indexOf(phrase, i + 1)) at.push([i, i + phrase.length]);
      return at;
    });
    return [...text.matchAll(pattern)]
      .filter(({ 0: found, index }) => !spans.some(([from, to]: any) => from <= index && index + found.length <= to))
      .map(({ 0: found, index }) => text.slice(Math.max(0, index - 40), index + found.length + 40));
  };
  assert.deepEqual(Object.keys(TIMES).sort(), [...QUOTED].sort());
  const left = new Set<string>();
  for (const [kind, times] of Object.entries(TIMES)) {
    const met = new Set<unknown>();
    for (const it of f.procedure_guides.find((g: any) => g.kind === kind).items) {
      const says = `${it.route}: ${it.expect ?? ""}`;
      const quotes: string[] = it.citation.split("; ").map((c: string) => GUIDES_LAW[c]?.quote ?? "");
      const here = times.filter(([stated, source]) => says.includes(stated) && quotes.some((q) => q.includes(source)));
      for (const pair of here) {
        met.add(pair);
        // A year's period may be said again as "that year", so only what the guide itself counts is compared.
        for (const stated of periods(pair[0])) assert.ok(periods(pair[1]).includes(stated), `${kind}: ${pair[0]}`);
      }
      assert.deepEqual(
        outside(
          says,
          PERIOD,
          here.map(([stated]) => stated),
        ),
        [],
        `${kind}: stated, and not its source's`,
      );
      for (const quote of quotes) {
        for (const phrase of TIMES_LEFT_OUT) if (quote.includes(phrase)) left.add(phrase);
        const known = [...here.map(([, source]) => source), ...TIMES_LEFT_OUT];
        assert.deepEqual(outside(quote, LIMIT, known), [], `${kind}: in ${it.citation}, and left out`);
      }
    }
    assert.deepEqual(
      times.filter((pair) => !met.has(pair)),
      [],
      `${kind}: no longer stated, or no longer its source's`,
    );
  }
  assert.deepEqual(
    TIMES_LEFT_OUT.filter((phrase) => !left.has(phrase)),
    [],
    "in no text cited",
  );
});

// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:0g18m6 — Procedure guide
test("The guides read on a dated day say what each way is open on, and say it where their source is silent", () => {
  const f: any = get(FIRST);
  const says = (kind: string, citation: string): string =>
    f.procedure_guides
      .find((g: any) => g.kind === kind)
      .items.filter((it: any) => it.citation.includes(citation))
      .map((it: any) => `${it.route}: ${it.expect ?? ""}`)
      .join("\n");
  const holds = (citation: string, source: RegExp, kind: string, stated: RegExp): void => {
    assert.match(String(GUIDES_LAW[citation]?.quote), source, citation);
    assert.match(says(kind, citation), stated, citation);
  };
  const HEARING = "Cal. Gov. Code § 11440.50(b)";
  holds(HEARING, /copies served on all parties/, "party_participation", /copies served on all parties/);
  const CPUC = "CPUC Rules of Practice and Procedure (May 2021), rule 1.4";
  for (const way of [
    /application.*, petition,? or complaint/,
    /protest or response to an application.* or petition/,
    /comments in response to an order instituting rulemaking/,
    /reasonably pertinent to the issues already presented/,
  ])
    holds(CPUC, way, "party_participation", way);
  const FALSE_CLAIMS = "Cal. Gov. Code § 12652(c)";
  holds(
    FALSE_CLAIMS,
    /if any state funds are involved.*if political subdivision funds are exclusively involved/,
    "taxpayer_action",
    /in the name of the state if any of its money is involved or of the local agency if only its own is/,
  );
  holds(
    FALSE_CLAIMS,
    /both it and the prosecuting authority decline to proceed/,
    "taxpayer_action",
    /the Attorney General, or that authority, proceeds with the action, or that none does/,
  );

  const referrals = f.procedure_guides
    .find((g: any) => g.kind === "controller_referral")
    .items.filter((it: any) => /^Refer\b/.test(it.route));
  assert.equal(referrals.length, 4);
  for (const { route, expect, citation } of referrals) {
    assert.match(expect, /does not say whether, or how, the Controller takes a referral from the public$/, route);
    for (const c of citation.split("; ")) assert.doesNotMatch(String(GUIDES_LAW[c]?.quote), /\bpublic\b.*\brefer/, c);
  }
  assert.match(
    says("assessment_challenge", "Cal. Const. art. XIII C, § 2(d)"),
    /do not say whether a special tax that citizens propose by initiative needs two-thirds/,
  );
});

// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
test("In a guide for a kind of the third tier no route tells the member to file", () => {
  const f: any = get(FIRST);
  for (const { kind } of f.action_kinds.filter((k: any) => k.tier === 3))
    for (const { route } of f.procedure_guides.find((g: any) => g.kind === kind).items)
      assert.doesNotMatch(route, /^(?:File|Petition|Move|Bring|Begin|Sue|Apply)\b/, `${kind}: ${route}`);
});

test("The first profile holds each sourced action fact, with its citation, or leaves it absent; never UNMEASURED", () => {
  const f: any = get(FIRST);
  assert.deepEqual(validate(f), { ok: true, errors: [] });

  for (const x of FACTS) {
    assert.ok(
      SOURCES[x.source] && /^https:\/\//.test(SOURCES[x.source].url) && /^[0-9a-f]{64}$/.test(SOURCES[x.source].sha256),
      x.source,
    );
    const e =
      x.at === "deadlines"
        ? f.deadlines.find((d: any) => d.rule === x.rule)
        : f.legal_facts.find((l: any) => l.key === x.key);
    assert.ok(e, x.rule || x.key);
    if (typeof x.citation === "string") assert.equal(e.citation, x.citation, x.rule || x.key);
    else assert.match(e.citation, x.citation, x.rule || x.key);
    assert.deepEqual([e.status, e.basis], ["researched", x.source === "usc_552" ? FOIA_READ : M], x.rule || x.key);
    for (const k of ["owed_by", "amount", "trigger"] as any[])
      if (k in x) assert.equal(e[k], x[k], `${x.rule || x.key} ${k}`);
    if ("defends" in x) assert.equal(e.defends, true, x.rule);
    if ("consequence" in x)
      assert.ok(e.consequence.citation === x.consequence && e.consequence.text.length > 20, x.rule);
    if ("starter" in x) assert.deepEqual([e.starts, e.starter.role], ["third_party", x.starter], x.rule);
    if ("threshold" in x) assert.equal(e.threshold.amount, x.threshold, x.key);
  }

  for (const d of f.deadlines) assert.ok(["body", "group"].includes(d.owed_by), d.rule);
  for (const r of [
    "claim_presentation_injury",
    "claim_presentation_other",
    "claim_suit_after_rejection",
    "anti_slapp_motion",
  ] as any[])
    assert.equal(f.deadlines.find((d: any) => d.rule === r).owed_by, "group", r);

  const kind = (k: any) => f.action_kinds.find((x: any) => x.kind === k);
  assert.deepEqual(
    [kind("brown_act_demand").tier, kind("party_participation").tier, kind("public_comment").tier],
    [2, 2, 1],
  );
  assert.match(kind("brown_act_demand").advisory, /54960\.1/);
  for (const k of ["brown_act_demand", "party_participation"] as any[])
    assert.match(kind(k).advisory, /legal review/i, k);
  assert.equal(kind("public_comment").basis, "entry gjhe2c");
  assert.ok(
    f.deadlines.filter((d: any) => d.applies_to === "brown_act_demand").length >= 3,
    "the demand and cure periods",
  );

  const rs = f.vocabulary.response_statuses;
  assert.equal(rs.length, 6);
  for (const e of rs) {
    assert.equal(e.applies_to, "grand_jury");
    assert.match(e.citation, /^Cal\. Penal Code § 933\.05\((a|b)\)\(\d\)$/);
    assert.equal(e.basis, M);
  }

  for (const trigger of [
    "recording",
    "paid_attendee",
    "serial_meeting",
    "pending_measure_or_candidate",
    "threat_letter",
  ] as any[])
    assert.ok(
      f.legal_facts.some((l: any) => l.trigger === trigger),
      trigger,
    );

  for (const l of f.records_laws) {
    assert.ok(l.stages && l.stages.length >= 3 && l.stages.every((s: any) => s.citation), l.name);

    assert.deepEqual(
      [l.requesters.status, l.requesters.basis],
      ["researched", l.level === "federal" ? FOIA_READ : M],
      l.name,
    );
  }
  const cpra = f.records_laws.find((l: any) => l.name === "California Public Records Act");
  assert.ok(
    !cpra.stages.some((s: any) => s.stage === "fee_waiver_request" || s.stage === "appeal"),
    "the CPRA has no fee waiver and no appeal",
  );
  assert.ok(
    f.records_laws
      .find((l: any) => l.name === "Freedom of Information Act")
      .stages.some((s: any) => s.stage === "fee_waiver_request"),
  );

  const fac = f.legal_organisations.find((o: any) => o.name === "First Amendment Coalition");
  assert.deepEqual(
    [fac.defends, fac.basis],
    [true, M],
    "its old ruling has no entry, so it rests on its reading, not yet re-read",
  );

  const y27 = f.holidays.filter((h: any) => h.year === 2027);
  assert.deepEqual(
    y27.map((h: any) => h.list),
    ["federal", "federal_observed", "city", "judicial"],
  );
  const days = y27[1].days.map((d: any) => d.date);
  for (const d of ["2027-06-18", "2027-07-05", "2027-12-24", "2027-12-31", "2027-10-11"] as any[])
    assert.ok(days.includes(d), d);
  assert.deepEqual(
    y27[2].days.map((d: any) => d.date.slice(5)),
    "01-01 01-18 02-15 03-31 05-31 06-19 07-04 07-05 09-06 09-09 11-11 11-25 11-26 12-25".split(" "),
    "the City's holidays of 2027, but the Fridays it keeps for a Saturday in sweeping its streets",
  );
  assert.match(y27[2].citation, /18 June.*24 December.*Saturday/, "whoever reads the list is told what it leaves out");
  const city26 = f.holidays.filter(
    (h: any) => h.year === 2026 && (h.list === "city" || h.offices?.includes("City Council")),
  );
  assert.equal(city26.length, 2);
  for (const h of city26) {
    assert.deepEqual(
      h.days.map((d: any) => d.date.slice(5)),
      "01-01 01-19 02-16 03-31 05-25 06-19 07-04 09-07 09-09 11-11 11-26 11-27 12-25".split(" "),
      "the City's holidays of 2026, as its staff are given them",
    );
    assert.match(h.citation, /3 July/);
  }
  assert.deepEqual(
    y27[3].days.map((d: any) => d.date.slice(5)),
    "01-01 01-18 02-12 02-15 04-09 05-31 06-18 07-05 09-06 09-24 11-11 11-25 11-26 12-24".split(" "),
    "the days the Judicial Council's schedule of 2027 gives, each on the day the courts keep it",
  );

  assert.ok(
    f.counterparties.every((c: any) => !("time_zone" in c)) &&
      f.action_kinds.every((k: any) => !k.venue || !("time_zone" in k.venue)),
  );

  assert.equal(f.phrasings, undefined);
  assert.ok(f.action_kinds.every((k: any) => !(k.venue && k.venue.facts)));

  const t45: any = [
    ...f.legal_facts,
    ...f.records_laws.map((l: any) => l.requesters),
    ...f.deadlines.filter((d: any) => d.basis.includes(M)),
    ...y27,
  ];
  for (const x of t45) assert.notEqual(x.basis, "UNMEASURED");

  for (const ex of EXAMPLES) {
    const d = f.deadlines.find((x: any) => x.rule === ex.rule);
    assert.ok(d && d.citation, ex.id);
    assert.ok(ex.kind === "P" || ex.derived === true, `${ex.id}: a derived row is labelled so`);
    assert.ok(ex.negative !== ex.expected, ex.id);
    assert.equal(d.closures, ex.needs.closures, ex.id);
    for (const y of ex.needs.years)
      assert.ok(
        f.holidays.some((h: any) => h.list === ex.needs.closures && h.year === y),
        `${ex.id} ${y}`,
      );
    if (ex.needs.weekend) assert.ok(f.weekend.days.length, ex.id);
    if (ex.needs.computation)
      assert.ok(
        f.computation.some((c: any) => c.key === ex.needs.computation) && d.computation === ex.needs.computation,
        ex.id,
      );
  }
});

test("Phrasings: locale (isLocale), kind of phrasingKinds, phrase of 2–100 characters on one line; a profile only adds; unioned", () => {
  assert.deepEqual(phrasingKinds, ["assertion", "position", "own_benefit_ask"]);
  assert.ok(Object.isFrozen(phrasingKinds) && sections.includes("phrasings"));
  const P = "phrasings[0]";
  for (const locale of ["en", "es-MX", "zh-Hant-TW"] as any[])
    assert.ok(
      breakT((p: any) => {
        p.phrasings[0].locale = locale;
      }).ok,
      locale,
    );
  for (const bad of ["en GB", "e", "en,fr", "", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.phrasings[0].locale = bad;
        }),
        "locale_invalid",
        `${P}.locale`,
      ),
      String(bad),
    );
  for (const kind of phrasingKinds)
    assert.ok(
      breakT((p: any) => {
        p.phrasings[0].kind = kind;
      }).ok,
      kind,
    );
  for (const bad of ["breach", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.phrasings[0].kind = bad;
        }),
        "kind_invalid",
        `${P}.kind`,
      ),
      String(bad),
    );
  for (const good of ["ab", "x".repeat(100)] as any[])
    assert.ok(
      breakT((p: any) => {
        p.phrasings[0].phrase = good;
      }).ok,
      good.length,
    );
  for (const bad of ["a", " a", "x".repeat(101), "two\nlines", 3] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.phrasings[0].phrase = bad;
        }),
        "value_invalid",
        `${P}.phrase`,
      ),
      JSON.stringify(bad).slice(0, 12),
    );
  assert.ok(
    hasError(
      breakT((p: any) => {
        p.phrasings[0].removes = true;
      }),
      "unknown_section",
      `${P}.removes`,
    ),
    "a profile only adds: no field removes or overrides",
  );
  assert.ok(
    hasError(
      breakT((p: any) => {
        delete p.phrasings[0].basis;
      }),
      "basis_missing",
      `${P}.basis`,
    ),
  );

  const u: any = combine([
    TEST,
    other((b: any) => {
      b.phrasings.push({ locale: "fr", kind: "position", phrase: "la ville devrait", basis: "TEST" });
    }),
  ]);
  assert.deepEqual(
    u.conflicts.filter((c: any) => c.at.startsWith("phrasings")),
    [],
  );
  assert.deepEqual(
    u.view.phrasings.map((x: any) => [x.phrase, x.bases.length]),
    [...get(TEST).phrasings.map((x: any) => [x.phrase, 2]), ["la ville devrait", 1]],
  );
  assert.equal(combine([FIRST]).view.phrasings, undefined, "the first profile holds none");
});

test("The fields later modules read: a kind's shape, a deadline's defends, a guide item's after, a template's name and sources, delivery_point", () => {
  assert.deepEqual(kindShapes, ["recognition"]);
  assert.ok(Object.isFrozen(kindShapes) && venueFacts.includes("delivery_point"));
  const t: any = get(TEST);
  const rl: any = kindAt(t, "recognition_letter");
  assert.ok(
    breakT((p: any) => {
      p.action_kinds[0].shape = "recognition";
    }).ok,
  );
  for (const bad of ["thanks", "", null] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.action_kinds[rl].shape = bad;
        }),
        "kind_invalid",
        `action_kinds[${rl}].shape`,
      ),
      String(bad),
    );

  const s: any = against((b: any) => {
    delete b.action_kinds[rl].shape;
  });
  assert.deepEqual(
    s.conflicts.filter((c: any) => /shape/.test(c.at)),
    [],
  );
  assert.equal(s.view.action_kinds.find((k: any) => k.kind === "recognition_letter").shape, "recognition");

  const df: any = ruleAt(t, "defence_filing");
  assert.equal(t.deadlines[df].defends, true);
  for (const bad of [false, "yes", 1] as any[])
    assert.ok(
      hasError(
        breakT((p: any) => {
          p.deadlines[df].defends = bad;
        }),
        "value_invalid",
        `deadlines[${df}].defends`,
      ),
      String(bad),
    );
  assert.equal(combine([TEST]).view.deadlines.find((d: any) => d.rule === "defence_filing").defends, true);
  const dd: any = against((b: any) => {
    delete b.deadlines[df].defends;
  });
  assert.deepEqual(conflictsAt(dd), [], "a profile that is silent does not disagree");

  const v: any = combine([TEST]).view;
  assert.ok(
    v.action_kinds
      .find((k: any) => k.kind === "recognition_letter")
      .templates.every((x: any) => x.name && x.sources.length),
  );
  assert.deepEqual(v.procedure_guides[0].items[1].after, ["denied", "none_stated"]);
  assert.ok(
    v.action_kinds
      .find((k: any) => k.kind === "bylaw_complaint")
      .venue.facts.some((x: any) => x.fact === "delivery_point"),
  );
});
