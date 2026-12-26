// Whose body an action speaks to: the laws a records request may name, its venue and the days of its deadlines go by it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, validate } from "./support.ts";

const FIRST: any = "oakland-alameda";
const viewed = (): any => combine([FIRST]).view;
const FOIA = "Freedom of Information Act";
const CPRA = "California Public Records Act";
const SUNSHINE = "Oakland Sunshine Ordinance";

/** What the view has for a records request to a body of a level: of each kind, its laws that bind the body, its venue
 *  there and its deadlines, each with its days, their count, its extension, whose holidays are left out and by how many
 *  days its start may be late. */
function asked(level: string): any {
  const v = viewed();
  const binds = (name: string) => v.records_laws.find((l: any) => l.name === name).binds.levels.includes(level);
  const kinds = v.action_kinds.filter((k: any) => k.kind === "records_request" || k.shape === "records_request");
  return Object.fromEntries(
    kinds
      .filter((k: any) => k.laws.some(binds))
      .map((k: any) => [
        k.kind,
        {
          laws: k.laws.filter(binds),
          venue: k.venue.bodies.includes(level) ? (k.venue.name ?? "undetermined") : null,
          receipt: k.venue.bodies.includes(level) ? (k.venue.receipt?.rule ?? null) : null,
          deadlines: Object.fromEntries(
            v.deadlines
              .filter((d: any) => d.applies_to === k.kind && d.bodies.includes(level))
              .map((d: any) => [
                d.rule,
                [d.amount, d.count, d.extension?.days ?? null, d.closures, d.start_delay?.days ?? 0],
              ]),
          ),
        },
      ]),
  );
}

// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
test("A records request names the laws that bind the body asked, with that body's venue and days alone", () => {
  const state = {
    records_request: {
      laws: [CPRA],
      venue: null,
      receipt: null,
      deadlines: { records_response: [10, "calendar", 14, "judicial", 0] },
    },
  };
  assert.deepEqual(asked("state"), state);
  assert.deepEqual(asked("county"), state);
  assert.deepEqual(asked("city"), {
    records_request: {
      laws: [CPRA, SUNSHINE],
      venue: "the City's public records request portal (NextRequest)",
      receipt: "next_business_day",
      deadlines: {
        records_response: [10, "calendar", 14, "judicial", 0],
        immediate_disclosure: [3, "business", null, "city", 0],
      },
    },
  });
  assert.deepEqual(asked("federal"), {
    federal_records_request: {
      laws: [FOIA],
      venue: "undetermined",
      receipt: null,
      deadlines: {
        foia_response: [20, "business", 10, "federal", 10],
        foia_appeal_response: [20, "business", 10, "federal", 0],
      },
    },
  });
});

