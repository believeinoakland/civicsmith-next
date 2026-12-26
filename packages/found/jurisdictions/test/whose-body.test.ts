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
 *  there and its deadlines, each with its days, their count, its extension and whose holidays are left out. */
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
          receipt: k.venue.bodies.includes(level) ? (k.venue.receipt.rule ?? "undetermined") : null,
          deadlines: Object.fromEntries(
            v.deadlines
              .filter((d: any) => d.applies_to === k.kind && d.bodies.includes(level))
              .map((d: any) => [d.rule, [d.amount, d.count, d.extension?.days ?? null, d.closures]]),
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
      deadlines: { records_response: [10, "calendar", 14, "judicial"] },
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
        records_response: [10, "calendar", 14, "judicial"],
        immediate_disclosure: [3, "business", null, "city"],
      },
    },
  });
  assert.deepEqual(asked("federal"), {
    federal_records_request: {
      laws: [FOIA],
      venue: "undetermined",
      receipt: "undetermined",
      deadlines: {
        foia_response: [20, "business", 10, "federal"],
        foia_appeal_response: [20, "business", 10, "federal"],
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
});
