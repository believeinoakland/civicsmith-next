// Two amounts for one payment, where the words cited for one of them, or for the figure it was read from, name another
// year: they stay a pair, and that doubt is told beside how many were formed.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { world } from "./support.ts";

export const Cases = casesObject({
  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "amounts of which one's year wasn't found, its own or the one beneath, stay a pair, told with that doubt": async (
    state,
    env,
  ) => {
    const w = await world(state, env, {
      figures: async (_ctx, _passage, { figure }) => ({
        amount: null,
        period: "value" in figure && figure.value === "1402" ? false : null,
      }),
    });
    const town = await w.entity("body", "Port Ellery");
    const paid = async (figure: string, firm: string, more: object = {}) =>
      w.paid(await w.read(`Paid ${figure} to ${firm} in 2024.\n`), figure, town, firm, more);
    const counted = async (firm: string) => {
      await w.settle();
      const { keys, pairs } = await w.done("ann", C.pairsToCompare, { keys: null, about: { entity: firm } });
      const report = keys.find((one) => one.key === "same_payment");
      return [report?.formed, report?.yearUnfound, report?.none, pairs.length];
    };

    const [own, beneath] = [await w.entity("source", "Firm A"), await w.entity("source", "Firm B")];
    await paid("$1,204", own);
    await paid("$1,306", own);
    assert.deepEqual(await counted(own), [1, undefined, "awaiting_test", 0]);
    await paid("$1,402", own);
    assert.deepEqual(await counted(own), [3, 2, "awaiting_test", 0]);

    // Of another kind than the two compared, the figure beneath is in no pair itself.
    const root = await paid("$1,402", beneath, { kind: "expenditure" });
    await paid("$1,300", beneath, { source: { fact: root } });
    await paid("$1,204", beneath);
    assert.deepEqual(await counted(beneath), [1, 1, "awaiting_test", 0]);
  },
});