test("A law, a venue or a deadline that is for another body than its kind's laws bind is refused", () => {
  const faults = (change: (p: any, kind: any) => void) => {
    const p: any = get(FIRST);
    change(p, (name: string) => p.action_kinds.find((k: any) => k.kind === name));
    return (validate(p) as any).errors.map((e: any) => [e.path.replace(/\[\d+\]/g, ""), e.code]);
  };
  assert.deepEqual(
    faults((_, kind) => kind("records_request").laws.push(FOIA)),
    [["action_kinds.laws", "laws_apart"]],
  );
  assert.deepEqual(
    faults((_, kind) => {
      kind("federal_records_request").venue.bodies = ["city"];
    }),
    [["action_kinds.venue.bodies", "laws_apart"]],
  );
  assert.deepEqual(
    faults((p) => {
      p.deadlines.find((d: any) => d.rule === "foia_appeal_response").applies_to = "records_request";
    }),
    [["deadlines.bodies", "laws_apart"]],
  );
  const rule = (p: any, name: string) => p.deadlines.find((d: any) => d.rule === name);
  assert.deepEqual(
    faults((p) => {
      const appeal = rule(p, "foia_appeal_response");
      appeal.applies_to = "records_request";
      delete appeal.bodies;
    }),
    [["deadlines.bodies", "laws_apart"]],
    "nor may one of them say nothing of whose body it is for",
  );
  assert.deepEqual(
    faults((p, kind) => {
      delete p.records_laws.find((l: any) => l.name === FOIA).binds;
      kind("records_request").laws.push(FOIA);
    }),
    [
      ["action_kinds.laws", "laws_apart"],
      ["action_kinds.laws", "laws_apart"],
    ],
    "a law that doesn't say whom it binds is refused in each kind that names it",
  );
  assert.deepEqual(
    faults((p) => {
      rule(p, "immediate_disclosure").bodies = ["state", "city"];
    }),
    [["deadlines.bodies", "laws_apart"]],
    "the City's own window is the City's, though the State's law of the same kind binds the State",
  );
  // Whose practice stands beside a deadline: said where it is for more levels than one, and always of one of them.
  const practice = (bodies: string[] | undefined, name = "records_response") =>
    faults((p) => {
      rule(p, name).observed.bodies = bodies;
      if (bodies === undefined) delete rule(p, name).observed.bodies;
    });
  assert.deepEqual(practice(undefined), [["deadlines.observed.bodies", "value_invalid"]]);
  assert.deepEqual(practice(["federal"]), [["deadlines.observed.bodies", "value_invalid"]]);
  assert.deepEqual(practice(undefined, "foia_response"), []);
  // Whose own closed days move a last day: of a level the deadline is for, once each, and only a last day that rolls.
  const closing = (change: (d: any) => void) => faults((p) => change(rule(p, "records_response")));
  assert.deepEqual(
    closing((d) => {
      d.office_closures[0].bodies = ["federal"];
    }),
    [["deadlines.office_closures.bodies", "value_invalid"]],
  );
  assert.deepEqual(
    closing((d) => d.office_closures.push({ ...d.office_closures[0] })),
    [["deadlines.office_closures.bodies", "value_invalid"]],
  );
  assert.deepEqual(
    closing((d) => {
      d.office_closures[0].closures = "nowhere";
    }),
    [["deadlines.office_closures.closures", "closures_unknown"]],
  );
  assert.deepEqual(
    closing((d) => {
      delete d.roll;
    }),
    [["deadlines.office_closures", "value_invalid"]],
  );
  // Three laws, each two of which bind a body in common, and no body all three.
  const three = (levels: string[][]) =>
    faults((p) => {
      levels.forEach((bound, i) => {
        p.records_laws.push({
          ...p.records_laws[0],
          name: `Law ${i}`,
          binds: { ...p.records_laws[0].binds, levels: bound },
        });
        delete p.records_laws.at(-1).response;
      });
      p.action_kinds.push({
        kind: "asks_three",
        label: "three",
        laws: levels.map((_, i) => `Law ${i}`),
        basis: "UNMEASURED",
      });
    });
  assert.deepEqual(
    three([
      ["state", "city"],
      ["city", "county"],
      ["county", "state"],
    ]),
    [],
  );
  assert.deepEqual(three([["state", "city"], ["city", "county"], ["county"]]), [["action_kinds.laws", "laws_apart"]]);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("Where profiles read together give a kind laws that bind no body in common, its laws are withheld and each one's told", () => {
  const other: any = get("test-port-ellery" as any);
  other.records_laws[0].binds.levels = ["federal"];
  const asks = other.action_kinds.find((k: any) => k.kind === "records_request");
  asks.laws = [other.records_laws[0].name];
  asks.venue.bodies = ["federal"];
  const answer = other.deadlines.find((d: any) => d.applies_to === "records_request");
  answer.bodies = ["federal"];
  answer.observed.bodies = ["federal"];
  const read: any = combine([FIRST, other]);
  assert.equal(read.ok, true);
  assert.equal(read.view.action_kinds.find((k: any) => k.kind === "records_request").laws, undefined);
  assert.deepEqual(
    read.conflicts
      .filter((c: any) => c.at === "action_kinds[records_request].laws")
      .map((c: any) => c.values.map((v: any) => v.value)),
    [[[CPRA, SUNSHINE], asks.laws]],
  );
});

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
test("A federal request leaves out the holidays the law names, and the days staff have off for one on a weekend beside it", () => {
  const v = viewed();
  const days = (list: string) =>
    v.holidays.filter((h: any) => h.list === list).flatMap((h: any) => h.days.map((d: any) => d.date));
  for (const name of ["foia_response", "foia_appeal_response"]) {
    const d = v.deadlines.find((one: any) => one.rule === name);
    const law = days(d.closures);
    assert.deepEqual(
      days(d.observed.closures).filter((day: string) => !law.includes(day)),
      ["2026-07-03", "2027-06-18", "2027-07-05", "2027-12-24", "2027-12-31"],
    );
  }
});
