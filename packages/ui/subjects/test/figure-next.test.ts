// What a member who isn't sure of a figure can do next: each step leads to where it is done, by the figure's document and
// by the project of its trail. Drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactSource, MoneyFact } from "@civicsmith/substrate-money";
import { type Reading, together } from "@civicsmith/ui-shell";
import { moneyTrail } from "../src/money.ts";
import { nextSteps } from "../src/money-figures.ts";
import type { MoneyView, SetRead } from "../src/money-page.ts";
import type { Names } from "../src/parts.ts";
import { shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as MoneyFact["at"];
const BY = "ann" as MoneyFact["by"];
const NAMES: Names = { entity: () => null, document: () => "unseen", event: () => "unseen" };
const PASSAGE = {
  passage: { document: "INFO-1", extent: { kind: "document", ref: "document" } },
} as Extract<FactSource, { readonly passage: unknown }>;
const figure = (id: string, more: Partial<MoneyFact> = {}): MoneyFact => ({
  ...{ id: id as MoneyFact["id"], kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
  figure: { asRead: "£36,000.00", value: "36000.00", sign: "+", precision: "exact", currency: "GBP" },
  period: { period: { value: "2026-09-04", precision: "day", zone: "Europe/London" }, fiscal: null },
  ...{ standing: { standing: "undetermined", why: "not_read" }, standingRemoved: [], debtPart: null },
  ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, concerns: [] },
  ...{ source: PASSAGE, method: "typed", attestations: [], inquiry: null },
  grade: { reading: { scale: "capture", letter: "B" }, parties: null },
  ...{ by: BY, at: AT, withdrawn: null },
  ...more,
});
const trail = (facts: readonly MoneyFact[], project: string | null = null): Reading<SetRead> => {
  const acts = facts.map(({ id }) => ({ fact: id, act: "include" as const, reason: "The same pier.", by: BY, at: AT }));
  return {
    is: "read",
    value: {
      given: {
        ...{ id: "MSR-1" as SetRead["given"]["id"], purpose: "trail", label: "Pier 7", concerns: null },
        ...{ focus: project as SetRead["given"]["focus"], by: BY, at: AT, reason: null },
        ...{ included: acts, acts, removed: [], proposed: [] },
      },
      more: Object.fromEntries(
        facts.map((fact) => [
          fact.id,
          {
            is: "read",
            value: {
              given: {
                ...{
                  fact,
                  adjustments: [],
                  standings: [],
                  ties: [],
                  removed: [],
                  mayBeOne: { facts: [], more: false },
                },
                states: { states: [], others: [], said: [], removed: [] },
              },
              names: NAMES,
            },
          },
        ]),
      ),
    },
  };
};

// canon:ctghwy — Money trail
test("a figure read from a passage, and no other, opens on its next steps", () => {
  const withdrawn = figure("MNY-2", { withdrawn: { by: BY, at: AT, reason: "Misread." } });
  const derived = figure("MNY-3", { source: { fact: "MNY-1" as MoneyFact["id"] } });
  const steps = (...facts: readonly MoneyFact[]): number =>
    shown(moneyTrail, "MSR-1", { set: trail(facts) }).says("screen.money.sure");
  assert.deepEqual([steps(figure("MNY-1")), steps(withdrawn), steps(derived)], [1, 0, 0]);
});

// canon:ctghwy — Money trail
test("the next steps lead to the figure's document and to the trail's project, and without one to each page itself", () => {
  const ledTo = (project: string | null) => {
    const { text, says } = shown(
      { memory: moneyTrail.memory, draw: (view: MoneyView) => together(nextSteps(view, figure("MNY-1"))) },
      "MSR-1",
      { set: trail([], project) },
    );
    return {
      to: [...text.matchAll(/"href":"([^"]*)"/g)].map(([, address]) => address),
      named: [says("screen.money.in-question"), says("screen.projects.title")],
    };
  };
  assert.deepEqual(ledTo("PROJ-1"), {
    to: ["/app/add/PROJ-1", "/app/request-records/PROJ-1", "/app/document/INFO-1/PROJ-1", "/app/project/PROJ-1"],
    named: [1, 0],
  });
  assert.deepEqual(ledTo(null), {
    to: ["/app/add", "/app/request-records", "/app/document/INFO-1", "/app/projects"],
    named: [0, 1],
  });
});
