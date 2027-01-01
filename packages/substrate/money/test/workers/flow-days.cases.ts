// On which days a figure of money is a step between those it names: on its own, from then on, and never before.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { followFlow } from "../../contract.ts";
import { heldAt } from "../../src/period.ts";
import { day, document, entity, fact, looked, party, pkg, value, world, ZONE } from "./support.ts";

const MONEY = pkg("substrate-money");

export const Cases = casesObject({
  // canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
  // canon:8ghvb1 — Undetermined is a first-class answer
  "asked at a moment with milliseconds, a flow is there on its day, undetermined after it, and not there before; one of no known year is there and undetermined":
    async (s) => {
      const w = await world(s, { profile: ({ fiscal_year: _years, ...town }) => town });
      const doc = document(w);
      const city = await entity(w, "body", "Town of Harbor");
      const vendor = await entity(w, "institution", "Acme Paving");
      const between = { payer: party(city), payee: party(vendor) };
      const promised = { kind: "expenditure", phase: "actual", stage: "encumbered", period: day("2026-09-01") };
      const price = await fact(w, doc, { ...between, ...promised });
      const paid = await fact(w, doc, { ...between, period: day("2026-09-04") });
      const later = await fact(w, doc, { ...between, period: day("2026-11-27") });
      const label = { period: null, fiscal: { label: "FY2026", body: null } };
      const untold = await fact(w, doc, { ...between, period: label });
      const flows = (at: string | null) =>
        value(
          neighbours(w.reader, w.ctx.ann, MONEY, {
            node: vendor as Id<string>,
            kinds: null,
            at: at as Instant | null,
            after: null,
            limit: 100,
          }),
        ).items.map((one) => [one.id, one.valid.valid.from, one.valid.valid.to, one.undeterminedAt]);
      // They are answered by their ids, which stand in no order of the days.
      const byId = <T extends readonly unknown[]>(rows: readonly T[]) =>
        [...rows].sort(([a], [b]) => (String(a) < String(b) ? -1 : 1));
      assert.deepEqual(
        flows("2026-09-04T19:00:00.000Z"),
        byId([
          [price, "2026-09-01", null, true],
          [paid, "2026-09-04", "2026-09-04", false],
          [untold, null, null, true],
        ]),
      );
      assert.deepEqual(flows("2026-08-31T19:00:00.250Z"), [[untold, null, null, true]]);
      assert.deepEqual(
        flows(null).map(([id, , , undetermined]) => [id, undetermined]),
        byId([price, paid, later, untold].map((id) => [id, false])),
      );
      const ask = { from: city, to: vendor, at: "2026-12-31T19:00:00.000Z", depth: null };
      const walked = await looked(w, followFlow, ask);
      assert.equal(walked.reached, true);
      assert.ok(walked.paths.every(({ hops }) => hops.every((hop) => hop.undetermined)));
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a period that can't be read states no bound and is undetermined at any moment, never outside it": async () => {
    const at = "2026-08-01T19:00:00.000Z" as Instant;
    const none = { valid: { from: null, to: null } };
    const unread = { value: "2026-13-45", precision: "day", zone: ZONE } as const;
    assert.deepEqual(heldAt(unread, at), { valid: none, undetermined: true });
    assert.deepEqual(heldAt(unread, null), { valid: none, undetermined: false });
    const value = "2025-07-01/2026-06-30";
    const year = { value, precision: "edtf", zone: ZONE } as const;
    assert.deepEqual(heldAt(year, at), {
      valid: { valid: { from: value, to: null, precision: "edtf", zone: ZONE } },
      undetermined: true,
    });
    assert.equal(heldAt(year, "2025-06-01T19:00:00.000Z" as Instant), null);
  },
});
