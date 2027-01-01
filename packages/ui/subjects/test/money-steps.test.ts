// A step of money in the picture of somebody's connections: how far the money had gone is told where it is drawn, so that
// what was only committed or planned is never told as paid. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactLabel } from "@civicsmith/substrate-money";
import { keysIn, type Reading, type View } from "@civicsmith/ui-shell";
import { connectionsOn } from "../src/person-graph.ts";
import type { Part } from "../src/person-page.ts";

const HOP = {
  ...{ owner: "@civicsmith/substrate-money", kind: "money_flow", id: "MNY-1", leaves: "ENT-1", reaches: "ENT-2" },
  ...{ forward: true, cites: [], undetermined: true, presented: { presented: "graded", grade: { letter: "C" } } },
};
/** The words that the picture says, with what the step's figure is called, as it is asked beside the picture. */
const keysOf = (labels: Reading<unknown>): readonly string[] => {
  const given = { paths: [{ hops: [HOP] }], atDepth: [], hubs: [], truncated: null, removed: [] };
  const names = { entity: () => ({ label: "Somebody", kind: "body" }), document: () => null, event: () => null };
  const view: View = connectionsOn({
    entity: { id: "ENT-1" },
    more: { graph: { is: "read", value: { given, names, beside: [labels] } } },
    view: { memory: { trail: [] }, remember: () => undefined, liking: { language: "en" } },
  } as unknown as Part);
  // A picture is drawn from what it is given, whose words are looked for in it as text.
  const text = JSON.stringify(view);
  return [...keysIn(view), ...[...text.matchAll(/"key":"([^"]+)"/g)].map(([, key = ""]) => key)];
};
const label = (phase: FactLabel["phase"], stage: FactLabel["stage"]): Reading<unknown> => ({
  is: "read",
  value: {
    labels: [
      {
        id: "MNY-1",
        label: {
          ...{ figure: "72,000", currency: "GBP", kind: "transfer", phase, stage, standing: "undetermined" },
          ...{ payer: { stated: false }, payee: { stated: false }, withdrawn: false },
          period: { period: { value: "2026-09-01", precision: "day", zone: "Europe/London" }, fiscal: null },
        } as unknown as FactLabel,
      },
    ],
  },
});

// canon:dpybr6 — Read just the figures you need, each with its stage and period
test("a step of money says that it was committed, planned or paid, and where that isn't read claims none of these", () => {
  const STAGES = ["money.encumbered", "money.adopted", "money.paid"];
  const told = (labels: Reading<unknown>) => STAGES.filter((key) => keysOf(labels).includes(key));
  assert.deepEqual(told(label("actual", "encumbered")), ["money.encumbered"]);
  assert.deepEqual(told(label("adopted", null)), ["money.adopted"]);
  assert.deepEqual(told(label("actual", "paid")), ["money.paid"]);
  const unread: Reading<unknown> = { is: "unreached" };
  assert.deepEqual(told(unread), []);
  assert.ok(keysOf(unread).includes("screen.person.graph-stage-unread"));
});
