// An amount read from another whose passage doesn't have it is paired with none, as that one isn't.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { world } from "./support.ts";

export const Cases = casesObject({
  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount read from one that its passage doesn't have makes no pair with another": async (state, env) => {
    const w = await world(state, env, {
      figures: async (_ctx, _passage, { figure }) => ({
        amount: "value" in figure && figure.value === "12040" ? false : null,
        period: null,
      }),
    });
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Firm A")];
    await w.paid(await w.read("Paid $1,204 to Firm A.\n"), "$1,204", town, firm);
    const misread = await w.read("Paid $1,402 to Firm A.\n");
    const beneath = await w.paid(misread, "$12,040", town, firm);
    await w.paid(misread, "$1,402", town, firm, { source: { fact: beneath } });
    await w.settle();
    const { keys } = await w.done("ann", C.pairsToCompare, { keys: null, about: { entity: firm } });
    const report = keys.find((one) => one.key === "same_payment");
    assert.deepEqual([report?.formed, report?.none], [0, "nothing_to_join"]);
  },
});
