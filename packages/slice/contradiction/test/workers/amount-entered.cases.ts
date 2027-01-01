// An amount that its passage was found not to have, as a side of a conflict: its words are what a member entered, and the
// side says so; of any other amount nothing is said.
import assert from "node:assert/strict";
import { registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a side on an amount that its passage doesn't have says so, and one that has it, or of which that can't be told, doesn't":
    async (state, env) => {
      const has: Readonly<Record<string, boolean | null>> = { "90000": false, "9000": true };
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
      const paper = async (text: string, figure: string) => ({
        amount: await w.paid(await w.read(text), figure, office, office),
      });
      const wrong = await paper("The harbor fair: 9000, as budgeted.\n", "$90,000");
      const right = await paper("The harbor fair cost 9000.\n", "$9,000");
      const untold = await paper("The harbor fair cost about that.\n", "$7,000");
      const shown = await C.sidesShown(w.acting, await w.as("ann"), [wrong, right, untold] as never);
      assert.deepEqual(
        shown.map((side) => side && [side.words, "notInText" in side && side.notInText]),
        [
          ["$90,000", true],
          ["$9,000", false],
          ["$7,000", false],
        ],
      );
      const one = await w.shown(await w.flag(wrong as never, right as never));
      const marked = [one.a, one.b].filter(({ notInText }) => notInText === true);
      assert.deepEqual(
        marked.map(({ words }) => words),
        ["$90,000"],
      );
    },
});
