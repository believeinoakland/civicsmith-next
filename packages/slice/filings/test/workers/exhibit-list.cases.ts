// A letter with an exhibit that lists people by race: it stops the approval of whoever sees what tells so, and of nobody else.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { findingOf, mark } from "./cited.ts";
import { prepare, readAs, refusals, revise } from "./saying.ts";
import { column, columnsOf, opened, world } from "./world.ts";

const VOTE = "The lease was approved without a vote.";

export const Cases = casesObject({
  // canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a letter isn't approved with a list of people by race among its exhibits, is once nothing rests on that, and to one who doesn't see the table nothing is said, but to an owner who does":
    async (state, env) => {
      const w = world(state, env);
      const { asked: finding, document } = await findingOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const { text, exhibits } = await prepare(w, action, VOTE, { marks: [mark(VOTE, { cites: [{ finding }] })] });
      assert.deepEqual(
        exhibits.map(({ piece }) => piece.document),
        [document],
      );
      assert.deepEqual(await refusals(w, text), []);
      const before = await readAs(w, text, "bo");
      // What stands beneath the heading can't be read, so nobody may say that it lists nobody.
      columnsOf(w).of = ({ caller }, one) => (caller === "ann" && one === document ? [column("Race")] : []);
      const stopped = { code: "exhibit_lists_people", sentences: [], blanks: [], documents: [document] };
      assert.deepEqual(await refusals(w, text), [stopped]);
      assert.deepEqual([await refusals(w, text, "bo"), (await readAs(w, text, "bo")).withheld], [[], before.withheld]);
      // Ann owns the project; bo approved it, and learns nothing.
      const isTold = async (who: string) =>
        (await w.items(who, FILINGS_PACKAGE)).some(({ summary }) => summary.code === "approved_lists_people");
      assert.deepEqual([await isTold("ann"), await isTold("bo")], [true, false]);
      await revise(w, text, "Please answer us.");
      assert.equal(await isTold("ann"), false);
      assert.deepEqual(await refusals(w, text), []);
    },
});
