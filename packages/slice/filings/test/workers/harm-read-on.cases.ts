// A harm whose amount was read from another figure, of which the words cited for that one don't have the amount.
import assert from "node:assert/strict";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforePreparing } from "../../contract.ts";
import { opened, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a harm is given without its amount where that was read from a figure that wasn't found": async (state, env) => {
    const w = world(state, env);
    value(registerFigureReader(moneyOf(w), async () => ({ amount: false, period: true })));
    const { determination, norm, office } = await oneOfEach(w);
    const { document } = await bring(w, "The award was $900.");
    const on = { value: "2026-02-01", precision: "day", zone: "America/Halifax" };
    const fact = async (source: object) =>
      (
        await w.done("ann", recordFact, {
          ...{ figure: "$900", kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
          ...{ basis: "budgetary", period: { period: on, fiscal: null }, debtPart: null, concerns: [] },
          ...{ payer: { stated: false }, payee: { stated: false }, balanceClass: null, buys: null, inquiry: null },
          ...{ source, method: "typed" },
        } as never)
      ).fact;
    const first = await fact({ passage: { document, extent: paragraph(0) } });
    const from = { fact: await fact({ fact: first }) };
    await w.done("ann", recordConsequence, {
      determination,
      states: {
        ...{ norm, portion: null, period: { from: "2026-06-01", to: "2026-06-30" }, followsBy: null },
        affected: { is: "class", says: words("The ferrymen"), entity: null },
        measure: { in: "money", currency: "USD" },
        extent: { state: "computed", from },
      },
    });
    const rests = [{ on: { determination }, as: "rests_on" }] as never;
    const action = await opened(w, office, { rests, tier: "file_freely" });
    const { points } = await w.done("ann", beforePreparing, { action, purpose: { for: "action" } });
    assert.deepEqual(
      points.filter(({ point }) => point === "consequence").map(({ says }) => says),
      ["The ferrymen"],
    );
  },
});
