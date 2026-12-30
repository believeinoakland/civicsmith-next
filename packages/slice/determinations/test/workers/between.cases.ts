// How a determination of an act that is known only to a year is marked where what told that its rule was in force between
// the first day and the last was taken back and given again.
import assert from "node:assert/strict";
import { recordKnownThrough, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { type DeterminationId, determinationsMark } from "../../contract.ts";
import { adopts, begun, day, determined, event, norm } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a record that a rule was known in force until a day within the act's year moves the mark, though it is entered anew":
    async (state, env) => {
      const w = world(state, env);
      const { office, of } = await begun(w);
      const rule = await norm(w, "LP 505", ["2000-01-01", null]);
      await adopts(w, rule, office);
      const { document } = await bring(w, "The rule was in force in June.");
      const known = async (through: string) => {
        const source = { document, extent: paragraph(0) };
        const args = { norm: rule.norm, through, source, reason: "It says so." };
        return (await w.done("ann", recordKnownThrough, args)).id;
      };
      await known("2024-03-31");
      const june = await known("2024-06-30");
      const act = await event(w, { ...day("2024"), precision: "edtf" });
      const id = await determined(w, { ...of, event: act, norms: [rule] });
      const mark = () => determinationsMark(determinationsOf(w), [id as DeterminationId]);
      const before = mark();
      assert.equal(mark(), before);
      await w.done("ann", withdrawFact, { fact: june, reason: "It was read wrong." });
      await known("2024-06-30");
      assert.notEqual(mark(), before, "from April to June it wasn't known for a while");
    },
});
