// What a contract's side says of each state that it waits for a choice among: whether the words cited have it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractMoneyReader } from "../../contract.ts";
import { document, entity, fact, said, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  "of the amounts that a contract's side waits between, each says whether the words cited have it, or have the one it was read from":
    async (s) => {
      const w = await world(s, {
        figureReader: async (_ctx, _passage, { figure }) => ({ amount: figure.asRead !== "$90,000", period: true }),
      });
      const concerns = [await entity(w, "contract", "Paving contract")];
      const unfound = await fact(w, document(w), { concerns, figure: "$90,000" });
      const found = await fact(w, document(w), { concerns, figure: "$9,000" });
      const above = await fact(w, "", { concerns, figure: "$95,000", source: { fact: unfound } });
      await said(w, true, [unfound, found, above]);

      const { paid } = value(contractMoneyReader(w.sums).money(w.ctx.ann, concerns[0] as never, null));
      const [waits] = "waitsOn" in paid ? paid.waitsOn : [];
      assert.ok(waits !== undefined && "states" in waits);
      const [lacks, has] = [
        { amount: false, period: true },
        { amount: true, period: true },
      ];
      assert.deepEqual(Object.fromEntries(waits.states.map((one) => [one.fact, [one.inText, one.beneath]])), {
        [unfound]: [lacks, undefined],
        [found]: [has, undefined],
        [above]: [undefined, lacks],
      });
    },
});
