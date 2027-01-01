// An amount read from another figure, that one not being in the words cited for it, as a side of a conflict: the side says
// so, and never that this amount wasn't found; and a case whose finding cites those words is told of the amount.
import assert from "node:assert/strict";
import { registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { id, TIPS, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a side on an amount says that the figure beneath it wasn't found, and a case citing those words is told of the amount":
    async (state, env) => {
      const has: Readonly<Record<string, boolean>> = { "12040": false, "1204": true };
      // Before the world runs: once anything was asked of money, it takes no reader.
      const first = ({ money }: C.ContradictionStart) =>
        void value(
          registerFigureReader(money, async (_ctx, _passage, { figure }) => ({
            amount: "value" in figure ? (has[figure.value] ?? null) : null,
            period: null,
          })),
        );
      const w = await world(state, env, { first });
      const office = await w.entity("office", "HARBOR-7");
      const paid = (document: string, figure: string, more: object = {}) =>
        w.paid(document, figure, office, office, more);
      const misread = await w.read("The harbor fair: $1,402, as budgeted.\n");
      const wrong = await paid(misread, "$12,040");
      const onWrong = await paid(misread, "$1,402", { source: { fact: wrong } });
      const report = await w.read("The harbor fair cost $1,204.\n");
      const right = await paid(report, "$1,204");
      const onRight = await paid(report, "$1,300", { source: { fact: right } });
      const sides = [wrong, onWrong, right, onRight].map((amount) => ({ amount }));
      const shown = await C.sidesShown(w.acting, await w.as("ann"), sides as never);
      assert.deepEqual(
        shown.map((side) => side && [side.words, side.notInText ?? null, side.beneathNotInText ?? null]),
        [
          ["$12,040", true, null],
          ["$1,402", null, true],
          ["$1,204", null, null],
          ["$1,300", null, null],
        ],
      );

      await w.conclude(await w.takeUp(await w.flag({ amount: onWrong }, { amount: right })), {
        kind: "irreconcilable",
      });
      const top = await w.open("Did the fair overspend?");
      await w.cite(top, { document: misread, place: null });
      await w.version(top, "final", "The fair overspent.");
      await w.move(top, "final", "accepted");
      const finding = { project: TIPS, question: id(top), version: "final" };
      const { items } = value(await C.conflictsToDisclose(w.contradictions, await w.as("bo"), finding, null));
      assert.deepEqual(
        items.map(({ held: { side } }) => [side.side, side.words, side.beneathNotInText]),
        [[{ amount: onWrong }, "$1,402", true]],
      );
    },
});
