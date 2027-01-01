// Two amounts for one payment, where the words cited for one of them don't have it: no machine sets two sources against
// each other by a wrong key.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { PARA, world } from "./support.ts";

export const Cases = casesObject({
  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount that its passage doesn't have makes no pair, and one of which that can't be told does": async (
    state,
    env,
  ) => {
    const w = await world(state, env, {
      figures: async (_ctx, _passage, { figure }) => ({
        amount: "value" in figure && figure.value === "12040" ? false : null,
        period: null,
      }),
    });
    const town = await w.entity("body", "Port Ellery");
    const formed = async (name: string, figures: readonly string[]) => {
      const firm = await w.entity("source", name);
      for (const [place, figure] of figures.entries()) {
        const document = await w.read(`Paid ${figure} to ${name}.\n`);
        const passage = { document, extent: PARA(0) };
        const standing = place === 0 ? null : { standing: "final", words: "Paid", passage };
        await w.paid(document, figure, town, firm, { standing });
      }
      await w.settle();
      const { keys } = await w.done("ann", C.pairsToCompare, { keys: null, about: { entity: firm } });
      const report = keys.find((one) => one.key === "same_payment");
      return [report?.formed, report?.toldApart, report?.none];
    };
    assert.deepEqual(await formed("Firm A", ["$1,204", "$1,402"]), [1, 0, "awaiting_test"]);
    assert.deepEqual(await formed("Firm B", ["$1,204", "$12,040"]), [0, 0, "nothing_to_join"]);
  },
});
