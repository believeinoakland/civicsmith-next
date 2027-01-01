// What a rendering of money says of a figure read from another one: whether that one was found in the words cited for it,
// beside what it says of a figure that cites words itself.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { takeRendering } from "../../contract.ts";
import { document, entity, fullWorld, payment, side } from "./full.ts";
import { Holder, testClock, wrote } from "./support.ts";

// A body is read as whoever takes the rendering reads it: by its fields, whatever they hold.
type Body = any;

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  "a figure read from another says whether that one was found in its words, and one that cites words says it of itself":
    async (state, env) => {
      const w = await fullWorld(state, env, testClock(), async (_ctx, _passage, { figure }) => ({
        amount: "value" in figure ? figure.value !== "12040" : null,
        period: null,
      }));
      const [board, vendor] = [
        await entity(w, "institution", "Harbor Board"),
        await entity(w, "institution", "Dredge Works"),
      ];
      const doc = document(w);
      const paid = (figure: string, more: object = {}) =>
        payment(w, doc, side(board), side(vendor), { figure, ...more });
      const wrong = await paid("$12,040");
      const onWrong = await paid("$1,402", { source: { fact: wrong } });
      const right = await paid("$1,204");
      const onRight = await paid("$1,300", { source: { fact: right } });
      const facts = [wrong, onWrong, right, onRight];
      const { export: id } = await Holder.begin(w);
      const rendered = async (format: string): Promise<Body> =>
        JSON.parse((await wrote(w, takeRendering, { export: id, format, after: null })).body);

      const { entities } = await rendered("ftm_money");
      const items = facts.map((fact) => entities.find((one: Body) => one.id === fact)?.civicsmith);
      const found = (amount: string) => ({ amount, period: "undetermined" });
      assert.deepEqual(
        items.map((one) => [one?.inText, one?.beneath]),
        [
          [found("no"), undefined],
          [undefined, found("no")],
          [found("yes"), undefined],
          [undefined, found("yes")],
        ],
      );

      const [table] = (await rendered("fiscal_data_package")).resources;
      const rows = facts.map((fact) => table.data.find((one: Body) => one.id === fact));
      assert.deepEqual(
        rows.map((one) => [one?.amount_in_text, one?.beneath_amount_in_text, one?.beneath_period_in_text]),
        [
          ["no", undefined, undefined],
          [undefined, "no", "undetermined"],
          ["yes", undefined, undefined],
          [undefined, "yes", "undetermined"],
        ],
      );
    },
});
